// The Desk · second-opinion review of every model answer (10 Dec, Kayyor: "whatever answer we put on the site has been
// verified by both of you"). Gemini critiques each answer and drafts a better one; Claude merges line by line and checks
// facts and arithmetic; Kayyor or a practitioner approves in the copy studio. Review status is INTERNAL ONLY: the site never
// shows "Claude / Gemini / human" anywhere (Kayyor, 10 Dec).
import { CONCEPT_QUESTIONS } from './concept-questions.mjs';
import { TECHNICAL_ANSWERS, SPOKEN } from './technical-answers.mjs';
import { WORKED_ANSWERS } from './worked-answers.mjs';
import { geminiJson } from './gemini.mjs';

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
