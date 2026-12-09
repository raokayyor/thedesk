// The Desk: marking for the free HireVue question (3 Dec, Rao). One question (teamwork), one matrix. Leadership kept for members.
// Rule-based and deterministic: the same answer always gets the same mark. Evidence = the exact sentence that earned the points.
// This is The Desk's practice framework, NOT HireVue's or any employer's scoring.
const SENT0 = t => (String(t || '').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).map(s => s.trim()).filter(Boolean);
// Spoken answers arrive unpunctuated (speech-to-text): split them at natural breaks so the evidence quote is one idea, not the whole answer.
const BREAK = /\s+(?=(?:so|then|when|but|because|as a result|in the end|after that|which meant|i learned|i learnt|i realised|i realized|my part|my role|next time)\b)/i;
const SENT = t => { const s = SENT0(t); const words = (String(t).match(/\S+/g) || []).length;
  return s.length * 35 >= words ? s : s.flatMap(x => x.split(BREAK)).map(x => x.trim()).filter(x => x.split(/\s+/).length >= 3); };
const I = /\b(i|i'm|i've|i'd|my)\b/i;   // case-insensitive: speech-to-text often writes "i"
const ACT = /\b(organised|organized|allocated|assigned|checked|built|created|analysed|analyzed|compared|reconciled|called|asked|resolved|proposed|suggested|changed|wrote|prepared|tested|scheduled|explained|trained|reviewed|negotiated|calculated|presented|split|divided|set up|ran|decided|chose|took|planned|researched|designed|led|managed|coordinated|delegated|persuaded|convinced|spotted|fixed|stepped in)\b/i;
// 9 Dec: also "in second year", "over the summer", "as treasurer of…" (a paying student's specific answer was marked as having no situation).
const WHEN = /\b(during|when|last|at|while|in our|in my|for our|in (19|20)\d\d|in (first|second|third|fourth|final|year \d|my \w+) (year|term|semester)|(first|second|third|final) year|over the (summer|holidays?|year)|this (summer|year|term)|as (the |a |an )?(treasurer|president|captain|chair|head|lead|founder|secretary|vice[- ]president|manager|organiser|organizer|coordinator|rep\w*))\b/i;
const SITUATION = s => WHEN.test(s) && /\b(project|shift|internship|event|team|deadline|client|competition|society|job|presentation|week|month|term|module|challenge|pitch|store|shop|club|membership|committee|course|placement|fund|charity|sport|squad|council)\b/i.test(s) && !/\b(always|usually|generally)\b/i.test(s);
// "delivered on time", "achieved our goals": the generic results every AI answer has. They never count on their own.
const GENERIC_RESULT = /\b(delivered (it |the project |everything )?on time|achieved (our|the|all) (goals?|objectives?|targets?)|was (a|very) success(ful)?|went (really |very )?well|met (all )?(our|the) deadlines?)\b/i;
const RESULT = s => !(GENERIC_RESULT.test(s) && !/\d|[£%]/.test(s)) && RESULT1(s);
// "went from 40 to 95", "rose", "doubled": a change with numbers is a result whatever the verb.
const FROM_TO = /\bfrom (£|\$)?\d[\d,.]*\s*(%|k|m|bn)?\s*(\w+\s)?to (£|\$)?\d/i;
const RESULT1 = s => FROM_TO.test(s) || /\b(result|achieved|reduced|increased|saved|raised|completed|finished|delivered|met|resolved|approved|won|improved|passed|stopped|grew|cut|came|ranked|placed|hit|voted|added|adopted|accepted|selected|chosen|bought|invested|signed|launched|rolled out|went ahead|went (up|down)|rose|fell|dropped|doubled|tripled|trebled|halved|jumped|climbed|recovered)\b/i.test(s) && (/\b(by|to|before|on time|deadline|as a result|so that|which meant|resulted|without|first|second|top)\b/i.test(s) || /\d|[£%]/.test(s));
// Members: a looser situation/result test for non-team stories (same idea, wider vocabulary).
const SITUATION_ANY = s => SITUATION(s) || (/\b(during|when|last|while|in (19|20)\d\d|at (my|university|school|work)|in my (first|second|final))\b/i.test(s) && !/\b(always|usually|generally)\b/i.test(s));
const RESULT_ANY = s => RESULT(s) || /\b(understood|agreed|signed off|got (it|the)|offer|place|grade|first|distinction|ran it|now use)\b/i.test(s) && /\b(by|to|so|which|and|after)\b/i.test(s);
// STAR+ (4 Dec, Kayyor: "the + is The Desk's secret sauce"): the + = link it to the job: what it taught you AND/OR
// why it matters in this role. Either earns the point; the best answers do both.
const LINK = s => /\b(that'?s why|which is why|this is why|the same (skill|thing|approach|teamwork|leadership|care|drive|attention)\b|in this (role|job)|as an? (analyst|associate|auditor|consultant|graduate)|on a (deal|trading|client|audit) (team|desk)|at (the|your|this) (bank|firm)|for (this|the) (role|job|programme)|(want|hope|plan) to bring|i('?d| would) bring|what (an?|the) (analyst|banker|auditor|trader)s? (do|does|need)|exactly what)\b/i.test(s);
const REFLECT = s => /\b(learned|learnt|next time|would do|would change|taught me|in future|realised|realized|now I)\b/i.test(s);
const FILLER = /\b(thrive in|collaborative environment|team player|excellent communication|passionate about|synergy|leverage|hardworking|go-getter|people person)\w*/i;

export const MATRICES = {
  teamwork: [
    { key: 'situation', label: 'A specific team situation', max: 2, test: SITUATION, fix: 'Name where and when it happened, and what was at stake.' },
    { key: 'part', label: 'Your part, not "we"', max: 2, test: s => I.test(s) && (/\b(responsible|my (part|role|job)|I (took|was in charge|handled|owned|looked after))\b/i.test(s)
      || /\bi\s+(built|led|ran|wrote|checked|prepared|created|designed|analysed|analyzed|calculated|presented|organised|organized|managed|negotiated|fixed|set up|decided|reconciled|researched|tested|trained|delegated|modelled|modeled|drafted|coordinated)\b/i.test(s)), fix: 'Say what you were responsible for. "We" hides you from the marker.' },
    { key: 'others', label: 'How you worked with others', max: 2, test: s => I.test(s) && /\b(with|together|helped|agreed|disagreed|split|divided|shared|asked|supported|listened|compromise|handed|checked in)\b/i.test(s) && ACT.test(s), fix: 'Show one moment you worked with someone: helped, agreed, or sorted a disagreement.' },
    { key: 'result', label: 'The result', max: 2, test: RESULT, fix: 'Say what changed because of the team, with a number if you can.' },
    { key: 'learned', label: '+ Link it to the job', max: 1, test: s => REFLECT(s) || LINK(s), fix: 'End with the +: what it taught you, and why that matters in this job.' },
  ],
  leadership: [
    { key: 'situation', label: 'A specific situation', max: 2, test: SITUATION, fix: 'Name where and when it happened, and what was at stake.' },
    { key: 'call', label: 'You made the call', max: 2, test: s => I.test(s) && /\b(decided|chose|took charge|took the lead|took (it|this|that|the \w+( \w+)?) on|took over|took (the|our) \w+ (pitch|project|role|team|lead)|stepped (in|up)|set up|started|led|proposed|made the call|volunteered)\b/i.test(s), fix: 'Say the decision you made yourself.' },
    { key: 'others', label: 'You brought others with you', max: 2, test: s => /\b(persuaded|convinced|delegated|assigned|allocated|motivated|got (the|everyone|them|us)|organised|organized|coordinated|briefed|trained|split (the|it|up)\b[^.]{0,60}\b(between|among|across)|divided|shared out|gave (each|everyone)|ran (a|the) (practice|rehearsal|meeting|session|briefing)|checked in with|asked (each|everyone|the team)|coached|kept (everyone|the team))\b/i.test(s), fix: 'Show how you got other people on board.' },
    { key: 'result', label: 'The result', max: 2, test: RESULT, fix: 'Say what changed because of you, with a number if you can.' },
    { key: 'learned', label: '+ Link it to the job', max: 1, test: s => REFLECT(s) || LINK(s), fix: 'End with the +: what it taught you, and why that matters in this job.' },
  ],
  // Members (3 Dec): the other four, same shape: 2+2+2+2+1, plus 1 for "Clear, no filler" = 10.
  communication: [
    { key: 'situation', label: 'A specific situation', max: 2, test: SITUATION_ANY, fix: 'Name where and when it happened, and who you were explaining to.' },
    { key: 'audience', label: 'Who needed to understand', max: 2, test: s => /\b(customer|client|manager|team|students?|parents?|members?|audience|panel|colleagues?|stakeholders?|director|boss|committee|non-|new starters?|juniors?)\w*\b/i.test(s) && /\b(explain|understand|didn'?t know|confus|new to|wasn'?t sure|needed to know|unclear)\w*/i.test(s), fix: 'Say who needed to understand it, and why it was hard for them.' },
    { key: 'how', label: 'How you made it clear', max: 2, test: s => I.test(s) && /\b(explained|broke (it )?down|simplified|example|drew|showed|wrote|summar\w+|step by step|one page|chart|analogy|plain|asked (them|questions)|checked (they|that)|walked (them|him|her) through|presented)\b/i.test(s), fix: 'Say exactly how you made it simple: an example, a picture, a summary.' },
    { key: 'result', label: 'The result', max: 2, test: RESULT_ANY, fix: 'Say what they did or understood afterwards, with a number if you can.' },
    { key: 'learned', label: '+ Link it to the job', max: 1, test: s => REFLECT(s) || LINK(s), fix: 'End with the +: what it taught you, and why that matters in this job.' },
  ],
  analytical: [
    { key: 'situation', label: 'The problem', max: 2, test: SITUATION_ANY, fix: 'Name the problem and the question the numbers had to answer.' },
    { key: 'data', label: 'The data you used', max: 2, test: s => /\b(data|numbers|figures|spreadsheet|excel|records|sales|prices|results|survey|accounts|statements|invoices|rota|stock|model|dataset)\b/i.test(s) && (/\d/.test(s) || /\b(collected|pulled|gathered|went through|looked at|compared)\b/i.test(s)), fix: 'Say what data you looked at and how much of it.' },
    { key: 'method', label: 'What you did with it', max: 2, test: s => I.test(s) && /\b(compared|calculated|built|modell?ed|sorted|filtered|reconciled|tested|checked|plotted|averaged|ranked|forecast|analys\w+|worked out|broke (it )?down|matched)\b/i.test(s), fix: 'Say the step you took: compared, calculated, built, tested.' },
    { key: 'finding', label: 'What the numbers told you', max: 2, test: s => /\b(showed|found|meant|told (me|us)|turned out|realised|realized|the answer|conclu\w+|recommend\w*|so we|which (meant|showed))\b/i.test(s) && (/\d|[£%]/.test(s) || RESULT_ANY(s)), fix: 'Say what you found and what you did about it, with the number.' },
    { key: 'learned', label: '+ Link it to the job', max: 1, test: s => REFLECT(s) || LINK(s), fix: 'End with the +: what it taught you, and why that matters in this job.' },
  ],
  commercial: [
    { key: 'what', label: 'A specific company or deal', max: 2, test: s => /\b([A-Z][a-zA-Z&]+(?: [A-Z][a-zA-Z&]+)*)\b.*\b(deal|bought|buy|acqui\w+|merg\w+|IPO|results|shares?|stock|bid|takeover|listing|raised|sold|announced|reported)\b/.test(s), fix: 'Name the company and what happened. "The market" is too vague.' },
    { key: 'why', label: 'Why it happened', max: 2, test: s => /\b(because|so that|to (get|gain|grow|cut|enter|reach|buy|win)|reason|wants? to|strategy|in order to|driven by)\b/i.test(s), fix: 'Say why the company did it: what it gains.' },
    { key: 'numbers', label: 'A number that matters', max: 2, test: s => /\d|[£$€%]/.test(s) && /\b(bn|billion|m\b|million|%|per cent|price|valu\w+|revenue|profit|margin|premium|multiple|debt|share)\b/i.test(s), fix: 'Give one number: the price, the premium, the revenue or the margin.' },
    { key: 'view', label: 'Your own view', max: 2, test: s => I.test(s) && /\b(think|believe|view|would|risk|worry|concern|makes sense|doesn'?t make sense|good deal|bad deal|overpa\w+|cheap|expensive)\b/i.test(s), fix: 'Say what you think, and the main risk.' },
    { key: 'next', label: 'What to watch next', max: 1, test: s => /\b(watch|next|will|could|depends|if |regulat\w+|approval|integration|test)\b/i.test(s) && /\b(watch|next|depends|approval|integration|test|key)\b/i.test(s), fix: 'One line on what would prove you right or wrong.' },
  ],
  drive: [
    { key: 'goal', label: 'A hard goal', max: 2, test: SITUATION_ANY, fix: 'Name the goal and why it was hard.' },
    { key: 'effort', label: 'What it took', max: 2, test: s => /\b(\d+ (hours|weeks|months|years|mornings|evenings)|every (day|week|morning|evening|weekend)|alongside|on top of|while (studying|working)|early|late|weekends?)\b/i.test(s), fix: 'Show the effort: how long, how often, alongside what.' },
    { key: 'setback', label: 'A setback you got past', max: 2, test: s => /\b(fail\w*|rejected|didn'?t (work|get)|lost|went wrong|setback|behind|struggl\w+|hard|tough|almost (gave|quit)|first attempt|second attempt|again)\b/i.test(s) && ACT.test(s + ' ') || /\b(kept going|tried again|changed (my )?approach|didn'?t give up)\b/i.test(s), fix: 'Say what went wrong and what you did about it.' },
    { key: 'result', label: 'The result', max: 2, test: RESULT_ANY, fix: 'Say what you achieved in the end, with a number if you can.' },
    { key: 'learned', label: '+ Link it to the job', max: 1, test: s => REFLECT(s) || LINK(s), fix: 'End with the +: what it taught you, and why that matters in this job.' },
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

// ---------- 4 Dec: live tagging while they speak (practice mode): each idea gets its STAR+ letter as it forms ----------
// Uses the same row tests as the marking, so the tags and the grade always agree. Untagged ideas show plain.
const LETTER = { situation: 'S', goal: 'S', what: 'S', audience: 'S', part: 'T', call: 'T', data: 'T', others: 'A', how: 'A', method: 'A', effort: 'A', why: 'A', setback: 'A', result: 'R', finding: 'R', numbers: 'R', view: 'R', learned: '+', next: '+' };
export function tagLive(transcript, competency = 'teamwork') {
  const rows = (MATRICES[competency] || MATRICES.teamwork); const seen = new Set();
  return SENT(transcript).map(s => { const r = rows.find(x => !seen.has(x.key) && x.test(s)) || rows.find(x => x.test(s)); if (r) seen.add(r.key);
    return { text: s, tag: r ? LETTER[r.key] || null : null }; });
}
export const liveChips = (transcript, competency = 'teamwork') => { const got = new Set(tagLive(transcript, competency).map(t => t.tag).filter(Boolean)); return ['S', 'T', 'A', 'R', '+'].map(l => ({ letter: l, ok: got.has(l) })); };
