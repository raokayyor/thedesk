// 18 Dec 2026 (Kayyor): "Desk ready" (shown as "Application ready" / "Interview ready") — one score for My Desk, made ONLY of things the student can move.
// Two stages, switched by the student's furthest live application (an interview/assessment invite logged = 'interview'):
//   applying  = "is my application ready?"  CV 50 · Numeracy 25 · Commercial 25
//   interview = "am I ready for the room?"  HireVue 30 · Technical 30 · General 40  (Kayyor 18 Dec; CV and tests are behind them)
//     HireVue = recorded video-interview practice · Technical = concept questions · General = competency, motivation and commercial questions
// Target 75 in both. University and grades are NOT in it (they stay on the CV report as context).
// Practice scores use the best of recent attempts, fading after 4 weeks without practice, so the score is "ready NOW".
export const DESK_TARGET = 75;
// 18 Dec (Kayyor): red / amber / green. Green = at target (75+), amber = close (60-74), red = needs work (<60).
// Colours differ in lightness too (colour-blind safe); the word always travels with the colour.
export const BANDS = { green: { from: 75, colour: '#426c58', word: 'Ready' }, amber: { from: 60, colour: '#c98a2b', word: 'Close' }, red: { from: 0, colour: '#b3402a', word: 'Needs work' } };
export const bandOf = v => !Number.isFinite(v) ? null : v >= 75 ? 'green' : v >= 60 ? 'amber' : 'red';
export const STAGES = {
  applying: [['cv', 'CV', 0.5], ['numeracy', 'Numeracy', 0.25], ['commercial', 'Commercial', 0.25]],
  interview: [['hirevue', 'HireVue', 0.3], ['technical', 'Technical', 0.3], ['general', 'General', 0.4]],
};
const TODAY = {
  cv: { title: 'Fix your top CV line', cta: 'Open your lines', why: 'The line a screener reads first.' },
  numeracy: { title: '10-minute numeracy drill', cta: 'Start drill', why: 'Your weakest score, and most banks test before anyone reads your CV.' },
  commercial: { title: 'Ten quick markets questions', cta: 'Start', why: 'Interviewers ask what you are following. Have an answer.' },
  hirevue: { title: 'HireVue practice', cta: 'Start', why: 'Recorded answers to camera, timed like the real thing.' },
  general: { title: 'General interview questions', cta: 'Start', why: 'Competency, motivation and markets questions.' },
  technical: { title: 'Two technical questions', cta: 'Start', why: 'DCF and EV questions come up in almost every first round.' },
};

// CV dial: the CV score WITHOUT academics and tests, rescaled to 100 (experience, lines, competencies, ATS, completeness).
export function cvDial(overall) {
  if (!overall?.parts || !overall?.partsMax) return null;
  const keys = ['experience', 'lines', 'competencies', 'ats', 'complete'];
  const got = keys.reduce((a, k) => a + (overall.parts[k] || 0), 0), max = keys.reduce((a, k) => a + (overall.partsMax[k] || 0), 0);
  return max ? Math.round(100 * got / max) : null;
}

// Practice dial: attempts = [{ score 0-100, at: ISO date }]. Best of the last 28 days counts in full; with no attempt in
// that window, the best older one fades linearly to half its value by 56 days, then stays at half. None = null (not started).
export function practiceDial(attempts = [], now = new Date()) {
  const ok = (attempts || []).filter(a => Number.isFinite(a?.score) && a?.at && !isNaN(new Date(a.at)));
  if (!ok.length) return null;
  const days = a => Math.max(0, (now - new Date(a.at)) / 86400000);
  const recent = ok.filter(a => days(a) <= 28);
  if (recent.length) return Math.round(Math.max(...recent.map(a => a.score)));
  return Math.round(Math.max(...ok.map(a => a.score * Math.max(0.5, 1 - 0.5 * Math.min(1, (days(a) - 28) / 28)))));
}

// dials = { cv, numeracy, commercial, interview, technical } each 0-100 or null (not started; counts as 0, shown as "Not started").
// partial: true (explore / free users only) scores the started parts alone, re-weighted, and says so ("from your CV so far").
// Nothing started then gives score null and line "Not started yet". Members always get the full score (partial false).
export function deskReady({ stage = 'applying', dials = {}, partial = false } = {}) {
  const set = STAGES[stage] || STAGES.applying;
  const parts = set.map(([key, label, weight]) => ({ key, label, weight, value: Number.isFinite(dials[key]) ? Math.max(0, Math.min(100, Math.round(dials[key]))) : null }));
  const started = parts.filter(p => p.value != null);
  const startedWeight = started.reduce((a, p) => a + p.weight, 0);
  const score = partial
    ? (startedWeight ? Math.round(started.reduce((a, p) => a + p.weight * p.value, 0) / startedWeight) : null)
    : Math.round(parts.reduce((a, p) => a + p.weight * (p.value ?? 0), 0));
  // Weakest = a not-started part first (that's the biggest gain), else the lowest started one.
  const weakest = (parts.find(p => p.value == null) || started.reduce((a, p) => (p.value < a.value ? p : a), started[0]))?.key || set[0][0];
  for (const p of parts) { p.weakest = p.key === weakest; p.band = bandOf(p.value); p.colour = p.band ? BANDS[p.band].colour : null; }
  const label = stage === 'interview' ? 'Interview ready' : 'Application ready';
  const list = xs => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
  const basis = partial && started.length && started.length < parts.length ? `from your ${list(started.map(p => p.label === 'CV' ? 'CV' : p.label.toLowerCase()))} so far` : null;
  if (score == null) {
    return { stage: STAGES[stage] ? stage : 'applying', label, score: null, band: null, colour: null, target: DESK_TARGET, ready: false, gap: null, line: 'Not started yet', basis: null, partial, parts, weakest, today: { key: weakest, ...TODAY[weakest] } };
  }
  const gap = Math.max(0, DESK_TARGET - score);
  const base = score >= DESK_TARGET ? `${label}. Keep it sharp.` : `${gap} points to go`;
  const line = basis ? `${base} · ${basis}` : score >= DESK_TARGET ? base : `${gap} points off ready (${DESK_TARGET})`;
  return { stage: STAGES[stage] ? stage : 'applying', label, score, band: bandOf(score), colour: BANDS[bandOf(score)].colour, target: DESK_TARGET, ready: score >= DESK_TARGET, gap, line, basis, partial, parts, weakest, today: { key: weakest, ...TODAY[weakest] } };
}
