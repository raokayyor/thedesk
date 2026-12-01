import test from 'node:test';
import assert from 'node:assert/strict';
import {validateBriefing,loadBriefing,freeBriefing,briefingRoute,londonDay} from '../lib/daily-briefing.mjs';
import {briefingMarkup,bold} from '../briefing-view.mjs';
const fixture=()=>({date:'2026-12-01',generatedAt:'2026-12-01T08:17:00Z',headline:'A sourced market story',summary3:['First point','Second point','Third point'],roundup:Array.from({length:5},(_,i)=>({tag:i===4?'Deal':'Market',text:'A sourced fact.',sources:['https://example.com/source']})),deal:{name:'Buyer / Target',status:'announced',value:'Not stated',advisers:[],source:'https://example.com/source'},pitch:'A recent announced story caught my attention. '+Array(125).fill('analysis').join(' ')+'.',takeaway:{everyday:'The everyday impact.',nuance:'The interpretation in full.',divisions:[{division:'M&A',why:'A relevant explanation.'}]},routeAngles:{ib:'Banking angle',markets:'Markets angle',am:'Portfolio angle',big4:'Cash-and-share deals need careful due diligence.',consulting:'Consulting angle'},followUp:{q:'What is the risk?',a:'A specific risk.'},sources:[{title:'Company announcement',url:'https://example.com/source'}]});
test('current and stale valid briefings retain the date and enforce the schema',()=>{
 assert.equal(validateBriefing(fixture(),'2026-12-01').date,'2026-12-01');
 for(const mutate of [b=>delete b.pitch,b=>b.roundup.pop(),b=>b.pitch='Too short',b=>b.date='2026-12-02',b=>b.deal.status='rumour',b=>b.sources=[],b=>b.sources[0].url='javascript:alert(1)']){const b=fixture();mutate(b);assert.throws(()=>validateBriefing(b,'2026-12-01'));}
});
test('broken latest falls back to the previous valid dated briefing',async()=>{
 const b=fixture();b.date='2026-11-30';b.generatedAt='2026-11-30T08:17:00Z';
 const out=await loadBriefing({today:'2026-12-01',read:async key=>{if(key==='latest')return {...fixture(),pitch:undefined};if(key===b.date)return b;throw Error();}});
 assert.equal(out.date,b.date);assert(out.stale);
});
test('non-announced deals cannot appear in the interview pitch',()=>{
 const b=fixture();b.deal.status='speculation';b.pitch='Target '+b.pitch;assert.throws(()=>validateBriefing(b,'2026-12-01'),/unannounced/);
});
test('free response and rendered HTML withhold full pitch and follow-up',()=>{
 const b=fixture(),free=freeBriefing(b),wire=JSON.stringify(free),html=briefingMarkup(free,{route:'Accounting / Audit',id:'abc'});
 assert(!wire.includes(b.pitch));assert(!wire.includes(b.followUp.q));assert(!wire.includes(b.followUp.a));assert(!html.includes('analysis analysis'));assert.doesNotMatch(html,/Cash-and-share deals need careful due diligence/);assert.match(html,/The interpretation in full/);assert.doesNotMatch(html,/Your 60-second interview answer|briefing-blur/);
});
test('members see full pitch, follow-up, divisions and sources',()=>{
 const b={...fixture(),member:true},html=briefingMarkup(b,{route:'markets'});assert(html.includes(b.pitch));assert(html.includes(b.followUp.q));assert.match(html,/Markets angle/);assert.match(html,/data-division/);
});
test('route aliases and London dates are stable; fetched strings cannot inject HTML',()=>{
 assert.equal(briefingRoute('Big Four'),'big4');assert.equal(briefingRoute('Asset Management / Investing'),'am');assert.equal(londonDay(new Date('2026-07-01T23:30:00Z')),'2026-07-02');
 assert.equal(bold('**Rates** <script>alert(1)</script>'),'<b>Rates</b> &lt;script&gt;alert(1)&lt;/script&gt;');
});
