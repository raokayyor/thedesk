import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {SALARY_RANGES,salaryForRoute} from '../lib/salary-ranges.mjs';import {salaryRevealMarkup,salaryStakesMarkup} from '../salary-stakes.js';
import {freeJourneyEntry} from '../lib/free-journey.mjs';import {journeyMarkup} from '../result-journey.js';import {linesStoryMarkup} from '../lines-story.js';
test('five routes map only to their London base figure; unsure and unknown omit both blocks',()=>{
 for(const [route,s] of Object.entries(SALARY_RANGES)){assert.equal(salaryForRoute(route),s);assert.match(s.box,/London/);assert(salaryRevealMarkup(route).includes(s.headline));assert(salaryStakesMarkup(route).includes('Not a promise of an offer.'));}
 for(const route of ['Not sure yet','General Finance','unknown','','unsure']){assert.equal(salaryRevealMarkup(route),'');assert.equal(salaryStakesMarkup(route),'');}
 assert.equal(salaryForRoute('Accounting / Audit').headline,'~£35k');assert.equal(salaryForRoute('Investment banking').headline,'~£60k');
});
test('final short reveal wording wins over programme-based salary prose',()=>{const html=salaryRevealMarkup('ib');assert.match(html,/Starting salaries in London:/);assert.match(html,/base only/);assert.doesNotMatch(html,/usual route|Spring weeks|promise|WHAT’S AT STAKE/);});
test('final screen has four visible feature rows, full details, no free crib tile and unchanged checkout',()=>{
 const row={input:{cvText:readFileSync(new URL('../test/fixtures/pdf-james.txt',import.meta.url),'utf8'),profile:{targetSector:'Investment Banking / IBD',targetFirms:['Barclays'],programme:'Summer Internship'},quiz:{skipped:true}},result:{overallScore:32}};
 const e=freeJourneyEntry(row),html=journeyMarkup(e,'fixture');const tally=html.match(/<div class="tally">([\s\S]*?)<\/div><a class="final-help-tile"/)[1];assert.equal((tally.match(/class="row"/g)||[]).length,4);assert.match(html,/Assessment centre \+ your crib sheet/);assert.doesNotMatch(html,/free-crib-tile|Your Barclays crib sheet · free/);assert.match(html,/Want 1:1 personalised help/);assert.match(html,/Get it all fixed · £89/);assert.match(html,/For the year. One payment, no auto-renewal./);
 assert(linesStoryMarkup(e).includes(`The other ${e.lineCount-1} lines are graded and rewritten with your input in membership.`));
});
