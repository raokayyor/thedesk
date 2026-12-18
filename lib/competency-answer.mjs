// The Desk: ONE free built competency answer (Dec 2026). Same rules as "Why {route}": every fact from the CV,
// fixed approved wording [RAO], deterministic. Members get all six.
import { parseCv, competencyCheck, COMPETENCIES, PROOF_RX, routeKind, roleLabel } from './cv-fault-framework.mjs';
import { proofSentence } from './why-firm-answer.mjs';

// What the competency means, in one line the student can say. [RAO approve]
const MEANS = {
  leadership: 'That taught me that leading means making the call and owning what happens next.',
  teamwork: 'That taught me that a team works when everyone knows their part and does it properly.',
  communication: 'That taught me to say clearly what matters, to the right person, at the right time.',
  commercial: 'That taught me to think about what something costs and what it earns.',
  analytical: 'That taught me to let the numbers decide, not my first instinct.',
  drive: 'That taught me I can keep going when something takes real effort over a long time.',
};
const ROUTE_TASK = { ib: 'a pitch book', markets: 'a trade', am: 'an investment idea', big4: 'an audit file', consulting: 'a client deck', unsure: 'a piece of work' };
const ROUTE_WORD = { ib: 'a deal team', markets: 'a trading desk', am: 'an investment team', big4: 'an audit team', consulting: 'a client team', unsure: 'the team I join' };
// Only build from a line that says what they DID (an action), never a title or membership line.
const ACTION_RX = /^(helped|assisted|supported|[a-z]+ed|ran|run|led|lead|built|wrote|write|made|took|set up|won|sold|taught|kept|grew|cut|coach|tutor|train|organise|organize|manage|serve|serving|stacking|working|handle|analyse|analyze|present|research|review|test|process|prepare|create|plan|deliver|teach|supervise|recommend|keep|collect|cover|interview|screen|spot)\w*\b/i;
const RESULT_RX = /\b(which|so that|so the|leading to|led to|resulting in|saving|saved|raising|raised|cut|reduced|increased|grew|won|ranked|flagged|adopted|selected|narrowed|of whom|used by|used in|reached|invited to|returned|stopped|improved|now has)\b/i;

// 18 Dec: "Spring Insight Participant" → "Spring Insight programme" ("I did a spring insight participant" was wrong).
const progTitle = t => { const c = t.replace(/\s+(participant|attendee|delegate|intern|student|candidate)s?$/i, '').trim();
  return /\b(week|day|programme|program|internship|experience|scheme|placement)$/i.test(c) ? c : `${c} programme`; };
export function buildCompetencyAnswer(cvText, route = '', { competency = null, useLine = null } = {}) {
  const cv = parseCv(cvText); const check = competencyCheck(cvText); const kind = routeKind(route);
  const lineOf = r => r && cv.lines.find(l => l.text === r.evidence && ['internship', 'experience', 'positions'].includes(l.section) && ACTION_RX.test(l.text) && !/^member\b|\bmember$/i.test(l.text));
  const shown = check.rows.filter(r => r.status === 'shown' && lineOf(r));
  const weak = check.rows.filter(r => r.status === 'weak' && lineOf(r));
  // Leadership or teamwork first (Rao), then any proven one; else the best weak one (and show the gap).
  const pick = competency ? [...shown, ...weak].find(r => r.id === competency) || null
    : shown.find(r => r.id === 'leadership') || shown.find(r => r.id === 'teamwork') || shown[0]
    || weak.find(r => r.id === 'leadership') || weak.find(r => r.id === 'teamwork') || weak[0] || null;
  // 4 Dec: the student can choose a different line from their CV for this question (useLine = that line's text)
  const chosen = useLine ? cv.lines.find(l => l.text === useLine && ['internship', 'experience', 'positions'].includes(l.section)) : null;
  if (!pick && !chosen) return { unavailable: true, reason: 'no experience line to build from' };
  const item = chosen || lineOf(pick);
  const c = COMPETENCIES.find(x => x.id === (competency || pick.id));
  const proof = proofSentence(item).sentence;                                // "At HSBC, I spotted a fraudulent cheque…"
  const title = item.role ? roleLabel(item.role).split(' · ')[0] : null;
  const lowerTitle = t => t.split(' ').map(w => /[A-Z].*[A-Z&]|&/.test(w) ? w : w.toLowerCase()).join(' ');   // keep M&A, PwC, GCSE
  // 4 Dec: split "At Sainsbury's Local, Headingley, I worked…" at the first ", I ", not the first comma
  const atM = proof.match(/^(At .*?), (I\b.*)$/); const atPart = atM ? atM[1] : proof.split(',')[0];
  const scene = !title || !proof.startsWith('At ') ? null
    // 7 Dec (Amelia): "LVMH valuation — University Corporate Finance project" → "In my university corporate finance project, I did an LVMH valuation."
    : /\b(project|module|coursework|dissertation|case competition)\b/i.test(atPart) ? `In my ${lowerTitle(atPart.replace(/^At /, '')).replace(/^(a|an|the|my) /i, '')}, I did ${/^[aeiou]/i.test(title) || /^[FHLMNRSX][A-Z]/.test(title) ? 'an' : 'a'} ${title}.`
    : item.section === 'positions' || /\b(head of|president|vice[- ]president|treasurer|secretary|captain|chair\w*|founder|co-founder|editor|director|officer|lead|committee)\b/i.test(title) ? `${atPart}, I was ${/^(founder|co-founder|president|captain|treasurer|secretary|chair\w*|head of|editor|vice)/i.test(title) ? 'the' : /^[aeiou]/i.test(title) ? 'an' : 'a'} ${lowerTitle(title)}.`   // 14 Dec: "I was Captain" → "I was the captain"
    : /\b(spring week|spring insight|insight (day|week|programme|program)|virtual (experience|internship|insight)|work experience|open day|discovery (day|week)|programme|program)\b/i.test(title) ? (() => { const t = progTitle(title); return `${atPart}, I did ${/^[aeiou]/i.test(t) ? 'an' : 'a'} ${lowerTitle(t)}.`; })()
    : `${atPart}, I worked as ${/^[aeiou]/i.test(title) ? 'an' : 'a'} ${lowerTitle(title)}.`;
  const hasNum = /\d/.test(item.text), hasRes = RESULT_RX.test(item.text);
  const gap = !hasNum && !hasRes ? '[Add the result: how many, how much, and what changed because of you.]'
    : !hasRes ? '[Add what changed because of you.]' : !hasNum ? '[Add a number: how many or how much.]' : null;
  // 9 Dec (member walkthrough): "I would bring the same drive to a deal team" read as template. The close now says
  // what the skill looks like in the job, for that route.
  const team = ROUTE_WORD[kind] || ROUTE_WORD.unsure;
  const task = ROUTE_TASK[kind] || ROUTE_TASK.unsure;
  const close = ({ leadership: `On ${team}, that's spotting a problem with ${task} and fixing it before anyone asks.`,
    teamwork: `On ${team}, your part of ${task} only works if it fits with everyone else's.`,
    communication: `On ${team}, that's explaining ${task} in two sentences to someone senior and busy.`,
    commercial: `On ${team}, the question behind everything is what it costs and what it earns.`,
    analytical: `On ${team}, that means checking the numbers behind ${task} before anyone relies on them.`,
    drive: `On ${team}, the work often lands late in the day, and it still has to be right.` })[c.id] || `That's what ${team} needs from day one.`;
  const parts = { scene, action: scene ? (atM ? atM[2] : proof.replace(/^At [^,]+, /, '')) : proof, gap, means: MEANS[c.id], close };
  const action = parts.action.charAt(0).toUpperCase() + parts.action.slice(1);
  const answer = [scene, action, gap, MEANS[c.id], close].filter(Boolean).join(' ');
  return { competency: c.id, label: c.label, question: c.question, answer, parts: { ...parts, action }, proofLine: item.text,
    complete: !gap, note: gap ? 'This answer is missing part of the story. The bracket shows what to add.' : 'Built from your own line. Members get one like this for all six.' };
}
