import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {freeJourneyEntry} from '../lib/free-journey.mjs';
const cvText=readFileSync(new URL('../test/fixtures/pdf-james.txt',import.meta.url),'utf8');
test('skipped tests receive a CV-only verdict across all four bands, never zero test marks',()=>{
 for(const [score,phrase] of [[20,'screened out'],[40,'read, but not shortlisted'],[56,'close, but'],[64,'likely be shortlisted']]){
  const e=freeJourneyEntry({input:{cvText,profile:{targetSector:'Investment Banking / IBD',targetFirms:['Barclays']},quiz:{skipped:true}},result:{overallScore:null,cvEvidenceScore:score,readinessComplete:false}});
  assert.equal(e.score,score);assert.equal(e.max,80);assert.equal(e.tests,null);
  assert.ok(e.verdict.startsWith('On your CV alone: '));assert.ok(e.verdict.includes(phrase));
 }
});
