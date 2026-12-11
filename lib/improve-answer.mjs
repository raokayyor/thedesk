// The Desk · "Improve my answer" for competency practice (11 Dec, Kayyor: "you don't really give an improved answer").
// Gives back THEIR answer, improved: put in the right order (scene → their part → what they did → result → why it
// matters), stock phrases cut, spoken tics and "i" cleaned up, and a clear [gap] where a missing piece belongs.
// Never invents a fact, a number or a result. Never turns "we" into "I" (that would claim credit): it asks instead.
import { tagLive, markAnswer } from './competency-rubric.mjs';

const FILLER_SENT = /\b(thrive in|collaborative environment|team player|excellent communication|passionate about|synergy|go-getter|people person|hard[- ]?working)\b/i;
const TICS = /\b(um+|uh+|er+|basically|literally|you know|kind of|sort of|like,)\s*/gi;
const ORDER = ['S', 'T', 'A', 'R', '+'];
const ROUTE_LINK = {
  markets: 'On a trading desk, that’s [how it would help you there].', ib: 'On a deal team, that’s [how it would help you there].',
  am: 'In asset management, that’s [how it would help you there].', big4: 'On an audit team, that’s [how it would help you there].',
};
export const GAP = {
  S: '[Where and when was this, and what was at stake?]',
  T: '[What was your part? Start with "I".]',
  A: '[One thing you did yourself, and how you worked with others.]',
  R: '[What changed because of it? A number if you have one.]',
  '+': '[What it taught you, and why that matters in this job.]',
};
const tidy = s => { let t = String(s).replace(TICS, '').trim().replace(/^(so|and|then|well|ok|okay|right)\b[,]?\s+/i, '').replace(/\bi\b/g, 'I').replace(/\bi'(m|ve|d|ll)\b/gi, "I'$1").replace(/\s+/g, ' ').trim();
  t = t.charAt(0).toUpperCase() + t.slice(1); return /[.!?]$/.test(t) ? t : t + '.'; };
const weOnly = s => /\bwe\b/i.test(s) && !/\b(i|my|me)\b/i.test(s);

export function improveAnswer(answer, competency = 'teamwork', { route = '' } = {}) {
  const before = markAnswer(answer, competency);
  const tagged = tagLive(answer, competency);
  const groups = Object.fromEntries(ORDER.map(k => [k, []])); const cut = []; const changes = [];
  let last = 'S';
  for (const { text, tag } of tagged) {
    if (FILLER_SENT.test(text) && !/\d/.test(text)) { cut.push(text); continue; }
    const looksResult = /\d|[£%]/.test(text) && /\b(mark|grade|top|won|first|second|third|place|placed|%|£|score|ranked|award|prize|record|target|saved|raised|up|down)\b/i.test(text);
    let k = tag === 'R' || (!tag || tag === 'A') && looksResult ? 'R' : (tag || (last === 'S' ? 'A' : last));
    last = k;
    let t = tidy(text);
    if ((k === 'T' || k === 'A') && weOnly(text)) { t += ' [What did you do here yourself?]'; changes.push('Asked what YOU did where you said "we"'); }
    groups[k].push(t);
  }
  // their own part often sits in an "I did…" sentence the tagger filed under action: use it as the part
  if (!groups.T.length) { const i = groups.A.findIndex(t => /^I\s+(did|built|led|ran|wrote|took|handled|was responsible|owned|made|created|prepared|analysed|analyzed|organised|organized)\b/.test(t)); if (i > -1) groups.T.push(...groups.A.splice(i, 1)); }
  if (cut.length) changes.push(`Cut ${cut.length} stock phrase${cut.length > 1 ? 's' : ''}`);
  const parts = []; const gaps = [];
  for (const k of ORDER) {
    if (groups[k].length) { parts.push(groups[k].join(' ')); continue; }
    const g = k === '+' && ROUTE_LINK[route] ? ROUTE_LINK[route] : GAP[k];
    parts.push(g); gaps.push(k);
  }
  const orig = tagged.map(t => t.tag).filter(Boolean).join('');
  const now = ORDER.filter(k => groups[k].length).join('');
  if (orig && orig !== now && orig.replace(/(.)\1+/g, '$1') !== now) changes.push('Put it in order: scene, your part, what you did, result, why it matters');
  if (TICS.test(answer) || /\bi\b/.test(answer)) changes.push('Tidied the spoken bits');
  const improved = parts.join(' ').replace(/\s+/g, ' ').trim();
  return { improved, gaps, changes: [...new Set(changes)], cut, before: before.score, outOf: before.outOf,
    note: gaps.length ? `Fill the ${gaps.length} gap${gaps.length > 1 ? 's' : ''} in brackets with your own facts, then say it out loud.` : 'All five parts are there. Say it out loud and time it: aim for about 90 seconds.' };
}
