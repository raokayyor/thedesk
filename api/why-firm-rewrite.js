import {sameOrigin,ownedRecord,sql,hash,apiFailure} from '../lib/report-store.mjs';
import {allow} from '../lib/accounts.mjs';
import {structuredWhy,STRUCTURED_WHY_VERSION} from '../lib/structured-why-firm.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
 if(req.method!=='POST')return res.status(405).end();if(!sameOrigin(req,res))return;
 try{
  const row=await ownedRecord(req,res,req.body?.assessmentId);if(!row)return res.status(404).json({error:'Assessment not found.'});
  if(!await allow('why-rewrite:'+row.owner_hash,12))return res.status(429).json({error:'Please try drafting again later.'});
  let result;try{result=structuredWhy(row,req.body?.answer,req.body?.firm);}catch(e){return res.status(400).json({error:e.message});}
  if(result.unavailable){console.warn('Structured why unavailable',result.firm,result.errors);return res.json({unavailable:true});}
  const key=hash(JSON.stringify({version:STRUCTURED_WHY_VERSION,cv:row.input?.cvText,profile:row.input?.profile,firm:req.body?.firm,answer:String(req.body?.answer||'').slice(0,1800)}));
  await sql().query("UPDATE desk_assessments SET report=jsonb_set(report,'{whyRewrites}',COALESCE(report->'whyRewrites','{}'::jsonb)||$1::jsonb) WHERE id=$2",[JSON.stringify({[key]:result.draft}),row.id]);
  return res.json(result);
 }catch(e){return apiFailure(res,e);}
}
