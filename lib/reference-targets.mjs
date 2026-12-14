// The Desk · WHAT TO AIM FOR (14 Dec, Kayyor: "build into the code that these are good strong CVs… templates and lines to
// aim for"). Targets are measured live from the reference CVs (data/reference-lines.mjs → REFERENCE_SOURCES), so adding a
// new strong CV updates them. compareToReference() tells a student, in plain words, where their CV differs from strong ones.
import fs from 'node:fs';
import { parseCv, runFramework } from './cv-fault-framework.mjs';
import { REFERENCE_SOURCES, REFERENCE_LINES, referenceFor } from '../data/reference-lines.mjs';

const ROLE_SECTIONS = ['internship', 'experience', 'positions'];
const OUTCOME = /\b(won|winning|award|placed|ranked|saved|saving|reduced|increased|grew|raised|raising|selected|generated|deriving|identif\w+|delivered|led to|resulting|cut|returned|gained|reached)\b/i;
export function cvMetrics(cvText) {
  const cv = parseCv(cvText); const L = cv.lines.filter(l => ROLE_SECTIONS.includes(l.section));
  const n = Math.max(1, L.length); const words = L.map(l => l.text.split(/\s+/).length);
  const fw = runFramework(cvText, { route: 'markets' });
  return {
    lines: L.length,
    withNumber: Math.round(100 * L.filter(l => /\d/.test(l.text)).length / n),
    withResult: Math.round(100 * L.filter(l => OUTCOME.test(l.text)).length / n),
    avgWords: Math.round(words.reduce((a, b) => a + b, 0) / n),
    hurting: fw.hurtingCount,
  };
}
let _targets = null;
export function referenceTargets(base = new URL('../', import.meta.url)) {
  if (_targets) return _targets;
  const ms = Object.values(REFERENCE_SOURCES).filter(s => s.consent).map(s => cvMetrics(fs.readFileSync(new URL(s.file, base), 'utf8')));
  const avg = k => Math.round(ms.reduce((a, m) => a + m[k], 0) / ms.length);
  // the aim: the BETTER of the reference CVs on numbers and results (we want students to reach the best, not the average)
  _targets = { withNumber: Math.max(...ms.map(m => m.withNumber)), withResult: Math.max(...ms.map(m => m.withResult)), avgWords: avg('avgWords'), hurting: 0, from: ms.length };
  return _targets;
}
export function compareToReference(cvText) {
  const you = cvMetrics(cvText), t = referenceTargets(); const out = [];
  if (you.withNumber < t.withNumber - 10) out.push({ key: 'numbers', you: you.withNumber, strong: t.withNumber,
    text: `Strong CVs we've marked put a number in about ${t.withNumber}% of their lines. Yours: ${you.withNumber}%.` });
  if (you.withResult < t.withResult - 10) out.push({ key: 'results', you: you.withResult, strong: t.withResult,
    text: `Strong CVs end most lines on a result (about ${t.withResult}%). Yours: ${you.withResult}%.` });
  if (you.avgWords < 12) out.push({ key: 'length', you: you.avgWords, strong: t.avgWords, text: `Your lines are short (${you.avgWords} words on average). Strong ones run to about ${t.avgWords}: enough room for what you did and what happened.` });
  if (you.avgWords > 32) out.push({ key: 'length', you: you.avgWords, strong: t.avgWords, text: `Your lines are long (${you.avgWords} words on average). Strong ones keep to about ${t.avgWords}.` });
  return { you, targets: t, gaps: out };
}
// A weak line + the strong line to aim for (public: consent-gated in referenceFor)
export function aimFor(lineText) { const r = referenceFor(lineText); return r ? { line: r.line, why: r.why, role: r.role } : null; }
export { REFERENCE_LINES };
