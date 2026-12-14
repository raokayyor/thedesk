// The Desk · OUTPUT SWEEP (14 Dec). Runs every text generator that turns a CV into words a student reads, over the
// 400-CV bank + every real CV, and checks each string with the garble guard. Any hit fails CI.
import fs from 'node:fs';
import { garbled, displayRole } from '../../lib/garble-guard.mjs';
import { exportCv } from '../../lib/cv-template.mjs';
import { applicationSet } from '../../lib/member-applications.mjs';
import { makeCv, render } from '../bank/generate.mjs';
const CI = process.argv.includes('--ci');
const real = fs.readdirSync(new URL('../real/', import.meta.url)).filter(f => f.endsWith('.txt')).map(f => fs.readFileSync(new URL('../real/' + f, import.meta.url), 'utf8'));
const cvs = [...real, ...Array.from({ length: 400 }, (_, i) => render(makeCv(i + 1, { quality: ['weak', 'mid', 'strong'][i % 3] })))];
const hits = {}; let n = 0;
const check = (where, text, cvi) => { n++; for (const k of garbled(text)) { (hits[`${where}:${k}`] ||= []).push({ cvi, text: String(text).slice(0, 140) }); } };
const routes = ['markets', 'ib', 'am', 'big4'];
cvs.forEach((cv, i) => {
  const ex = exportCv(cv);
  for (const s of ex.sections) for (const e of s.entries) if (e.org || e.title) check('role-label', displayRole(e).label, i);
  const set = applicationSet(cv, { route: routes[i % 4], firm: ['Barclays', 'Goldman Sachs', 'J.P. Morgan', 'HSBC'][i % 4] });
  for (const q of set.questions) if (q.draft?.text) check(`draft-${q.theme}`, q.draft.text.replace(/\[[^\]]*\]/g, 'X'), i);
});
const keys = Object.keys(hits);
if (keys.length) { console.log(`OUTPUT SWEEP: ${keys.reduce((a, k) => a + hits[k].length, 0)} garbled strings out of ${n}`);
  for (const k of keys.sort((a, b) => hits[b].length - hits[a].length)) console.log(` - ${k} ×${hits[k].length} e.g. cv#${hits[k][0].cvi}: "${hits[k][0].text}"`); }
else console.log(`OUTPUT SWEEP: all ${n} strings clean across ${cvs.length} CVs`);
process.exit(keys.length && CI ? 1 : 0);
