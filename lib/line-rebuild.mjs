// The Desk · rebuild one weak CV line from the student's own answers (11 Dec, deep-assessment redesign).
// Rule: ONLY the student's words and numbers. No new facts, no fancy verbs ("spearheaded"), no invented results.
// Returns the new line plus the before/after score so the student sees the payoff straight away.
import { overallScore } from './cv-fault-framework.mjs';

const clean = s => String(s || '').replace(/\s+/g, ' ').trim().replace(/[.;,\s]+$/, '');
const dropI = s => s.replace(/^(i|we)\s+(have\s+|had\s+)?/i, '').replace(/^(was|am)\s+responsible for\s+/i, '');
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
// present/past: keep the student's tense; just turn "I picked" → "Picked"
export function rebuildLine(original, { did = '', result = '' } = {}) {
  const d = cap(dropI(clean(did))), r = clean(result).replace(/^(it\s+(was|went)\s+)/i, '');
  if (!d && !r) return { line: clean(original), changed: false, reason: 'no_answer' };
  if (!d) return { line: `${clean(original)}; ${r}.`, changed: true };
  // 14 Dec: a long, detailed line (12+ words) keeps its detail; their answer adds what was missing (usually the result),
  // so we never swap "PEG, DCF and PMI" for a shorter, thinner sentence.
  if (clean(original).split(' ').length >= 12) return { line: r ? `${clean(original)}; ${r[0].toLowerCase() === r[0] || /^\d|£|\$/.test(r) ? r : r[0].toLowerCase() + r.slice(1)}.` : `${clean(original)}.`, changed: !!r, kept: true };
  const line = r ? `${d}; ${r[0].toLowerCase() === r[0] || /^\d|£|\$/.test(r) ? r : r[0].toLowerCase() + r.slice(1)}.` : `${d}.`;
  return { line, changed: true };
}
// Swap the line into the CV and re-score with the same model (so "65 → 67" is real, not decoration)
export function rebuildAndScore(cvText, original, answers, { route = '', tests = null } = {}) {
  const { line, changed } = rebuildLine(original, answers);
  const before = overallScore(cvText, { route, tests }).score;
  const idx = cvText.indexOf(original);
  if (!changed || idx < 0) return { line, before, after: before, cvText };
  const next = cvText.slice(0, idx) + line + cvText.slice(idx + original.length);
  return { line, before, after: overallScore(next, { route, tests }).score, cvText: next };
}
