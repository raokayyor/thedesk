import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lineStorySummary} from '../lib/line-story-summary.mjs';
import {lineFixQuestions,runFramework} from '../lib/cv-fault-framework.mjs';
import {freeJourneyEntry} from '../lib/free-journey.mjs';
import {linesStoryMarkup} from '../lines-story.js';
test('groups preserve every non-ready count, max three rows, stable order, no hidden text',()=>{
 const allFlaggedLines=[...Array.from({length:3},()=>({role:'Finance Intern | Harrison & Co',section:'internship',tier:'hurting',text:'PRIVATE line',why:'PRIVATE reason',fix:'PRIVATE fix'})),...Array.from({length:2},()=>({role:'Sales Assistant | Next Retail',section:'experience',tier:'sharpen'})),{section:'skills',tier:'sharpen'},{section:'positions',tier:'hurting'},{role:'Tutor | Employer',section:'experience',tier:'sharpen'},{section:'skills',tier:'ready'}];
 const summary=lineStorySummary({allFlaggedLines});
 assert.equal(summary.lineGroups.length,3);assert.deepEqual(summary.lineGroups.map(g=>g.count),[3,2,3]);assert.equal(summary.hurtingCount,4);assert.equal(summary.sharpenCount,4);assert.equal(summary.lineGroups[2].worst,'hurting');assert.doesNotMatch(JSON.stringify(summary),/PRIVATE/);assert.deepEqual(summary,lineStorySummary({allFlaggedLines}));
});
test('questions template-fill the opened line only',()=>{assert.deepEqual(lineFixQuestions({text:'Responsible for filing and admin',faults:['duty_not_achievement']}),['What did filing and admin actually involve?','Who relied on it?','What changed because you did it?']);});
test('a separate dates row preserves the work role and employer',()=>{
 const cv='James Patel\nEXPERIENCE\nOperations Intern | Harrison & Co\nJune 2024 – August 2024\n- Helped the operations team with reporting and administrative tasks.\n- Responsible for filing and admin';
 const f=runFramework(cv);const summary=lineStorySummary(f);
 assert.equal(summary.lineGroups[0].role,'Operations Intern');assert.equal(summary.lineGroups[0].org,'Harrison & Co');assert.match(f.teaserLine.label,/Harrison/);assert.equal(lineFixQuestions(f.allFlaggedLines.find(l=>l.text.includes('reporting')))[0],'What did reporting and administrative tasks actually involve?');
});
for(const name of ['james','sophie','hannah'])test(name+' payload counts reconcile and hidden line text stays out of groups',()=>{
 const cv=readFileSync(new URL('../test/fixtures/pdf-'+name+'.txt',import.meta.url),'utf8');const profile={targetSector:'Investment Banking / IBD',targetFirms:['Barclays']};
 const e=freeJourneyEntry({input:{cvText:cv,profile,quiz:{skipped:true}},result:{overallScore:45}});
 assert.equal(e.lineGroups.reduce((n,g)=>n+g.count,0),e.lineCount);assert.equal(e.hurtingCount+e.sharpenCount,e.lineCount);assert(e.lineGroups.length<=3);assert.equal(e.teaser.questions.length,3);
 const f=runFramework(cv,{route:profile.targetSector,firms:profile.targetFirms});const markup=linesStoryMarkup(e);
 for(const line of f.allFlaggedLines)if(line.text!==e.teaser.text){assert(!JSON.stringify(e.lineGroups).includes(line.text));assert(!markup.includes(line.text));}
 assert.doesNotMatch(markup,/cv-practitioner|headline-reason|undefined/);
});
