import test from 'node:test';
import assert from 'node:assert/strict';
import {technicalMarkup} from '../member-interview-setup.js';
import {technicalAnswer} from '../lib/technical-answers.mjs';
test('general technical explanation is collapsed after grading in both modes',()=>{
 const q={technicalHelp:technicalAnswer('ibd','technical')};
 for(const real of [false,true]){
  const html=technicalMarkup(q,{real,after:true});
  assert.match(html,/^<details class="technical-concept-explainer"><summary>Understand the concept ▾<\/summary>/);
  assert(html.includes(q.technicalHelp.concept.text));
 }
 assert.equal(technicalMarkup(q,{real:true}),'');
 assert(!technicalMarkup(q).includes('technical-concept-explainer'));
});
