import {currentAccount,latestAssessment} from '../lib/accounts.mjs';
import {isPaidOwner,saveItem,useQuota} from '../lib/value-accounts.mjs';
import {sql,hash,ownedRecord,sameOrigin,apiFailure} from '../lib/report-store.mjs';
import {latestCv} from '../lib/saved-cv.mjs';
import {protectCvJson} from '../server/cv-output-guard.mjs';
import {competencyAnswers,competencyChange} from '../server/competency-answers.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
 if(!['GET','POST'].includes(req.method))return res.status(405).end();
 if(req.method==='POST'&&!sameOrigin(req,res))return;
 try{
  const account=await currentAccount(req);if(!account)return res.status(401).json({error:'Sign in to open your competency answers.'});
  const p='account:'+account.id;if(!await isPaidOwner(p))return res.status(402).json({error:'Competency answers are for members.',upgrade:true});
  const b=req.body||{},id=req.method==='GET'?req.query?.id:b.assessmentId;
  const row=id?await ownedRecord(req,res,id):await latestAssessment(account.id);if(!row)return res.status(404).json({error:'Add your CV to build your competency answers.',needsCv:true});
  protectCvJson(res,{page:'/competency-answers.html',cvId:row.id});
  const saved=await latestCv(row.owner_hash,row.id),cv=saved?.text||row.input.scoredText||row.input.cvText||'',route=row.input.profile?.targetSector||'',cvHash=hash(cv);
  const records=await sql().query("SELECT DISTINCT ON (data->>'competency') data FROM desk_value_items WHERE principal=$1 AND kind='competency-draft' AND data->>'assessmentId'=$2 AND data->>'cvHash'=$3 ORDER BY data->>'competency',created_at DESC LIMIT 6",[p,row.id,cvHash]);
  let states=records.map(r=>r.data);
  if(req.method==='POST'){
   if(!await useQuota('competency-answers:'+p,120))return res.status(429).json({error:'Please try again tomorrow.'});
   let next;try{next=competencyChange(cv,route,states,b);}catch(e){return res.status(400).json({error:e.message});}
   await saveItem(p,'competency-draft',{...next,assessmentId:row.id,cvHash});states=[...states.filter(s=>s.competency!==next.competency),next];
  }
  return res.json({member:true,assessmentId:row.id,route,...competencyAnswers(cv,route,states)});
 }catch(e){return apiFailure(res,e);}
}
