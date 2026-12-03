// The Desk: marking for the free HireVue question (3 Dec, Rao). One question (teamwork), one matrix. Leadership kept for members.
// Rule-based and deterministic: the same answer always gets the same mark. Evidence = the exact sentence that earned the points.
// This is The Desk's practice framework, NOT HireVue's or any employer's scoring.
const SENT = t => (String(t || '').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).map(s => s.trim()).filter(Boolean);
const I = /\b(I|I'm|I've|I'd|my)\b/;
const ACT = /\b(organised|organized|allocated|assigned|checked|built|created|analysed|analyzed|compared|reconciled|called|asked|resolved|proposed|suggested|changed|wrote|prepared|tested|scheduled|explained|trained|reviewed|negotiated|calculated|presented|split|divided|set up|ran|decided|chose|took|planned|researched|designed|led|managed|coordinated|delegated|persuaded|convinced|spotted|fixed|stepped in)\b/i;
const SITUATION = s => /\b(during|when|last|at|while|in our|in my|for our|in (19|20)\d\d)\b/i.test(s) && /\b(project|shift|internship|event|team|deadline|client|competition|society|job|presentation|week|month|term|module|challenge|pitch|store|shop|club)\b/i.test(s) && !/\b(always|usually|generally)\b/i.test(s);
const RESULT = s => /\b(result|achieved|reduced|increased|saved|raised|completed|finished|delivered|met|resolved|approved|won|improved|passed|stopped|grew|cut|came|ranked|placed|hit)\b/i.test(s) && (/\b(by|to|before|on time|deadline|as a result|so that|which meant|resulted|without|first|second|top)\b/i.test(s) || /\d|[£%]/.test(s));
const REFLECT = s => /\b(learned|learnt|next time|would do|would change|taught me|in future|realised|realized|now I)\b/i.test(s);
const FILLER = /\b(thrive in|collaborative environment|team player|excellent communication|passionate about|synergy|leverage|hardworking|go-getter|people person)\w*/i;

export const MATRICES = {
  teamwork: [
    { key: 'situation', label: 'A specific team situation', max: 2, test: SITUATION, fix: 'Name where and when it happened, and what was at stake.' },
    { key: 'part', label: 'Your part, not "we"', max: 2, test: s => I.test(s) && /\b(responsible|my (part|role|job)|I (took|was in charge|handled|owned|looked after))\b/i.test(s), fix: 'Say what you were responsible for. "We" hides you from the marker.' },
    { key: 'others', label: 'How you worked with others', max: 2, test: s => I.test(s) && /\b(with|together|helped|agreed|disagreed|split|divided|shared|asked|supported|listened|compromise|handed|checked in)\b/i.test(s) && ACT.test(s), fix: 'Show one moment you worked with someone: helped, agreed, or sorted a disagreement.' },
    { key: 'result', label: 'The result', max: 2, test: RESULT, fix: 'Say what changed because of the team, with a number if you can.' },
    { key: 'learned', label: 'What you learned', max: 1, test: REFLECT, fix: "One line on what you'd do next time." },
  ],
  leadership: [
    { key: 'situation', label: 'A specific situation', max: 2, test: SITUATION, fix: 'Name where and when it happened, and what was at stake.' },
    { key: 'call', label: 'You made the call', max: 2, test: s => I.test(s) && /\b(decided|chose|took charge|took the lead|stepped in|set up|started|led|proposed|made the call)\b/i.test(s), fix: 'Say the decision you made yourself.' },
    { key: 'others', label: 'You brought others with you', max: 2, test: s => /\b(persuaded|convinced|delegated|assigned|allocated|motivated|got (the|everyone|them)|organised|organized|coordinated|briefed|trained)\b/i.test(s), fix: 'Show how you got other people on board.' },
    { key: 'result', label: 'The result', max: 2, test: RESULT, fix: 'Say what changed because of you, with a number if you can.' },
    { key: 'learned', label: 'What you learned', max: 1, test: REFLECT, fix: "One line on what you'd do next time." },
  ],
};
const CONCISE = { key: 'concise', label: 'Clear, no filler', max: 1, fix: 'Cut the stock phrases and say what happened.' };

export function markAnswer(answer, competency = 'teamwork') {
  const rows0 = MATRICES[competency] || MATRICES.teamwork;
  const text = String(answer || '').trim(); const words = (text.match(/\S+/g) || []).length; const sents = SENT(text);
  const rows = rows0.map(r => { const ev = sents.find(r.test) || ''; return { key: r.key, label: r.label, max: r.max, score: ev ? r.max : 0, evidence: ev, fix: ev ? null : r.fix }; });
  const concise = words >= 40 && words <= 300 && !FILLER.test(text);
  rows.push({ key: CONCISE.key, label: CONCISE.label, max: 1, score: concise ? 1 : 0, evidence: concise ? '' : null, fix: concise ? null : CONCISE.fix });
  return { competency: MATRICES[competency] ? competency : 'teamwork', score: rows.reduce((n, r) => n + r.score, 0), outOf: 10, rows, words,
    note: "How we mark it: The Desk's practice framework, based on what video interview assessors look for. Not HireVue's or any employer's own scoring." };
}
