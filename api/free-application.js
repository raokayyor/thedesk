import {currentAccount,latestAssessment} from '../lib/accounts.mjs';
import {owner,ownedRecord,initStore,sql,hash,sameOrigin,apiFailure} from '../lib/report-store.mjs';
import {principal,quotaLeft,useQuota,saveItem} from '../lib/value-accounts.mjs';
import {latestCv} from '../lib/saved-cv.mjs';
import {firmList,resolveFirm} from '../lib/firm-interview.mjs';
import {applicationRoute} from '../application-route.mjs';
import {protectCvJson} from '../server/cv-output-guard.mjs';
import {freeApplication,freeApplicationDemo} from '../server/free-application.mjs';
import {minimiseCv} from '../lib/cv-data-minimisation.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
 if(!['GET','POST'].includes(req.method))return res.status(405).end();if(req.method==='POST'&&!sameOrigin(req,res))return;
 try{
  const b=req.method==='GET'?req.query||{}:req.body||{};
  if(b.cvText!==undefined){
   if(req.method!=='POST'||b.consent!==true)return res.status(400).json({error:'Confirm CV processing consent first.'});
   if(typeof b.cvText!=='string'||b.cvText.trim().length<100||b.cvText.length>40000)return res.status(400).json({error:'Use a readable CV between 100 and 40,000 characters.'});
   if(b.research!==undefined&&(typeof b.research!=='string'||b.research.length>3000))return res.status(400).json({error:'Keep your own detail under 3,000 characters.'});
   const cv=minimiseCv(b.cvText);
   protectCvJson(res,{page:'/application-help.html'});
   return res.json({...freeApplication(cv,{firm:'Barclays',route:'ibd',research:String(b.research||'').trim()}),uploaded:true});
  }
  if(b.demo==='1'){
   if(b.research!==undefined&&(typeof b.research!=='string'||b.research.length>3000))return res.status(400).json({error:'Keep your own detail under 3,000 characters.'});
   return res.json(await freeApplicationDemo({research:String(b.research||'').trim()}));
  }
  const account=await currentAccount(req),guest=owner(req,res);let row;
  if(b.assessmentId){row=await ownedRecord(req,res,b.assessmentId);if(!row)return res.status(404).json({error:'Your CV could not be found.',needsCv:true});}
  else if(account)row=await latestAssessment(account.id);
  else if(guest){await initStore();row=(await sql().query("SELECT * FROM desk_assessments WHERE owner_hash=$1 AND coalesce(input->>'backgroundPreparation','false')<>'true' ORDER BY created_at DESC,id DESC LIMIT 1",[guest]))[0];}
  if(!row)return res.status(404).json({error:'Add your CV to build your own answer.',needsCv:true});
  const saved=await latestCv(row.owner_hash,row.id),cv=saved?.text||row.input?.scoredText||row.input?.cvText||'';if(!cv.trim())return res.status(404).json({error:'Add your CV to build your own answer.',needsCv:true});
  const p=await principal(req,res),cvHash=hash(cv);await quotaLeft('free-application:'+p,60);
  const previous=(await sql().query("SELECT data FROM desk_value_items WHERE principal=$1 AND kind='free-application' AND data->>'assessmentId'=$2 AND data->>'cvHash'=$3 ORDER BY created_at DESC LIMIT 1",[p,row.id,cvHash]))[0]?.data;
  const profile=row.input?.profile||{},first=previous?.firm||profile.targetFirms?.[0]||profile.targetFirm||b.firm;
  const firm=resolveFirm(String(first||''))?.label;
  if(!firm)return res.json({needsFirm:true,firmChoices:firmList(),assessmentId:row.id});
  let research=previous?.research||'';
  if(req.method==='POST'){
   if(b.research!==undefined&&(typeof b.research!=='string'||b.research.length>3000))return res.status(400).json({error:'Keep your own detail under 3,000 characters.'});
   if(!await useQuota('free-application:'+p,60))return res.status(429).json({error:'Please try again tomorrow.'});
   research=String(b.research??research).trim();await saveItem(p,'free-application',{assessmentId:row.id,cvHash,firm,research});
  }
  protectCvJson(res,{page:'/application-help.html',cvId:row.id});
  return res.json({assessmentId:row.id,...freeApplication(cv,{firm,route:applicationRoute(firm,profile.targetSector||''),research})});
 }catch(e){return apiFailure(res,e);}
}
