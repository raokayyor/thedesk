import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {whatsNextStory} from '../lib/deadlines-story.mjs';
import {academicsCheck} from '../lib/cv-fault-framework.mjs';
import {checkProfile} from '../lib/cv-data-minimisation.mjs';
import {universityFromCv} from '../lib/free-result-teaser.mjs';
import {signupProfile} from '../lib/signup-profile.mjs';
import {buildCompetencyAnswer} from '../lib/competency-answer.mjs';
import {competencyStoryMarkup} from '../framework-story-cards.js';
import {freeJourneyEntry} from '../lib/free-journey.mjs';
test('old stored education and stacked CV headings use clean shared university identity',()=>{
 const cv=fs.readFileSync('test/stress/s30-aarav-stacked.txt','utf8');
 assert.equal(academicsCheck(cv).university,'University of Leeds');
 assert.equal(checkProfile(cv,{university:'University of Leeds Sept'}).university,'University of Leeds');
 assert.equal(universityFromCv(cv,{university:'University of Leeds September'}),'University of Leeds');
 assert.equal(signupProfile({name:'Aarav',university:'University of Leeds Sept | 2028',course:'Economics',year:'Final year',sectors:['Banking']}).university,'University of Leeds');
 const a=buildCompetencyAnswer(cv,'Accounting / Audit');
 assert.equal(a.parts.scene,'At Leeds University Trading & Investment Society (LUTIS), I worked as an equity research analyst.');
 const entry=freeJourneyEntry({input:{cvText:cv,profile:{targetSector:'Accounting / Audit'},quiz:{skipped:true}}});
 assert(!entry.teaser.line?.match(/^Participant$/));
});
test('no open target dates falls back only to confirmed future route programmes',()=>{
 const base={sector:'bb',area:'Investment banking',name:'Investment Banking Graduate',status:'open',deadlineConfirmed:true,closes:'2026-12-20',url:'https://example.com/apply'};
 const programmes=[{...base,firm:'A'},{...base,firm:'B'},{...base,firm:'C'},{...base,firm:'D'},{...base,firm:'Unverified',deadlineConfirmed:false},{...base,firm:'Expired',closes:'2026-11-01'},{...base,firm:'Wrong route',area:'Technology',name:'Software Graduate'}];
 const r=whatsNextStory({programmes},{route:'ib',firms:['No dates']},[],new Date('2026-12-02T12:00Z'));
 assert.equal(r.variant,'route-open-fallback');assert.deepEqual(r.rows.map(x=>x.firm),['A','B','C']);assert(r.rows.every(x=>x.closes==='2026-12-20'));assert(!r.tracker.includes('firms='));
 assert.equal(whatsNextStory({programmes:programmes.slice(4)},{route:'ib',firms:['No dates']},[],new Date('2026-12-02T12:00Z')).rows.length,0);
});
test('competency draft stays a draft and member affordance contains no price button',()=>{
 const cv=fs.readFileSync('test/stress/s28-b5-d.txt','utf8'),e=freeJourneyEntry({input:{cvText:cv,profile:{targetSector:'Investment Banking / IBD'},quiz:{skipped:true}}}),html=competencyStoryMarkup(e.competencyStory,e.competencyAnswer);
 assert(html.includes('Draft · not interview-ready'));assert(html.includes('Built from your line:'));assert(html.includes('Draft above'));assert(html.includes('5 more to build'));assert(!html.includes('£89'));assert(!html.includes('competency-answer-note'));assert(html.includes('data-locked-firm'));
});
