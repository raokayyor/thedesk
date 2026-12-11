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
  // a "we did X" opener with no time or place is still the scene: use it rather than leaving the scene empty
  if (!groups.S.length && groups.A.length && !/\b(I|my)\b/.test(groups.A[0].replace(/ \[[^\]]*\]$/, ''))) groups.S.push(groups.A.shift().replace(/ \[What did you do here yourself\?\]$/, ''));
  if (!groups.T.length) { const pool = [...groups.A, ...groups.R]; const t = pool.find(x => /^I\s+(did|built|led|ran|wrote|took|handled|was (responsible|in charge)|owned|made|created|prepared|analysed|analyzed|organised|organized|decided)\b/.test(x));
    if (t) { for (const g of [groups.A, groups.R]) { const i = g.indexOf(t); if (i > -1) g.splice(i, 1); } groups.T.push(t); } }
  if (cut.length) changes.push(`Cut ${cut.length} stock phrase${cut.length > 1 ? 's' : ''}`);
  const parts = []; const gaps = [];
  for (const k of ORDER) {
    if (groups[k].length) { parts.push(groups[k].join(' ')); continue; }
    if (k === 'R' && [...groups.T, ...groups.A].some(t => /\d|[£%]/.test(t) && /\b(raised|saved|cut|grew|won|got|reached|increased|reduced|placed|ranked|scored)\b/i.test(t))) continue;   // the result is already in their part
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

// ---------- 11 Dec: the same for written APPLICATION answers (Kayyor: "do the same for the application questions") ----------
// Story questions reuse the competency shape. "Why" questions get their own shape. Word limits are checked, never
// auto-cut (cutting changes meaning): we say how far over, and which sentence is the obvious one to trim.
const THEME_COMPETENCY = { teamwork: 'teamwork', leadership: 'leadership', challenge: 'drive', commercial: 'commercial', integrity: 'drive' };
const GENERIC = /\b(prestigious|world[- ]class|world[- ]leading|leading (global )?(firm|bank|institution)|renowned|reputation for excellence|dynamic|fast[- ]paced|cutting[- ]edge|unparalleled|exceptional (culture|people|training)|great (culture|people)|i have always (wanted|been interested|dreamed)|ever since i was (young|a child|little))\b/i;
const WHY_SHAPE = {
  whyFirm: [
    ['firm', s => /\b([A-Z][\w&.]+(?:\s[A-Z][\w&.]+)*)\b/.test(s) && /\b(division|desk|deal|advised|client|results?|strategy|business|programme|team|office|launched|grew|revenue|people i (spoke|met)|spoke to|met)\b/i.test(s), '[One specific fact about this firm you found yourself: a deal, a result, a person you spoke to.]'],
    ['you', s => /\b(i|my)\b/i.test(s) && /\b(internship|worked|built|led|ran|society|fund|project|experience|when i|at )\b/i.test(s), '[One thing you have done that links to it.]'],
    ['fit', s => /\b(because|which is why|that's why|so i|means i|suits|want to)\b/i.test(s), '[Why that makes this firm the right place for you, not just a good firm.]'],
  ],
  whyDivision: [
    ['job', s => /\b(desk|deal|client|trade|pitch|model|portfolio|audit|research|day[- ]to[- ]day|the job|the role|analysts?)\b/i.test(s), '[What the job actually involves, day to day.]'],
    ['you', s => /\b(i|my)\b/i.test(s) && /\b(internship|worked|built|led|ran|society|fund|project|traded|modelled|when i)\b/i.test(s), '[Something you have done that shows you would be good at it.]'],
    ['fit', s => /\b(because|which is why|that's why|enjoy|want to|suits)\b/i.test(s), '[Why this division, not another one.]'],
  ],
  values: [
    ['value', s => /\b(value|principle|commitment|integrity|excellence|client|teamwork|respect|partnership|inclusion|accountab\w+)\b/i.test(s), '[Name ONE value, in the firm’s own words from its careers page.]'],
    ['you', s => /\b(i|my)\b/i.test(s) && /\b(when|at|during|in my|i (did|led|ran|built|helped|chose|decided))\b/i.test(s), '[One real time you showed it, from your CV.]'],
    ['fit', s => /\b(because|matters|which is why|that's why|means)\b/i.test(s), '[Why it matters to you at this firm.]'],
  ],
};
const SENTS = t => (String(t || '').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).map(s => s.trim()).filter(Boolean);
const wc = t => (String(t).replace(/\[[^\]]*\]/g, '').match(/\S+/g) || []).length;

export function improveApplicationAnswer(answer, { theme = 'teamwork', route = '', wordLimit = null } = {}) {
  let out;
  if (THEME_COMPETENCY[theme]) out = improveAnswer(answer, THEME_COMPETENCY[theme], { route });
  else {
    const shape = WHY_SHAPE[theme] || WHY_SHAPE.whyDivision; const changes = [], cut = [], groups = shape.map(() => []), loose = [];
    for (const s of SENTS(answer)) {
      if ((FILLER_SENT.test(s) || GENERIC.test(s)) && !/\d/.test(s) && !shape[0][1](s)) { cut.push(s); continue; }
      const t = tidy(s); const i = shape.findIndex(([, test]) => test(s));
      (i > -1 ? groups[i] : loose).push(t);
    }
    if (cut.length) changes.push(`Cut ${cut.length} line${cut.length > 1 ? 's' : ''} any applicant could write`);
    const gaps = [];
    const parts = shape.map(([key, , gap], i) => { if (groups[i].length) return groups[i].join(' '); gaps.push(key); return gap; });
    if (loose.length) parts.splice(1, 0, loose.join(' '));
    if (SENTS(answer).length > 1) changes.push('Put it in order: the firm or job, then you, then why it fits');
    out = { improved: parts.join(' ').replace(/\s+/g, ' ').trim(), gaps, changes: [...new Set(changes)], cut,
      note: gaps.length ? `Fill the ${gaps.length} gap${gaps.length > 1 ? 's' : ''} in brackets with your own research and experience.` : 'All three parts are there. Read it once out loud: does it sound like you?' };
  }
  const words = wc(out.improved);
  if (wordLimit) {
    if (words > wordLimit) {
      const longest = SENTS(out.improved.replace(/\[[^\]]*\]/g, '')).sort((a, b) => b.split(' ').length - a.split(' ').length)[0];
      out.limit = { words, wordLimit, over: words - wordLimit, note: `${words - wordLimit} words over the ${wordLimit}-word limit. Trim the scene first; the longest sentence is: "${longest}"` };
    } else out.limit = { words, wordLimit, over: 0, note: `${words} of ${wordLimit} words, before you fill the gaps.` };
  }
  return out;
}
