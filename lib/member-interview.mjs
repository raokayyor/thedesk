import { cleanCvForAnswers } from './cv-clean.mjs';
// The Desk: member interview (3 Dec, Rao: "lets get the interview working"). Deterministic, built from the CV.
// Free = one HireVue teamwork question. Members = the full set:
//   1. Six competency questions, WEAKEST FIRST (missing → weak → shown), each with an answer built from their own line
//      where we can (buildCompetencyAnswer), else a 4-step plan. Every answer is marked with the same 10-point matrix.
//   2. "Why {route}?" built from the CV (buildWhyRoute).
//   3. The question an interviewer will ask about their CV (cvQuestion).
//   Technical questions come from the site's own interview bank (interview-bank.js), not from here.
import { competencyCheck, COMPETENCIES } from './cv-fault-framework.mjs';
import { buildCompetencyAnswer } from './competency-answer.mjs';
import { buildWhyRoute } from './why-firm-answer.mjs';
import { cvQuestion } from './cv-questions.mjs';
import { MATRICES, markAnswer } from './competency-rubric.mjs';
import { likelyFollowUps, followUp, markWithFollowUp } from './follow-ups.mjs';
import { intentFor } from './question-intent.mjs';
export { followUp, markWithFollowUp };

const ORDER = { missing: 0, weak: 1, shown: 2 };
export const FRAME_NOTE = 'A framework, not a script. These are your facts in the right order: fill the brackets, add the detail only you know, and say it in your own words.';
const WHY = { missing: l => `${l} is missing from your CV, so expect it.`, weak: l => `${l} is on your CV but not proven. They will dig.`, shown: l => `${l} is your strength. Make it land.` };
export const PLAN = ['Set the scene: where you were and what was at stake.', 'What you did yourself, in the first person.',
  'The result: a number, and what changed because of you.', 'What it taught you, and why it matters for this job.'];

export function memberInterview(cvText = '', route = '', { name = '' } = {}) {   // name = account.firstName (membership data)
  cvText = cleanCvForAnswers(cvText);
  const hasCv = !!String(cvText).trim();
  const rows = hasCv ? competencyCheck(cvText).rows : COMPETENCIES.map(c => ({ id: c.id, status: 'missing' }));
  const order = COMPETENCIES.map((c, i) => ({ c, i, row: rows.find(r => r.id === c.id) || { status: 'missing' } }))
    .sort((a, b) => (ORDER[a.row.status] ?? 0) - (ORDER[b.row.status] ?? 0) || a.i - b.i);
  const nm = cleanFirstName(name);
  const competencies = order.map(({ c, row }, qi) => {
    const opts = hasCv ? exampleOptions(cvText, c.id) : [];
    const best = opts.find(o => o.fits !== 'a stretch')?.text || null;   // the line that suits THIS question best
    let a = hasCv ? buildCompetencyAnswer(cvText, route, { competency: c.id, useLine: best }) : { unavailable: true };
    if (best && a.unavailable) a = buildCompetencyAnswer(cvText, route, { competency: c.id });
    const built = !a.unavailable && a.competency === c.id;
    return { competency: c.id, label: c.label, question: c.question, status: row.status, why: hasCv ? WHY[row.status](c.label) : null,
      answer: built ? { builtFromCv: true, text: a.answer, complete: a.complete, proofLine: a.proofLine,
        // 4 Dec (Kayyor): show it as a FRAMEWORK the student makes their own, in STAR+ parts, never as a script to read out.
        label: 'Your framework, built from your CV', note: FRAME_NOTE,
        frame: withAsks([
          { step: 'S·T', label: 'Situation & task', text: a.parts.scene || '[Where were you, and what was at stake?]' },
          { step: 'A', label: 'What you did', text: a.parts.action },
          { step: 'R', label: 'Result', text: a.parts.gap || '[Say the result in your own words, with the number.]' },
          { step: '+', label: 'Link it to the job', text: [a.parts.means, a.parts.close].filter(Boolean).join(' ') },
        ], c.id, a.proofLine),
        // A starting draft, not a finished answer: never show it a score. Show what the matrix says is still missing.
        toAdd: markAnswer(a.answer, c.id).rows.filter(r => !r.score).map(r => r.fix) } : { builtFromCv: false, plan: PLAN, label: 'How to answer this (STAR+)', note: 'Nothing on your CV fits this yet. Pick a real example and follow these steps.',
          frame: withAsks([{ step: 'S·T', label: 'Situation & task', text: '' }, { step: 'A', label: 'What you did', text: '' }, { step: 'R', label: 'Result', text: '' }, { step: '+', label: 'Link it to the job', text: '' }], c.id) },
      options: opts,   // "Use a different example": CV lines in order of fit, plus their own
      matrix: MATRICES[c.id].map(r => ({ label: r.label, max: r.max })).concat([{ label: 'Clear, no filler', max: 1 }]),
      likely: likelyFollowUps(c.id), really: intentFor(c.id), spoken: spokenQuestion(c.question, nm, qi, { last: qi === order.length - 1 }) };   // what ElevenLabs reads
  });
  const wr = hasCv ? buildWhyRoute(cvText, route) : { unavailable: true };
  const cq = hasCv ? cvQuestion(cvText, route) : { unavailable: true };
  return { format: 'member', hasCv, competencies,
    whyRoute: wr.unavailable ? null : { question: wr.question, answer: wr.answer, really: intentFor('whyDivision') },
    cvQuestion: cq.unavailable ? null : { question: cq.question, followUp: cq.followUp || null, points: cq.points || [], really: intentFor('cvLine') },
    technicalReally: intentFor('technical'),
    technical: { source: 'interview-bank.js', route },
    note: "Marked with The Desk's practice framework, based on what interviewers look for. Not any employer's own scoring." };
}
// Mark a student's own spoken/typed answer to one of the six.
export const markMemberAnswer = (answer, competency) => markAnswer(answer, MATRICES[competency] ? competency : 'teamwork');

// ---------- 4 Dec: "Use a different example": another CV line, or their own example (not on the CV) ----------
import { parseCv, COMPETENCIES as COMPS } from './cv-fault-framework.mjs';
const ACTIONISH = /^(helped|assisted|supported|[a-z]+ed|ran|led|built|wrote|made|took|set up|won|sold|taught|kept|grew|cut|coach|tutor|train|organis|organiz|manag|serv|handl|analys|analyz|present|research|review|test|process|prepar|creat|plan|deliver|teach|supervis|recommend|collect|cover|interview|screen|spot|worked|volunteer)\w*\b/i;
// Which kind of line suits which question (4 Dec walkthrough: the Excel line is the analytical example, not the tills line).
const FIT = {
  analytical: /\b(excel|model\w*|analys\w*|analyz\w*|data|numbers|valuation|forecast\w*|spreadsheet|calculat\w*|reconcil\w*|python|stata)\b/i,
  communication: /\b(present\w*|pitch\w*|explain\w*|wrote|written|taught|tutor\w*|teach\w*|train\w*|persuad\w*|report\w*)\b/i,
  commercial: /\b(valuation|stocks?|market\w*|sales|revenue|profit|clients?|deals?|pric\w*|margin\w*|compan(y|ies))\b/i,
  teamwork: /\b(team\w*|colleagues|together|group|committee|with (others|colleagues))\b/i,
  leadership: /\b(led|lead\w*|captain\w*|organis\w*|organiz\w*|president|chair\w*|manag\w*|founded|set up|ran|train(ed|ing) (new|\d))\b/i,
  drive: /\b(alongside|while studying|self-taught|taught myself|hours a week|every (week|day)|target\w*|marathon|training|grade|first-class)\b/i,
};
export function exampleOptions(cvText, competency, { exclude = null, max = 3 } = {}) {
  const c = COMPS.find(x => x.id === competency); if (!c) return [];
  const test = (rx, t) => typeof rx === 'function' ? rx(t) : rx.test(t);
  const lines = parseCv(cvText).lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section) && ACTIONISH.test(l.text) && (!exclude || l.text.replace(/\.$/, '') !== String(exclude).replace(/\.$/, '')) && !/^member\b/i.test(l.text));
  const score = l => (test(c.shown, l.text) ? 4 : 0) + (c.weak && test(c.weak, l.text) ? 2 : 0) + (/\d/.test(l.text) ? 1 : 0) + (FIT[competency]?.test(l.text) ? 3 : 0) - (/^worked well\b/i.test(l.text) ? 2 : 0);
  return lines.map(l => ({ text: l.text, where: l.role ? String(l.role).split(/\s+·\s+|\s+[—–]\s+/)[0] : '', fit: score(l) }))
    .sort((a, b) => b.fit - a.fit).slice(0, max).map(({ fit, ...o }) => ({ ...o, fits: fit >= 4 ? 'good fit' : fit >= 2 ? 'could work' : 'a stretch' }));
}
export function frameworkFor(cvText, route, competency, { line = null, own = null } = {}) {
  const MEANS_CLOSE = a => [a.parts?.means, a.parts?.close].filter(Boolean).join(' ');
  if (own) {
    const t = String(own).trim().replace(/\.$/, ''); if (!t || t.split(/\s+/).length > 45) return { error: 'Keep it to one or two sentences.' };
    const action = /^i\b/i.test(t) ? t.charAt(0).toUpperCase() + t.slice(1) : (/^(selected|elected|chosen|appointed|promoted|awarded|invited|shortlisted|ranked|nominated|accepted|offered|asked|given|trusted)\b/i.test(t) ? 'I was ' : 'I ') + t.charAt(0).toLowerCase() + t.slice(1);
    const base = buildCompetencyAnswer(cvText, route, { competency }); const c = COMPS.find(x => x.id === competency);
    return { label: 'Your framework, from your own example', note: FRAME_NOTE + ' Not on your CV? If it’s real and recent, it’s worth adding.', source: 'own',
      frame: withAsks([ { step: 'S·T', label: 'Situation & task', text: '[Where were you, when, and what was at stake?]' },
        { step: 'A', label: 'What you did', text: action + '.' },
        { step: 'R', label: 'Result', text: /\d/.test(t) ? '[What changed because of you?]' : '[The result, with a number.]' },
        { step: '+', label: 'Link it to the job', text: base.unavailable ? `[Why does that ${c?.label.toLowerCase() || 'skill'} matter in this job?]` : MEANS_CLOSE(base) } ], competency, t) };
  }
  const a = buildCompetencyAnswer(cvText, route, { competency, useLine: line });
  if (a.unavailable) return { error: 'We couldn’t build from that line.' };
  return { label: 'Your framework, built from your CV', note: FRAME_NOTE, source: 'cv', line: a.proofLine,
    frame: withAsks([ { step: 'S·T', label: 'Situation & task', text: a.parts.scene || '[Where were you, and what was at stake?]' },
      { step: 'A', label: 'What you did', text: a.parts.action },
      { step: 'R', label: 'Result', text: a.parts.gap || '[Say the result in your own words, with the number.]' },
      { step: '+', label: 'Link it to the job', text: MEANS_CLOSE(a) } ], competency, line || a.proofLine) };
}

// ---------- 4 Dec (Kayyor: "use the page to develop a good answer"): every STAR step gets the question that fills it ----------
// The draft says what the CV already gives; `ask` is what the student answers to make it theirs. Built from the line
// (line-probes), so it is about THEIR example. editFramework() then joins their answers into the spoken answer.
import { probeFor } from './line-probes.mjs';
const LINK_ASK = { teamwork: 'Why does being good in a team matter in this job?', leadership: 'Why does taking the lead matter in this job?',
  communication: 'Why does explaining things clearly matter in this job?', commercial: 'Why does thinking about money and markets matter in this job?',
  analytical: 'Why does getting the numbers right matter in this job?', drive: 'Why does keeping going matter in this job?' };
export function withAsks(frame = [], competency = 'teamwork', line = '') {
  const L = String(line || '').trim();
  const ask = {
    'S·T': 'When was this, and what had to get done?',
    A: L ? probeFor('did', '', L).ask : 'What did you do yourself? Start with “I”.',
    R: L ? probeFor('changed', '', L).ask : 'What changed because of you? A number if you can.',
    '+': LINK_ASK[competency] || 'Why does that matter in this job?',
  };
  return frame.map(f => ({ ...f, ask: ask[f.step], filled: !!f.text && !/^\[[^\]]*\]\.?$/.test(String(f.text).trim()) }));
}

// ---------- 4 Dec: "Add this to your CV?": a strong answer from an example that isn't on the CV becomes a CV line ----------
import { rewriteLine } from './cv-rewrite.mjs';
export function suggestAddToCv(ownExample, spokenAnswer, competency) {
  const m = markAnswer(spokenAnswer, MATRICES[competency] ? competency : 'teamwork'); if (m.score < 7) return null;
  const result = m.rows.find(r => r.key === 'result' && r.score)?.evidence || '';
  const changed = result.replace(/^(and |so |as a result,? |which meant |in the end,? )/i, '');   // keep the subject: "we finished 3rd", not "which finished 3rd"
  const r = rewriteLine(ownExample, { did: ownExample, changed: changed && changed.split(/\s+/).length <= 18 ? changed : '' });
  if (!r.valid || !r.quality.ok) return null;
  return { line: r.after.replace(/\.$/, ''), gaps: r.gaps, section: 'Extracurricular activities',
    note: 'This scored well and it isn’t on your CV. Add it, and the deep review will help you sharpen it.' };
}

// ---------- 4 Dec (v3): the interviewer uses their first name, taken ONLY from the MEMBER ACCOUNT (account.firstName, collected at
// sign-up). Never from the assessment form or the CV. Live/competency mode only; HireVue never does.
export function cleanFirstName(typed) {
  const n = String(typed || '').trim().split(/\s+/)[0] || '';
  return /^[A-Za-z][A-Za-z'’-]{1,19}$/.test(n) ? n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() : null;
}
const lc1 = q => q.charAt(0).toLowerCase() + q.slice(1);
export function spokenQuestion(question, name, i = 0, { last = false } = {}) {
  const q = String(question || '').trim(); if (!name) return q;
  if (last) return `Last one, ${name}. ${q}`;
  return [`${name}, ${lc1(q)}`, q, `So, ${name}, ${lc1(q)}`, q, `Right, ${name}. ${q}`, q][i % 6];
}
export const spokenFollowUp = (followQ, name, i = 0) => !name || i % 2 ? followQ : `Thanks, ${name}. ${followQ}`;

// ---------- 4 Dec: the framework is EDITABLE. The student fixes or completes each STAR+ part; we mark the plan before they
// speak. If they change the part that came from their CV, say so: the interviewer will ask about the CV line.
export function editFramework(frame = [], edits = {}, competency = 'teamwork', { cvLine = null } = {}) {
  const parts = frame.map(f => { const e = edits[f.step]; const t = typeof e === 'string' ? e.replace(/\s+/g, ' ').trim() : f.text;
    return { ...f, text: t, edited: typeof e === 'string' && e.trim() !== f.text, empty: !t || /^\[.*\]$/.test(t) }; });
  const tooLong = parts.find(p => p.text.split(/\s+/).length > 70); if (tooLong) return { error: `Keep ${tooLong.label || tooLong.step} under 70 words.` };
  const text = parts.filter(p => !p.empty).map(p => /[.!?]$/.test(p.text) ? p.text : p.text + '.').join(' ');
  const m = markAnswer(text, MATRICES[competency] ? competency : 'teamwork');
  const actionChanged = parts.find(p => p.step === 'A')?.edited && cvLine;
  return { frame: parts, text, score: m.score, toAdd: m.rows.filter(r => !r.score).map(r => r.fix), stillEmpty: parts.filter(p => p.empty).map(p => p.label || p.step),
    cvWarning: actionChanged ? 'You changed the part from your CV. If your CV says something different, fix your CV too: interviewers ask about exactly these lines.' : null };
}

// ---------- 4 Dec: framework PROMPTS while answering: a few key words per part, never full sentences ----------
// Built only from the student's own framework text (every prompt word appears in it). First attempt: on; retries: off by
// default (toggle); real mode: never.
const P_STOP = new Set(['i', 'a', 'an', 'the', 'and', 'to', 'of', 'in', 'on', 'at', 'with', 'for', 'my', 'our', 'we', 'was', 'were', 'as', 'that', 'this', 'it', 'which', 'by', 'me', 'so', 'then', 'also', 'had', 'have', 'be', 'is', 'are', 'did', 'do', 'from', 'into', 'about', 'one', 'other', 'very', 'really', 'just']);
const P_VERB = /^(\w+ed|built|led|ran|wrote|made|took|won|sold|taught|kept|grew|cut|set|came|got|beat|hit|rose|fell|brought|became|found|gave|held|spent|went|chose|saw|met|told|bought|split)$/i;
const clean = t => String(t || '').replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
const toks = t => clean(t).replace(/,(?!\d)|[.;:!?“”"()](?!\d)/g, ' ').split(/\s+/).filter(Boolean);   // keep £3,000 and 2.5 whole
function verbPhrase(text, n = 5) {
  const w = toks(text); const v = w.findIndex((x, i) => P_VERB.test(x) && !(i === 0 && /^I$/i.test(x)) && !/^(worked|wanted|needed|started|tried|used|ended)$/i.test(x));
  const from = v >= 0 ? v : 0; const out = []; let content = 0;
  for (let i = from; i < w.length && content < n; i++) { out.push(w[i]); if (!P_STOP.has(w[i].toLowerCase())) content++; }
  while (out.length && P_STOP.has(out[out.length - 1].toLowerCase())) out.pop();
  if (out.length > 3 && /^(and|but|or)$/i.test(out[out.length - 2])) out.splice(-2);   // no dangling "…and answered"
  return out.join(' ');
}
export function promptsFor(frame = []) {
  return frame.map(f => {
    const t = clean(f.text); if (!t) return { step: f.step, prompt: f.step === 'R' ? '(say the result, with a number)' : '(add this part)', empty: true };
    let p = '';
    if (f.step === 'S·T') { const org = (t.match(/^At ([^,]+),/) || [])[1]; const role = (t.match(/\bas an? ([^.,]+)/i) || t.match(/\bI was ([^.,]+)/i) || [])[1];
      p = [org ? org.split(/\s+/).slice(0, 3).join(' ') : verbPhrase(t, 3), role ? role.split(/\s+/).slice(0, 3).join(' ') : ''].filter(Boolean).join(' · '); }
    else if (f.step === '+') { const m = t.match(/\bto (?:a|an|the|my|our) ([a-z]+(?: [a-z]+)?)\.?$/i) || t.match(/\b(?:at|on|in) (?:a|an|the) ([a-z]+(?: [a-z]+)?)\.?$/i); p = m ? m[1] : verbPhrase(t, 3); }
    else if (f.step === 'R') {   // the result prompt carries the number or the outcome, not the first words of the sentence
      const cl = t.split(/[:;]|,\s+(?:and\s+)?|\s+and\s+(?=the|it|we|they|I\b)/i).map(x => x.trim()).filter(Boolean);
      const pick = cl.find(x => /\d|%|£/.test(x)) || cl.find(x => /\b(voted|won|chose|agreed|approved|added|hired|offered|raised|cut|saved|grew|increased|reduced)\b/i.test(x)) || cl[cl.length - 1] || t;
      p = verbPhrase(pick, 5); if (!/\d/.test(p) && /\d/.test(pick)) p = (pick.match(/[^\s]*\d[^\s]*(?:\s+\S+){0,3}/) || [p])[0];
    }
    else p = verbPhrase(t, 4);
    return { step: f.step, prompt: p };
  });
}
export const showPrompts = ({ mode = 'practice', attempt = 1, toggle = null } = {}) => mode === 'real' ? false : toggle ?? attempt === 1;

// ---------- 4 Dec (Kayyor: "go through a step process to build the STAR answer, then start answering with your answer guide there") ----------
// The question screen becomes a 4-step builder. Each step: one question (ask) + a box pre-filled with what the CV already
// gives (draft; empty or [bracket] = they write it). After step 4: editFramework(frame, edits, competency) joins the steps
// into their answer; promptsFor(result.frame) is the answer guide shown while they speak (practice mode only).
const STEP_TITLE = { 'S·T': 'Set the scene', A: 'What you did', R: 'The result', '+': 'Link it to the job' };
export function starSteps(item = {}) {
  const frame = item.answer?.frame || item.frame || [];
  const steps = frame.map((f, i) => {
    const draft = String(f.text || '').trim();
    const bracket = /^\[[^\]]*\]\.?$/.test(draft);
    return { n: i + 1, of: frame.length, step: f.step, title: STEP_TITLE[f.step] || f.label, ask: f.ask,
      draft: bracket ? '' : draft,                                   // goes IN the box, editable
      placeholder: bracket ? draft.replace(/^\[|\]\.?$/g, '') : 'Say it in your own words.',
      fromCv: !bracket && !!draft && (f.step === 'S·T' || f.step === 'A') && item.answer?.builtFromCv !== false };   // the + is our line, not their CV
  });
  return { steps, done: { title: 'Your answer', note: 'This is your answer guide. You’ll see it while you answer. Say it in your own words, don’t read it.', button: 'Start answering →' } };
}

// 9 Dec (member walkthrough): the step builder accepted a blank "what you did" and "membership went up" with no number.
// stepNudge(step, text, { route }) → { ok, nudge }: one follow-up per step, shown under the box when they press Next.
// It never blocks: pressing Next a second time moves on (they may not have the detail).
const ROUTE_TEAM = { ib: 'a deal team', markets: 'a trading desk', am: 'an investment team', big4: 'an audit team', consulting: 'a client team' };
export function stepNudge(step0, text, { route = '' } = {}) {
  const step = String(step0 || '').toLowerCase().replace(/[^a-z+]/g, '');   // starSteps uses 'S·T', 'A', 'R', '+'
  const t = String(text || '').trim(), w = t.split(/\s+/).filter(Boolean).length;
  if (!w) return { ok: false, nudge: 'Write something here first. Rough is fine; you can tidy it later.' };
  if (step === 'scene' || step === 'situation' || step === 'st') {
    if (!/\d|\b(year|summer|term|semester|month|week|when|during|while|last|as (the |a |an )?\w+|at [A-Z])/i.test(t)) return { ok: false, nudge: 'When and where was this? One phrase is enough, like “In my second year, as treasurer of the investment society…”.' };
    if (w < 6) return { ok: false, nudge: 'What was at stake? Add what had to get done, or what was going wrong.' };
  }
  if (step === 'action' || step === 'a') {
    if (!/\bI\b/.test(t)) return { ok: false, nudge: 'Say what you did yourself, starting with “I”. “We” hides your part from the interviewer.' };
    if (/\bI (just )?(helped|was involved|assisted|took part|did some|organised some|got involved)\b/i.test(t) && w < 18) return { ok: false, nudge: 'What exactly did you do? Name one action, like “I proposed…”, “I built…” or “I persuaded…”.' };
  }
  if (step === 'result' || step === 'r') {
    if (!/\d|£|%|\b(doubled|tripled|halved|first|second|third|top|won)\b/i.test(t)) return { ok: false, nudge: 'Can you put a number on it? Like “from 40 to 95 members”, “£300 raised” or “two weeks early”. A rough figure is fine.' };
  }
  if (step === 'link' || step === 'plus' || step === '+') {
    if (!/\b(job|role|desk|team|bank|client|deal|analyst|trader|audit|fund|firm|work)\b/i.test(t)) return { ok: false, nudge: `Link it to the job: where would you use this on ${ROUTE_TEAM[route] || 'the team you join'}?` };
    if (/\b(take ownership|team player|hard[- ]working|passionate|go the extra mile)\b/i.test(t) && w < 15) return { ok: false, nudge: 'That’s a stock phrase. Say what you’d actually do with it in the job, in one sentence.' };
  }
  return { ok: true, nudge: null };
}
