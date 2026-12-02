import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {runFramework,competencyCheck,atsCheck,overallScore} from '../lib/cv-fault-framework.mjs';
import {freeJourneyEntry} from '../lib/free-journey.mjs';import {journeyMarkup} from '../result-journey.js';
import {questionsForRoute} from '../lib/question-banks.mjs';
import {approvedAccountingQuestions} from '../lib/accounting-interviews.mjs';
test('server graded tests feed only the framework score',()=>{
 const cv=fs.readFileSync('test/fixtures/pdf-james.txt','utf8');
 const bank=questionsForRoute('Accounting / Audit');const answers=Object.fromEntries([['numerical',2],['commercial',3]].map(([k,n])=>[k,bank[k].map((q,i)=>i<n?q.answer:(q.answer+1)%4)]));
 const input={cvText:cv,profile:{targetSector:'Accounting / Audit'},quiz:{numericalCorrect:2,commercialCorrect:3},answers};
 const e=freeJourneyEntry({input});
 assert.equal(e.score,overallScore(cv,{route:input.profile.targetSector,tests:{numerical:2,commercial:3}}).score);
 assert.equal(e.testsStory.big.n,10);assert.equal(e.scoreParts.tests,8);assert.equal(e.scorePartsMax.tests,15);assert.equal(e.scoreTests.skipped,false);
 const skipped=freeJourneyEntry({input:{...input,quiz:{skipped:true},answers:{skipped:true}}});assert.equal(skipped.scoreParts.tests,0);assert.equal(skipped.scoreTests.skipped,true);
});
const fixtures=[['pdf-james','Investment Banking / IBD',6,2,'LOW',0],['cv-priya-markets','Sales & Trading / Markets',3,5,'MEDIUM',4],['cv-tom-consulting','Consulting / Advisory',1,1,'MEDIUM',6],['pdf-sophie','Accounting / Audit',0,1,'HIGH',6]];
for(const [id,route,h,s,ats,comp]of fixtures)test(id+' free wire is the exact framework and ignores poisoned AI judgements',()=>{
 const cv=fs.readFileSync('test/fixtures/'+id+'.txt','utf8'),input={cvText:cv,profile:{targetSector:route,targetFirms:['Barclays','J.P. Morgan']},quiz:{skipped:true}};
 const e=freeJourneyEntry({input,result:{overallScore:0,competencies:[{score:99}],ats:{level:'LOW'}}}),again=freeJourneyEntry({input,result:{overallScore:100,competencies:[],ats:{level:'HIGH'}}});assert.deepEqual(e,again);
 assert.equal(e.hurtingCount,h);assert.equal(e.sharpenCount,s);assert.equal(e.ats.displayLevel,ats);assert.equal(e.competencies.shown,comp);assert.equal(e.score,overallScore(cv,{route}).score);
 const f=runFramework(cv,{route,firms:input.profile.targetFirms});assert.deepEqual(e.lineGroups,f.lineGroups);assert.equal(e.lineCount,f.markedCount);assert.equal(e.mode,f.mode);assert.deepEqual(e.ats.checks,atsCheck(cv,{route}).checks);assert.deepEqual(e.competencies.rows.map(r=>r.status),competencyCheck(cv).rows.map(r=>r.status));
 assert(!('_all'in e));assert(!('flaggedLines'in e));assert(!('allFlaggedLines'in e));assert(!JSON.stringify(e).includes('applicationCriteria'));
 const html=journeyMarkup(e,'test');assert.match(html,/Your answer/);assert.match(html,/BUILT FROM YOUR CV/);assert.match(html,/data-locked-firm/);assert(!html.includes('Barclays in the news'));
 if(id==='pdf-james'){assert.equal(e.application.grade.score,6);assert.match(e.application.parts.proof,/At Patel & Co Accountants, I worked on bookkeeping/);}if(id==='cv-priya-markets')assert.match(e.application.parts.proof,/Warwick Trading Society/);if(id==='cv-tom-consulting')assert.equal(e.application.grade.score,8);
});
test('unsure has structure only and no invented route answer',()=>{const e=freeJourneyEntry({input:{cvText:fs.readFileSync('test/fixtures/pdf-james.txt','utf8'),profile:{targetSector:'General Finance'},quiz:{skipped:true}}});assert(e.application.unavailable);assert.match(journeyMarkup(e,'test'),/Pick a route/);});
test('all 39 accounting items default false and only an exact true can pass',()=>{const bank=JSON.parse(fs.readFileSync('data/interview-accounting.json'));assert.equal(bank.length,39);assert(bank.every(q=>q.approved===false));assert.deepEqual(approvedAccountingQuestions(),[]);assert.equal(approvedAccountingQuestions([{...bank[0],approved:true},{...bank[1],approved:'true'}]).length,1);const config=JSON.parse(fs.readFileSync('vercel.json'));assert(config.rewrites.some(r=>r.source==='/data/interview-accounting.json'&&r.destination==='/api/accounting-interviews'));});
test('free entry and generation have no knowledge lookup or AI scorer',()=>{const entry=fs.readFileSync('lib/framework-free-entry.mjs','utf8'),api=fs.readFileSync('api/analyse-mot.js','utf8');assert.doesNotMatch(entry,/knowledgeBlock|retrieveGuidance|assessAtsReadiness|journeyChecks|lineStorySummary|structuredWhy/);assert.doesNotMatch(api,/client\.messages|new Anthropic|assessAtsReadiness|knowledgeBlock|retrieveGuidance/);});


test('academics and six component maxima come from the CV and survive misleading profile fields',()=>{const cv=fs.readFileSync('test/fixtures/pdf-james.txt','utf8'),input={cvText:cv,profile:{targetSector:'Investment Banking / IBD'},quiz:{skipped:true}},e=freeJourneyEntry({input}),other=freeJourneyEntry({input:{...input,profile:{...input.profile,university:'University of Oxford',grade:'First'}}});assert.deepEqual(e.academics,other.academics);assert.deepEqual(e.scoreParts,other.scoreParts);assert.deepEqual(e.scorePartsMax,{academics:20,experience:20,lines:15,competencies:15,ats:15,tests:15});assert.equal(e.score,overallScore(cv,{route:input.profile.targetSector,tests:{skipped:true}}).score);const html=journeyMarkup(e,'test');for(const [key,label]of [['academics','Academics'],['experience','Industry experience'],['lines','Your lines'],['competencies','Competencies'],['ats','ATS'],['tests','Tests']])assert(html.includes(label+' '+e.scoreParts[key]+'/'+e.scorePartsMax[key]));});
