import {hasAccess} from '../lib/report-store.mjs';
import {buildWhyRoute,gradeWhyFirm} from '../lib/why-firm-answer.mjs';
import {sameOrigin,ownedRecord,sql,hash,apiFailure} from '../lib/report-store.mjs';
import {allow} from '../lib/accounts.mjs';
import {structuredWhy} from '../lib/structured-why-firm.mjs';
import {writeEditorialWhy,EDITORIAL_WHY_VERSION} from '../lib/why-firm-editorial.mjs';
export const maxDuration=300;
const running=new Map();
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
 if(req.method!=='POST')return res.status(405).end();if(!sameOrigin(req,res))return;
 try{
  const row=await ownedRecord(req,res,req.body?.assessmentId);if(!row)return res.status(404).json({error:'Assessment not found.'});
  if(!await hasAccess(row)){const built=buildWhyRoute(row.input.cvText,row.input.profile?.targetSector||row.input.profile?.targetDivision||'');if(built.unavailable)return res.json({unavailable:true});const own=String(req.body?.answer||'').trim().slice(0,1800);return res.json({draft:{...built,script:built.answer},...(own?{originalGrade:gradeWhyFirm(own,'route:'+built.route,row.input.cvText)}:{})});}
  let result;try{result=structuredWhy(row,req.body?.answer,req.body?.firm);}catch(e){return res.status(400).json({error:e.message});}
  if(result.unavailable){console.warn('Structured why unavailable',result.firm,result.errors);return res.json({unavailable:true});}
  // Preserve the existing production answer flow until the new editorial writer
  // passes actual-provider verification. Never promote a known failing writer.
  if(process.env.VERCEL_ENV!=='preview'){
   if(!await allow('why-rewrite:'+row.owner_hash,12))return res.status(429).json({error:'Please try drafting again later.'});
   return res.json(result);
  }
  const own=String(req.body?.answer||'').trim().slice(0,1800);
  const key=hash(JSON.stringify({version:EDITORIAL_WHY_VERSION,cv:row.input?.cvText,profile:row.input?.profile,firm:req.body?.firm,answer:own}));
  const cached=row.report?.whyRewrites?.[key];
  if(cached?.quality?.publishable&&cached.version===EDITORIAL_WHY_VERSION)return res.json({draft:cached,answer:cached.script,parts:cached.parts});
  if(!process.env.ANTHROPIC_API_KEY)return res.status(503).json({error:'Answer drafting is temporarily unavailable. Your assessment is saved.'});
  if(!await allow('why-rewrite:'+row.owner_hash,12))return res.status(429).json({error:'Please try drafting again later.'});
  const workKey=row.id+':'+key;
  if(!running.has(workKey))running.set(workKey,writeEditorialWhy(row,req.body?.firm,own));
  try{result=await running.get(workKey);}finally{running.delete(workKey);}
  if(result.unavailable)return res.json({unavailable:true,needsEvidence:true,error:'This draft needs more work before we can show it. Your check is saved; you can continue.',...(process.env.VERCEL_ENV==='preview'&&req.body?.reviewDebug===true?{diagnostics:result.diagnostics}:{} )});
  await sql().query("UPDATE desk_assessments SET report=jsonb_set(report,'{whyRewrites}',COALESCE(report->'whyRewrites','{}'::jsonb)||$1::jsonb) WHERE id=$2",[JSON.stringify({[key]:result.draft}),row.id]);
  return res.json(result);
 }catch(e){return apiFailure(res,e);}
}
