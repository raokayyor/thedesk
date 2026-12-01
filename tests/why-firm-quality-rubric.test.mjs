import test from 'node:test';
import assert from 'node:assert/strict';
import {WHY_FIRM_QUALITY_CRITERIA as criteria,assessWhyFirmReview,whyFirmQualityInstructions} from '../lib/why-firm-quality-rubric.mjs';
import {whyFirmWritingInstructions,WHY_FIRM_READING} from '../lib/why-firm-framework.mjs';

const answer='I analysed accounts. I want to work in advisory.';
const sources=[{id:'cv',kind:'cv',text:'I analysed accounts.'},{id:'motivation',kind:'candidate-confirmed',text:'I want to work in advisory.'},{id:'firm',kind:'official-firm',text:'The team advises companies.',url:'https://example.com/official',checked:'2026-12-01'}];
function input(){return {answer,wordLimit:150,sources,review:{
  dimensions:Object.fromEntries(criteria.map(c=>[c.id,{rating:4,quote:'I analysed accounts.',reason:'Reviewer rationale for test fixture only.',sourceIds:['cv']}])),
  claimAuditComplete:true,failures:[],claims:[{quote:'I analysed accounts.',type:'candidate',sourceId:'cv',sourceQuote:'I analysed accounts.',supported:true},{quote:'I want to work in advisory.',type:'motivation',sourceId:'motivation',sourceQuote:'I want to work in advisory.',supported:true}]
}};}
test('weights total 100 and every criterion has five anchored levels',()=>{
 assert.equal(criteria.reduce((n,c)=>n+c.max,0),100);
 assert.ok(criteria.every(c=>c.anchors.length===5));
});
test('no quality score is fabricated without a complete evidenced review',()=>{
 const r=assessWhyFirmReview({answer,wordLimit:150});
 assert.equal(r.score,null);assert.equal(r.publishable,false);
});
test('an accepted review applies weights; fixture ratings are reviewer supplied, not inferred from text',()=>{
 const r=assessWhyFirmReview(input());assert.equal(r.score,100);assert.equal(r.publishable,true);
});
test('strong formatting cannot compensate for weak firm fit or personal reasoning',()=>{
 for(const key of ['firmRole','personalReasoning','proof']){
  const i=input();i.review.dimensions[key].rating=2;
  const r=assessWhyFirmReview(i);assert.equal(r.score,59);assert.equal(r.publishable,false);
 }
});
test('a pass needs every dimension at least three, even if total exceeds 85',()=>{
 const i=input();i.review.dimensions.writing.rating=2;
 const r=assessWhyFirmReview(i);assert.equal(r.score,98);assert.equal(r.publishable,false);
});
test('same-meaning repetition and invented networking reject an otherwise high review',()=>{
 for(const failure of ['semanticRepetition','inventedConversation','unconfirmedMotivation','wrongDealRoleOrStatus']){
  const i=input();i.review.failures=[failure];assert.equal(assessWhyFirmReview(i).score,null);
 }
});
test('a motivation cannot be justified by the CV or an official bank page',()=>{
 const i=input();i.review.claims[1].sourceId='cv';i.review.claims[1].sourceQuote='I analysed accounts.';
 assert.ok(assessWhyFirmReview(i).errors.includes('Motivation requires candidate confirmation'));
});
test('suggested motivation is allowed only when visibly marked and never becomes confirmed evidence',()=>{
 const i=input();i.answer+=' [Confirm: I want to work with UK businesses.]';i.sources.push({id:'proposal',kind:'proposed-motivation',text:'I want to work with UK businesses.'});i.review.claims.push({quote:'I want to work with UK businesses.',type:'proposed-motivation',sourceId:'proposal',sourceQuote:'I want to work with UK businesses.',supported:true});
 assert.equal(assessWhyFirmReview(i).errors.length,0);i.answer=i.answer.replace('[Confirm: ','').replace(/\]$/,'');assert.ok(assessWhyFirmReview(i).errors.includes('Suggested motivation must be visibly marked for confirmation'));
});
test('PDF quote typography can differ, but fabricated words and ellipses still fail',()=>{
 const i=input();i.sources[0].text='I analysed\n accounts.';i.review.claims[0].sourceQuote='I analysed accounts.';assert.equal(assessWhyFirmReview(i).errors.length,0);
 i.review.claims[0].sourceQuote='I analysed … accounts.';assert.equal(assessWhyFirmReview(i).score,null);
});
test('forged answer excerpts and source passages reject the review',()=>{
 const i=input();i.review.dimensions.proof.quote='I raised £10m.';i.review.claims[0].sourceQuote='I raised £10m.';
 const r=assessWhyFirmReview(i);assert.equal(r.score,null);assert.ok(r.errors.length>=2);
});
test('deal claim needs an official dated source and explicit role/status review',()=>{
 const i=input();i.review.claims[0]={...i.review.claims[0],type:'deal',sourceId:'firm',sourceQuote:'The team advises companies.'};
 assert.equal(assessWhyFirmReview(i).score,null);
 i.review.claims[0].roleStatusChecked=true;assert.equal(assessWhyFirmReview(i).errors.length,0);
});
test('word limit is supplied by the question; no forced 90-word threshold',()=>{
 const i=input();i.wordLimit=3;assert.equal(assessWhyFirmReview(i).score,null);
 assert.match(whyFirmQualityInstructions(),/arbitrary four-sentence\/90-word restriction/);
});
test('shared application and review prompts include the editorial rubric and all four reading sources',()=>{
 assert.equal(WHY_FIRM_READING.length,4);
 assert.match(whyFirmWritingInstructions(),/EDITORIAL QUALITY RUBRIC/);
 assert.match(whyFirmWritingInstructions(),/not an employer/);
 assert.match(whyFirmWritingInstructions({format:'interview'}),/60–90 seconds/);
});
