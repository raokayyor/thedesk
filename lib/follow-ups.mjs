// The Desk: competency interview follow-ups (4 Dec, Kayyor: "ask follow-up probing ones that we think they could be asked").
// A live interviewer probes the weakest part of your answer. So the follow-up is chosen from the FIRST row of the
// 10-point matrix you missed, and quotes your own words where we can (a "we" count, your vague phrase). Strong answer
// (9–10/10) → a classic harder question for that competency. Deterministic: the same answer always gets the same follow-up.
import { markAnswer, MATRICES } from './competency-rubric.mjs';

// Which missed row matters most, per competency (interviewers go for "you" and "the result" first).
const PRIORITY = {
  teamwork: ['part', 'result', 'learned', 'situation', 'others', 'concise'],
  leadership: ['call', 'result', 'others', 'situation', 'learned', 'concise'],
  communication: ['how', 'audience', 'result', 'situation', 'learned', 'concise'],
  analytical: ['method', 'finding', 'data', 'situation', 'learned', 'concise'],
  commercial: ['what', 'view', 'numbers', 'why', 'next', 'concise'],
  drive: ['setback', 'effort', 'result', 'goal', 'learned', 'concise'],
};
const ASK = {
  situation: 'When exactly was this, and what was at stake?',
  part: 'What was your part, exactly? Not the team’s: yours.',
  call: 'What decision did you make yourself?',
  others: 'Tell me about one moment with someone else in the team. Did you ever disagree?',
  result: 'What changed because of you? Give me a number.',
  learned: 'Why does that matter for this job?',
  concise: 'Say that again without the adjectives: what did you actually do?',
  audience: 'Who exactly needed to understand it, and why was it hard for them?',
  how: 'How exactly did you make it simple? Walk me through it.',
  data: 'What data did you use, and how much of it?',
  method: 'Walk me through what you did with the numbers, step by step.',
  finding: 'What did the numbers tell you, and what did you do about it?',
  what: 'Which company, and what exactly happened?',
  why: 'Why did they do it? What do they gain?',
  numbers: 'What’s the one number that matters here?',
  view: 'Is it a good idea? What’s the biggest risk?',
  next: 'What would prove you wrong?',
  goal: 'What exactly were you aiming for, and why was it hard?',
  effort: 'How long did it take, and what were you doing alongside it?',
  setback: 'What went wrong along the way, and what did you do about it?',
};
// The classic harder questions when the answer was already strong.
export const STRETCH = {
  teamwork: ['What if one person wasn’t pulling their weight? What would you have done?', 'If I called your teammate, what would they say you did?'],
  leadership: ['Tell me about a decision you made that people disagreed with.', 'What would you do differently as the leader next time?'],
  communication: ['How did you check they’d actually understood?', 'Tell me about a time it didn’t land. What happened?'],
  analytical: ['What could have made your numbers wrong?', 'If you’d had another week, what would you have checked?'],
  commercial: ['What would make you change your view?', 'Who loses out from this, and why?'],
  drive: ['Why did you keep going when it got hard?', 'What’s the hardest thing you’ve given up on, and why?'],
};
const VAGUE_RESULT = /\b(we did (really |very )?well( in the end)?|it was (really |very )?good|it went (really |very )?well|was (a|very) success(ful)?|delivered (it |the project )?on time|it (really )?helped|things improved|it improved|everyone was happy|achieved our (goals?|objectives?))\b/i;
const VAGUE_SITUATION = /\b(a (group|uni|university|school) project|a project|at uni(versity)?|at work|in a team|one time|a while ago)\b/i;
const FILLER = /\b(team player|thrive in|collaborative environment|passionate about|hard[- ]?working|excellent communication|go-getter|people person)\b/i;

export function followUp(answer, competency = 'teamwork') {
  const comp = MATRICES[competency] ? competency : 'teamwork';
  const m = markAnswer(answer, comp); const text = String(answer || '');
  if (m.score >= 9) { const s = STRETCH[comp][(text.length % STRETCH[comp].length)]; return { question: s, kind: 'stretch', because: 'Strong answer. A good interviewer pushes harder.', score: m.score }; }
  const missed = new Set(m.rows.filter(r => !r.score).map(r => r.key));
  const key = PRIORITY[comp].find(k => missed.has(k)) || [...missed][0];
  let q = ASK[key] || ASK.result, quoted = null;
  const we = (text.match(/\bwe\b/gi) || []).length, iCount = (text.match(/\b(i|my)\b/gi) || []).length;
  if ((key === 'part' || key === 'call') && we >= 3 && we > iCount) { q = `You said “we” ${we} times. What did you do yourself?`; quoted = 'we'; }
  if (key === 'result') { const v = text.match(VAGUE_RESULT); if (v) { quoted = v[0]; q = `You said “${v[0]}”. How do you know? What was the number?`; } }
  if (key === 'situation') { const v = text.match(VAGUE_SITUATION); if (v) { quoted = v[0]; q = `You said “${v[0]}”. Which one, when, and what was it worth?`; } }
  if (key === 'concise') { const v = text.match(FILLER); if (v) { quoted = v[0]; q = `You said “${v[0]}”. Show me, don’t tell me: what did you actually do?`; } }
  return { question: q, kind: 'probe', row: key, quoted, because: m.rows.find(r => r.key === key)?.fix || null, score: m.score };
}
// For the prep screen: "They may also ask…" (2 likely follow-ups, before they answer).
export const likelyFollowUps = (competency = 'teamwork') => { const c = MATRICES[competency] ? competency : 'teamwork'; return [ASK[PRIORITY[c][0]], ASK[PRIORITY[c][1]]]; };

// After they answer the follow-up: mark the answer + follow-up together, and say whether the missed point is now covered.
export function markWithFollowUp(answer, followAnswer, competency = 'teamwork') {
  const comp = MATRICES[competency] ? competency : 'teamwork'; const f = followUp(answer, comp);
  const before = markAnswer(answer, comp), after = markAnswer(`${String(answer || '').trim()} ${String(followAnswer || '').trim()}`, comp);
  const fixed = f.row ? !!after.rows.find(r => r.key === f.row)?.score : null;
  return { followUp: f, before: before.score, after: Math.max(before.score, after.score), fixed, rows: after.rows,
    line: f.kind === 'stretch' ? 'Strong answers get harder questions. That’s a good sign.' : fixed ? 'You fixed that part. Put it in your first answer next time.' : 'Still missing. Use the line above in your next attempt.' };
}
