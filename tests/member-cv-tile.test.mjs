import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {memberCvTileMarkup} from '../result-band-ui.js';
import {paidPhoneDesk,nextPhoneAction} from '../phone-desk.js';
import {toneForCv} from '../server/result-tone.mjs';
import {cvOverviewMarkup} from '../cv-overview.js';

const cv=fs.readFileSync('test/real/cv-01-stacked-combined.txt','utf8');
const engineTone=toneForCv(cv,{route:'markets',tests:{numerical:3,commercial:4},assessmentId:'a'.repeat(48),member:true});

test('home links to the CV overview and the full breakdown is displayed there',()=>{
 const t={...engineTone,headline:'A good CV with nothing holding it back. Sharpen it to pass 75.',sharpen:true};
 const d={member:true,cvTone:t,report:{assessmentId:t.assessmentId,url:'/report'},deep:{status:'complete'}};
 const html=memberCvTileMarkup(d,nextPhoneAction(d)),visible=html,detail=cvOverviewMarkup(d);
 assert.match(visible,/A good CV with nothing holding it back\./);
 assert.ok(!visible.includes('Sharpen it to pass 75'));
 assert.match(visible,/member-cv-score/);
 assert.equal((visible.match(/class="btn /g)||[]).length,1);
 assert.ok(!html.includes('<details'));
 assert.match(html,/href="\/desk-section.html\?view=cv">Go to my CV →<\/a>/);
 assert.ok(!html.includes('CV breakdown'));
 assert.match(detail,/cv-overview-breakdown"><h2>CV breakdown<\/h2>/);
 for(const section of ['Sharpen it to pass 75','cv-target-track','cv-tone-lines','cv-next-three','cv-strengths','cv-last-points','cv-beyond','View report','See all your lines'])assert.ok(detail.includes(section),section);
 for(const section of ['cv-tone-lines','cv-next-three','cv-strengths','cv-last-points','cv-beyond']){assert.ok(!html.includes(section));assert.equal((detail.match(new RegExp('class="'+section+'"','g'))||[]).length,1,section);}
});

test('phone uses the same compact tile and keeps the rest of the member home',()=>{
 const d={cvTone:engineTone,readiness:{score:engineTone.score},deep:{status:'pending'},report:{assessmentId:engineTone.assessmentId,url:'/report'}};
 const tile=memberCvTileMarkup(d,nextPhoneAction(d)),html=paidPhoneDesk(d,{news:'NEWS',live:'LIVE',panel:'PANEL',tools:'TOOLS'});
 assert.ok(html.startsWith('<div class="paid-phone-desk">'+tile));
 assert.equal((html.match(/class="card member-cv-tile/g)||[]).length,1);
 for(const retained of ['phone-interview','memberDailySlot','dashboardLearn','NEWS','LIVE','PANEL','TOOLS','community.html'])assert.ok(html.includes(retained),retained);
 assert.ok(tile.includes('Continue my deep assessment'));
 assert.ok(tile.includes('Go to my CV'));
});

test('score zero is visible and home goes to the CV overview',()=>{
 const html=memberCvTileMarkup({readiness:{score:0},report:{assessmentId:'zero',url:'/report?x=1&y=2'}},{href:'/assessment-start.html',button:'Continue →'});
 assert.match(html,/CV score 0 out of 100/);
 assert.ok(!html.includes('View report'));
 assert.ok(html.includes('/desk-section.html?view=cv'));
});

test('desktop uses the shared tile without an inline breakdown',()=>{
 const html=fs.readFileSync('my.html','utf8');
 assert.match(html,/if\(D.member&&D.cvTone\)scoreCard=window.cvBandUi.memberCvTileMarkup/);
 assert.ok(!html.includes('extraDetails:D.reviewNudge'));
 assert.ok(!html.includes('${humanNext}'));
 assert.ok(html.includes('${!D.member&&D.cvTone?.sharpen?'));
});
