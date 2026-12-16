import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {toneForCv} from '../server/result-tone.mjs';
import {cvOverviewMarkup,renderCvOverview} from '../cv-overview.js';
import '../lib/tool-links.mjs';
import '../desk-navigation-core.js';
const d={member:true,signedIn:true,profile:{name:'Alex'},report:{assessmentId:'abc',url:'/fullcycle.html?id=abc'},deep:{status:'draft'},cvTone:{...toneForCv(fs.readFileSync('test/real/cv-01-stacked-combined.txt','utf8'),{route:'markets',member:true,assessmentId:'abc'}),score:62,headline:'Your CV needs more evidence.'}};
const model={progress:{score:64,linesDone:2,linesTotal:5,slotsDone:1,slotsTotal:3},session:{cv:'Alex\nEducation\nA & B <script>not markup</script>'},tone:{headline:'Your CV needs more evidence.'},token:'owner-scoped-token',consent:true};

test('CV overview shows real saved progress, downloads and both existing destinations',()=>{
 const html=cvOverviewMarkup(d,model);
 for(const text of ['64<small>/100','2 of 5','1 of 3','value="2" max="5"','Download Word','Download PDF','Your lines','Your CV &amp; assessment','/your-lines.html?id=abc','/cv.html?mode=deep','/fullcycle.html?id=abc','/deep-assessment.html?id=abc'])assert.ok(html.includes(text),text);
 assert.ok(html.includes('&lt;script&gt;not markup&lt;/script&gt;'));
 assert.ok(!html.includes(model.token));
 assert.match(html,/<details class="cv-overview-document"><summary>View current CV/);
 assert.ok(!html.includes('<details open'));
});

test('empty, free and completed states do not invent progress or expose member downloads',()=>{
 const empty=cvOverviewMarkup({profile:{},signedIn:true,member:true});assert.match(empty,/No CV uploaded yet/);assert.match(empty,/Start my assessment/);assert.ok(!empty.includes('data-cv-download'));
 const free=cvOverviewMarkup({...d,member:false});assert.ok(!free.includes('data-cv-download'));assert.match(free,/Open assessment/);
 const done=cvOverviewMarkup({...d,deep:{status:'complete'}},model);assert.match(done,/Assessment complete/);assert.ok(!done.includes('Continue my assessment'));
});

test('sidebar CV opens the overview while child links retain lines and CV review',()=>{
 assert.ok(fs.readFileSync('desk-nav.js','utf8').includes("g.id==='cv'?'/desk-section.html?view=cv'"));
 assert.ok(fs.readFileSync('desk-section.js','utf8').includes("if(view==='cv')"));
 const C=globalThis.DeskNavigationCore;assert.equal(C.href('lines',d),'/your-lines.html');assert.equal(C.href('cv',d),'/cv.html?mode=deep');
 for(const p of ['/cv.html','/cv-tailor.html','/cv-builder.html'])assert.equal(C.groupFor(p),'cv');
});

test('overview downloads the same current CV through the existing authenticated export',async()=>{
 const saved={document:globalThis.document,fetch:globalThis.fetch,create:URL.createObjectURL,revoke:URL.revokeObjectURL};
 const status={},buttons=['docx','pdf'].map(format=>({dataset:{cvDownload:format}})),calls=[],downloads=[];
 const root={isConnected:true,innerHTML:'',querySelector:()=>status,querySelectorAll:()=>buttons};
 globalThis.document={title:'',querySelector:()=>true,createElement:()=>({click(){downloads.push(this.download);}})};
 globalThis.fetch=async(url,options)=>{calls.push({url,options});return options.method==='POST'?{ok:true,blob:async()=>new Blob(['document'])}:{ok:true,json:async()=>model};};
 URL.createObjectURL=()=> 'blob:test';URL.revokeObjectURL=()=>{};
 try{
  await renderCvOverview(root,d);assert.equal(calls[0].url,'/api/cv-fix');assert.equal(calls[0].options.cache,'no-store');
  for(const button of buttons)await button.onclick();
  assert.deepEqual(calls.slice(1).map(c=>JSON.parse(c.options.body)),['docx','pdf'].map(format=>({action:'export',token:model.token,format})));
  assert.deepEqual(downloads,['My-CV.docx','My-CV.pdf']);assert.ok(buttons.every(b=>b.disabled===false));
 }finally{globalThis.document=saved.document;globalThis.fetch=saved.fetch;URL.createObjectURL=saved.create;URL.revokeObjectURL=saved.revoke;}
});
