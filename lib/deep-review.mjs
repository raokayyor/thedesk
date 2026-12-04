// The Desk · DEEP REVIEW: the member CV tool (3 Dec, Rao). Beta.
// 1. Re-run the same framework on their CV.
// 2. Ask PROBING questions, and only questions tied to the exact fault we flagged on that line, so every question is
//    defensible ("we asked because the line says what you were there for, not what you did"). Never random.
// 3. Rebuild each line from their CV line + their answers only (lib/cv-rewrite.mjs). Nothing invented.
// 4. Re-score the rewritten CV with the same framework. A rewrite is only kept if that line gets better and the
//    overall score does not go down. The student sees before → after, line by line and in total.
// 5. Export a clean, ATS-friendly CV they can use (structure here; Codex renders .docx/PDF).
import { runFramework, parseCv, overallScore, roleLabel, LINE_FAULTS, normaliseCvText } from './cv-fault-framework.mjs';
import { rewriteLine, validateRewrite } from './cv-rewrite.mjs';
import { slotQuestions, fillSlots, layoutCheck } from './cv-template-check.mjs';
import { tipFor } from './cv-tips.mjs';
import { probeFor, needsLine } from './line-probes.mjs';

// One question per fault. The reason is shown with the question, so the student sees why we're asking.
export const PROBES = {
  duty_not_achievement: { key: 'did', ask: 'What did you actually do yourself? Start with a verb.', because: 'Your line says what you were there for, not what you did.' },
  exposure_not_contribution: { key: 'did', ask: 'What did you produce, decide or deliver yourself, not just see?', because: 'Your line shows you were in the room, not what you contributed.' },
  weak_verb: { key: 'did', ask: 'What exactly was your part: did you prepare it, build it, check it, run it?', because: '"Helped" or "assisted" hides your part in it.' },
  soft_claim: { key: 'did', ask: 'Give one moment that proves this. What did you do?', because: 'A claim like this needs evidence, not an adjective.' },
  membership_only: { key: 'did', ask: 'What did you do in it beyond joining? An event, a role, a piece of work.', because: 'Membership shows interest, not action.' },
  skill_claim_no_evidence: { key: 'did', ask: 'What have you built or done with it? One example.', because: 'Listing a tool without what you did with it is what every applicant writes.' },
  self_undermining: { key: 'did', ask: 'What did you do, said plainly without "just" or "basic"?', because: 'A word in your line undersells you.' },
  no_number: { key: 'who', ask: 'How many, how much or how often? People, money, items, hours.', because: "There's no number, so a screener can't see the scale." },
  no_outcome: { key: 'changed', ask: 'What changed because you did it? A number if you can.', because: "There's no result, so a screener can't tell if it mattered." },
  too_short: { key: 'changed', ask: 'What was the result? One line is enough.', because: 'The line is too short to show what you did.' },
};
const ORDER = ['did', 'who', 'changed'];

// 4 Dec: questions are about THIS line (its verb, its object, the kind of work), not generic. PROBES stay as the fallback.
function questionsFor(faults, text = '') {
  const qs = []; const seen = new Set();
  for (const f of faults) { const p = PROBES[f]; if (p && !seen.has(p.key)) { seen.add(p.key); const lp = text ? probeFor(p.key, f, text) : null; qs.push({ key: p.key, ask: lp?.ask || p.ask, because: lp?.because || p.because, fault: f }); } }
  // every line gets the result question: it's what moves a line from "sharpen" to "ready"
  if (!seen.has('changed')) { const lp = text ? probeFor('changed', 'polish', text) : null; qs.push({ key: 'changed', ask: lp?.ask || 'What changed because you did it? A number if you can.', because: lp?.because || 'A result is what makes a line stand out.', fault: 'polish' }); }
  return qs.sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key)).slice(0, 3);
}

// skills lines: only "what have you built with it?" (a result question makes no sense for a list of tools)
const qsFor = (f, pl) => { const q = questionsFor(f.faults, f.text); return /skills|interests/.test(pl.section || f.section || '') ? q.filter(x => x.key === 'did') : q; };
export function deepReview(cvText, { route = '' } = {}) {
  const fw = runFramework(cvText, { route }); const parsed = parseCv(cvText).lines; const o = overallScore(cvText, { route });
  const lines = fw._all.map((f, i) => {
    const pl = parsed.find(l => l.text === f.text) || {};
    const top = f.faults.map(id => LINE_FAULTS.find(x => x.id === id)).find(Boolean);
    return { id: 'l' + i, text: f.text, tier: f.tier, section: pl.section || null, role: pl.role && !/^(other|other experience|additional)$/i.test(String(pl.role).trim()) ? roleLabel(pl.role) : '',
      why: top ? top.why.replace('{Screener}', 'Screeners') : 'Good line. Say what it led to.', needs: needsLine(qsFor(f, pl)), faults: f.faults, questions: qsFor(f, pl), tip: (/\b(spring week|insight|virtual|programme|program|competition|challenge|scheme|selected)\b/i.test(f.text) ? tipFor('line:programme') : null)
      || (/\b(tills?|stock|shelves|filed|filing|data entry|admin|picked|packed|cleaned|served)\b/i.test(f.text) && !/\d/.test(f.text) ? tipFor('line:routine') : null)
      || null };
  });
  // 4 Dec: plus the template's empty boxes (LinkedIn, dates, grade, modules…) and layout notes, asked after the lines
  return { beta: true, score: o.score, parts: o.parts, lines, slots: slotQuestions(cvText, { route }), layout: layoutCheck(cvText).notes };
}

// Replace a line in the CV text, keeping its bullet glyph and indentation.
function replaceLine(text, from, to) {
  const ls = text.split('\n'); const norm = s => s.replace(/^\s*(?:[-•*·▪●►–]|\d{1,2}[.)]|o(?=\s))\s*/, '').trim();
  const i = ls.findIndex(l => norm(l) === from || norm(l).replace(/\.$/, '') === from.replace(/\.$/, ''));
  if (i < 0) return { text, ok: false };
  const lead = ls[i].match(/^\s*(?:[-•*·▪●►–]|\d{1,2}[.)]|o(?=\s))?\s*/)[0];
  ls[i] = lead + to; return { text: ls.join('\n'), ok: true };
}
const tierRank = t => ({ hurting: 0, sharpen: 1, ready: 2 }[t] ?? 2);

// answers: { [lineId]: { did, who, changed } }
export function applyAnswers(cvText, answers = {}, { route = '' } = {}) {
  const review = deepReview(cvText, { route });
  let text = normaliseCvText(cvText).replace(/^- /gm, '• ');
  const results = [];
  for (const L of review.lines) {
    const a = answers[L.id]; if (!a || !Object.values(a).some(v => String(v || '').trim())) { results.push({ id: L.id, before: L.text, after: null, kept: false, reason: 'not answered' }); continue; }
    const r = rewriteLine(L.text, a);
    if (!r.valid) { results.push({ id: L.id, before: L.text, after: r.after, kept: false, reason: 'added words that are not yours: ' + r.added.join(', ') }); continue; }
    // 4 Dec: writing quality is a separate gate. A higher score never rescues a badly written line.
    if (!r.quality.ok) { results.push({ id: L.id, before: L.text, after: r.after, kept: false, reason: 'not clean yet: ' + r.quality.issues[0].text, issues: r.quality.issues, dropped: r.dropped }); continue; }
    const tryText = replaceLine(text, L.text, r.after); if (!tryText.ok) { results.push({ id: L.id, before: L.text, after: r.after, kept: false, reason: 'line not found' }); continue; }
    const fwAfter = runFramework(tryText.text, { route });
    const now = fwAfter._all.find(f => f.text === r.after || f.text === r.after.replace(/\.$/, ''));
    const tierAfter = now ? now.tier : 'ready';
    if (tierRank(tierAfter) < tierRank(L.tier) || (tierAfter === L.tier && now && now.faults.length >= L.faults.length)) {
      results.push({ id: L.id, before: L.text, after: r.after, kept: false, tierBefore: L.tier, tierAfter, reason: 'not better yet', gaps: r.gaps }); continue;
    }
    text = tryText.text; results.push({ id: L.id, before: L.text, after: r.after, display: r.display, kept: true, tierBefore: L.tier, tierAfter, gaps: r.gaps, dropped: r.dropped });
  }
  // the template's empty boxes, filled from the student's own answers: answers.slots = { linkedin: '…', 'roleDates:Primark': '…', … }
  let slotResults = { applied: [], rejected: [] };
  if (answers.slots && Object.keys(answers.slots).length) { const f = fillSlots(text, answers.slots); text = f.text; slotResults = { applied: f.applied, rejected: f.rejected }; }
  const before = overallScore(cvText, { route }), after = overallScore(text, { route });
  // the after score can never be lower: if it is, keep the original CV (and say so)
  if (after.score < before.score) return { beta: true, cv: cvText, slots: { applied: [], rejected: slotResults.applied.map(key => ({ key, reason: 'would lower your score' })) }, results: results.map(x => ({ ...x, kept: false, reason: x.reason || 'would lower your score' })), scoreBefore: before.score, scoreAfter: before.score, partsBefore: before.parts, partsAfter: before.parts };
  return { beta: true, cv: text, results, slots: slotResults, scoreBefore: before.score, scoreAfter: after.score, partsBefore: before.parts, partsAfter: after.parts };
}

// A clean, ATS-friendly structure the student can download. Contact details are left for them to fill in:
// we never store phone numbers or addresses.
export { exportCv, renderCvHtml } from './cv-template.mjs';
export { validateRewrite };
