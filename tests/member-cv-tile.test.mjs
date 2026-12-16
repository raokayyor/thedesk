import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {memberCvTileMarkup} from '../result-band-ui.js';
import {paidPhoneDesk,nextPhoneAction} from '../phone-desk.js';
import {toneForCv} from '../server/result-tone.mjs';

const cv=fs.readFileSync('test/real/cv-01-stacked-combined.txt','utf8');
const engineTone=toneForCv(cv,{route:'markets',tests:{numerical:3,commercial:4},assessmentId:'a'.repeat(48),member:true});

test('one visible CV tile contains the score, brief and action, with all detail closed',()=>{
 const t={...engineTone,headline:'A good CV with nothing holding it back. Sharpen it to pass 75.',sharpen:true};
 const d={cvTone:t,report:{assessmentId:t.assessmentId,url:'/report'},deep:{status:'complete'}};
 const html=memberCvTileMarkup(d,nextPhoneAction(d)),split=html.indexOf('<details'),visible=html.slice(0,split),detail=html.slice(split);
 assert.match(visible,/A good CV with nothing holding it back\./);
 assert.ok(!visible.includes('Sharpen it to pass 75'));
 assert.match(visible,/member-cv-score/);
 assert.equal((visible.match(/class="btn /g)||[]).length,1);
 assert.match(detail,/^<details class="member-cv-breakdown"><summary>CV breakdown<\/summary>/);
 for(const section of ['Sharpen it to pass 75','cv-target-track','cv-tone-lines','cv-next-three','cv-strengths','cv-last-points','cv-beyond','View report','See all your lines'])assert.ok(detail.includes(section),section);
 for(const section of ['cv-tone-lines','cv-next-three','cv-strengths','cv-last-points','cv-beyond'])assert.equal((html.match(new RegExp('class="'+section+'"','g'))||[]).length,1,section);
});

test('phone uses the same compact tile and keeps the rest of the member home',()=>{
 const d={cvTone:engineTone,readiness:{score:engineTone.score},deep:{status:'pending'},report:{assessmentId:engineTone.assessmentId,url:'/report'}};
 const tile=memberCvTileMarkup(d,nextPhoneAction(d)),html=paidPhoneDesk(d,{news:'NEWS',live:'LIVE',panel:'PANEL',tools:'TOOLS'});
 assert.ok(html.startsWith('<div class="paid-phone-desk">'+tile));
 assert.equal((html.match(/class="card member-cv-tile/g)||[]).length,1);
 for(const retained of ['phone-interview','memberDailySlot','dashboardLearn','NEWS','LIVE','PANEL','TOOLS','community.html'])assert.ok(html.includes(retained),retained);
 assert.ok(tile.indexOf('Continue my deep assessment')<tile.indexOf('<details'));
});

test('score zero is visible and report links stay inside the closed breakdown',()=>{
 const html=memberCvTileMarkup({readiness:{score:0},report:{assessmentId:'zero',url:'/report?x=1&y=2'}},{href:'/assessment-start.html',button:'Continue →'});
 assert.match(html,/CV score 0 out of 100/);
 assert.ok(html.indexOf('View report')>html.indexOf('<details'));
 assert.ok(html.includes('/report?x=1&amp;y=2'));
});

test('desktop uses the shared tile and puts review onboarding inside its breakdown',()=>{
 const html=fs.readFileSync('my.html','utf8');
 assert.match(html,/if\(D.member&&D.cvTone\)scoreCard=window.cvBandUi.memberCvTileMarkup/);
 assert.match(html,/extraDetails:D.reviewNudge\?memberOnboardingCard\(\):''/);
 assert.ok(!html.includes('${humanNext}'));
 assert.ok(html.includes('${!D.member&&D.cvTone?.sharpen?'));
});
