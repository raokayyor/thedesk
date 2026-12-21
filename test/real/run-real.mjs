// The Desk · REAL CVs (10 Dec, Kayyor: "how can you honestly miss his work experience").
// Every real CV that broke us becomes a permanent, anonymised test with what it MUST produce: the roles, the sections,
// the lines flagged and the score on each route. Then the same CV with its headings swapped for ones we've never seen
// must still find the same experience and score the same. Add a folder entry for every new real CV that trips us up.
import fs from 'node:fs';
import { parseCv, overallScore, runFramework, experienceCheck } from '../../lib/cv-fault-framework.mjs';
import { REFERENCE_LINES, REFERENCE_SOURCES } from '../../data/reference-lines.mjs';
const CI = process.argv.includes('--ci');
const dir = new URL('./', import.meta.url);
const CASES = [
  { file: 'cv-01-stacked-combined.txt', note: 'GS AWM applicant, 9 Dec: combined headings + org/place/title/dates stacked on 4 lines',
    roles: ['Summer Analyst – M&A Advisory, Firm A', 'Spring Intern – Audit, Firm A Chartered Accountants', 'Summer Intern, Firm B CPA',
      'Analyst – TMT & Consumer Teams, University Investment Fund', 'Self-Directed, Personal Investment Portfolio', 'Vice Treasurer, College JCR',
      'Founder, Investments and Markets Society'],
    internships: 3, scores: { markets: 67, am: 66, ib: 70 },   // 14 Dec: +1 (strong lines recognised by the points they make)   // 14 Dec: markets 65 → 66 (breadth of 3 internships now counts)
    flagged: [/^Manage a personal equity/, /^Analyse yield curves/, /^Prepared audit summaries/],   // all 'sharpen', none hurting (14 Dec: the trade-ideas line now reads as strong)
    headings: { 'WORK & LEADERSHIP EXPERIENCE': ['MY STUFF I DID', "WHAT I'VE DONE", 'BANKING EXPOSURE', 'WORK EXPERIENCE'],
      'EXTRACURRICULARS AND POSITIONS OF RESPONSIBILITY': ['BEYOND THE DEGREE', 'LEADERSHIP', 'OUTSIDE THE CLASSROOM'],
      'ADDITIONAL SKILLS AND INTERESTS': ['TOOLKIT', 'SKILLS', 'OTHER'] },
    // the same CV with a top-tier employer in place of the small firm must score as top-tier experience
    swapEmployer: { from: /^Firm A$/m, to: 'Goldman Sachs', route: 'ib', tier: 'A' } },
  { file: 'cv-02-many-insights-preuni.txt', note: 'first-year LSE, 14 Dec: 8 brand-name roles, 4 of them before university; "Company | Title Place | dates" layout',
    roles: null, internships: null, scores: { markets: 73, am: 73, ib: 73 }, flagged: null, headings: {},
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
// 14 Dec: the two real strong CVs are REFERENCE CVs. Whatever we change, they must stay in the strong band: CV-only 65+,
// experience at its floor, at most 1 line hurting. If a model change drops them, that change is wrong for strong students.
for (const [id, src] of Object.entries(REFERENCE_SOURCES)) {
  const cv = fs.readFileSync(new URL('../../' + src.file, import.meta.url), 'utf8');
  for (const route of ['markets', 'ib', 'am']) { const o = overallScore(cv, { route });
    if (o.score < src.floor.score) fails.push(`reference ${id} ${route}: ${o.score} < ${src.floor.score} (a strong CV must stay strong)`);
    if (o.parts.experience < src.floor.experience) fails.push(`reference ${id} ${route}: experience ${o.parts.experience}/20 < ${src.floor.experience}`); }
  const h = runFramework(cv, { route: 'markets' }).hurtingCount; if (h > (src.floor.hurting ?? 1)) fails.push(`reference ${id}: ${h} lines hurting (max ${src.floor.hurting ?? 1})`);
}
// every reference line must itself pass our own line checks (a "strong example" that we'd flag would be nonsense)
for (const r of REFERENCE_LINES) { const fw = runFramework(`EXPERIENCE\nFirm | Analyst | Jun 2025 – Aug 2025\n- ${r.line}`, { route: 'markets' });
  if (fw.hurtingCount) fails.push(`reference line flagged as hurting: ${r.line.slice(0, 50)}`); }
// 15 Dec (human signals): strong CVs get "leave this one" lines; a keep line is never also flagged; a weak CV gets none.
for (const [id, src] of Object.entries(REFERENCE_SOURCES)) {
  const fw = runFramework(fs.readFileSync(new URL('../../' + src.file, import.meta.url), 'utf8'), { route: 'markets' });
  if (!fw.keep?.length) fails.push(`reference ${id}: no "leave this one" lines`);
  const flaggedText = new Set(fw._all.filter(f => f.tier !== 'ready').map(f => f.text));
  for (const k of fw.keep || []) if (flaggedText.has(k.text)) fails.push(`reference ${id}: keep line is also flagged: ${k.text.slice(0, 50)}`);
}
{ const weak = runFramework('EXPERIENCE\nTesco | Customer Assistant | Jun 2025 – Aug 2025\n- Responsible for stocking shelves\n- Helped customers\n- Attended team meetings', { route: 'markets' });
  if (weak.keep?.length) fails.push('weak CV got "leave this one" lines'); }
// 15 Dec: practitioner insights. Real words only, short enough for a phone, and the right note beside the right fault.
{ const { PRACTITIONER_INSIGHTS, insightForLine } = await import('../../data/practitioner-insights.mjs');
  const ids = new Set();
  for (const i of PRACTITIONER_INSIGHTS) { if (ids.has(i.id)) fails.push(`insight id repeated: ${i.id}`); ids.add(i.id);
    if (i.note.split(/\s+/).length > 60) fails.push(`insight ${i.id} over 60 words`);
    if (/\b(bullshit|nepo|hire you|hired)\b/i.test(i.note)) fails.push(`insight ${i.id} has unapproved wording`); }
  const weak = runFramework('EXPERIENCE\nTesco | Customer Assistant | Jun 2025 – Aug 2025\n- Responsible for stocking shelves and the till\n- Attended team meetings', { route: 'markets' });
  const first = weak.focus?.[0]; const n = insightForLine(first);
  const { insightsForLines } = await import('../../data/practitioner-insights.mjs'); const ns = insightsForLines(weak.focus).filter(Boolean).map(x => x.id);
  if (new Set(ns).size !== ns.length) fails.push('same practitioner note twice on one screen');
  if (!n) fails.push('weak CV top line got no practitioner note'); }
// 16 Dec: "aim for" must never be the student's own line (Keshav was shown his own audit line as the target)
for (const [id, src] of Object.entries(REFERENCE_SOURCES)) { const cv = fs.readFileSync(new URL('../../' + src.file, import.meta.url), 'utf8');
  for (const f of runFramework(cv, { route: 'am' }).focus) if (f.aimFor && cv.replace(/\s+/g, ' ').includes(f.aimFor.line.slice(0, 50))) fails.push(`reference ${id}: aimFor is the student's own line`); }
// 18 Dec: Desk ready — stage scores, weakest part drives today's action, fading practice, no academics in the CV dial.
{ const { deskReady, practiceDial, cvDial } = await import('../../lib/desk-ready.mjs');
  const a = deskReady({ stage: 'applying', dials: { cv: 74, numeracy: 58, commercial: 66 } });
  if (a.score !== 68 || a.weakest !== 'numeracy' || a.today.key !== 'numeracy') fails.push(`deskReady applying wrong: ${a.score} ${a.weakest}`);
  // Partial (explore / free): started parts only, labelled; nothing started = null; members unchanged.
  const pa = deskReady({ dials: { cv: 62 }, partial: true });
  if (pa.score !== 62 || pa.line !== '13 points to go · from your CV so far') fails.push(`deskReady partial CV wrong: ${pa.score} ${pa.line}`);
  const pn = deskReady({ dials: {}, partial: true });
  if (pn.score !== null || pn.line !== 'Not started yet' || pn.band !== null) fails.push(`deskReady partial empty wrong: ${pn.score} ${pn.line}`);
  const pf = deskReady({ dials: { cv: 62 } });
  if (pf.score !== 31 || pf.basis) fails.push(`deskReady member score changed: ${pf.score}`);
  const p2 = deskReady({ dials: { cv: 62, numeracy: 80 }, partial: true });
  if (p2.score !== 68 || !/from your CV and numeracy so far/.test(p2.line)) fails.push(`deskReady partial two wrong: ${p2.score} ${p2.line}`);
  const i = deskReady({ stage: 'interview', dials: { hirevue: 52, technical: 60, general: 66 } });
  if (i.score !== 60 || i.weakest !== 'hirevue' || i.label !== 'Interview ready' || i.parts.some(p => p.key === 'cv')) fails.push(`deskReady interview wrong: ${i.score} ${i.weakest}`);
  if (deskReady({ stage: 'interview', dials: { technical: 80, general: 80 } }).weakest !== 'hirevue') fails.push('not-started part should be weakest');
  if (deskReady({ stage: 'applying', dials: { cv: 80, numeracy: 80, commercial: 80 } }).ready !== true) fails.push('80s should be ready');
  if (a.band !== 'amber' || a.parts.find(p => p.key === 'numeracy').band !== 'red' || deskReady({ stage: 'applying', dials: { cv: 80, numeracy: 80, commercial: 80 } }).band !== 'green') fails.push('RAG bands wrong');
  const now = new Date('2026-12-18');
  if (practiceDial([{ score: 70, at: '2026-12-10' }, { score: 50, at: '2026-12-15' }], now) !== 70) fails.push('practiceDial recent best');
  if (practiceDial([{ score: 80, at: '2026-10-01' }], now) !== 40) fails.push('practiceDial should fade to half');
  if (practiceDial([], now) !== null) fails.push('practiceDial empty should be null');
  const cv = fs.readFileSync(new URL('../../test/real/cv-01-stacked-combined.txt', import.meta.url), 'utf8');
  const { overallScore } = await import('../../lib/cv-fault-framework.mjs');
  const d = cvDial(overallScore(cv, { route: 'am' }));
  if (!(d > 0 && d <= 100)) fails.push(`cvDial out of range: ${d}`); }
// 18 Dec: Competency answers page — six competencies from the CV, no garbled text, no "At a <Proper Name>", lines not reused,
// leadership built from a line where they actually led.
{ const { competencySet } = await import('../../lib/competency-set.mjs'); const { garbled } = await import('../../lib/garble-guard.mjs');
  for (const [id, src] of Object.entries(REFERENCE_SOURCES)) {
    const set = competencySet(fs.readFileSync(new URL('../../' + src.file, import.meta.url), 'utf8'), 'am');
    if (set.items.length !== 6) fails.push(`${id}: competencySet should list 6`);
    const lines = set.items.map(i => i.line).filter(Boolean);
    if (new Set(lines).size !== lines.length) fails.push(`${id}: competency answers reuse a CV line`);
    for (const i of set.items) if (i.answer) {
      if (/\bAt an? [a-z]+ [a-z]+ [A-Z]/.test(i.answer) || /\bAt a [aeiou]/i.test(i.answer) || /\bI did an? [\w ]*\b(participant|attendee|delegate)\b/i.test(i.answer)) fails.push(`${id} ${i.id}: bad "At a" opener: ${i.answer.slice(0, 60)}`);
      const g = garbled(i.answer.replace(/\s*\[[^\]]*\]/g, '')); if (g && g.length) fails.push(`${id} ${i.id}: garbled (${g}): ${i.answer.slice(0, 60)}`);
    }
    const lead = set.items.find(i => i.id === 'leadership');
    if (lead?.line && !/\b(founded|led|captain|chair|president|head of|manager)/i.test(lead.line)) fails.push(`${id}: leadership built from a non-leading line: ${lead.line.slice(0, 50)}`);
  } }
// 21 Dec: free interview question changes with the programme; default stays teamwork.
{ const { freeInterviewQuestion } = await import('../../lib/free-interview.mjs');
  const cv = fs.readFileSync(new URL('../../test/real/cv-01-stacked-combined.txt', import.meta.url), 'utf8');
  const want = { '': 'teamwork', 'Spring Week': 'drive', 'Summer internship': 'teamwork', 'Graduate programme': 'leadership' };
  for (const [p, comp] of Object.entries(want)) { const q = freeInterviewQuestion(cv, 'markets', { programme: p });
    if (q.competency !== comp || !q.expect || q.tips?.length !== 2) fails.push(`free interview for "${p}" should be ${comp}, got ${q.competency}`); } }
{ const { markFreeAnswer } = await import('../../lib/free-interview.mjs');
  const sp = markFreeAnswer('I trained for a half marathon while working weekends. I missed two weeks injured, rebuilt slowly and finished. It taught me to keep going.', 'spring week');
  if (sp.rows.find(r => r.key === 'learned').score < 1) fails.push('spring: "what you learnt" should count without a banking link');
  const gr = markFreeAnswer('I led our society committee. I decided to move events online and got the team behind it. Attendance went up a lot and members were happier. It taught me to make the call.', 'graduate');
  if (gr.rows.find(r => r.key === 'result').score >= 2) fails.push('graduate: result without a number should not get full marks'); }
console.log(fails.length ? 'REAL CVs FAILED:\n' + fails.map(f => ' - ' + f).join('\n') : `REAL CVs: all ${CASES.length} pass (roles, sections, flagged lines, scores, unseen headings, employer swap)`);
process.exit(fails.length && CI ? 1 : 0);
