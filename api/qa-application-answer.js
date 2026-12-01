import{writeReviewedWhy}from'../lib/why-answer-writer.mjs';
import Anthropic from'@anthropic-ai/sdk';
import corpus from'../test/fixtures/why-answer-corpus.json' with{type:'json'};
import{whyRewriteInput,sourceGroundedWhyDraft}from'../lib/why-firm-rewrite.mjs';
import{reviewWhyAnswer}from'../lib/why-answer-review.mjs';
export const maxDuration=240;
// Temporary QA route. Preview only; Vercel Authentication protects the deployment.
// Fixed fictional cases only: no arbitrary prompts, CV uploads or production execution.
export default async function handler(req,res){res.setHeader('Cache-Control','private, no-store');if(process.env.VERCEL_ENV!=='preview')return res.status(404).end();if(req.method!=='GET')return res.status(405).end();const entry=corpus.find(c=>c.id===req.query.id);if(!entry)return res.status(404).json({error:'Unknown fixed QA case'});try{const input=whyRewriteInput({input:{cvText:entry.cv,profile:{targetSector:entry.route,targetFirms:entry.firms}}}),client=new Anthropic({apiKey:process.env.ANTHROPIC_API_KEY,timeout:60000,maxRetries:0}),checked=req.query.mode==='writer'?await writeReviewedWhy(client,input,{attempts:2}):await(async()=>{const draft=sourceGroundedWhyDraft(input);return{draft,quality:await reviewWhyAnswer(client,input,draft)}})(),quality=checked.quality;return res.json({id:entry.id,name:entry.name,route:entry.route,firm:input.firm,draft:checked.draft,quality,attempts:checked.attempts,diagnostics:checked.candidate?{candidate:checked.candidate}:undefined});}catch(e){return res.status(422).json({id:entry.id,error:e.message});}}
