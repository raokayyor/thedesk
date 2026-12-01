import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {personaliseBriefing,briefingStudent} from '../lib/briefing-personal.mjs';import {briefingMarkup} from '../briefing-view.mjs';import {freeBriefing} from '../lib/daily-briefing.mjs';
const b={date:'2026-12-01',headline:'A sourced story',macro:'The broader economic context.',summary3:['One','Two','Three'],pitch:'The first sentence. The full member answer.',roundup:[{tag:'Markets',text:'One'},{tag:'Markets',text:'Two'},{tag:'Markets',text:'Three'},{tag:'Markets',text:'Four'},{tag:'Markets',text:'Five'}],takeaway:{nuance:'A complete interpretation.',divisions:[]},routeAngles:{ib:'Banking context',big4:'Audit context'},deal:{status:'announced'},sources:[],followUp:{q:'A member question',a:'A member answer'},firmMentions:[{firm:'J.P. Morgan',line:'An officially sourced adviser role.',source:'https://example.com/rns'}],concepts:[{keys:['ev/ebitda'],line:'An explained valuation concept.',source:'https://example.com/rns'}],sectors:[{sector:'retail',keys:['retail'],line:'The retail implication.'}]};
const cv=n=>readFileSync('test/fixtures/pdf-'+n+'.txt','utf8');
test('James gets only genuine firm, missed concept and CV-sector matches',()=>{
 const student=briefingStudent({input:{cvText:cv('james'),profile:{targetFirms:['Barclays','J.P. Morgan'],targetSector:'Investment Banking / IBD'},quiz:{missed:[{topic:'EV / EBITDA valuation'}]}}}),p=personaliseBriefing(b,student);
 assert.equal(p.greeting,'James, your 2 minutes for Tuesday');assert.equal(p.firm.label,"J.P. Morgan, one of your firms, is in today's news");assert.equal(p.concept.label,'You lost a mark on EV / EBITDA valuation. Here it is in a real deal');assert.match(p.cv.label,/retail.*Patel & Co/);assert.deepEqual(p.matched,['firm','concept','cv','route']);
});
test('Sophie is not assigned a different bank or a topic she did not miss',()=>{
 const p=personaliseBriefing(b,{firstName:'Sophie',firms:['PwC'],missedTopics:['Accruals'],cvText:cv('sophie'),route:'big4'});assert.equal(p.firm,null);assert.equal(p.concept,null);assert.equal(p.route.line,'Audit context');
 assert.equal(personaliseBriefing(b,{firms:['J']}).firm,null);
});
test('story prioritises the three personal cards and drops generic summary before cutting interpretation',()=>{
 const personal=personaliseBriefing(b,{firstName:'James',firms:['J.P. Morgan'],missedTopics:['EV / EBITDA valuation'],cvText:cv('james'),route:'ib'}),data={...freeBriefing(b),personal};
 const html=briefingMarkup(data,{story:true});assert(html.indexOf('personal-firm')<html.indexOf('personal-concept'));assert(html.indexOf('personal-concept')<html.indexOf('personal-cv'));assert(!html.includes('In 30 seconds'));assert(!html.includes('The big picture'));assert.match(html,/What this actually means/);assert.match(html,/A complete interpretation/);assert(!html.includes(b.followUp.a));
 const member=briefingMarkup({...b,personal,member:true});assert.match(member,/The big picture · macro/);assert.match(member,/The broader economic context/);
});
