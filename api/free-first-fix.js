import {ownedRecord,sameOrigin,sql,apiFailure,hash} from '../lib/report-store.mjs';
import {latestCv,initCvStore} from '../lib/saved-cv.mjs';
import {protectCvJson} from '../server/cv-output-guard.mjs';
import {firstFixState,previewFirstFix,cvRevision} from '../server/free-first-fix.mjs';
import {safe} from '../lib/garble-guard.mjs';
import {reasonFor} from '../server/answer-reason.mjs';
export const config={api:{bodyParser:{sizeLimit:'12kb'}}};
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
 if(!['GET','POST'].includes(req.method))return res.status(405).end();
 if(req.method==='POST'&&!sameOrigin(req,res))return;
 try{
  const b=req.body||{},row=await ownedRecord(req,res,req.method==='GET'?req.query.id:b.assessmentId);
  if(!row)return res.status(404).json({error:'Open your own assessment to fix a line.'});
  protectCvJson(res,{page:'/result-final-design.html',cvId:row.id});
  if(b.action==='reason'){
   const reason=String(b.reason||'').replace(/\s+/g,' ').trim(),reasonKey=String(b.reasonKey||'');
   const saved=await latestCv(row.owner_hash,row.id),cv=saved.text||row.input.cvText;
   const choice=reasonFor(cv,{route:reasonKey.startsWith('route:')?reasonKey.slice(6):row.input.profile?.targetSector||''});
   const firm=reasonKey.startsWith('firm:')?reasonFor(cv,{firm:reasonKey.slice(5),theme:'whyFirm'}):null;
   if(reason.length<10||reason.length>700||!safe(reason,'')||/[<>\[\]]/.test(reason)||reasonKey!==(firm?.key||choice?.key))return res.status(400).json({error:'Choose a reason or write your own in 10–700 characters.'});
   await sql().query("UPDATE desk_assessments SET input=jsonb_set(input,'{confirmedReasons}',coalesce(input->'confirmedReasons','{}'::jsonb)||$1::jsonb) WHERE id=$2 AND owner_hash=$3",[JSON.stringify({[reasonKey]:reason}),row.id,row.owner_hash]);
   return res.json({success:true,reason,confirmed:true});
  }
  if(b.action==='university'){
   const university=String(b.university||'').replace(/\s+/g,' ').trim();
   if(university.length<3||university.length>120||!safe(university,'')||/your university|[<>\[\]]/i.test(university))return res.status(400).json({error:'Enter your university name.'});
   await sql().query("UPDATE desk_assessments SET input=jsonb_set(input,'{profile}',coalesce(input->'profile','{}'::jsonb)||$1::jsonb) WHERE id=$2 AND owner_hash=$3",[JSON.stringify({confirmedUniversity:university}),row.id,row.owner_hash]);
   return res.json({success:true,university});
  }
  const saved=await latestCv(row.owner_hash,row.id),cv=saved.text||row.input.scoredText||row.input.cvText,state=firstFixState(row,cv);
  if(req.method==='GET')return res.json({success:true,...state});
  if(!['preview','confirm'].includes(b.action))return res.status(400).json({error:'Choose a fix action.'});
  if(state.confirmed)return res.json({success:true,confirmed:state.confirmed,remaining:state.remaining});
  if(!state.original)return res.status(400).json({error:'No weak line was flagged on this CV.'});
  if(b.revision!==cvRevision(cv))return res.status(409).json({error:'Your CV changed in another tab. Reload before fixing this line.'});
  const preview=previewFirstFix(state,b.answers);
  if(b.action==='preview')return res.json({success:true,...preview});
  if(preview.hasGaps)return res.status(400).json({error:'Fill the amber gaps before confirming this line.'});
  const at=cv.indexOf(state.original);
  if(at<0||cv.indexOf(state.original,at+state.original.length)>=0)return res.status(409).json({error:'This line changed or appears twice. Open Your lines to check it.'});
  const next=cv.slice(0,at)+preview.line+cv.slice(at+state.original.length),confirmed={original:state.original,faults:state.faults,line:preview.line,answers:preview.answers,confirmed:true,at:new Date().toISOString()};
  await initCvStore();
  await sql().query('CREATE TABLE IF NOT EXISTS desk_cv_line_states(assessment_id text NOT NULL,line_hash text NOT NULL,data jsonb NOT NULL,updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),PRIMARY KEY(assessment_id,line_hash))');
  const lineHash=hash(state.original.replace(/^\s*[-•*]\s*/,'').replace(/\s+/g,' ').trim());
  const done={lineHash,matchHash:hash(preview.line.replace(/\s+/g,' ').trim()),status:'done',text:state.original,after:preview.line,at:confirmed.at};
  const rows=await sql().query(`WITH locked AS (SELECT id FROM desk_assessments WHERE id=$1 AND owner_hash=$2 FOR UPDATE), eligible AS (SELECT d.id FROM desk_assessments d JOIN locked l ON l.id=d.id WHERE NOT coalesce((d.input->'freeLineFix'->>'confirmed')::boolean,false) AND NOT EXISTS(SELECT 1 FROM desk_cv_line_states WHERE assessment_id=$1 AND data->>'status'='done')), written AS (INSERT INTO desk_saved_cvs(owner_hash,assessment_id,cv_text) SELECT $2,$1,$3 FROM eligible ON CONFLICT(owner_hash) DO UPDATE SET cv_text=EXCLUDED.cv_text,updated_at=clock_timestamp() WHERE desk_saved_cvs.assessment_id=$1 AND desk_saved_cvs.cv_text=$4 RETURNING owner_hash), confirmed AS (UPDATE desk_assessments SET input=jsonb_set(input,'{freeLineFix}',$5::jsonb) WHERE id=$1 AND EXISTS(SELECT 1 FROM written) RETURNING id) INSERT INTO desk_cv_line_states(assessment_id,line_hash,data) SELECT id,$6,$7::jsonb FROM confirmed ON CONFLICT(assessment_id,line_hash) DO UPDATE SET data=EXCLUDED.data,updated_at=clock_timestamp() RETURNING assessment_id`,[row.id,row.owner_hash,next,cv,JSON.stringify(confirmed),lineHash,JSON.stringify(done)]);
  if(!rows.length)return res.status(409).json({error:'Your free fix was used or your CV changed. Reload your result.'});
  return res.json({success:true,confirmed,remaining:state.remaining});
 }catch(e){if(/Keep each|Add |improves/.test(e.message||''))return res.status(400).json({error:e.message});return apiFailure(res,e);}
}
