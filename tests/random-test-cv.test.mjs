import assert from 'node:assert/strict';
import test from 'node:test';
import {randomTestCv,TEST_UNIVERSITIES} from '../server/random-test-cv.mjs';
import {exportCv} from '../lib/cv-template.mjs';
import {cvDocument} from '../server/member-cv-document.mjs';
import {PDFDocument} from 'pdf-lib';
test('random banking CVs use the template and export to one page across universities',async()=>{
 const names=new Set();
 for(let i=0;i<TEST_UNIVERSITIES.length;i++){
  let seed=i+1;const pick=n=>{seed=(seed*1664525+1013904223)>>>0;return seed%n;};
  const g=randomTestCv(TEST_UNIVERSITIES[i],pick);names.add(g.name);
  assert.equal(g.fictional,true);assert(g.cv.includes(TEST_UNIVERSITIES[i]));assert(g.score>60);assert(g.cvHtml.includes(g.name));
  const pdf=await cvDocument(exportCv(g.cv),'pdf');assert.equal((await PDFDocument.load(pdf.bytes)).getPageCount(),1);
  const docx=await cvDocument(exportCv(g.cv),'docx');assert(docx.bytes.length>1000);
 }
 assert(names.size>1);assert.throws(()=>randomTestCv('Invalid university'));
});
