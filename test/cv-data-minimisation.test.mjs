import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {minimiseCv} from '../lib/cv-data-minimisation.mjs';
import {overallScore,atsCheck} from '../lib/cv-fault-framework.mjs';

test('postcode removal preserves the email on a shared contact line',()=>{
 const cv=minimiseCv('Leeds, LS2 9JT | 07700 900123 | james.patel@student.leeds.ac.uk');
 assert.match(cv,/james\.patel@student\.leeds\.ac\.uk/);
 assert.doesNotMatch(cv,/LS2\s*9JT|07700\s*900123/);
});

test('James Big Four keeps readable email after minimisation',()=>{
 const cv=minimiseCv(fs.readFileSync('test/fixtures/pdf-james.txt','utf8'));
 assert.equal(atsCheck(cv,{route:'Accounting / Audit'}).checks.find(c=>c.id==='contact').status,'pass');
 assert.deepEqual(atsCheck(cv,{route:'Accounting / Audit'}),atsCheck(cv,{route:'big4'}));
});
