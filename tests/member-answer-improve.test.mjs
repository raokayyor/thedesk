import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {improveAnswer} from '../lib/improve-answer.mjs';
import {improvementMarkup} from '../member-answer-improve.js';
test('improvement shows engine text, gaps, changes and collapsed cuts safely',()=>{
 const r=improveAnswer('Last spring our team had a week to pitch. I thrive in a collaborative environment. I built the table.','teamwork',{route:'ib'}),html=improvementMarkup(r);
 assert.ok(r.cut.length);assert.match(html,/<details><summary>What we cut/);assert.match(html,/data-answer-gap/);assert.match(html,/contenteditable="true"/);assert.ok(html.includes('Your answer, improved'));assert.ok(html.includes(r.note));
 assert.ok(!improvementMarkup({...r,improved:'<script>bad</script> [Add your result]'}).includes('<script>'));
});
test('grade improvement uses current answer, actual competency and route; speaking is 90 seconds',()=>{
 const ui=fs.readFileSync(new URL('../member-interview.js',import.meta.url),'utf8');
 assert.match(ui,/mountAnswerImprovement\(\{root:.*answer:transcript,competency:key,route:model.route/);
 assert.match(ui,/onUse:value=>\{transcript=value;q.practiceAnswer=value/);
 assert.match(ui,/onSpeak:value=>\{transcript=value;q.practiceAnswer=value;q.answerSeconds=90/);
});
