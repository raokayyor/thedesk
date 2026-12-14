// The Desk · REAL CVs (10 Dec, Kayyor: "how can you honestly miss his work experience").
// Every real CV that broke us becomes a permanent, anonymised test with what it MUST produce: the roles, the sections,
// the lines flagged and the score on each route. Then the same CV with its headings swapped for ones we've never seen
// must still find the same experience and score the same. Add a folder entry for every new real CV that trips us up.
import fs from 'node:fs';
import { parseCv, overallScore, runFramework, experienceCheck } from '../../lib/cv-fault-framework.mjs';
const CI = process.argv.includes('--ci');
const dir = new URL('./', import.meta.url);
const CASES = [
  { file: 'cv-01-stacked-combined.txt', note: 'GS AWM applicant, 9 Dec: combined headings + org/place/title/dates stacked on 4 lines',
    roles: ['Summer Analyst – M&A Advisory, Firm A', 'Spring Intern – Audit, Firm A Chartered Accountants', 'Summer Intern, Firm B CPA',
      'Analyst – TMT & Consumer Teams, University Investment Fund', 'Self-Directed, Personal Investment Portfolio', 'Vice Treasurer, College JCR',
      'Founder, Investments and Markets Society'],
    internships: 3, scores: { markets: 66, am: 65, ib: 69 },   // 14 Dec: markets 65 → 66 (breadth of 3 internships now counts)
    flagged: [/^Manage a personal equity/, /^Analyse yield curves/, /^Prepared audit summaries/, /^Generated 4\+ long\/short/],   // all 'sharpen', none hurting
    headings: { 'WORK & LEADERSHIP EXPERIENCE': ['MY STUFF I DID', "WHAT I'VE DONE", 'BANKING EXPOSURE', 'WORK EXPERIENCE'],
      'EXTRACURRICULARS AND POSITIONS OF RESPONSIBILITY': ['BEYOND THE DEGREE', 'LEADERSHIP', 'OUTSIDE THE CLASSROOM'],
      'ADDITIONAL SKILLS AND INTERESTS': ['TOOLKIT', 'SKILLS', 'OTHER'] },
    // the same CV with a top-tier employer in place of the small firm must score as top-tier experience
    swapEmployer: { from: /^Firm A$/m, to: 'Goldman Sachs', route: 'ib', tier: 'A' } },
  { file: 'cv-02-many-insights-preuni.txt', note: 'first-year LSE, 14 Dec: 8 brand-name roles, 4 of them before university; "Company | Title Place | dates" layout',
    roles: null, internships: null, scores: { markets: 72, am: 72, ib: 73 }, flagged: null, headings: {},
    preUni: ['BlackRock', 'EY', 'Nomura', 'Hayfin'], atUni: ['Fidelity', 'Blackstone', 'Houlihan Lokey'] },
];
// Cases added by scripts/add-real-cv.mjs live in cv-NN-*.json. Unconfirmed ones are listed (and fail CI) until someone
// checks they're RIGHT, not just what the parser happens to say today.
const pending = [];
for (const f of fs.readdirSync(dir).filter(f => /^cv-\d+.*\.json$/.test(f))) {
  const j = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
  if (!j.confirmed) { pending.push(f); continue; }
  CASES.push({ file: j.file, note: j.note, roles: j.roles, internships: j.internships ?? null, scores: j.scores,
    flagged: (j.flagged || []).map(t => new RegExp('^' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))), headings: j.headings || {} });
}
const fails = pending.map(f => `${f}: not confirmed yet. Check its roles and scores are right, then set "confirmed": true`);
const roleSet = cv => [...new Set(parseCv(cv).lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section)).map(l => l.role))];
for (const c of CASES) {
  const cv = fs.readFileSync(new URL(c.file, dir), 'utf8');
  const got = roleSet(cv);
  if (c.roles && JSON.stringify(got) !== JSON.stringify(c.roles)) fails.push(`${c.file}: roles\n   want ${JSON.stringify(c.roles)}\n   got  ${JSON.stringify(got)}`);
  const intern = parseCv(cv).lines.filter(l => l.section === 'internship').map(l => l.role);
  if (c.internships != null && new Set(intern).size !== c.internships) fails.push(`${c.file}: ${new Set(intern).size} internships, want ${c.internships}`);
  for (const [route, want] of Object.entries(c.scores)) { const s = overallScore(cv, { route }).score; if (s !== want) fails.push(`${c.file} ${route}: score ${s}, want ${want}`); }
  const flagged = runFramework(cv, { route: 'markets' })._all.map(f => f.text);
  if (c.flagged && (flagged.length !== c.flagged.length || !c.flagged.every(rx => flagged.some(t => rx.test(t))))) fails.push(`${c.file}: flagged lines ${JSON.stringify(flagged)}`);
  // headings we've never seen: same roles, same score
  const keys = Object.keys(c.headings), n = keys.length ? Math.max(...keys.map(k => c.headings[k].length)) : 0;
  for (let v = 0; v < n; v++) {
    let m = cv; for (const k of keys) { const alt = c.headings[k][v % c.headings[k].length]; m = m.replace(new RegExp('^' + k.replace(/[&]/g, '\\$&') + '$', 'm'), alt); }
    const r = roleSet(m);
    if (c.roles && JSON.stringify(r) !== JSON.stringify(c.roles)) fails.push(`${c.file} with headings #${v}: roles ${JSON.stringify(r)}`);
    for (const [route, want] of Object.entries(c.scores)) { const s = overallScore(m, { route }).score; if (Math.abs(s - want) > 1) fails.push(`${c.file} headings #${v} ${route}: ${s}, want ${want} ±1`); }
  }
  if (c.preUni) { const ex = experienceCheck(cv, { route: 'am' }).roles;
    for (const f of c.preUni) if (!ex.find(r => r.role.includes(f))?.preUni) fails.push(`${c.file}: ${f} should count as before university`);
    for (const f of c.atUni) if (ex.find(r => r.role.includes(f))?.preUni) fails.push(`${c.file}: ${f} is at university`); }
  if (c.swapEmployer) { const w = c.swapEmployer; const m = cv.replace(w.from, w.to);
    const top = experienceCheck(m, { route: w.route }).roles[0]; if (top?.tier !== w.tier) fails.push(`${c.file}: ${w.to} internship tier ${top?.tier}, want ${w.tier}`); }
}
console.log(fails.length ? 'REAL CVs FAILED:\n' + fails.map(f => ' - ' + f).join('\n') : `REAL CVs: all ${CASES.length} pass (roles, sections, flagged lines, scores, unseen headings, employer swap)`);
process.exit(fails.length && CI ? 1 : 0);
