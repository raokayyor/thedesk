import{reviewWhyAnswer}from'../lib/why-answer-review.mjs';
import Anthropic from '@anthropic-ai/sdk';
import {sameOrigin,ownedRecord,sql,hash,apiFailure} from '../lib/report-store.mjs';
import {allow} from '../lib/accounts.mjs';
import {WHY_REWRITE_VERSION,whyRewriteInput,validateWhyRewrite,whyRewritePrompt,sourceGroundedWhyDraft} from '../lib/why-firm-rewrite.mjs';
export const maxDuration=90;
const schema={type:'object',additionalProperties:false,required:['connection','evidenceIds','firmFactIds'],properties:{connection:{type:'string'},evidenceIds:{type:'array',minItems:1,maxItems:1,items:{type:'string'}},firmFactIds:{type:'array',minItems:1,maxItems:1,items:{type:'string'}}}};
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');if(req.method!=='POST')return res.status(405).end();if(!sameOrigin(req,res))return;
 try{
  const row=await ownedRecord(req,res,req.body?.assessmentId);if(!row)return res.status(404).json({error:'Assessment not found.'});
  let input;try{input=whyRewriteInput(row,req.body?.answer,req.body?.firm);}catch(e){return res.status(400).json({error:e.message});}
  const key=hash(JSON.stringify({version:WHY_REWRITE_VERSION,input})),cached=row.report?.whyRewrites?.[key];
  if(cached&&cached.quality?.passed){try{const draft={...validateWhyRewrite(cached,input),quality:cached.quality};return res.json({draft,answer:draft.script,parts:draft.parts});}catch{}}
  if(!process.env.ANTHROPIC_API_KEY)return res.status(503).json({error:'Answer drafting is unavailable. Your check is saved; try again shortly.'});
  if(!await allow('why-rewrite:'+row.owner_hash,12))return res.status(429).json({error:'Please try drafting again later.'});
  const client=new Anthropic({apiKey:process.env.ANTHROPIC_API_KEY,timeout:60000,maxRetries:0});
  let draft;try{draft=sourceGroundedWhyDraft(input);}catch(e){return res.status(422).json({error:'We need a clearer work example to build a supported answer.',check:e.message});}
  const quality=await reviewWhyAnswer(client,input,draft);
  if(!quality.passed)return res.status(422).json({error:'This answer has not passed its quality check. Your result is saved; we have not shown an unapproved draft.',quality:{score:quality.score,issues:quality.issues}});
  draft={...draft,quality};
  await sql().query("UPDATE desk_assessments SET report=jsonb_set(report,'{whyRewrites}',COALESCE(report->'whyRewrites','{}'::jsonb)||$1::jsonb) WHERE id=$2",[JSON.stringify({[key]:draft}),row.id]);
  return res.json({draft,answer:draft.script,parts:draft.parts});
 }catch(e){return apiFailure(res,e);}
}
