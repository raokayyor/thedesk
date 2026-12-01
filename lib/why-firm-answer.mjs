import {whyFirmDeal,dealPlatformSentence} from '../data/why-firm-deals.mjs';
import {whyFirmDepthReview} from './why-firm-framework.mjs';
// The Desk: "Why {firm}?" answer: ONE template, ONE rubric, same 4 parts.
//
// HARD RULES (enforced by validateWhyFirm; an answer that breaks any rule is never shown):
//   R1  Exactly 4 sentences, one per part, in order ① ② ③ ④. Each ≤ 30 words; total ≤ 90.
//   R2  Firm facts come ONLY from WHY_FIRM_SCRIPT (approved). No other claim about the firm.
//   R3  Student facts come ONLY from their CV line: every number and every name must appear in the CV.
//   R4  ③ keeps the CV line's facts: ≥ 60% of its content words come from that CV line.
//   R5  ④'s skill phrase comes ONLY from SKILL_FROM_LINE (or the plain line). No inferred skills.
//   R6  No repetition: no 3-word phrase appears in two sentences.
//   R7  No banned phrases (firm avoid list + GENERIC_AVOID + BANNED below).
//   R8  If any rule fails, or the firm has no approved script: show the 4-part structure, not an answer.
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

// The user requested firm answers for every offered firm; edit this sourced catalogue.
import {FREE_WHY_FIRM_ANSWERS,FREE_WHY_FIRM_ROUTE_ANSWERS} from '../data/free-why-firm-answers.mjs';
const factMatch = s => {
 const ignored=new Set(('their within through provides services businesses business offers including combines operates works across company companies clients organisations').split(' '));
 const terms=[...new Set((s.say.toLowerCase().match(/[a-z]{5,}/g)||[]).filter(w=>!s.label.toLowerCase().includes(w)&&!ignored.has(w)))];
 return {test:answer=>{const words=new Set(String(answer).toLowerCase().match(/[a-z]+/g)||[]);return terms.filter(t=>words.has(t)).length>=Math.min(2,terms.length||Infinity);}};
};
export const WHY_FIRM_SCRIPT=Object.fromEntries(Object.entries(FREE_WHY_FIRM_ANSWERS).map(([key,s])=>[key,{...s,factKeys:factMatch(s),angleKeys:factMatch(s)}]));

function scriptFor(firmKey,route=''){
 const base=WHY_FIRM_SCRIPT[firmKey];if(!base)return null;
 const r=/markets|trading/i.test(route)?FREE_WHY_FIRM_ROUTE_ANSWERS.markets:/asset management|investing/i.test(route)?FREE_WHY_FIRM_ROUTE_ANSWERS.am:null;
 const selected={...base,...(r?.why?{why:r.why}:{}),...(r?.[firmKey]||{})};
 const dealFlow=whyFirmDeal(firmKey,route);if(dealFlow){selected.say=dealPlatformSentence(base.label,dealFlow);selected.source=dealFlow.source;selected.dealFlow=dealFlow;}
 return {...selected,factKeys:factMatch(selected),angleKeys:factMatch(selected)};
}

// Weak openers → plain first-person verbs (keeps the student's facts, drops the duty wording).
const HELP_VERB = { organise: 'organised', organize: 'organised', run: 'ran', plan: 'planned', deliver: 'delivered', prepare: 'prepared', create: 'created', build: 'built', launch: 'launched', 'set up': 'set up', write: 'wrote', design: 'designed' };
const OPENERS = [
  [/^helped (with|on)\s+/i, 'worked on '], [/^helped\s+(?=[a-z]+ (the |a |an |my |our )?(team|customers|clients|staff|partner|manager))/i, 'worked with '], [/^assisted (with|in|on)\s+/i, 'worked on '],
  [/^responsible for\s+/i, 'handled '], [/^did\s+/i, 'handled '], [/^involved in\s+/i, 'worked on '],
  [/^shadowed\s+/i, 'sat in on the work of '], [/^supported\s+/i, 'worked with '],
];
const PAST = l => /^(?:[a-z]+ed|ran|led|built|wrote|made|took|set up|won)\b/i.test(l);
function proofSentence(item) {
  let t = item.text.replace(/\.$/, '').replace(/\s+/g, ' ').trim();
  let rewrote = false;
  if(/^did data entry in\b/i.test(t)){t=t.replace(/^did data entry in\b/i,'entered data in');rewrote=true;}
  const hv = t.match(/^helped (?:to )?(organise|organize|run|plan|deliver|prepare|create|build|launch|set up|write|design)\b\s*/i);
  if (hv) { t = 'helped ' + hv[1].toLowerCase() + ' ' + t.slice(hv[0].length); rewrote = true; } // honest: they helped, so keep it
  if (!rewrote) for (const [rx, to] of OPENERS) if (rx.test(t)) { t = t.replace(rx, to); rewrote = true; break; }
  t = t.replace(/across a range of different sectors including\s+/i, 'in ').replace(/a range of different\s+/i, '');
  // lines reaching here already start with a verb (see pickProof); never prefix nouns with 'worked on'
  const employer = item.role ? (roleLabel(item.role).split(' · ')[1] || roleLabel(item.role)) : null;
  const body = t.charAt(0).toLowerCase() + t.slice(1);
  const generic = employer && (/^[a-z]/.test(employer) || /^[A-Z][a-z]+ [a-z]/.test(employer));
  const at = employer ? (generic ? `At a ${employer.charAt(0).toLowerCase() + employer.slice(1)}, ` : `At ${employer}, `) : '';
  return { sentence: `${at}I ${body}.`.replace(/\bI I\b/, 'I'), employer, object: objectPhrase(body) };
}
// "worked on bookkeeping for small business clients in retail and hospitality" → "small business clients in retail and hospitality"
function objectPhrase(body) {
  const m = body.match(/\bfor ([^,;.]+)/i) || body.match(/\b(?:on|with) ([^,;.]+)/i);
  return (m ? m[1] : body).replace(/^the\s+/i, '').trim();
}
// What the proof shows, as a skill: approved phrases [RAO], matched on the CV line. Never invented.
export const SKILL_FROM_LINE = [
  // [RAO] approve. Each phrase restates the CV activity; none claims a skill the line doesn't show.
  [/^(?=.*\bsmall business(?:es)?\b)(?=.*\b(bookkeeping|book-keeping|ledgers?|reconciliations?|reconciled)\b)/i, 'first-hand experience of small businesses’ financial records'],
  [/\b(tested|testing|checked)\b.*\btransactions?\b/i, 'practice checking transactions in detail'],
  [/\b(screened|screening|shortlisted|flagged)\b.*\b(compan(y|ies)|businesses|targets)\b/i, 'practice testing companies against a brief'],
  [/\b(organise|organised|organize|organized|ran|planned)\b.*\b(event|fundrais)/i, 'experience making an event happen'],
  [/^(?=.*\bExcel\b)(?=.*\b(data entry|recorded|maintained|updated)\b)/i, 'practice keeping accurate records in Excel'],
  [/^(?=.*\b(researched|analysed|analyzed|compared)\b)(?=.*\bcompan(y|ies)\b)(?=.*\b(revenue|EBITDA|numbers|financial)\b)/i, 'practice comparing companies on their numbers'],
  [/^(?=.*\b(built|created|prepared)\b)(?=.*\b(DCF|valuation)\b)/i, 'practice building valuation numbers'],
  [/^(?=.*\b(pitched|presented)\b)(?=.*\b(recommendation|buy|sell|selection reasons)\b)/i, 'experience presenting a recommendation'],
  [/\b(managed|ran|oversaw)\b.*\bbudget\b/i, 'experience managing a budget'],
  [/\b(served|serving)\b.*\bcustomers?\b|\bcustomers?\b.*\b(served|till)\b/i, 'experience dealing with customers'],
];
export const skillFor = t => (SKILL_FROM_LINE.find(([rx]) => rx.test(t)) || [null, null])[1]; // null = no ④ skill claim
// Pick the proof: the experience line with the most substance (number/outcome), internship first.
function pickProof(cv) {
  const VERB = /^(helped|did|responsible|assisted|supported|involved|[a-z]+ed|ran|led|built|wrote|made|took|set up|won|sold|taught)\b/i;
  const lines = cv.lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section)
    && VERB.test(l.text) && !/^(shadowed|observed|attended)\b/i.test(l.text));
  const score = l => (/\d/.test(l.text) ? 2 : 0) + (/(because|so that|which|led to|ranked|won|raised|saved|flagged)/i.test(l.text) ? 2 : 0)
    + (/\b(excel|dcf|reconcil\w*|valuat\w*|analys\w*|compar\w*)\b/i.test(l.text)?3:0)
    + (l.section === 'internship' ? 1.5 : l.section === 'experience' ? 1 : 0) + Math.min(l.text.split(' ').length, 18) / 18;
  const fits = lines.filter(l => l.text.split(/\s+/).length <= 26);
  return (fits.length ? fits : lines).sort((a, b) => score(b) - score(a))[0] || null;
}

const WORDS = t => t.trim().split(/\s+/).length;
export function buildWhyFirm(cvText, firmKey, route='') {
  const s = scriptFor(firmKey,route); if (!s) return { unavailable: true, errors: ['R8 no approved script for this firm'] };
  const cv = parseCv(cvText);
  const p = pickProof(cv); if (!p) return { unavailable: true, errors: ['no action line on the CV to use as proof'] };
  const proof = proofSentence(p);
  const sk = skillFor(p.text);
  const bring = sk ? s.bring.replace('{skill}', sk) : s.bringPlain;
  const parts = { angle: s.say, link: s.why, proof: proof.sentence, bring };
  const answer = [parts.angle, parts.link, parts.proof, parts.bring].join(' ');
  const check = validateWhyFirm(answer, firmKey, cvText, p.text,route);
  if (!check.ok) return { unavailable: true, errors: check.errors };   // R8: show the structure, not a broken answer
  return { answer, parts, words: WORDS(answer), grade: gradeWhyFirm(answer, firmKey, cvText,route), proofLine: p.text, dealFlow:s.dealFlow||null, format:'application', framework:whyFirmDepthReview({answer,proofLine:p.text,firm:s.label,route}) };
}

// Rubric: the SAME 4 parts + no waffle. Scores any answer (theirs or ours) out of 10.
export function gradeWhyFirm(answer, firmKey, cvText = '',route='') {
  const s = scriptFor(firmKey,route) || {}; const f = WHY_FIRM[firmKey] || {};
  const cv = cvText ? parseCv(cvText) : { lines: [] };
  const employers = [...new Set(cv.lines.map(l => l.role).filter(Boolean).map(r => (roleLabel(r).split(' · ')[1] || '').toLowerCase()).filter(Boolean))];
  const a = answer || ''; const low = a.toLowerCase();
  const proofOf = (txt, emps) => (sentences(txt).find(x => /\bI (?:[a-z]+ed|ran|led|built|wrote|made|took|set|won|sold|taught)\b/i.test(x)&&emps.some(e => x.toLowerCase().includes(e))) || '');
  const proofText=proofOf(a,employers);
  const avoid = [...(f.avoid || []), ...GENERIC_AVOID, 'always wanted', 'great reputation', 'global reach', 'passionate', 'dream', 'starting point', 'learn from the best'].filter(x => low.includes(x.toLowerCase().replace(/’/g, "'")) || low.includes(x.toLowerCase()));
  const checks = [
    { id: 'firm_specific', label: 'A specific, sourced firm fact', max: 2, got: s.factKeys?.test(a) ? 2 : 0 },
    { id: 'answers_angle', label: `Answers: ${f.angle || 'why this firm'}`, max: 2, got: s.angleKeys?.test(a) ? 2 : 0 },
    { id: 'personal_link', label: 'Says why it matters to you', max: 2, got: /\b(matters to me|because I|I want to|appeals to me because|that's why I)\b/i.test(a) ? 2 : /\bI\b/.test(a) ? 1 : 0 },
    { id: 'proof', label: 'Proves it with something you did, with a number or result', max: 2,
      got: proofText ? (/\d|\b(because|which|so that|led to|ranked|won|raised|saved|cut|grew|flagged|adjusted)\b/i.test(proofText) ? 2 : 1) : 0 },
    { id: 'bring', label: "Says what you'd bring", max: 1, got: /\b(I would bring|I'd bring|I can bring|I will bring)\b/i.test(a) ? 1 : 0 },
    { id: 'no_waffle', label: 'No generic phrases, under 90 words', max: 1, got: avoid.length === 0 && WORDS(a) <= 90 ? 1 : 0, found: avoid },
  ];
  return { score: checks.reduce((t, c) => t + c.got, 0), checks };
}

// ---------- validator: the hard rules above ----------
export const BANNED = ['starting point', 'great reputation', 'global reach', 'always wanted', 'passionate', 'dream', 'learn from the best',
  'world-class', 'prestigious', 'leading bank', 'uniquely', 'unrivalled', 'premier', 'integrated platform', 'helped with', 'responsible for', 'a range of'];
// R9 (grammar): ③ must read "I <past-tense action> …"; broken joins are rejected.
const STOPW = new Set('a an the and or of to in on at for with as by from that this it its is was were be i my me we our their them they those these which who what when where how than then so but not only also very more most'.split(' '));
const content = t => (t.toLowerCase().match(/[a-z0-9£%]+/g) || []).filter(w => !STOPW.has(w));
// split on sentence ends, but not inside initials like "J.P. Morgan"
const sentences = text => String(text||'').replace(/\b(?:[A-Z]\.)+(?=\s+[A-Z])/g,x=>x.replace(/\./g,'\uE000')).split(/(?<=[.!?])\s+(?=[A-Z])/).map(x=>x.replace(/\uE000/g,'.').trim()).filter(Boolean);
export function validateWhyFirm(answer, firmKey, cvText, proofLine,route='') {
  const s = scriptFor(firmKey,route); const errs = [];
  if (!s) return { ok: false, errors: ['R8 no approved script for this firm'] };
  const sen = sentences(answer); const cvLow = (cvText || '').toLowerCase();
  const source = pickProof(parseCv(cvText || ''));
  if (!source || (proofLine && proofLine !== source.text) || sen[2] !== proofSentence(source).sentence) errs.push('R4 proof must preserve the selected CV action');
  if (source) { const skill = skillFor(source.text); const expected = skill ? s.bring.replace('{skill}', skill) : s.bringPlain; if (sen[3] !== expected) errs.push('R5 skill must match this CV action'); }
  if (sen.length !== 4) errs.push(`R1 expected 4 sentences, got ${sen.length}`);
  sen.forEach((x, i) => { if (x.split(/\s+/).length > 30) errs.push(`R1 sentence ${i + 1} over 30 words`); });
  if (answer.split(/\s+/).length > 90) errs.push('R1 over 90 words');
  if (sen[0] !== s.say) errs.push('R2 ① is not the approved firm line');
  if (sen[1] !== s.why) errs.push('R2 ② is not the approved link line');
  for (const n of (answer.match(/\d[\d,.]*%?/g) || []).map(x => x.replace(/[.,]+$/, ''))) if (!cvLow.includes(n.toLowerCase()) && !s.say.includes(n)) errs.push(`R3 number "${n}" not in CV`);
  const firmNames = (s.say + ' ' + s.why + ' ' + (s.bringPlain || '')).match(/\b[A-Z][\w.&’'-]+/g) || [];
  for (const x of sen.slice(2)) for (const w of (x.match(/(?<!^)(?<![.!?]\s)\b[A-Z][\w.&’'-]+/g) || []))
    if (!['I', 'UK', 'US'].includes(w) && !cvLow.includes(w.toLowerCase()) && !firmNames.includes(w)) errs.push(`R3 name "${w}" not in CV`);
  if (proofLine && sen[2]) { const cw = content(sen[2]).filter(w => !['worked', 'handled', 'at'].includes(w)); const src = new Set(content(proofLine + ' ' + cvText));
    const share = cw.filter(w => src.has(w)).length / Math.max(1, cw.length); if (share < 0.6) errs.push(`R4 proof only ${Math.round(share * 100)}% from CV`); }
  if (sen[3]) { const ok4 = sen[3] === s.bringPlain || SKILL_FROM_LINE.some(([, ph]) => sen[3] === s.bring.replace('{skill}', ph)); if (!ok4) errs.push('R5 ④ is not an approved line'); }
  const fn = new Set(content(firmNames.join(' ')));
  const tri = i => { const w = content(sen[i] || '').filter(x => !fn.has(x)); const out = new Set(); for (let k = 0; k + 2 < w.length; k++) out.add(w.slice(k, k + 3).join(' ')); return out; };
  for (let i = 0; i < sen.length; i++) for (let j = i + 1; j < sen.length; j++) { const A = tri(i); for (const t of tri(j)) if (A.has(t)) { errs.push(`R6 repeats "${t}" in sentences ${i + 1} and ${j + 1}`); break; } }
  const v = (sen[2] || '').match(/\bI (\w+)(?: (\w+))?/);
  const IRREG = ['ran','led','built','wrote','made','took','set','won','sold','taught','handled','worked','helped','sat'];
  if (!v) errs.push('R9 proof needs a first-person action');
  if (v && !(/ed$/.test(v[1]) || IRREG.includes(v[1]))) errs.push(`R9 "${v[0]}" is not a past-tense action`);
  if (v && v[1] === 'helped' && v[2] && /^(organised|ran|planned|built)$/.test(v[2])) errs.push('R9 broken verb after "helped"');
  if (v && v[1] === 'worked' && v[2] === 'with' && /\bwith (organise|run|plan|build)/.test(sen[2])) errs.push('R9 broken "worked with" + verb');
  const low = answer.toLowerCase(); const f = WHY_FIRM[firmKey] || {};
  for (const b of [...BANNED, ...(f.avoid || []), ...GENERIC_AVOID]) if (low.includes(b.toLowerCase())) errs.push(`R7 banned phrase "${b}"`);
  return { ok: errs.length === 0, errors: errs };
}
