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
import { parseCv, roleLabel, routeKind } from './cv-fault-framework.mjs';
import { WHY_FIRM, GENERIC_AVOID } from '../data/why-firm.mjs';

// [RAO] approve every line. One "script" per firm; {x} slots are filled only from the CV.
export const WHY_FIRM_SCRIPT = {
  barclays: {
    say: 'Barclays combines corporate and investment banking within a UK-headquartered bank.',
    why: 'That appeals to me because I want to work with UK businesses as their financing needs grow.',
    bring: 'I would bring {skill} to the team.',
    bringPlain: 'I would like to build on that at Barclays.',
    angleKeys: /\b(headquartered in the UK|UK-headquartered|UK compan\w*|UK bank)\b/i,
    proofKeys: /\b(small business(es)?|businesses|SMEs?|retail|hospitality|corporate|companies|clients?|UK)\b/gi, // [RAO] what makes a proof relevant to Barclays' angle
    factKeys: /\b(corporate and investment banking|corporate banking|private bank|under one roof)\b/i,
  },
  jpm: {
    say: 'J.P. Morgan’s balance sheet means it can lend to a client as well as advise them.',
    why: 'That matters to me because the clients I find most interesting need financing and advice at the same time.',
    bring: 'I would bring {skill} to clients who need both.',
    bringPlain: 'I would like to build on that at J.P. Morgan.',
    angleKeys: /\b(lend|balance sheet|financing)\b/i,
    proofKeys: /\b(financ\w*|lend\w*|loans?|clients?|companies|deals?|acquisitions?|valuations?|revenue)\b/gi,
    factKeys: /\b(balance sheet|lend|financing and advice)\b/i,
  },
};

// ---------- "Why {route}?" — the free assessment's question (Dec 2026) ----------
// Same 4 parts, same rules, same rubric as "Why {firm}?". One script per ROUTE, so every student gets a full answer.
// [RAO] approve every line. Firm answers move to membership.
export const WHY_ROUTE_SCRIPT = {
  'route:ib': { label: 'investment banking',
    say: 'Investment banks advise companies on their biggest decisions, such as buying another business or raising money to grow.',
    why: 'That appeals to me because I want to work on decisions that change the direction of a whole company.',
    bring: 'I would bring {skill} to a deal team.', bringPlain: 'I would like to build on that in investment banking.',
    angleKeys: /\b(decisions?|raising money|buying another business|direction of a whole company)\b/i, factKeys: /\b(advise companies|raising money|buying another business)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|businesses|deals?|valuations?|models?|analys\w*|research\w*|pitch\w*|financ\w*)\b/gi },
  'route:markets': { label: 'markets',
    say: 'Markets teams price and trade risk for clients every day, so decisions are made quickly with real money at stake.',
    why: 'That appeals to me because I enjoy forming a view quickly and being judged on whether it was right.',
    bring: 'I would bring {skill} to a trading desk.', bringPlain: 'I would like to build on that on a markets desk.',
    angleKeys: /\b(quickly|real money|price and trade|forming a view)\b/i, factKeys: /\b(price and trade risk|trade risk|real money at stake)\b/i,
    proofKeys: /\b(markets?|trad\w*|prices?|pricing|stocks?|portfolio|clients?|data|numbers?|forecast\w*|sales)\b/gi },
  'route:am': { label: 'asset management',
    say: 'Asset managers invest other people’s savings, such as pensions, and are judged on results over years rather than days.',
    why: 'That matters to me because I want to research companies deeply and stand behind a long-term view.',
    bring: 'I would bring {skill} to an investment team.', bringPlain: 'I would like to build on that in asset management.',
    angleKeys: /\b(long-term|over years|research companies)\b/i, factKeys: /\b(other people’s savings|pensions|judged on results)\b/i,
    proofKeys: /\b(research\w*|compan(y|ies)|invest\w*|portfolio|stocks?|markets?|analys\w*|reports?|clients?)\b/gi },
  'route:big4': { label: 'the Big Four',
    say: 'Big Four firms check and advise on the numbers that investors, lenders and regulators rely on.',
    why: 'That appeals to me because I want a career built on getting the detail right and understanding how businesses really work.',
    bring: 'I would bring {skill} to an audit team.', bringPlain: 'I would like to build on that through a professional qualification.',
    angleKeys: /\b(detail right|how businesses really work|rely on)\b/i, factKeys: /\b(investors, lenders and regulators|check and advise on the numbers)\b/i,
    proofKeys: /\b(accounts?|invoices?|payments?|bookkeep\w*|reconcil\w*|records?|tested|checked|errors?|audit\w*|businesses|compan(y|ies)|clients?)\b/gi },
  'route:consulting': { label: 'consulting',
    say: 'Consultants help organisations solve a specific problem, often within a few weeks, using evidence rather than opinion.',
    why: 'That appeals to me because I like breaking a messy problem down and working out what the data actually says.',
    bring: 'I would bring {skill} to a client team.', bringPlain: 'I would like to build on that in consulting.',
    angleKeys: /\b(problem|evidence|what the data)\b/i, factKeys: /\b(solve a specific problem|evidence rather than opinion)\b/i,
    proofKeys: /\b(research\w*|survey|data|analys\w*|recommend\w*|presented|findings|clients?|organisations?|charit\w*|problem|options)\b/gi },
};
Object.assign(WHY_FIRM_SCRIPT, WHY_ROUTE_SCRIPT);
// "Why investment banking?" etc. Returns the same shape as buildWhyFirm, plus question. "Not sure yet" → unavailable.
export function buildWhyRoute(cvText, route) {
  const kind = ['ib', 'markets', 'am', 'big4', 'consulting'].includes(route) ? route : routeKind(route); const key = 'route:' + kind;
  if (!WHY_ROUTE_SCRIPT[key]) return { unavailable: true, errors: ['no route chosen'] };
  const r = buildWhyFirm(cvText, key);
  return { ...r, question: `Why ${WHY_ROUTE_SCRIPT[key].label}?`, route: kind };
}

// Weak openers → plain first-person verbs (keeps the student's facts, drops the duty wording).
const HELP_VERB = { organise: 'organised', organize: 'organised', run: 'ran', plan: 'planned', deliver: 'delivered', prepare: 'prepared', create: 'created', build: 'built', launch: 'launched', 'set up': 'set up', write: 'wrote', design: 'designed' };
const OPENERS = [
  [/^helped (with|on)\s+/i, 'worked on '], [/^helped\s+(?=[a-z]+ (the |a |an |my |our )?(team|customers|clients|staff|partner|manager))/i, 'worked with '], [/^assisted (with|in|on)\s+/i, 'worked on '],
  [/^responsible for\s+/i, 'handled '], [/^did\s+/i, 'handled '], [/^involved in\s+/i, 'worked on '],
  [/^shadowed\s+/i, 'sat in on the work of '], [/^supported\s+/i, 'worked with '],
];
const PRESENT_TO_PAST = { write: 'wrote', run: 'ran', lead: 'led', build: 'built', manage: 'managed', tutor: 'tutored', teach: 'taught', organise: 'organised', organize: 'organised',
  coach: 'coached', analyse: 'analysed', analyze: 'analysed', prepare: 'prepared', process: 'processed', research: 'researched', train: 'trained', create: 'created', sell: 'sold',
  advise: 'advised', present: 'presented', produce: 'produced', mentor: 'mentored', host: 'hosted', edit: 'edited', design: 'designed', track: 'tracked', review: 'reviewed', support: 'supported' };
const PRESENT_RX = new RegExp('^(' + Object.keys(PRESENT_TO_PAST).join('|') + ')\\b', 'i');
const PAST = l => /^(?:[a-z]+ed|ran|led|built|wrote|made|took|set up|won)\b/i.test(l);
function proofSentence(item) {
  let t = item.text.replace(/\.$/, '').replace(/\s+/g, ' ').trim();
  let rewrote = false;
  const hv = t.match(/^helped (?:to )?(organise|organize|run|plan|deliver|prepare|create|build|launch|set up|write|design)\b\s*/i);
  if (hv) { t = 'helped ' + hv[1].toLowerCase() + ' ' + t.slice(hv[0].length); rewrote = true; } // honest: they helped, so keep it
  if (!rewrote) for (const [rx, to] of OPENERS) if (rx.test(t)) { t = t.replace(rx, to); rewrote = true; break; }
  if (!rewrote) t = t.replace(PRESENT_RX, m => PRESENT_TO_PAST[m.toLowerCase()]); // "Write weekly updates" → "wrote weekly updates"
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
  [/\b(bookkeeping|book-keeping|ledgers?|reconciliations?|reconciled)\b/i, 'first-hand experience of small businesses’ financial records'],
  [/\b(tested|testing|checked)\b.*\btransactions?\b/i, 'practice checking transactions in detail'],
  [/\b(screened|screening|shortlisted|flagged)\b.*\b(compan(y|ies)|businesses|targets)\b/i, 'practice testing companies against a brief'],
  [/\b(organise|organised|organize|organized|ran|planned)\b.*\b(event|fundrais)/i, 'experience making an event happen'],
  [/\b(analys(ed|ing)|analyz(ed|ing))\b.*\b(data|survey|results|figures)\b/i, 'practice working through data to find what it shows'],
  [/\b(wrote|write|writing)\b.*\b(market|markets|stock)\b.*\b(updates?|notes?|reports?|commentary)\b|\b(market|weekly) updates\b/i, 'practice turning market news into a clear view'],
  [/\b(data entry|spreadsheets?)\b|\bin Excel\b/i, 'practice keeping accurate records in Excel'],
  [/\b(researched|analysed|analyzed|compared)\b.*\b(compan(y|ies)|firms|sectors?|markets?)\b/i, 'practice comparing companies on their numbers'],
  [/\b(DCF|valuation|three-statement|3-statement|financial model)\b/i, 'practice building valuation numbers'],
  [/\b(pitched|presented)\b.*\b(to|for)\b/i, 'experience presenting a recommendation'],
  [/\b(managed|ran|oversaw)\b.*\bbudget\b/i, 'experience managing a budget'],
  [/\b(served|serving)\b.*\bcustomers?\b|\bcustomers?\b.*\b(served|till)\b/i, 'experience dealing with customers'],
];
const skillFor = t => (SKILL_FROM_LINE.find(([rx]) => rx.test(t)) || [null, null])[1]; // null = no ④ skill claim
// Pick the proof: the experience line with the most substance (number/outcome), internship first.
// Pick the proof: the line that best supports THIS firm's angle, then substance, then seniority of the role.
// Relevance = who/what the work touched (clients, businesses, sectors), so the ③ sentence links to ① and ②.
const RELEVANCE = /\b(clients?|customers|businesses|small business(es)?|compan(y|ies)|sectors?|retail|hospitality|manufactur\w*|charit\w*|investors?|deals?)\b/gi;
function pickProof(cv, firmKey) {
  const VERB = new RegExp('^(helped|did|responsible|assisted|supported|involved|[a-z]+ed|ran|led|built|wrote|made|took|set up|won|sold|taught|' + Object.keys(PRESENT_TO_PAST).join('|') + ')\\b', 'i');
  const lines = cv.lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section)
    && VERB.test(l.text) && !/^(shadowed|observed|attended)\b/i.test(l.text));
  const fk = WHY_FIRM_SCRIPT[firmKey]?.proofKeys;
  const count = (rx, t) => rx ? new Set((t.match(rx) || []).map(x => x.toLowerCase())).size : 0;
  const score = l => (/\d/.test(l.text) ? 2 : 0) + (/(because|so that|which|led to|ranked|won|raised|saved|flagged)/i.test(l.text) ? 2 : 0)
    + (l.section === 'internship' ? 1.5 : l.section === 'experience' ? 1 : 0.5)
    + Math.min(count(RELEVANCE, l.text), 3) * 0.75          // touches clients / businesses / sectors
    + Math.min(count(fk, l.text), 3) * 1.5                  // fits this firm's / route's angle (weighted up: relevance beats a generic job)
    + Math.min(l.text.split(' ').length, 18) / 36;
  const fits = lines.filter(l => l.text.split(/\s+/).length <= 26);
  return (fits.length ? fits : lines).sort((a, b) => score(b) - score(a))[0] || null;
}

const WORDS = t => t.trim().split(/\s+/).length;
export function buildWhyFirm(cvText, firmKey) {
  const s = WHY_FIRM_SCRIPT[firmKey]; if (!s) return { unavailable: true, errors: ['R8 no approved script for this firm'] };
  const cv = parseCv(cvText);
  const p = pickProof(cv, firmKey); if (!p) return { unavailable: true, errors: ['no action line on the CV to use as proof'] };
  const proof = proofSentence(p);
  const sk = skillFor(p.text);
  const bring = sk ? s.bring.replace('{skill}', sk) : s.bringPlain;
  const parts = { angle: s.say, link: s.why, proof: proof.sentence, bring };
  const answer = [parts.angle, parts.link, parts.proof, parts.bring].join(' ');
  const check = validateWhyFirm(answer, firmKey, cvText, p.text);
  if (!check.ok) return { unavailable: true, errors: check.errors };   // R8: show the structure, not a broken answer
  return { answer, parts, words: WORDS(answer), grade: gradeWhyFirm(answer, firmKey, cvText), proofLine: p.text };
}

// Rubric: the SAME 4 parts + no waffle. Scores any answer (theirs or ours) out of 10.
export function gradeWhyFirm(answer, firmKey, cvText = '') {
  const s = WHY_FIRM_SCRIPT[firmKey] || {}; const f = WHY_FIRM[firmKey] || {};
  const cv = cvText ? parseCv(cvText) : { lines: [] };
  const employers = [...new Set(cv.lines.map(l => l.role).filter(Boolean).map(r => (roleLabel(r).split(' · ')[1] || '').toLowerCase()).filter(Boolean))];
  const a = answer || ''; const low = a.toLowerCase();
  const proofOf = (txt, emps) => (txt.split(/(?<=\.)\s+/).find(x => emps.some(e => x.toLowerCase().includes(e))) || '');
  const avoid = [...(f.avoid || []), ...GENERIC_AVOID, 'always wanted', 'great reputation', 'global reach', 'passionate', 'dream', 'starting point', 'learn from the best'].filter(x => low.includes(x.toLowerCase().replace(/’/g, "'")) || low.includes(x.toLowerCase()));
  const checks = [
    { id: 'firm_specific', label: s.label ? 'Something true of this kind of work' : 'Something true of this firm only', max: 2, got: s.factKeys?.test(a) ? 2 : 0 },
    { id: 'answers_angle', label: `Answers: ${f.angle || (s.label ? 'why ' + s.label : 'why this firm')}`, max: 2, got: s.angleKeys?.test(a) ? 2 : 0 },
    { id: 'personal_link', label: 'Says why it matters to you', max: 2, got: /\b(matters to me|because I|I want to|appeals to me because|that's why I)\b/i.test(a) ? 2 : /\bI\b/.test(a) ? 1 : 0 },
    { id: 'proof', label: 'Proves it with something you did, with a number or result', max: 2,
      got: employers.some(e => e && low.includes(e)) ? (/\d|\b(because|which|so that|led to|ranked|won|raised|saved|cut|grew|flagged|adjusted)\b/i.test(proofOf(a, employers)) ? 2 : 1) : 0 },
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
const sentences = t => t.split(/(?<=[a-z0-9)’'"%][.!?])\s+(?=[A-Z])/).map(x => x.trim()).filter(Boolean);
export function validateWhyFirm(answer, firmKey, cvText, proofLine) {
  const s = WHY_FIRM_SCRIPT[firmKey]; const errs = [];
  if (!s) return { ok: false, errors: ['R8 no approved script for this firm'] };
  const sen = sentences(answer); const cvLow = (cvText || '').toLowerCase();
  if (sen.length !== 4) errs.push(`R1 expected 4 sentences, got ${sen.length}`);
  sen.forEach((x, i) => { if (x.split(/\s+/).length > 30) errs.push(`R1 sentence ${i + 1} over 30 words`); });
  if (answer.split(/\s+/).length > 90) errs.push('R1 over 90 words');
  if (sen[0] !== s.say) errs.push('R2 ① is not the approved firm line');
  if (sen[1] !== s.why) errs.push('R2 ② is not the approved link line');
  for (const n of (answer.match(/\d[\d,.]*%?/g) || []).map(x => x.replace(/[.,]+$/, ''))) if (!cvLow.includes(n.toLowerCase()) && !s.say.includes(n)) errs.push(`R3 number "${n}" not in CV`);
  const firmNames = (s.say + ' ' + s.why + ' ' + (s.bringPlain || '')).match(/\b[A-Z][\w.&’'-]+/g) || [];
  for (const x of sen.slice(2)) for (const w of (x.match(/(?<!^)(?<![.!?]\s)\b[A-Z][\w.&’'-]+/g) || []))
    { const wc = w.replace(/[.’'-]+$/, ''); if (!['I', 'UK', 'US'].includes(wc) && !cvLow.includes(wc.toLowerCase()) && !firmNames.includes(w) && !firmNames.includes(wc)) errs.push(`R3 name "${wc}" not in CV`); }
  if (proofLine && sen[2]) { const cw = content(sen[2]).filter(w => !['worked', 'handled', 'at'].includes(w)); const src = new Set(content(proofLine + ' ' + cvText));
    const share = cw.filter(w => src.has(w)).length / Math.max(1, cw.length); if (share < 0.6) errs.push(`R4 proof only ${Math.round(share * 100)}% from CV`); }
  if (sen[3]) { const ok4 = sen[3] === s.bringPlain || SKILL_FROM_LINE.some(([, ph]) => sen[3] === s.bring.replace('{skill}', ph)); if (!ok4) errs.push('R5 ④ is not an approved line'); }
  const fn = new Set(content(firmNames.join(' ')));
  const tri = i => { const w = content(sen[i] || '').filter(x => !fn.has(x)); const out = new Set(); for (let k = 0; k + 2 < w.length; k++) out.add(w.slice(k, k + 3).join(' ')); return out; };
  for (let i = 0; i < sen.length; i++) for (let j = i + 1; j < sen.length; j++) { const A = tri(i); for (const t of tri(j)) if (A.has(t)) { errs.push(`R6 repeats "${t}" in sentences ${i + 1} and ${j + 1}`); break; } }
  const v = (sen[2] || '').match(/\bI (\w+)(?: (\w+))?/);
  const IRREG = ['ran','led','built','wrote','made','took','set','won','sold','taught','handled','worked','helped','sat'];
  if (v && !(/ed$/.test(v[1]) || IRREG.includes(v[1]))) errs.push(`R9 "${v[0]}" is not a past-tense action`);
  if (v && v[1] === 'helped' && v[2] && /^(organised|ran|planned|built)$/.test(v[2])) errs.push('R9 broken verb after "helped"');
  if (v && v[1] === 'worked' && v[2] === 'with' && /\bwith (organise|run|plan|build)/.test(sen[2])) errs.push('R9 broken "worked with" + verb');
  const low = answer.toLowerCase(); const f = WHY_FIRM[firmKey] || {};
  for (const b of [...BANNED, ...(f.avoid || []), ...GENERIC_AVOID]) if (low.includes(b.toLowerCase())) errs.push(`R7 banned phrase "${b}"`);
  return { ok: errs.length === 0, errors: errs };
}
