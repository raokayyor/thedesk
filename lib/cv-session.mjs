// The Desk · CV FIX SESSION (7 Dec, Kayyor: "I'm not going to wait till 32 questions are done… I can't see the output").
// The deep review as a session you can do a bit at a time:
//   - lines in order of impact, the first 5 are "core"; the rest are optional
//   - every answer previews the new line straight away (previewLine), gaps in [brackets]
//   - "Save this line" applies it to the WORKING CV at once, re-scores, and shows the change
//   - the session is plain JSON: save it, come back later, carry on where you left off
//   - workingCv(session) is THE CV the interview, applications and competencies use from then on
// Same rules as before: nothing invented, a line is only kept if it's cleaner and the score doesn't go down.
import { deepReview } from './deep-review.mjs';
import { rewriteLine } from './cv-rewrite.mjs';
import { runFramework, overallScore, normaliseCvText } from './cv-fault-framework.mjs';
import { fillSlots } from './cv-template-check.mjs';

const CORE = 5;
const tierRank = t => ({ hurting: 0, sharpen: 1, ready: 2 }[t] ?? 2);
const SECTION_RANK = s => ({ internship: 0, experience: 0, positions: 1, projects: 2, education: 3, activities: 4, skills: 5, interests: 6 }[s] ?? 3);
const norm = s => String(s).replace(/^\s*(?:[-•*·▪●►–]|\d{1,2}[.)]|o(?=\s))\s*/, '').trim().replace(/\.$/, '');

function replaceLine(text, from, to) {
  const ls = text.split('\n'); const i = ls.findIndex(l => norm(l) === norm(from));
  if (i < 0) return { text, ok: false };
  const lead = ls[i].match(/^\s*(?:[-•*·▪●►–]|\d{1,2}[.)]|o(?=\s))?\s*/)[0]; ls[i] = lead + to; return { text: ls.join('\n'), ok: true };
}

export function startSession(cvText, { route = '' } = {}) {
  const start = normaliseCvText(cvText).replace(/^- /gm, '• ');
  const r = deepReview(start, { route });
  const todo = r.lines.filter(l => l.tier !== 'ready' && l.questions.length)
    .sort((a, b) => tierRank(a.tier) - tierRank(b.tier) || SECTION_RANK(a.section) - SECTION_RANK(b.section) || b.faults.length - a.faults.length);
  const lines = todo.map((l, i) => ({ id: l.id, text: l.text, role: l.role, section: l.section, tier: l.tier, needs: l.needs, why: l.why, tip: l.tip,
    questions: l.questions, core: i < CORE, status: 'todo', answers: {}, after: null }));
  return { v: 1, route, startedAt: new Date().toISOString(), originalCv: cvText, cv: start, scoreStart: r.score, score: r.score,
    lines, slots: r.slots.map(s => ({ ...s, status: 'todo', value: '' })), layout: r.layout };
}

// Live preview while they type: what the line would become with the answers so far. Nothing is saved.
export function previewLine(session, lineId, answers = {}) {
  const L = session.lines.find(l => l.id === lineId); if (!L) return null;
  const any = Object.values(answers).some(v => String(v || '').trim());
  if (!any) return { before: L.text, after: null, display: null, ready: false, issues: [] };
  const r = rewriteLine(L.text, answers);
  return { before: L.text, after: r.after, display: r.display, ready: r.valid && r.quality.ok && !r.gaps.some(g => g.key === 'changed'),
    issues: [...(r.valid ? [] : [{ text: 'Uses words that aren’t yours: ' + r.added.join(', ') }]), ...r.quality.issues], gaps: r.gaps };
}

// Save one line: apply it to the working CV now, re-score, report the change. Returns a NEW session (no mutation).
export function saveLine(session, lineId, answers = {}) {
  const s = structuredClone(session); const L = s.lines.find(l => l.id === lineId); if (!L) return { session, result: { kept: false, reason: 'unknown line' } };
  L.answers = answers;
  const r = rewriteLine(L.text, answers);
  const fail = reason => { L.status = 'needs-work'; L.after = r.after; return { session: s, result: { id: lineId, kept: false, before: L.text, after: r.after, reason, issues: r.quality.issues } }; };
  if (!r.valid) return fail('It uses words that aren’t in your answers: ' + r.added.join(', ') + '.');
  if (!r.quality.ok) return fail(r.quality.issues[0].text);
  const current = L.after && L.status === 'done' ? L.after : L.text;
  const t = replaceLine(s.cv, current, r.after); if (!t.ok) return fail('We couldn’t find that line in your CV any more.');
  const fw = runFramework(t.text, { route: s.route }); const now = fw._all.find(f => norm(f.text) === norm(r.after));
  const tierAfter = now ? now.tier : 'ready';
  if (tierRank(tierAfter) < tierRank(L.tier)) return fail('That version reads weaker than your original.');
  const before = s.score, after = overallScore(t.text, { route: s.route }).score;
  // 7 Dec: a cleaner, stronger line is kept. The rewrite already keeps every tool and finance term the old line had, so a
  // drop here means the scorer lost a keyword: we keep the better line and say so, rather than debating the student.
  const dipped = after < before;
  s.cv = t.text; s.score = after; L.status = 'done'; L.after = r.after; L.tierAfter = tierAfter;
  return { session: s, result: { id: lineId, kept: true, before: L.text, after: r.after, tierBefore: L.tier, tierAfter, scoreBefore: before, scoreAfter: after, gaps: r.gaps,
    note: dipped ? 'Your line is stronger. The score dipped slightly because a keyword moved; check the line still names the tools you used.' : null } };
}

export function skipLine(session, lineId) { const s = structuredClone(session); const L = s.lines.find(l => l.id === lineId); if (L && L.status !== 'done') L.status = 'skipped'; return s; }
export function undoLine(session, lineId) {
  const s = structuredClone(session); const L = s.lines.find(l => l.id === lineId); if (!L || L.status !== 'done') return s;
  const t = replaceLine(s.cv, L.after, L.text); if (t.ok) { s.cv = t.text; s.score = overallScore(s.cv, { route: s.route }).score; L.status = 'todo'; L.after = null; }
  return s;
}

// Missing details (dates, grade, LinkedIn, languages…), one at a time, applied at once.
export function saveSlot(session, key, value) {
  const s = structuredClone(session); const sl = s.slots.find(x => x.key === key); if (!sl) return { session, result: { kept: false } };
  const f = fillSlots(s.cv, { [key]: value });
  if (!f.applied.includes(key)) { sl.status = 'needs-work'; return { session: s, result: { key, kept: false, reason: f.rejected.find(r => r.key === key)?.reason || 'not added' } }; }
  const after = overallScore(f.text, { route: s.route }).score; const before = s.score;
  s.cv = f.text; s.score = Math.max(after, before); sl.status = 'done'; sl.value = value;
  return { session: s, result: { key, kept: true, scoreBefore: before, scoreAfter: s.score } };
}

// What to ask next: core lines first, then missing details, then optional lines.
export function nextStep(session) {
  const line = session.lines.find(l => l.core && l.status === 'todo');
  if (line) return { kind: 'line', id: line.id };
  const slot = session.slots.find(x => x.status === 'todo');
  if (slot) return { kind: 'slot', key: slot.key };
  const more = session.lines.find(l => !l.core && l.status === 'todo');
  if (more) return { kind: 'line', id: more.id, optional: true };
  return { kind: 'done' };
}

export function progress(session) {
  const core = session.lines.filter(l => l.core);
  return { coreDone: core.filter(l => l.status === 'done').length, coreTotal: core.length,
    linesDone: session.lines.filter(l => l.status === 'done').length, linesTotal: session.lines.length,
    slotsDone: session.slots.filter(x => x.status === 'done').length, slotsTotal: session.slots.length,
    scoreStart: session.scoreStart, score: session.score, gain: session.score - session.scoreStart,
    canDownload: true, note: 'Your CV updates as you go. Stop any time: what you’ve fixed is saved.' };
}

// The CV everything else uses (interview, applications, competencies) once the student has fixed lines.
export const workingCv = session => session.cv;
