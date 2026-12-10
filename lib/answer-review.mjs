// The Desk · second-opinion review of every model answer (10 Dec, Kayyor: "whatever answer we put on the site has been
// verified by both of you"). Gemini critiques each answer and drafts a better one; Claude merges line by line and checks
// facts and arithmetic; Kayyor or a practitioner approves in the copy studio. Review status is INTERNAL ONLY: the site never
// shows "Claude / Gemini / human" anywhere (Kayyor, 10 Dec).
import { CONCEPT_QUESTIONS } from './concept-questions.mjs';
import { TECHNICAL_ANSWERS, SPOKEN } from './technical-answers.mjs';
import { WORKED_ANSWERS } from './worked-answers.mjs';
import { geminiJson } from './gemini.mjs';
import { applicationSet } from './member-applications.mjs';

const txt = x => Array.isArray(x) ? x.join('\n') : (x == null ? '' : typeof x === 'object' ? JSON.stringify(x) : String(x));
// Every model answer a student can see, with a stable id.
// interview-bank.js (a browser file) holds the technical question text: pass its source in and we read the questions out
export function techQuestions(bankSrc = '') {
  const q = {};
  for (const m of String(bankSrc).matchAll(/^\s*(\w+):\{label:'[^']*'.*?technical:'((?:[^'\\]|\\.)*)',stretch:'((?:[^'\\]|\\.)*)'/gm))
    q[m[1]] = { technical: m[2].replace(/\\'/g, "'"), stretch: m[3].replace(/\\'/g, "'") };
  return q;
}
export function answersToReview({ bankSrc = '' } = {}) {
  const TQ = techQuestions(bankSrc);
  const out = [];
  for (const [cid, qs] of Object.entries(CONCEPT_QUESTIONS)) (qs || []).forEach((q, i) => out.push({
    id: `concept:${cid}:${i}`, kind: 'concept', question: q.q,
    answer: { model: txt(q.say), short: txt(q.short), why: txt(q.explain), example: txt(q.example), trap: txt(q.trap) } }));
  for (const [route, v] of Object.entries(TECHNICAL_ANSWERS)) for (const [which, a] of Object.entries(v || {})) out.push({
    id: `technical:${route}:${which}`, kind: 'technical', question: TQ[route]?.[which] || txt(a.q || a.question || `${route} ${which} question`),
    answer: { concept: txt(a.say), breakdown: txt(a.answer), spoken: txt(SPOKEN?.[route]?.[which]) } });
  WORKED_ANSWERS.forEach((w, i) => out.push({ id: `worked:${i}`, kind: 'worked', question: w.question,
    answer: { answer: txt(w.answer), steps: txt(w.steps), trap: txt(w.trap) } }));
  return out;
}
export function reviewPrompt(item) {
  return `You are a senior UK investment banker and interviewer checking model answers on a careers site for UK university
students applying to investment banking, markets and asset management. British English. Plain words. No hype.

Question: ${item.question}
Current answer (JSON, each field is shown to students):
${JSON.stringify(item.answer, null, 1)}

1. List every factual or arithmetic error (be strict; quote the exact words). If none, return [].
2. List anything an interviewer would expect that is missing.
3. List anything unclear, robotic or over-long for a student.
4. Rewrite each field so it is correct, clear and sounds like a sharp student talking to an interviewer. Keep each field
   no longer than now. Do not invent statistics or firm-specific claims.
Return JSON only:
{"errors":[{"quote":"…","why":"…"}],"missing":["…"],"unclear":["…"],"rewrite":{<same keys as the current answer>},"confidence":"high"|"medium"|"low"}`;
}
export async function reviewAnswer(item, opts = {}) {
  const r = await geminiJson(reviewPrompt(item), { temperature: 0.2, timeoutMs: 45000, ...opts });
  return r.ok ? { id: item.id, ok: true, model: r.model, ...r.data } : { id: item.id, ok: false, error: r.error };
}

// ---------- Application drafts (10 Dec, Kayyor chose: improve the ENGINE, not each student's draft) ----------
// Drafts are built by our engine from a CV. We build them for SAMPLE CVs (the synthetic bank, no student data), Gemini
// critiques each against the CV it came from, and Claude fixes the engine. Students' drafts never go to Google.
export const DRAFT_FIRMS = [['Barclays', 'markets'], ['Goldman Sachs', 'ib'], ['J.P. Morgan', 'am'], ['HSBC', 'markets']];
export function draftsToReview({ makeCv, render, seeds = 20 } = {}) {
  const out = [];
  for (let sd = 1; sd <= seeds; sd++) {
    const cv = makeCv(sd, { quality: ['weak', 'mid', 'strong'][sd % 3] }); const text = render(cv);
    const [firm, route] = DRAFT_FIRMS[sd % DRAFT_FIRMS.length];
    for (const q of applicationSet(text, { route, firm }).questions) if (q.draft?.text) out.push({
      id: `draft:${sd}:${firm}:${q.theme}`, kind: 'draft', question: q.question, firm, route, cv: text,
      answer: { draft: q.draft.text } });
  }
  return out;
}
export function draftReviewPrompt(item) {
  return `You are a senior UK banker reading application answers from UK students. British English.
An engine wrote this DRAFT answer from the student's CV. Judge the ENGINE's draft, strictly.

Firm: ${item.firm}  Route: ${item.route}
Question: ${item.question}
Draft: ${item.answer.draft}
The student's CV (the ONLY facts the draft may use):
"""
${String(item.cv || '').slice(0, 6000)}
"""
Return JSON only:
{"invented":[{"quote":"…","why":"not on the CV / wrong firm fact"}],
 "answers_question": true|false,
 "specific_to_firm": true|false,
 "sounds_human": 1-5,
 "problems":["… each a concrete fault, quote the words"],
 "better":"a better answer using ONLY facts on the CV, same length or shorter",
 "engine_rule":"one general rule the engine should follow to avoid the main problem"}`;
}
export async function reviewDraft(item, opts = {}) {
  const r = await geminiJson(draftReviewPrompt(item), { temperature: 0.2, timeoutMs: 45000, ...opts });
  return r.ok ? { id: item.id, ok: true, model: r.model, ...r.data } : { id: item.id, ok: false, error: r.error };
}

// ---------- Every line on the site (10 Dec, Kayyor: "apply that logic to the whole thing") ----------
// Gemini gives a second opinion on each line: keep it, polish it, or fix a fact. It never changes anything itself: Claude
// merges (best of both), Kayyor approves in the copy studio, then the line ships. Students only ever see one version.
// Short labels/buttons (under 6 words) are skipped. Words attributed to a named person are never rewritten (flag only).
export function copyBatches(lines = [], size = 25) {
  const keep = lines.filter(l => String(l.text || '').split(/\s+/).length >= 6);
  const out = []; for (let i = 0; i < keep.length; i += size) out.push({ id: `copy:${i / size}`, kind: 'copy', lines: keep.slice(i, i + size) });
  return out;
}
export function copyReviewPrompt(batch) {
  return `You are a sharp UK editor who worked 20 years in banking, reviewing a careers site for UK finance students.
British English. Plain, warm, specific. No hype, no Americanisms, no em-dash-heavy "AI" style.
For EACH line: if it's already good, say keep. Otherwise polish it (clearer, more human, same meaning, same length or
shorter) or fix it (a factual or arithmetic error: quote it and say why). Never invent facts, statistics or firm claims.
If a line is a quote attributed to a named person, never rewrite it: only flag a problem.
Lines (id, where it appears, text):
${batch.lines.map(l => `- ${l.id} | ${l.where || ''} | ${l.text}`).join('\n')}
Return JSON only:
{"lines":[{"id":"…","verdict":"keep"|"polish"|"fix","suggestion":"… (omit for keep)","why":"… (one short reason)"}]}`;
}
export async function reviewCopyBatch(batch, opts = {}) {
  const r = await geminiJson(copyReviewPrompt(batch), { temperature: 0.2, timeoutMs: 60000, ...opts });
  return r.ok ? { id: batch.id, ok: true, model: r.model, ...r.data } : { id: batch.id, ok: false, error: r.error };
}

// ---------- Every STOCK answer in the code, read live from the libraries (10 Dec, Kayyor: "anything with stock answers
// - all the Learn hub, all the firm packs - should have Claude and Gemini on it") ----------
// Read from the code itself, not a snapshot, so new content is covered automatically. Add a library here when it holds
// student-facing content. Every string of 8+ words is reviewed with its path (lib › key › …), in batches.
export const CONTENT_LIBS = ['concept-questions', 'learning-hub', 'firm-insight', 'firm-results', 'firm-process', 'how-to-answer',
  'technical-answers', 'worked-answers', 'question-banks', 'hirevue-set', 'assessment-centre', 'master-skills', 'cv-tips'];
export async function stockContent({ libs = CONTENT_LIBS, base = new URL('./', import.meta.url) } = {}) {
  const out = [], seen = new Set();
  for (const lib of libs) {
    const m = await import(new URL(`${lib}.mjs`, base).href);
    const walk = (x, path, d = 0) => {
      if (d > 8 || x == null) return;
      if (typeof x === 'string') {
        if (x.split(/\s+/).length >= 8 && !/^https?:/.test(x) && !seen.has(x)) { seen.add(x); out.push({ id: path.join('›'), section: lib, where: path.slice(1).join(' › '), text: x }); }
        return;
      }
      if (typeof x === 'object' && !(x instanceof RegExp)) for (const [k, v] of Object.entries(x)) walk(v, [...path, k], d + 1);
    };
    for (const [k, v] of Object.entries(m)) if (typeof v !== 'function') walk(v, [lib, k]);
  }
  return out;
}
