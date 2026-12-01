import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {freeBarclaysCribWin,freeBarclaysCrib} from '../lib/free-barclays-crib.mjs';
import {trialContext,trialWin} from '../lib/trial-content.mjs';
import {freeDocumentPreview} from '../lib/document-preview.mjs';import {documentMarkup} from '../lib/document-markup.mjs';
import {cribPdf} from '../lib/crib-pdf.mjs';import {PDFDocument} from 'pdf-lib';import {parseCv} from '../lib/cv-fault-framework.mjs';
const ctx=name=>({cv:readFileSync(new URL('../test/fixtures/pdf-'+name+'.txt',import.meta.url),'utf8'),sample:false,isGuest:true,profile:{name:name[0].toUpperCase()+name.slice(1),targetFirm:'Goldman Sachs',targetSector:'Investment Banking / IBD'},row:{id:'a'.repeat(48),input:{}}});
test('own full Barclays sheet is free regardless of chosen target, with all six sections and its own download',()=>{
 const c=ctx('james'),win=trialWin(c,'crib',{firm:'Barclays'}),doc=win.document,html=documentMarkup(freeDocumentPreview(win,'crib').document,{sample:false,tool:'crib',upgrade:'/membership-start.html'});
 assert.equal(trialContext(c,'crib').trialFirm,'Barclays');assert.equal(doc.sections.length,6);assert.ok(doc.sections.every(s=>!s.locked));assert.match(html,/Download PDF/);assert.doesNotMatch(html,/sample-blur|Amelia|Redcliffe|Goldman/);assert.match(doc.downloadUrl,/assessmentId=a{48}/);assert.throws(()=>trialWin(c,'crib',{firm:'J.P. Morgan'}),e=>e.status===403);
});
test('personal stories are spans of the framework-parsed CV, not invented facts or broken PDF headings',()=>{
 for(const name of ['james','sophie','hannah']){const c=ctx(name),doc=freeBarclaysCrib(c),parsed=parseCv(c.cv);for(const story of doc.sections[1].stories||[]){assert.ok(parsed.text.includes(story.text.replace(/…$/,'')));assert.notEqual(story.title,'and hospitality');}assert.doesNotMatch(JSON.stringify(doc),/Sample · Amelia|Redcliffe|predicted a 2:1/);}
});
test('the exception cannot unlock other firms, firm packs or application drafts',()=>{
 const own=freeBarclaysCribWin(ctx('james'));assert.equal(freeDocumentPreview(own,'crib'),own);
 for(const [tool,firm] of [['crib','HSBC'],['firm','Barclays'],['application','Barclays']]){const hidden=freeDocumentPreview({...own,firm},tool);assert.ok(hidden.document.sections.slice(1).every(s=>s.locked));assert.doesNotMatch(JSON.stringify(hidden),/Explain your own action/);}
});
test('all three personal PDFs remain one page with no locked sections',async()=>{
 for(const name of ['james','sophie','hannah']){const doc=freeBarclaysCrib(ctx(name)),bytes=await cribPdf(doc);assert.equal((await PDFDocument.load(bytes)).getPageCount(),1);assert.equal(doc.sections.filter(s=>s.locked).length,0);}
});
