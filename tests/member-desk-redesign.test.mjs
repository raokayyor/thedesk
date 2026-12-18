import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildMemberDesk, datedAttempts, stageFor, deskApplications} from '../server/member-desk.mjs';
import {memberDeskMarkup} from '../member-desk-view.mjs';
import {cvDial, practiceDial} from '../lib/desk-ready.mjs';
import {overallScore} from '../lib/cv-fault-framework.mjs';
const now=new Date('2026-12-18T12:00:00Z');
const row=(kind,data,at=now.toISOString())=>({kind,data,createdAt:at});
test('stage follows any active interview application without mutating tracker',()=>{
  for(const stage of ['Video interview','Interview','Assessment centre','Superday'])assert.equal(stageFor([{stage:'Applied'},{stage}]),'interview');
  assert.equal(stageFor([{stage:'Offer'},{stage:'Online tests'}]),'applying');
});
test('unattempted dials stay null, attempted zero stays zero',()=>{
  const empty=buildMemberDesk({now});assert.equal(empty.dials.cv,null);assert.equal(empty.dials.technical,null);
  const m=buildMemberDesk({now,attempts:[row('desk-mark',{dial:'technical',score:0,outOf:5})]});assert.equal(m.dials.technical,0);
  const html=memberDeskMarkup({memberDesk:empty});assert.match(html,/Not started/);assert.ok(!html.includes('NaN'));
});
test('dated engine scores are normalized by their own scale',()=>{
  const a=datedAttempts([row('test',{numerical:{correct:8,total:10},commercial:{correct:3,total:5}}),row('desk-mark',{dial:'interview',score:7,outOf:10}),row('desk-mark',{dial:'technical',score:4,outOf:5}),row('interview',{kind:'technical',feedback:{overall:61}})]);
  assert.equal(a.numeracy[0].score,80);assert.equal(a.commercial[0].score,60);assert.equal(a.general[0].score,70);assert.deepEqual(a.technical.map(x=>x.score),[80,61]);
});
test('undated, invalid and unrelated marks never fabricate evidence',()=>{
  const a=datedAttempts([{kind:'desk-mark',data:{dial:'technical',score:4,outOf:5}},row('desk-mark',{dial:'cv',score:5,outOf:5}),row('interview',{feedback:{overall:100}})]);
  assert.equal(a.technical.length,0);assert.equal(a.general.length,0);
});
test('older attempts fade through the exact engine',()=>{
  const attempts=[row('desk-mark',{dial:'technical',score:5,outOf:5},'2026-10-01T00:00:00Z')];
  const m=buildMemberDesk({attempts,now});assert.equal(m.dials.technical,50);assert.equal(m.dials.technical,practiceDial(datedAttempts(attempts).technical,now));
});
test('CV dial is the engine CV-only dial, not the overall assessment score',()=>{
  const cvText=fs.readFileSync('test/real/cv-01-stacked-combined.txt','utf8');
  const m=buildMemberDesk({cvText,route:'markets',now});assert.equal(m.dials.cv,cvDial(overallScore(cvText,{route:'markets'})));
});
test('only real open tracked deadlines, next three in order',()=>{
  const a=deskApplications([{firm:'Past',deadline:'2026-12-17'},{firm:'Closed',stage:'Unsuccessful',deadline:'2026-12-19'},{firm:'Rolling',rolling:true},{firm:'Later',deadline:'2027-01-01'},{firm:'Soon',deadline:'2026-12-20'},{firm:'Today',deadline:'2026-12-18'},{firm:'Fourth',deadline:'2027-02-01'}],now);
  assert.deepEqual(a.deadlines.map(x=>x.firm),['Today','Soon','Later']);assert.equal(a.deadlines[0].days,0);
});
test('tab previews keep both engine stages and learning has no score',()=>{
  const m=buildMemberDesk({now,applications:[{stage:'Interview',firm:'Example'}]});
  const original=JSON.stringify(m);const html=memberDeskMarkup({memberDesk:m},{tab:'learning'});
  for(const text of ['From the desk','Firm packs','Concepts explained','Commercial check'])assert.ok(html.includes(text));
  assert.ok(!html.includes('md-score-ring'));assert.ok(!html.includes('md-desktop-cards'));assert.equal(JSON.stringify(m),original);
  const interview=memberDeskMarkup({memberDesk:m},{tab:'interview',firstVisit:true});assert.ok(interview.includes('New stage, new score.'));assert.ok(interview.includes('Waiting'));
});
test('unsafe tracker text is escaped and interview tools remain accessible',()=>{
  const m=buildMemberDesk({now,applications:[{firm:'<script>bad</script>',stage:'Interview',deadline:'2026-12-19'}]});
  const html=memberDeskMarkup({memberDesk:m},{tab:'interview',desktop:true});assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));assert.ok(html.includes('/interview-questions.html'));assert.ok(html.includes('Build my own'));assert.ok(!html.includes('QUESTION OF THE DAY'));
});

test('HireVue marks stay separate from general answers and commercial tests',()=>{
 const a=datedAttempts([row('desk-mark',{dial:'hirevue',score:8,outOf:10}),row('desk-mark',{dial:'interview',score:6,outOf:10}),row('interview',{kind:'motivation',feedback:{overall:72}}),row('interview',{kind:'commercial',feedback:{overall:81}}),row('interview',{kind:'competency',format:'hirevue',feedback:{overall:90}}),row('test',{commercial:{correct:5,total:5}})]);
 assert.deepEqual(a.hirevue.map(x=>x.score),[80,90]);assert.deepEqual(a.general.map(x=>x.score),[60,72,81]);assert.deepEqual(a.commercial.map(x=>x.score),[100]);
 const m=buildMemberDesk({now,attempts:[row('desk-mark',{dial:'hirevue',score:8,outOf:10}),row('desk-mark',{dial:'general',score:6,outOf:10})]});
 assert.deepEqual(m.interview.parts.map(p=>p.label),['HireVue','Technical','General']);assert.equal(m.dials.hirevue,80);assert.equal(m.dials.general,60);
});
test('readiness uses upstream labels and colours with no duplicate inner header or removed task rows',()=>{
 const m=buildMemberDesk({now});
 for(const tab of ['applying','interview']){const h=memberDeskMarkup({memberDesk:m},{tab});assert.ok(h.includes(tab==='interview'?'Interview readiness':'Application readiness'));assert.ok(h.includes(m[tab].colour));assert.ok(!h.includes('md-title'));assert.ok(!h.includes('Record one practice answer'));assert.ok(!h.includes('10-minute numeracy drill'));assert.ok(tab!=='applying'||h.includes('Competency answers'));}
});

test('next CV action uses the selected owned line and direct fixer link, with useful empty states',()=>{
 const id='a'.repeat(48),hash='b'.repeat(64),m=buildMemberDesk({assessmentId:id,now});assert.equal(m.assessmentId,id);
 const cvLines={member:true,assessmentId:id,focus:[{locked:false,lineHash:hash,text:'Prepared monthly revenue reports.',why:'Add the result of your work.',tier:'sharpen'}]};
 const html=memberDeskMarkup({memberDesk:m},{tab:'applying',desktop:true,wide:true,cvLines});assert.ok(html.includes('Prepared monthly revenue reports.'));assert.ok(html.includes('Add the result of your work.'));assert.ok(html.includes('/deep-assessment.html?id='+id+'&amp;line='+hash));assert.ok(html.includes('Improve this line'));
 const done=memberDeskMarkup({memberDesk:m},{tab:'applying',wide:true,cvLines:{...cvLines,focus:[]}});assert.ok(done.includes('No priority lines left'));
 const fresh=memberDeskMarkup({memberDesk:m},{tab:'applying',wide:true});assert.ok(fresh.includes('<h3>Your CV</h3>'));assert.ok(fresh.includes('Upload your CV'));assert.ok(!fresh.includes('Start fixing'));
});
