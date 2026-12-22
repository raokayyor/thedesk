import {currentCvText} from '../server/cv-verdict.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import vm from 'node:vm';import {createHash} from 'node:crypto';
import {preparationHubs} from '../server/preparation-hubs.mjs';
import {hubMarkup} from '../preparation-hubs.mjs';
import {freeDeskMarkup} from '../free-desk-view.mjs';
import {buildFreeDesk} from '../server/free-desk.mjs';
import {memberDeskMarkup} from '../member-desk-view.mjs';
import {buildMemberDesk} from '../server/member-desk.mjs';
import {applicationSet} from '../lib/member-applications.mjs';
import {applicationRoute} from '../application-route.mjs';
import {cvDial} from '../lib/desk-ready.mjs';import {overallScore} from '../lib/cv-fault-framework.mjs';
import '../desk-navigation-core.js';
const C=globalThis.DeskNavigationCore,now=new Date('2026-12-21T12:00:00Z'),cv=fs.readFileSync('test/real/cv-01-stacked-combined.txt','utf8');
test('empty hubs never imply a score or completion and expose all existing destinations',()=>{
 const m=preparationHubs({now});assert.equal(m.apply.length,5);assert.equal(m.interview.length,4);
 for(const row of [...m.apply,...m.interview]){assert.equal(row.value,null);assert.equal(row.line,'Not started');assert.equal(row.colour,'#e2ddd5');}
 assert.ok(hubMarkup(m).includes('0 of 5 checks green.'));assert.ok(hubMarkup(m,'interview').includes('0 of 4 green.'));assert.ok(hubMarkup(m,'interview').includes('30 or 60 minutes, booked by you'));assert.ok(!JSON.stringify(m).includes('cvText'));
});
test('real zero is red, both test disciplines required, own CV uses pinned dial',()=>{
 const attempt=(kind,data)=>({kind,data,createdAt:now.toISOString()});
 const m=preparationHubs({cv,route:'markets',now,attempts:[attempt('test',{numerical:{correct:0,total:5},commercial:{correct:4,total:5}}),attempt('desk-mark',{dial:'hirevue',score:8,outOf:10}),attempt('desk-mark',{dial:'technical',score:6,outOf:10})]});
 assert.equal(m.apply[0].value,cvDial(overallScore(cv,{route:'markets'})));assert.equal(m.apply[4].value,40);assert.equal(m.apply[4].band,'red');assert.equal(m.interview[0].band,'green');assert.equal(m.interview[2].band,'amber');assert.equal(m.interview[1].value,null);
 const one=preparationHubs({attempts:[attempt('test',{numerical:{correct:5,total:5}})],now});assert.equal(one.apply[4].band,'red');assert.ok(one.apply[4].line.includes('Commercial not started'));
});
test('saved completed answer parts feed the same builder readiness and guest content stays private',()=>{
 const route='markets',firm='Barclays',r=applicationRoute(firm,route),questions=applicationSet(cv,{firm,route:r}).questions;
 const states=questions.map(q=>({firm,route:r,theme:q.theme,parts:[{id:'part-1',text:'My own specific answer.'}]}));
 const m=preparationHubs({cv,route,firm,member:true,applicationStates:states,now});assert.equal(m.apply[2].band,'green');assert.equal(m.apply[2].line,questions.length+' of '+questions.length+' ready');
 assert.equal(preparationHubs({cv,route,firm,applicationStates:states,now}).apply[2].value,null);assert.ok(!JSON.stringify(m).includes('My own specific answer.'));
});
test('assessment centre uses dated saved exercise marks only',()=>{
 const m=preparationHubs({now,attempts:[{kind:'ac-group',createdAt:now.toISOString(),data:{feedback:{behaviours:[{score:3},{score:4}]}}}]});assert.equal(m.interview[3].value,88);assert.equal(m.interview[3].band,'green');
 assert.equal(preparationHubs({attempts:[{kind:'ac-group',data:{feedback:{overall:'Strong'}}}],now}).interview[3].value,null);
});
test('shared navigation classifies every hub and child consistently, including query-based CV page',()=>{
 assert.deepEqual(C.groups.map(g=>g.label),['Desk','Apply','Interview','Learn','More']);
 for(const file of ['apply','applications','competency-answers','cv-editor','format-check','deep-assessment','tests','your-lines'])assert.equal(C.groupFor('/'+file+'.html'),'apply');
 assert.equal(C.groupFor('/desk-section.html?view=cv'),'apply');
 for(const file of ['interview-hub','interview','interview-taster','hirevue','concept-interview','assessment-centre','firm-interview-guides','one-to-one'])assert.equal(C.groupFor('/'+file+'.html'),'interview');
 assert.equal(C.groupFor('/learn.html'),'learn');assert.equal(C.groupFor('/my.html'),'desk');assert.equal(C.groupFor('/community.html'),'more');
});
test('desk tabs and whole bar links lead to the same hubs on both tiers',()=>{
 for(const tab of ['applying','interview']){
  const free=freeDeskMarkup(buildFreeDesk({now}),{tab}),member=memberDeskMarkup({memberDesk:buildMemberDesk({now})},{tab,wide:true});
  for(const html of [free,member]){assert.ok(!html.includes('Open Apply →'));if(tab==='interview')assert.ok(html.includes('Open Interview →'));for(const label of ['Apply','Interview','Learn'])assert.ok(html.includes('>'+label+'</button>'));assert.ok(!html.includes('>Applying</button>'));}
  assert.equal((free.match(/<a class="fd-bar-row" href=/g)||[]).length,3);assert.ok(!free.includes('<div class="fd-bar-row">'));
 }
});
test('hub API scopes records to the owner and current CV without returning private text',async()=>{
 const queries=[],id='a'.repeat(48),hash=t=>createHash('sha256').update(t).digest('hex'),old={firm:'Barclays',route:'markets',theme:'whyFirm',parts:[{text:'A private saved answer.'}]};
 const records=[{kind:'application-parts',data:{...old,assessmentId:id,cvHash:'old-cv'}}];
 const context=vm.createContext({currentCvText,currentAccount:async()=>({id:'member1'}),entitlement:async()=>({active:true}),owner:()=>null,latestOwnedCheck:async()=>({id,owner_hash:'owner',input:{cvText:cv,profile:{targetFirms:['Barclays'],targetSector:'markets'}}}),latestCv:async()=>({text:cv}),ownerItemScope:async()=>'',hash,preparationHubs,sql:()=>({query:async(q,params)=>{queries.push({q,params});return records;}}),apiFailure:res=>res.status(500).json({error:'Failed'})});
 const source=fs.readFileSync('api/preparation-hubs.js','utf8').replace(/^import .*;\r?\n/gm,'').replace('export default async function handler','async function handler');vm.runInContext(source,context);
 const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v;},status(n){this.statusCode=n;return this;},json(v){this.body=v;return this;},end(){return this;}};
 await context.handler({method:'GET'},res);assert.equal(res.statusCode,200);assert.equal(queries[0].params[0],'account:member1');assert.equal(queries[0].params[2],'');assert.ok(queries[0].q.includes('principal=$1'));assert.equal(res.headers['Cache-Control'],'private, no-store');assert.ok(!JSON.stringify(res.body).includes('A private saved answer.'));assert.ok(!JSON.stringify(res.body).includes(cv.slice(0,80)));
 const before=queries.length;await context.handler({method:'POST'},res);assert.equal(res.statusCode,405);assert.equal(queries.length,before);
});
