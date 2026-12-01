// The Desk: "Why {firm}?" answer: ONE template, ONE rubric, same 4 parts.
// The answer is ASSEMBLED, not free-written: every sentence comes from an approved firm line ([RAO])
// or from the student's own CV line. No model writes prose, so no waffle and no invented facts.
//
//   ① The firm's angle   one thing true of THIS firm (approved `say`)          → rubric: firm_specific + answers_angle
//   ② Your link          why that matters to you (approved `why`)             → rubric: personal_link
//   ③ Your proof         one thing you did, from your CV, reworded            → rubric: proof
//   ④ What you'd bring   one forward line built from ③ (approved `bring`)     → rubric: bring
//   + always: no generic phrases, ≤ 90 words                                    → rubric: no_waffle
import { parseCv, roleLabel } from './cv-fault-framework.mjs';
import { WHY_FIRM, GENERIC_AVOID } from '../data/why-firm.mjs';

// [RAO] approve every line. One "script" per firm; {x} slots are filled only from the CV.
export const WHY_FIRM_SCRIPT = {
  barclays: {
    say: 'Barclays is one of the few banks headquartered in the UK that does corporate banking, private banking and investment banking under one roof.',
    why: 'That matters to me because I want to work with UK companies as they grow, not only on one-off deals.',
    bring: 'I would bring {skill}, and a sense of what businesses like that need from their bank.',
    angleKeys: /\b(headquartered in the UK|UK-headquartered|UK compan\w*|UK bank)\b/i,
    factKeys: /\b(corporate banking|private bank|under one roof|headquartered)\b/i,
  },
  jpm: {
    say: 'J.P. Morgan’s balance sheet means it can lend to a client as well as advise them.',
    why: 'That matters to me because the clients I find most interesting need financing and advice at the same time.',
    bring: 'I would bring {skill}, and I want to use it for clients who need both.',
    angleKeys: /\b(lend|balance sheet|financing)\b/i,
    factKeys: /\b(balance sheet|lend|financing and advice)\b/i,
  },
};

// Weak openers → plain first-person verbs (keeps the student's facts, drops the duty wording).
const OPENERS = [
  [/^helped (with|to|on)\s+/i, 'worked on '], [/^helped\s+/i, 'worked with '], [/^assisted (with|in|on)\s+/i, 'worked on '],
  [/^responsible for\s+/i, 'handled '], [/^did\s+/i, 'handled '], [/^involved in\s+/i, 'worked on '],
  [/^shadowed\s+/i, 'sat in on the work of '], [/^supported\s+/i, 'worked with '],
];
const PAST = l => /^(?:[a-z]+ed|ran|led|built|wrote|made|took|set up|won)\b/i.test(l);
function proofSentence(item) {
  let t = item.text.replace(/\.$/, '').replace(/\s+/g, ' ').trim();
  let rewrote = false;
  for (const [rx, to] of OPENERS) if (rx.test(t)) { t = t.replace(rx, to); rewrote = true; break; }
  t = t.replace(/across a range of different sectors including\s+/i, 'in ').replace(/a range of different\s+/i, '');
  if (!rewrote && !PAST(t)) t = 'worked on ' + t.charAt(0).toLowerCase() + t.slice(1);
  const employer = item.role ? (roleLabel(item.role).split(' · ')[1] || roleLabel(item.role)) : null;
  const body = t.charAt(0).toLowerCase() + t.slice(1);
  return { sentence: `${employer ? `At ${employer}, ` : ''}I ${body}.`.replace(/\bI I\b/, 'I'), employer, object: objectPhrase(body) };
}
// "worked on bookkeeping for small business clients in retail and hospitality" → "small business clients in retail and hospitality"
function objectPhrase(body) {
  const m = body.match(/\bfor ([^,;.]+)/i) || body.match(/\b(?:on|with) ([^,;.]+)/i);
  return (m ? m[1] : body).replace(/^the\s+/i, '').trim();
}
// What the proof shows, as a skill: approved phrases [RAO], matched on the CV line. Never invented.
export const SKILL_FROM_LINE = [
  [/bookkeeping|accounts|reconcil/i, 'a first-hand view of how small businesses run their finances'],
  [/screen|flagged|shortlist|criteria|brief/i, 'the habit of testing companies against a clear brief'],
  [/research|analys|compar/i, 'the habit of comparing companies on the numbers before forming a view'],
  [/model|valuation|dcf|comps/i, 'hands-on practice building the numbers behind a recommendation'],
  [/pitch|present/i, 'experience of standing behind a recommendation in front of senior people'],
  [/budget|treasurer|£/i, 'experience of being accountable for real money'],
  [/customer|served|till|tables/i, 'practice keeping customers happy when it gets busy'],
  [/organis|event|ran\b|led\b/i, 'experience of making something happen on a deadline'],
];
const skillFor = t => (SKILL_FROM_LINE.find(([rx]) => rx.test(t)) || [null, 'the care that work needed'])[1];
// Pick the proof: the experience line with the most substance (number/outcome), internship first.
function pickProof(cv) {
  const lines = cv.lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section) && !/^(member|shadowed)\b/i.test(l.text));
  const score = l => (/\d/.test(l.text) ? 2 : 0) + (/(because|so that|which|led to|ranked|won|raised|saved|flagged)/i.test(l.text) ? 2 : 0)
    + (l.section === 'internship' ? 1.5 : l.section === 'experience' ? 1 : 0) + Math.min(l.text.split(' ').length, 18) / 18;
  return lines.sort((a, b) => score(b) - score(a))[0] || null;
}

const WORDS = t => t.trim().split(/\s+/).length;
export function buildWhyFirm(cvText, firmKey) {
  const s = WHY_FIRM_SCRIPT[firmKey]; if (!s) return null;
  const cv = parseCv(cvText);
  const p = pickProof(cv); if (!p) return null;
  const proof = proofSentence(p);
  const bring = s.bring.replace('{skill}', skillFor(p.text));
  const parts = { angle: s.say, link: s.why, proof: proof.sentence, bring };
  const answer = [parts.angle, parts.link, parts.proof, parts.bring].join(' ');
  return { answer, parts, words: WORDS(answer), grade: gradeWhyFirm(answer, firmKey, cvText) };
}

// Rubric: the SAME 4 parts + no waffle. Scores any answer (theirs or ours) out of 10.
export function gradeWhyFirm(answer, firmKey, cvText = '') {
  const s = WHY_FIRM_SCRIPT[firmKey] || {}; const f = WHY_FIRM[firmKey] || {};
  const cv = cvText ? parseCv(cvText) : { lines: [] };
  const employers = [...new Set(cv.lines.map(l => l.role).filter(Boolean).map(r => (roleLabel(r).split(' · ')[1] || '').toLowerCase()).filter(Boolean))];
  const a = answer || ''; const low = a.toLowerCase();
  const avoid = [...(f.avoid || []), ...GENERIC_AVOID, 'always wanted', 'great reputation', 'global reach', 'passionate', 'dream'].filter(x => low.includes(x.toLowerCase().replace(/’/g, "'")) || low.includes(x.toLowerCase()));
  const checks = [
    { id: 'firm_specific', label: 'Something true of this firm only', max: 2, got: s.factKeys?.test(a) ? 2 : 0 },
    { id: 'answers_angle', label: `Answers: ${f.angle || 'why this firm'}`, max: 2, got: s.angleKeys?.test(a) ? 2 : 0 },
    { id: 'personal_link', label: 'Says why it matters to you', max: 2, got: /\b(matters to me|because I|I want to|appeals to me because|that's why I)\b/i.test(a) ? 2 : /\bI\b/.test(a) ? 1 : 0 },
    { id: 'proof', label: 'Proves it with something you did', max: 2, got: employers.some(e => e && low.includes(e)) ? (/\d|retail|hospitality|clients|\bfor\b/i.test(a) ? 2 : 1) : 0 },
    { id: 'bring', label: "Says what you'd bring", max: 1, got: /\b(I would bring|I'd bring|I can bring|I will bring)\b/i.test(a) ? 1 : 0 },
    { id: 'no_waffle', label: 'No generic phrases, under 90 words', max: 1, got: avoid.length === 0 && WORDS(a) <= 90 ? 1 : 0, found: avoid },
  ];
  return { score: checks.reduce((t, c) => t + c.got, 0), checks };
}
