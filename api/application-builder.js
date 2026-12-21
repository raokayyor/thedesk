import {currentAccount,latestAssessment} from '../lib/accounts.mjs';
import {isPaidOwner,saveItem,useQuota} from '../lib/value-accounts.mjs';
import {sql,hash,ownedRecord,sameOrigin,apiFailure} from '../lib/report-store.mjs';
import {latestCv} from '../lib/saved-cv.mjs';
import {applicationSet} from '../lib/member-applications.mjs';
import {firmList,resolveFirm} from '../lib/firm-interview.mjs';
import {applicationRoute} from '../application-route.mjs';
import {applicationReasons} from '../server/answer-reason.mjs';
import {protectCvJson} from '../server/cv-output-guard.mjs';
import {answerParts,partsStatus,replacementParts} from '../answer-parts.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');if(!['GET','POST'].includes(req.method))return res.status(405).end();if(req.method==='POST'&&!sameOrigin(req,res))return;
 try{
  const account=await currentAccount(req);if(!account)return res.status(401).json({error:'Sign in to open your application answers.'});const p='account:'+account.id;if(!await isPaidOwner(p))return res.status(402).json({error:'Application builders are for members.'});
  const b=req.method==='GET'?req.query||{}:req.body||{},row=b.assessmentId?await ownedRecord(req,res,b.assessmentId):await latestAssessment(account.id);if(b.assessmentId&&!row){if(!res.headersSent)return res.status(404).json({error:'Your assessment could not be found.'});return;}
  const input=row?.input||{},assessmentId=row?.id||'',saved=row?await latestCv(row.owner_hash,row.id):null,cv=saved?.text||input.scoredText||input.cvText||'',firm=resolveFirm(String(b.firm||input.profile?.targetFirm||'Barclays'))?.label;if(!firm)return res.status(400).json({error:'Choose a firm from the list.'});
  const route=applicationRoute(firm,String(b.route||input.profile?.targetSector||'')),cvHash=hash(cv);protectCvJson(res,{page:'/applications.html',cvId:assessmentId});
  const model=applicationReasons(applicationSet(cv,{firm,route}),cv,input.confirmedReasons,true);
  const records=await sql().query("SELECT DISTINCT ON (data->>'theme') data FROM desk_value_items WHERE principal=$1 AND kind='application-parts' AND data->>'assessmentId'=$2 AND data->>'cvHash'=$3 AND data->>'firm'=$4 AND data->>'route'=$5 ORDER BY data->>'theme',created_at DESC",[p,assessmentId,cvHash,firm,route]);
  let states=records.map(r=>r.data);
  const build=()=>model.questions.map(q=>{const base=answerParts(q),state=states.find(s=>s.theme===q.theme),parts=state?.parts?.length?state.parts:base;return{...q,parts,...partsStatus(parts,q.wordLimit),planOnly:!q.draft&&!!q.plan};});
  if(req.method==='POST'){
   if(!await useQuota('application-builder:'+p,120))return res.status(429).json({error:'Please try again tomorrow.'});
   const q=model.questions.find(q=>q.theme===b.theme);if(!q)return res.status(400).json({error:'Choose a question.'});
   const previous=build().find(i=>i.theme===q.theme);let parts;
   if(b.action==='replace'){
    if(typeof b.text!=='string'||!b.text.trim()||b.text.length>20000)return res.status(400).json({error:'Use an answer up to 20,000 characters.'});
    parts=replacementParts(q,previous.parts,b.text.trim());
   }else{
    if(!Array.isArray(b.parts)||!b.parts.length||b.parts.length>50||b.parts.some(part=>!part||typeof part.text!=='string'||part.text.length>5000||!previous.parts.some(p=>p.id===part.id)))return res.status(400).json({error:'Save each answer part, up to 5,000 characters per part.'});
    if(b.parts.length!==previous.parts.length||new Set(b.parts.map(p=>p.id)).size!==b.parts.length)return res.status(400).json({error:'Save each answer part once.'});
    parts=previous.parts.map(source=>{const part=b.parts.find(p=>p.id===source.id);return{...source,text:part.text.trim(),source:part.text.trim()!==source.text.trim()&&!source.onlyYou?'Your edits':source.source};});
   }
   if(parts.reduce((n,p)=>n+p.text.length,0)>20000)return res.status(400).json({error:'Keep the answer under 20,000 characters.'});
   const state={assessmentId,cvHash,firm,route,theme:q.theme,parts};await saveItem(p,'application-parts',state);states=[...states.filter(s=>s.theme!==q.theme),state];
  }
  const questions=build();return res.json({member:true,assessmentId,hasCv:!!cv,firm,route,firmChoices:firmList(),questions,ready:questions.filter(q=>q.ready).length,total:questions.length});
 }catch(e){return apiFailure(res,e);}
}
