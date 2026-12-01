import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {writeEditorialWhy,editorialContext} from '../lib/why-firm-editorial.mjs';
import {WHY_FIRM_QUALITY_CRITERIA} from '../lib/why-firm-quality-rubric.mjs';
const row={input:{cvText:readFileSync('test/fixtures/pdf-james.txt','utf8'),profile:{targetSector:'Investment Banking / IBD',targetFirms:['Barclays','J.P. Morgan']}}};
const parts={angle:'Barclays combines corporate and investment banking.',link:'This role would connect company analysis with financing decisions.',proof:'At Patel & Co Accountants, I worked on bookkeeping for small business clients.',bring:'That experience provides a grounding in business financial records.'};
function review(){return {dimensions:Object.fromEntries(WHY_FIRM_QUALITY_CRITERIA.map(c=>[c.id,{rating:4,quote:parts.proof,reason:'Mock reviewer judgment, not an assessment of this fixture.',sourceIds:['cv']}])),claims:Object.values(parts).map(quote=>({quote,type:'prospective',sourceId:'cv',sourceQuote:'Helped with bookkeeping',supported:true})),claimAuditComplete:true,failures:[]};}
test('writer calls a separate reviewer and releases only after a passing gate',async()=>{
 const calls=[];const r=await writeEditorialWhy(row,'Barclays','',async x=>{calls.push(x.name);return x.name==='submit_answer'?{parts}:review()});
 assert.deepEqual(calls,['submit_answer','submit_review']);assert(r.draft.quality.publishable);assert.equal(r.draft.grade.kind,'editorial');
});
test('failed semantic review triggers one revision and never exposes failed prose',async()=>{
 let calls=0;const r=await writeEditorialWhy(row,'Barclays','',async x=>{calls++;if(x.name==='submit_answer')return {parts};return {...review(),failures:['semanticRepetition']};});
 assert.equal(calls,4);assert(r.unavailable);assert(!r.draft);assert(!r.answer);
});
test('a superficially high review cannot omit an answer part from its audit',async()=>{
 const r=await writeEditorialWhy(row,'Barclays','',async x=>{if(x.name==='submit_answer')return {parts};const r=review();r.claims=r.claims.slice(0,1);return r});
 assert(r.unavailable);
});
test('firm targets remain authoritative and CV does not become confirmed personal motivation',()=>{
 assert.throws(()=>editorialContext(row,'Goldman Sachs'),/Choose a firm/);
 const c=editorialContext(row,'Barclays');assert.equal(c.sources.find(s=>s.id==='cv').kind,'cv');assert(!c.sources.some(s=>s.id==='own-answer'));
 assert.equal(editorialContext(row,'Barclays','My own reason').sources.find(s=>s.id==='own-answer').kind,'candidate-confirmed');
});
test('writer receives both platform and deal evidence, with exact individual CV lines',()=>{
 const c=editorialContext(row,'Barclays');assert.match(c.sources.find(s=>s.id==='firm').text,/corporate and investment banking/);assert(c.sources.some(s=>s.id.startsWith('cv-line-')));
 const m=editorialContext({input:{...row.input,profile:{targetSector:'Sales & Trading / Markets',targetFirms:['Goldman Sachs']}}},'Goldman Sachs');assert.match(m.sources.find(s=>s.id==='firm').text,/markets business/);assert(!m.dealFlow);
});
