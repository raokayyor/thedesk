import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {buildFreeDesk} from '../server/free-desk.mjs';
import {buildMemberDesk} from '../server/member-desk.mjs';
import {preparationHubs} from '../server/preparation-hubs.mjs';
import {currentCvText} from '../server/cv-verdict.mjs';
import {freeDeskMarkup} from '../free-desk-view.mjs';
import {memberDeskMarkup} from '../member-desk-view.mjs';
import {hubMarkup} from '../preparation-hubs.mjs';
import {cachedDeskSummary,invalidateDeskSummaries} from '../server/desk-summary-cache.mjs';
const now=new Date('2026-12-21T12:00:00Z'),cv=fs.readFileSync('test/real/cv-01-stacked-combined.txt','utf8');
test('one CV verdict and RAG evidence across free/member desk and Apply hub',()=>{
 const free=buildFreeDesk({cvText:cv,route:'markets',now}),member=buildMemberDesk({cvText:cv,route:'markets',now}),hub=preparationHubs({cv,route:'markets',now});
 for(const key of ['value','band','colour','line'])assert.equal(free.cvVerdict[key],hub.apply[0][key]);
 assert.deepEqual(member.cvVerdict,free.cvVerdict);assert.equal(free.applying.parts[0].value,hub.apply[0].value);
 assert.ok(freeDeskMarkup(free).includes(free.cvVerdict.line));assert.ok(freeDeskMarkup(free).includes('class="fd-bar-row" href="/desk-section.html?view=cv"'));assert.ok(hubMarkup(hub).includes(free.cvVerdict.line));
 assert.equal(currentCvText({source:'upload',text:'raw'},{input:{scoredText:'reviewed',cvText:'raw'}}),'reviewed');assert.equal(currentCvText({source:'saved',text:'edited'},{input:{scoredText:'reviewed'}}),'edited');
});
test('pending or failed state never offers the wrong start button or displays a saved score',()=>{
 const data=buildFreeDesk({cvText:cv,route:'markets',now});for(const state of [{loading:true},{error:true}]){const html=freeDeskMarkup(data,state);assert.ok(!html.includes('class="fd-primary"'));assert.ok(!html.includes('See your '+data.fixCount+' CV'));assert.ok(html.includes('--fd-value:0'));assert.ok(!html.includes('Next:'));assert.ok(html.includes('aria-disabled="true"'));assert.ok(!html.includes('KAYYOR'));}
});
test('Next suggests only an unstarted free test, treating zero as started',()=>{
 const make=(numerical,commercial)=>buildFreeDesk({cvText:cv,now,attempts:[{kind:'test',createdAt:now.toISOString(),data:{numerical:numerical===null?undefined:{correct:numerical,total:5},commercial:commercial===null?undefined:{correct:commercial,total:5}}}]});
 assert.ok(freeDeskMarkup(make(null,null)).includes('Next: a free numerical test'));
 const next=freeDeskMarkup(make(0,null));assert.ok(next.includes('Next: a free commercial question'));assert.ok(!next.includes('Next: a free numerical test'));
 assert.ok(!freeDeskMarkup(make(0,0)).includes('Next:'));
});
test('both desk tiers use HireVue, General, Technical in hub order',()=>{
 const free=freeDeskMarkup(buildFreeDesk({now}),{tab:'interview'}),member=memberDeskMarkup({memberDesk:buildMemberDesk({now})},{tab:'interview',desktop:true,wide:true});
 for(const html of [free,member]){const labels=[...html.matchAll(/<strong>(HireVue|General|Technical)<\/strong>/g)].map(m=>m[1]);assert.deepEqual(labels,['HireVue','General','Technical']);assert.ok(!html.includes('Questions</strong>'));}
 assert.deepEqual(preparationHubs().interview.map(r=>r.label),['HireVue','General','Technical','Assessment centre']);
});
test('summary cache isolates users, scope and mode, coalesces reads, invalidates writes and retries failures',async()=>{
 invalidateDeskSummaries();let count=0;const load=async()=>({version:++count});
 const [a,b]=await Promise.all([cachedDeskSummary('user:a:scope1:free',load),cachedDeskSummary('user:a:scope1:free',load)]);assert.equal(count,1);assert.deepEqual(a.value,b.value);assert.equal(b.hit,true);
 await cachedDeskSummary('user:b:scope1:free',load);await cachedDeskSummary('user:a:scope2:free',load);await cachedDeskSummary('user:a:scope1:member',load);assert.equal(count,4);
 invalidateDeskSummaries();assert.equal((await cachedDeskSummary('user:a:scope1:free',load)).hit,false);
 await assert.rejects(cachedDeskSummary('failed',async()=>{throw Error('offline')}));assert.equal((await cachedDeskSummary('failed',load)).hit,false);
 await cachedDeskSummary('expiry',load,{now:0});assert.equal((await cachedDeskSummary('expiry',load,{now:15001})).hit,false);
});
test('free navigation keeps mode on all hub links without changing member links or purchases',()=>{
 function mode(search){const doc={addEventListener(){},querySelectorAll(){return []}};const c=vm.createContext({window:{},document:doc,location:{search,origin:'https://desk.invalid',href:'https://desk.invalid/my.html'+search},URL,URLSearchParams});vm.runInContext(fs.readFileSync('desk-mode.js','utf8'),c);return c.window.DeskMode;}
 const free=mode('?explore=1');for(const path of ['/my.html','/apply.html','/interview-hub.html','/learn.html'])assert.ok(free.href(path).includes('explore=1'));
 assert.equal(free.href('/signup.html?plan=member'),'/signup.html?plan=member');assert.equal(mode('').href('/apply.html'),'/apply.html');const signed=mode('');signed.update({member:false});assert.equal(signed.href('/learn.html'),'/learn.html?explore=1');
 const data=preparationHubs({member:false});assert.ok(hubMarkup(data).includes('explore=1'));assert.ok(!hubMarkup(preparationHubs({member:true})).includes('explore=1'));
});

test('summary authenticates each read, isolates preview from membership, and returns no CV or heavy member rows in free mode',async()=>{
 invalidateDeskSummaries();let user='a',active=true,authReads=0,accessReads=0;const queries=[];
 const row={id:'a'.repeat(48),owner_hash:'owned',input:{cvText:cv,profile:{targetSector:'markets'}}};
 const c=vm.createContext({process:{env:{}},URL,performance,readFile:async()=>JSON.stringify({programmes:[]}),currentAccount:async()=>{authReads++;return {id:user,first_name:user};},owner:()=>null,entitlement:async()=>{accessReads++;return {active};},latestOwnedCheck:async()=>row,latestAssessment:async()=>row,latestCv:async()=>({source:'saved',text:cv}),currentCvText,checkUrl:id=>'/result-final-design.html?id='+id,hash:value=>'scoped:'+value,initResultEvents:async()=>{},sql:()=>({query:async(q,args)=>{queries.push({q,args});return q.includes('desk_value_items')?[{kind:'application',data:{firm:'Private firm',stage:'Interview'}}]:[];}}),exploreDesk:async()=>({member:false,signedIn:false,profile:{},applications:[]}),cachedDeskSummary,buildFreeDesk,buildMemberDesk});
 const source=fs.readFileSync('server/desk-home-summary.mjs','utf8').replace(/^import .*;\r?\n/gm,'').replaceAll('import.meta.url',JSON.stringify('https://desk.invalid/server/desk-home-summary.mjs')).replace('export async function deskHomeSummary','async function deskHomeSummary');vm.runInContext(source,c);
 const call=async(query={})=>{let body;const headers={};await c.deskHomeSummary({method:'GET',query},{setHeader(k,v){headers[k]=v;},json(value){body=value;}});return {body,headers};};
 assert.equal((await call()).body.member,true);assert.equal((await call()).headers['X-Desk-Summary-Cache'],'hit');assert.equal(authReads,2);assert.equal(accessReads,2);
 const preview=await call({explore:'1'});assert.equal(preview.body.member,false);assert.equal(preview.body.memberDesk,undefined);assert.equal(preview.body.applications.length,0);assert.ok(!JSON.stringify(preview.body).includes('Private firm'));assert.ok(!JSON.stringify(preview.body).includes(cv.slice(0,80)));
 user='b';assert.equal((await call()).headers['X-Desk-Summary-Cache'],'miss');assert.ok(queries.some(q=>q.args?.[0]==='account:b'));
 active=false;assert.equal((await call()).body.member,false);assert.equal(accessReads,4);
});
