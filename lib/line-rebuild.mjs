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

// ---------- 14 Dec (Kayyor): "fixes ask for more info, sharpen asks for less" ----------
// The questions depend on what the line is missing. A FIX line (duty, padding, weak verb) gets the full two questions;
// a SHARPEN line gets ONE question for the one missing piece. faults = runFramework focus item .faults.
const HURT = ['duty_not_achievement', 'exposure_not_contribution', 'weak_verb', 'soft_claim', 'self_undermining'];
export function probeFor(faults = []) {
  const f = new Set(faults);
  if ([...f].some(x => HURT.includes(x))) return { mode: 'fix', questions: [
    { key: 'did', ask: 'What did you actually do?', hint: 'Start with a verb: built, ran, wrote, chose…' },
    { key: 'result', ask: 'What happened? A number if you have one', hint: 'How many, how much, or what changed.' } ] };
  if (f.has('no_outcome') && f.has('no_number')) return { mode: 'sharpen', questions: [
    { key: 'result', ask: 'What happened because of it? Add a number if you can', hint: 'One short phrase is enough.' } ] };
  if (f.has('step_not_result')) return { mode: 'sharpen', questions: [{ key: 'result', ask: 'What did that lead to?', hint: 'The decision, the result, or what changed.' }] };
  if (f.has('no_outcome')) return { mode: 'sharpen', questions: [{ key: 'result', ask: 'What happened because of it?', hint: 'One short phrase is enough.' }] };
  if (f.has('no_number')) return { mode: 'sharpen', questions: [{ key: 'size', ask: 'Roughly how many or how much?', hint: 'e.g. "6 companies", "£2,000", "40 members".' }] };
  if (f.has('too_short')) return { mode: 'sharpen', questions: [{ key: 'result', ask: 'Add one detail: who for, how many, or what happened', hint: 'One short phrase.' }] };
  return { mode: 'sharpen', questions: [{ key: 'result', ask: 'What happened because of it?', hint: 'One short phrase.' }] };
}
// Build the new line from whatever was asked. Sharpen answers are added to the line; fix answers rebuild it.
export function rebuildFromProbe(original, faults = [], answers = {}) {
  const p = probeFor(faults);
  if (p.mode === 'fix') return { ...rebuildLine(original, { did: answers.did, result: answers.result }), mode: 'fix' };
  const o = clean(original), a = clean(answers.result || answers.size || '');
  if (!a) return { line: o, changed: false, mode: 'sharpen' };
  const joined = answers.size && !answers.result ? `${o} (${a})` : `${o}; ${/^[A-Z][a-z]/.test(a) ? a[0].toLowerCase() + a.slice(1) : a}`;
  return { line: joined.replace(/[.;,\s]+$/, '') + '.', changed: true, mode: 'sharpen' };
}
