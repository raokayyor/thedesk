// "Practise 10 DCF questions" (8 Dec): pulls a concept's questions from the commercial bank (data/technical.json, conceptKey).
// Same question format as the tests, so the test runner renders and marks them as it does now.
import fs from 'fs';
export const CONCEPT_KEYS = { 'ib-0': 'ev', 'ib-1': 'dcf', 'ib-2': 'wacc', 'core-0': 'terminal', 'ib-3': 'statements', 'markets-2': 'bonds', 'core-1': 'ebitda', 'research-3': 'pe' };
export const CONCEPT_NAMES = { dcf: 'DCF', wacc: 'WACC', terminal: 'Terminal value', bonds: 'Bonds and rates', ebitda: 'EBITDA', pe: 'P/E', statements: 'Three statements', ev: 'EV vs equity value' };
let BANK = null; const bank = () => BANK || (BANK = JSON.parse(fs.readFileSync(new URL('../data/technical.json', import.meta.url), 'utf8')).filter(q => q.conceptKey));
export function conceptPractice(key, { count = 10, seed = Date.now() } = {}) {
  const all = bank().filter(q => q.conceptKey === key); if (!all.length) return null;
  let s = seed % 2147483647 || 1; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const qs = [...all].sort(() => rnd() - .5).slice(0, count);
  return { key, name: CONCEPT_NAMES[key], count: qs.length, questions: qs };
}
export const practiceForTerm = (termId, opts) => CONCEPT_KEYS[termId] ? conceptPractice(CONCEPT_KEYS[termId], opts) : null;
