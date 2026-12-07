// The Desk · ANSWER COACH (7 Dec, Kayyor: "not sure of the way the answer and the advice is presented").
// After the grade, show THEIR answer with each missing piece marked where it belongs, plus one question that gets it.
// Never writes the missing piece for them: the gap is a [bracketed prompt] in their own answer.
import { markAnswer, tagLive, MATRICES } from './competency-rubric.mjs';

// Where each row's missing piece goes in a STAR+ answer
const PLACE = { situation: 'start', problem: 'start', what: 'start', call: 'action', others: 'action', part: 'action', how: 'action', method: 'action', data: 'action', audience: 'start', setback: 'start', kept: 'action', why: 'action', result: 'result', finding: 'result', learned: 'end', concise: null };
const ASK = {
  situation: 'Where were you, when, and what had to get done?', call: 'What did you decide yourself, at what moment?', others: 'How did you get the others behind it: what did you say or do?',
  part: 'What was your part, in the first person?', how: 'How exactly did you make it clear: an example, a picture, a summary?', audience: 'Who needed to understand it, and why was it hard for them?',
  data: 'What data did you look at, and how much of it?', method: 'What step did you take with the numbers?', finding: 'What did the numbers show, and what did you do about it?',
  result: 'What changed because of you? A number if you can.', learned: 'Why does that matter in this job?',
};
export function coachAnswer(answer, competency = 'teamwork') {
  const comp = MATRICES[competency] ? competency : 'teamwork'; const m = markAnswer(answer, comp);
  const sents = tagLive(answer, comp); const missing = m.rows.filter(r => !r.score && PLACE[r.key] !== null);
  const gap = r => `[${r.fix.replace(/\.$/, '')}]`;
  const byPlace = p => missing.filter(r => (PLACE[r.key] || 'action') === p);
  const lastA = Math.max(-1, ...sents.map((s, i) => /^[AT]$/.test(s.tag) ? i : -1));
  const lastR = Math.max(-1, ...sents.map((s, i) => s.tag === 'R' ? i : -1));
  const out = [];
  byPlace('start').forEach(r => out.push({ gap: true, key: r.key, text: gap(r) }));
  sents.forEach((s, i) => {
    out.push({ text: s.text, tag: s.tag });
    if (i === (lastA >= 0 ? lastA : 0)) byPlace('action').forEach(r => out.push({ gap: true, key: r.key, text: gap(r) }));
    if (i === (lastR >= 0 ? lastR : Math.max(lastA, 0))) byPlace('result').forEach(r => out.push({ gap: true, key: r.key, text: gap(r) }));
  });
  byPlace('end').forEach(r => out.push({ gap: true, key: r.key, text: gap(r) }));
  const top = missing.sort((a, b) => b.max - a.max)[0];
  return { score: m.score, rows: m.rows, improved: out,
    headline: m.score >= 9 ? 'Strong answer. Keep it, and say it the same way next time.' : top ? `Biggest gain: ${top.label.toLowerCase()} (+${top.max}).` : 'Close. Tighten the wording.',
    next: top ? { key: top.key, ask: ASK[top.key] || top.fix, worth: top.max } : null,
    keep: m.rows.filter(r => r.score === r.max && r.key !== 'concise').map(r => r.label) };
}
