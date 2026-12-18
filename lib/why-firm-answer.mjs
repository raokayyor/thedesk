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
    angleAlso: /\b(international|global|overseas|abroad|US|American|New York|cross-border)\b/,   // 7 Dec: the angle is UK AND international, vs a US bank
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
  },  gs: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'Goldman Sachs is built around investment banking, global markets, and asset and wealth management.',
    why: 'That appeals to me because I want to work where deals and markets are the core of the business, not a side line.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(division|team|investment banking|global markets|markets)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(investment banking, global markets|global markets|asset and wealth management)\b/i,
  },
  ms: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'Morgan Stanley pairs its investment bank with a very large wealth management business.',
    why: 'That interests me because it means the firm sees markets from the side of companies and of individual investors.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(wealth management|wealth)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(wealth management)\b/i,
  },
  lazard: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'Lazard is an independent adviser on M&A and restructuring, without a big lending book.',
    why: 'That appeals to me because the advice is the product, so the work is about getting the client’s problem right.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(independent|advice|advis\w*)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(independent adviser|without a big lending book|no lending)\b/i,
  },
  evercore: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'Evercore is an independent advisory firm with no lending, so advice is its product.',
    why: 'That appeals to me because I would rather help a client make the right decision than sell them financing.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(independent|advice|advis\w*)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(independent advisory|no lending)\b/i,
  },
  rothschild: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'Rothschild & Co is family-controlled and independent, so it advises rather than lending its own balance sheet.',
    why: 'That appeals to me because the client’s problem is the product, not a loan.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(independent|advice|advis\w*)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(family-controlled|independent|rather than lending)\b/i,
  },
  hsbc: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'HSBC’s strength is connecting clients across countries, especially to and within Asia.',
    why: 'That matters to me because I want to work on business that crosses borders.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(international|countries|Asia|cross-border|borders)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(across countries|Asia)\b/i,
  },
  citi: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'Citi’s services business, handling payments, cash and trade for multinational companies, is one of its core strengths.',
    why: 'That interests me because it shows how big companies actually move money, not just how they do deals.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(services|payments|multinational|global network)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(services business|payments, cash and trade|multinational)\b/i,
  },
  blackrock: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'BlackRock manages money for institutions and individuals, investing for the long term rather than advising on deals.',
    why: 'That appeals to me because I am more interested in where money is invested than in the deals themselves.',
    bring: 'I would bring {skill} to the investment team.', bringPlain: 'I would bring the same approach to the investment team.',
    angleKeys: /\b(asset management|invest\w*|long term|long-term)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(manages money|institutions and individuals|long term)\b/i,
  },
  ubs: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'UBS is a Swiss bank built around wealth management, with an investment bank alongside it.',
    why: 'That interests me because wealth management gives the bank long relationships with clients, not just one-off deals.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(wealth management|Swiss|wealth)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(Swiss bank|wealth management)\b/i,
  },
  db: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'Deutsche Bank is Germany’s largest bank, with a corporate bank and an investment bank that is strong in markets.',
    why: 'That appeals to me because I want to work with European companies and on markets that move across borders.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(Germany|German|Europe\w*|markets)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(Germany’s largest bank|corporate bank|strong in markets)\b/i,
  },
  bofa: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'Bank of America combines a large US corporate and consumer bank with Merrill, its wealth and investment business.',
    why: 'That interests me because the bank sees the economy through companies and individuals at the same time.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(Merrill|wealth|consumer|corporate)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(Merrill)\b/i,
  },
  ey: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'EY is a Big Four firm working across assurance, consulting, strategy and transactions, and tax.',
    why: 'That appeals to me because I want to understand how businesses work from the numbers up.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(service line|assurance|audit|strategy and transactions|tax|consulting)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(Big Four|assurance|strategy and transactions)\b/i,
  },
  pwc: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'PwC is a Big Four firm working across audit, tax, consulting and deals.',
    why: 'That appeals to me because I want to understand how businesses work from the numbers up.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(service line|audit|tax|consulting|deals)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(Big Four|audit, tax, consulting and deals)\b/i,
  },
  deloitte: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'Deloitte is a Big Four firm working across audit, tax, consulting and financial advisory.',
    why: 'That appeals to me because I want to understand how businesses work from the numbers up.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(service line|audit|tax|consulting|advisory)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(Big Four|financial advisory)\b/i,
  },
  kpmg: { approved: false,   // 7 Dec draft: [RAO] approve
    say: 'KPMG is a Big Four firm working across audit, tax, deal advisory and consulting.',
    why: 'That appeals to me because I want to understand how businesses work from the numbers up.',
    bring: 'I would bring {skill} to the team.', bringPlain: 'I would bring the same approach to the team.',
    angleKeys: /\b(service line|audit|tax|deal advisory|consulting)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|deals?|markets?|valuations?|revenue|financ\w*|investors?|portfolio|analys\w*|research\w*|model\w*)\b/gi,
    factKeys: /\b(Big Four|deal advisory)\b/i,
  },
};

// ---------- "Why {route}?" — the free assessment's question (Dec 2026) ----------
// Same 4 parts, same rules, same rubric as "Why {firm}?". One script per ROUTE, so every student gets a full answer.
// [RAO] approve every line. Firm answers move to membership.
export const WHY_ROUTE_SCRIPT = {
  // ① say = what the work really is (specific, insider-level). ② why = 4 variants, picked by what the student's CV proof line is about
  // (clients / data / lead / markets) so the answer reads as built around THEM. [RAO] approve every line.
  'route:ib': { label: 'investment banking',
    say: 'Investment banks advise boards on their biggest and rarest decisions, like selling the company or buying a rival, and analysts build the numbers those decisions rest on.',
    why: {
      clients: 'That matters to me because I want to be close to the people making those decisions, not reading about them afterwards.',
      data: 'That appeals to me because I want my analysis to be the thing a decision actually turns on.',
      lead: 'That appeals to me because I like being trusted with work that other people are relying on.',
      markets: 'That matters to me because I already follow deals and markets, and I want to be on the side that makes them happen.',
      general: 'That appeals to me because I want to do work where the stakes are real and the standard is high.' },
    bring: 'I would bring {skill} to a deal team.', bringPlain: 'I would bring the same approach to a deal team.',
    angleKeys: /\b(decisions?|selling the company|buying a rival|numbers those decisions)\b/i, factKeys: /\b(advise boards|selling the company|buying a rival)\b/i,
    proofKeys: /\b(clients?|compan(y|ies)|businesses|deals?|valuations?|models?|analys\w*|research\w*|pitch\w*|financ\w*)\b/gi },
  'route:markets': { label: 'markets',
    say: 'On a markets desk, clients want a price now and prices move every second, so a view is tested in real time with real money.',
    why: {
      clients: 'That appeals to me because I like working for people who need an answer straight away and judge you on it.',
      data: 'That appeals to me because I like turning numbers into a decision quickly and finding out fast if I was right.',
      lead: 'That appeals to me because I do my best work when the pressure is on and other people are counting on me.',
      markets: 'That matters to me because I already follow markets closely, and I want my view to count for something.',
      general: 'That appeals to me because I want a job where I find out quickly whether I got it right.' },
    bring: 'I would bring {skill} to a trading desk.', bringPlain: 'I would bring the same approach to a trading desk.',
    angleKeys: /\b(real time|real money|a price now|view is tested)\b/i, factKeys: /\b(markets desk|want a price now|move every second)\b/i,
    proofKeys: /\b(markets?|trad\w*|prices?|pricing|stocks?|portfolio|clients?|data|numbers?|forecast\w*|sales)\b/gi },
  'route:am': { label: 'asset management',
    say: 'Asset managers decide where millions of people’s pensions and savings are invested, and every fund is judged publicly, over years, against a benchmark.',
    why: {
      clients: 'That matters to me because I want my work to answer to real people whose savings depend on it.',
      data: 'That appeals to me because I want to research a company properly and stand behind a view for years.',
      lead: 'That appeals to me because I like owning a decision and being accountable for how it turns out.',
      markets: 'That matters to me because I already follow companies and markets, and I want to back a long-term view with real money.',
      general: 'That appeals to me because I want to build real expertise and be measured on what it delivers.' },
    bring: 'I would bring {skill} to an investment team.', bringPlain: 'I would bring the same approach to an investment team.',
    angleKeys: /\b(over years|for years|long-term|benchmark)\b/i, factKeys: /\b(pensions and savings|judged publicly|against a benchmark)\b/i,
    proofKeys: /\b(research\w*|compan(y|ies)|invest\w*|portfolio|stocks?|markets?|analys\w*|reports?|clients?)\b/gi },
  'route:big4': { label: 'the Big Four',
    say: 'Big Four auditors sign off the accounts that investors and lenders rely on, so a single wrong number can mislead thousands of people.',
    why: {
      clients: 'That appeals to me because I want to see inside many different businesses and understand how each one really makes money.',
      data: 'That appeals to me because I like getting the detail right when other people are relying on it.',
      lead: 'That appeals to me because I like being trusted with responsibility early and seeing work through properly.',
      markets: 'That matters to me because I want to understand the numbers behind companies, not just their share price.',
      general: 'That appeals to me because I want to learn how businesses really work from the numbers up.' },
    bring: 'I would bring {skill} to an audit team.', bringPlain: 'I would bring the same approach to an audit team.',
    angleKeys: /\b(detail right|really makes money|numbers behind|rely on|relying on|trusted with responsibility)\b/i, factKeys: /\b(sign off the accounts|investors and lenders|single wrong number)\b/i,
    proofKeys: /\b(accounts?|invoices?|payments?|bookkeep\w*|reconcil\w*|records?|tested|checked|checking|figures|statements?|tax|returns?|errors?|audit\w*|businesses|compan(y|ies)|clients?)\b/gi },
  'route:consulting': { label: 'consulting',
    say: 'Consultants are brought in when a leadership team is stuck on one hard question, and they have weeks, not years, to answer it with evidence.',
    why: {
      clients: 'That appeals to me because I like working closely with people to solve the problem they actually have.',
      data: 'That appeals to me because I like breaking a messy problem down and working out what the data actually says.',
      lead: 'That appeals to me because I like pulling a team together to reach a clear answer by a hard deadline.',
      markets: 'That matters to me because I want to understand how whole industries work, not just one company.',
      general: 'That appeals to me because I want to solve a different hard problem every few weeks.' },
    bring: 'I would bring {skill} to a client team.', bringPlain: 'I would bring the same approach to a client team.',
    angleKeys: /\b(hard question|problem|evidence|what the data|clear answer)\b/i, factKeys: /\b(leadership team is stuck|weeks, not years|with evidence)\b/i,
    proofKeys: /\b(research\w*|survey|data|analys\w*|recommend\w*|presented|findings|clients?|organisations?|charit\w*|problem|options)\b/gi },
};
// ② theme: what the student's proof line is about. Deterministic: most matches wins; ties go markets > clients > data > lead; no match → general.
const THEMES = {
  markets: /\b(markets?|trad\w*|stocks?|shares|invest\w*|portfolio|funds?|deals?|prices?|equit\w*|bonds?|buyers|bid|bids|acquisitions?|take-private|M&A|IPO)\b/gi,
  clients: /\b(clients?|customers?|guests?|businesses|small business(es)?|stakeholders?|patients?|members of the public)\b/gi,
  data: /\b(analys\w*|analyz\w*|data|survey|models?|research\w*|reconcil\w*|bookkeep\w*|spreadsheets?|excel|figures|reports?|tested|checked|calculat\w*|forecast\w*)\b/gi,
  lead: /\b(led|lead|captain\w*|president|organis\w*|organiz\w*|ran|managed|founded|coordinat\w*|committee|trained|mentored|coached|recruited)\b/gi,
};
export function themeOf(line) {
  let best = 'general', top = 0;
  for (const k of ['markets', 'clients', 'data', 'lead']) { const n = new Set(((line || '').match(THEMES[k]) || []).map(x => x.toLowerCase())).size; if (n > top) { top = n; best = k; } }
  return best;
}
const whyFor = (s, line) => typeof s.why === 'string' ? s.why : s.why[themeOf(line)];
const whyAll = s => typeof s.why === 'string' ? [s.why] : Object.values(s.why);
Object.assign(WHY_FIRM_SCRIPT, WHY_ROUTE_SCRIPT);
// "Why investment banking?" etc. Returns the same shape as buildWhyFirm, plus question. "Not sure yet" → unavailable.
export function buildWhyRoute(cvText, route, { exclude = null } = {}) {
  const kind = ['ib', 'markets', 'am', 'big4', 'consulting'].includes(route) ? route : routeKind(route); const key = 'route:' + kind;
  if (!WHY_ROUTE_SCRIPT[key]) return { unavailable: true, errors: ['no route chosen'] };
  const r = buildWhyFirm(cvText, key, { exclude });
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
  advise: 'advised', supervise: 'supervised', handle: 'handled', recommend: 'recommended', keep: 'kept', collect: 'collected', cover: 'covered', lead: 'led', present: 'presented', produce: 'produced', mentor: 'mentored', host: 'hosted', edit: 'edited', design: 'designed', track: 'tracked', review: 'reviewed', support: 'supported' };
const GERUND = { serving: 'served', stacking: 'stacked', restocking: 'restocked', working: 'worked', helping: 'helped', taking: 'took', making: 'made', answering: 'answered',
  cleaning: 'cleaned', handling: 'handled', managing: 'managed', processing: 'processed', preparing: 'prepared', dealing: 'dealt', looking: 'looked', running: 'ran', organising: 'organised',
  assisting: 'assisted', supporting: 'supported', delivering: 'delivered', training: 'trained', greeting: 'greeted', cooking: 'cooked', using: 'used', checking: 'checked', counting: 'counted',
  opening: 'opened', closing: 'closed', cashing: 'cashed', selling: 'sold', advising: 'advised', coaching: 'coached', teaching: 'taught', tutoring: 'tutored', writing: 'wrote', building: 'built' };
export const GERUND_RX = new RegExp('^(' + Object.keys(GERUND).join('|') + ')\\b', 'i');
const ungerund = t => t.replace(/\b([a-z]+ing)\b/gi, w => GERUND[w.toLowerCase()] || w);
const PRESENT_RX = new RegExp('^(' + Object.keys(PRESENT_TO_PAST).join('|') + ')\\b', 'i');
const PAST = l => /^(?:[a-z]+ed|ran|led|built|wrote|made|took|set up|won|kept|grew|cut|held|sold|taught)\b/i.test(l);
// "At Patel & Co Accountants, " / "At a local charity, " / "In my self-employed work, ". Shared by Why {route} and CV questions.
// 11 Dec (Kayyor: "you don't need Portsmouth, UK… makes it look like AI slop"): an employer or university as people
// say it. "BC&A Chartered Accountants Portsmouth, UK" → "BC&A Chartered Accountants"; "Durham University Durham, UK"
// → "Durham University"; "University of Leeds, UK" → "University of Leeds" (never cut after "of").
const COUNTRY = '(?:UK|U\\.K\\.|United Kingdom|England|Scotland|Wales|Northern Ireland|Ireland|USA|US|United States|Germany|France|Spain|Italy|Netherlands|Switzerland|Hong Kong|Singapore|India|China|Canada|Australia)';
const PLACE_TAILS = [
  new RegExp('\\s+[A-Z][a-z]+,\\s*[A-Z]{2},\\s*' + COUNTRY + '\\s*$'),   // "… Iselin, NJ, USA"
  new RegExp(',\\s*[A-Z][a-z]+(?:[ -][A-Z][a-z]+)?,\\s*' + COUNTRY + '\\s*$'), // "…, London, UK"
  new RegExp('\\s+[A-Z][a-z]+,\\s*' + COUNTRY + '\\s*$'),                  // "… Portsmouth, UK" (one town word)
  new RegExp(',\\s*' + COUNTRY + '\\s*$'),                                    // "…, UK"
];
export function stripPlace(name = '') {
  const n = String(name).replace(/\s+/g, ' ').trim();
  for (const rx of PLACE_TAILS) { const m = n.match(rx); if (!m) continue;
    const cut = n.slice(0, m.index).trim();
    // never leave "University of" or a single initial behind
    if (cut.split(' ').length >= 1 && !/\b(of|and|&|the|at)$/i.test(cut) && cut.length > 2) return cut.replace(/,\s*$/, '');
  }
  return n;
}
export function atPhrase(item) {
  const rl = item.role ? stripPlace(roleLabel(item.role)) : '';
  // "NatWest" alone (no title) is still the employer; a bare job title is not
  const employer = rl.includes(' · ') ? rl.split(' · ')[1] : (rl && /^[A-Z]/.test(rl) && !/\b(intern|assistant|advisor|analyst|associate|manager|volunteer|tutor|experience|captain|president|treasurer|member|lifeguard|barista|cashier|driver|officer|head|teaching)\b/i.test(rl) ? rl : null);
  if (!employer) return { employer: null, at: '', title: rl || null };
  if (/^(self[- ]employed|freelance)$/i.test(employer)) return { employer, at: `In my ${employer.toLowerCase()} work, ` };
  // 18 Dec: "Investments and Markets Society" is a proper name (a later word is capitalised), not "a local cafe":
  // it read as "At a investments and Markets Society". Generic only when no later word is capitalised.
  const generic = /^[a-z]/.test(employer) || (/^[A-Z][a-z]+ [a-z]/.test(employer) && !/\s[A-Z]/.test(employer)) || /^(local|a|an)\b/i.test(employer);
  const e = employer.replace(/^(a|an)\s+/i, '');
  const art = w => /^[aeiou]/i.test(w) ? 'an' : 'a';
  const named = /\b(Society|Club|Association|Union|Fund|Committee|Council|Team)$/.test(employer) && !/^the\b/i.test(employer) ? `the ${employer}` : employer;
  return { employer, at: generic ? `At ${art(e)} ${e.charAt(0).toLowerCase() + e.slice(1)}, ` : `At ${named}, ` };
}
export function proofSentence(item) {
  let t = item.text.replace(/\.$/, '').replace(/\s+/g, ' ').trim();
  let rewrote = false;
  const hv = t.match(/^helped (?:to )?(organise|organize|run|plan|deliver|prepare|create|build|launch|set up|write|design)\b\s*/i);
  if (hv) { t = 'helped ' + hv[1].toLowerCase() + ' ' + t.slice(hv[0].length); rewrote = true; } // honest: they helped, so keep it
  if (!rewrote) for (const [rx, to] of OPENERS) if (rx.test(t)) { t = t.replace(rx, to); rewrote = true; break; }
  if (!rewrote && GERUND_RX.test(t)) { t = ungerund(t); for (const [rx, to] of OPENERS) if (rx.test(t)) { t = t.replace(rx, to); break; } rewrote = true; } // "Serving customers" → "served customers"
  if (!rewrote) t = t.replace(PRESENT_RX, m => PRESENT_TO_PAST[m.toLowerCase()]); // "Write weekly updates" → "wrote weekly updates"
  t = t.replace(new RegExp('\\band (' + Object.keys(PRESENT_TO_PAST).join('|') + '|review|check)\\b', 'gi'), (m, v) => 'and ' + (PRESENT_TO_PAST[v.toLowerCase()] || v.toLowerCase() + 'ed'));
  t = t.replace(/across a range of different sectors including\s+/i, 'in ').replace(/a range of different\s+/i, '');
  // lines reaching here already start with a verb (see pickProof); never prefix nouns with 'worked on'
  const { employer, at } = atPhrase(item);
  const body = t.charAt(0).toLowerCase() + t.slice(1);
  const passive = /^(selected|elected|chosen|appointed|promoted|awarded|invited|shortlisted|ranked|nominated|accepted|offered|asked|given|trusted)\b/i.test(body);   // "Selected for…" → "I was selected for…"
  return { sentence: `${at}I ${passive ? 'was ' : ''}${body}.`.replace(/\bI I\b/, 'I'), employer, object: objectPhrase(body) };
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
  [/\b(screened|screening|screen|shortlisted|flagged)\b.*\b(compan(y|ies)|businesses|targets|buyers|investors|bidders|candidates)\b/i, 'practice testing companies against a brief'],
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
export function pickProof(cv, firmKey, exclude = null) {   // 15 Dec: exclude = Set of line texts already used in other answers
  const VERB = new RegExp('^(helped|did|responsible|assisted|supported|involved|[a-z]+ed|ran|led|built|wrote|made|took|set up|won|sold|taught|' + Object.keys(PRESENT_TO_PAST).join('|') + '|' + Object.keys(GERUND).join('|') + ')\\b', 'i');
  const lines = cv.lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section)
    && VERB.test(l.text) && !/^(shadowed|observed|attended)\b/i.test(l.text) && !(exclude && exclude.has(l.text)));
  const fk = WHY_FIRM_SCRIPT[firmKey]?.proofKeys;
  const count = (rx, t) => rx ? new Set((t.match(rx) || []).map(x => x.toLowerCase())).size : 0;
  const score = l => (GERUND_RX.test(l.text) ? -1 : 0) + (/\d/.test(l.text) ? 2.5 : 0)
    + (/\d/.test(l.text) && /(because|so that|which|led to|ranked|won|raised|saved|flagged|used (in|by)|adopted|invited|cut|grew|increased|reduced)/i.test(l.text) ? 1.5 : 0)   // number AND result: the strongest proof + (/(because|so that|which|led to|ranked|won|raised|saved|flagged|used (in|by)|adopted|invited)/i.test(l.text) ? 2 : 0)
    + (l.section === 'internship' ? 1.5 : l.section === 'experience' ? 1 : 0.5)
    + Math.min(count(RELEVANCE, l.text), 3) * 0.75          // touches clients / businesses / sectors
    + Math.min(count(fk, l.text), 3) * 1.5                  // fits this firm's / route's angle (weighted up: relevance beats a generic job)
    + Math.min(l.text.split(' ').length, 18) / 36;
  const DUTY = /^(did|responsible|assisted|supported|involved|helped|duties|worked on)\b/i;   // 15 Dec: never lead an answer with a duty if a real action exists
  const weakDuty = l => DUTY.test(l.text) && !/\d/.test(l.text);   // "Helped prepare 15 tax returns" is fine; "Did data entry" isn't
  const better = lines.filter(l => !weakDuty(l) && (/\d/.test(l.text) || /\b(won|raised|saved|cut|grew|led|built|ran|placed|ranked|increased|reduced|compared|wrote|organised|organized|set up)\b/i.test(l.text)));
  if (better.length) lines.splice(0, lines.length, ...better);   // only when the alternative is a real achievement, never "Worked weekends"
  const fits = lines.filter(l => l.text.split(/\s+/).length <= 27);
  return (fits.length ? fits : lines).sort((a, b) => score(b) - score(a))[0] || null;
}

const WORDS = t => t.trim().split(/\s+/).length;
// 15 Dec (Gemini wrapper audit): "That appeals to me because…" / "That matters to me because…" in every answer is the
// stiffest tell in the drafts. Say the reason straight: "…against a benchmark. I already follow companies and markets…".
export const unhedge = t => String(t).replace(/\bThat (appeals|matters) to me because\s+(\w)/g, (_, __, c) => c.toUpperCase());
export function buildWhyFirm(cvText, firmKey, { exclude = null } = {}) {
  const s = WHY_FIRM_SCRIPT[firmKey]; if (!s) return { unavailable: true, errors: ['R8 no approved script for this firm'] };
  const cv = parseCv(cvText);
  const DUTY_RX = /^(did|responsible|assisted|supported|involved|helped|duties|worked on)\b/i;
  let p = pickProof(cv, firmKey, exclude) || pickProof(cv, firmKey);
  { const q = pickProof(cv, firmKey), wk = l => DUTY_RX.test(l.text) && !/\d/.test(l.text); if (p && q && wk(p) && !wk(q)) p = q; }   // a real action twice beats a duty once
  if (!p) return { unavailable: true, errors: ['no action line on the CV to use as proof'] };
  const proof = proofSentence(p);
  const sk = skillFor(p.text);
  // 15 Dec (Gemini): "I would bring the same approach to the team" closes too many answers. No real skill → no closer.
  const bring = sk ? s.bring.replace('{skill}', sk) : s.bringPlain;   // TODO: the validator needs 4 sentences; replace the plain closer once the rule allows 3
  const parts = { angle: s.say, link: whyFor(s, p.text), proof: proof.sentence, bring };
  const answer = [parts.angle, parts.link, parts.proof, parts.bring].filter(Boolean).join(' ');
  const check = validateWhyFirm(answer, firmKey, cvText, p.text);
  if (!check.ok) return { unavailable: true, errors: check.errors };   // R8: show the structure, not a broken answer
  const grade = gradeWhyFirm(answer, firmKey, cvText);
  const pm = grade.checks.find(c => c.id === 'proof')?.got || 0, hasNum = /\d/.test(p.text);
  // One-line verdict for the page (no checklist). [RAO]
  const verdictLine = pm >= 4 ? 'A real number and a real result. Most applicants can\'t do this.'
    : pm === 2 && hasNum ? 'Your proof has a number but no result. Add what happened because of it, and this goes to 10/10.'
    : pm === 2 ? 'Your proof has a result but no number. Add how many or how much, and this goes to 10/10.'
    : 'Your proof has no number and no result, so it sounds like a duty, not an achievement. That\'s the line that loses this answer, and it comes straight from your CV.';
  // "What most students say": a fixed, generic answer shown struck through. Not attributed to anyone. [RAO]
  const generic = `I've always been passionate about finance, and ${s.label || 'this firm'} is a fast-paced, prestigious career where I can learn from the best.`;
  return { answer: unhedge(answer), parts, words: WORDS(answer), grade, verdictLine, verdictTone: pm >= 4 ? 'good' : 'warn', generic,
    proofSource: proof.employer || null, proofLine: p.text, theme: typeof s.why === 'string' ? null : themeOf(p.text),
    // 15 Dec (Codex review: "it puts words in my mouth"): sentence ② is OUR suggested reason, not the student's.
    // Show it amber until they pick the one that's true for them (or write their own). Never present it as theirs unconfirmed.
    reasonChoice: { sentence: 2, suggested: unhedge(parts.link), confirmed: false,
      options: [...new Set(whyAll(s).map(unhedge))], ask: 'Is this why you want it? Pick the one that\'s true, or say it your way.' } };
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
    { id: 'firm_specific', label: s.label ? 'Something true of this kind of work' : 'Something true of this firm only', max: 1, got: s.factKeys?.test(a) ? 1 : 0 },
    // 7 Dec (Kayyor reviewing Amelia's 9/10): our own template must not be able to score full marks. What only the student can add:
    { id: 'own_research', label: 'Something you found out yourself: a person you spoke to, an event, a deal or a team you name', max: 2,
      got: /(I (spoke|talked) (to|with)|I met|speaking (to|with)|at (an?|the|their) [\w’' -]{0,30}(event|insight|webinar|open day|spring week|presentation|talk)|advised on|(its|their) (role|work) (in|on)|[A-Z][\w&]+ (deal|acquisition|merger|IPO|listing)|I read (about|that)|I followed)\b/.test(a) ? 2 : 0 },
    { id: 'answers_angle', label: `Answers: ${f.angle || (s.label ? 'why ' + s.label : 'why this firm')}`, max: 1, got: s.angleKeys?.test(a) && (!s.angleAlso || s.angleAlso.test(a)) ? 1 : 0 },
    { id: 'personal_link', label: 'Says why it matters to you', max: 1, got: /\b(matters to me|because I|I want to|appeals to me because|that's why I)\b/i.test(a) ? 1 : 0 },
    { id: 'proof', label: 'Proves it with something you did: a number AND a result', max: 3,
      got: (() => { const p3 = proofOf(a, employers) || sentences(a)[2] || '';
        const own = employers.some(e => e && low.includes(e)) || /^I [a-z]+ed\b|^I (ran|led|built|wrote|made|took|won|sold|taught)\b/.test(sentences(a)[2] || '');
        if (!own) return 0; const num = /\d/.test(p3), res = /\b(because|which|so that|led to|ranked|won|raised|saved|cut|grew|flagged|adjusted|reduced|increased|narrowed|reached|used by|used in|invited)\b/i.test(p3);
        return (num ? 1 : 0) + (res ? 2 : 0); })() },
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
  if (!whyAll(s).map(unhedge).includes(unhedge(sen[1]))) errs.push('R2 ② is not the approved link line');   // 15 Dec: approved line, said straight (no 'That appeals to me because')
  for (const n of (answer.match(/\d[\d,.]*%?/g) || []).map(x => x.replace(/[.,]+$/, ''))) if (!cvLow.includes(n.toLowerCase()) && !s.say.includes(n)) errs.push(`R3 number "${n}" not in CV`);
  const firmNames = (s.say + ' ' + whyAll(s).join(' ') + ' ' + (s.bringPlain || '')).match(/\b[A-Z][\w.&’'-]+/g) || [];
  for (const x of sen.slice(2)) for (const w of (x.match(/(?<!^)(?<![.!?]\s)\b[A-Z][\w.&’'-]+/g) || []))
    { const wc = w.replace(/[.’'-]+$/, ''); if (!['I', 'UK', 'US'].includes(wc) && !cvLow.includes(wc.toLowerCase()) && !firmNames.includes(w) && !firmNames.includes(wc)) errs.push(`R3 name "${wc}" not in CV`); }
  if (proofLine && sen[2]) { const cw = content(sen[2]).filter(w => !['worked', 'handled', 'at'].includes(w)); const src = new Set(content(proofLine + ' ' + cvText));
    const share = cw.filter(w => src.has(w)).length / Math.max(1, cw.length); if (share < 0.6) errs.push(`R4 proof only ${Math.round(share * 100)}% from CV`); }
  if (sen[3]) { const ok4 = sen[3] === s.bringPlain || SKILL_FROM_LINE.some(([, ph]) => sen[3] === s.bring.replace('{skill}', ph)); if (!ok4) errs.push('R5 ④ is not an approved line'); }
  const fn = new Set(content(firmNames.join(' ')));
  const tri = i => { const w = content(sen[i] || '').filter(x => !fn.has(x)); const out = new Set(); for (let k = 0; k + 2 < w.length; k++) out.add(w.slice(k, k + 3).join(' ')); return out; };
  for (let i = 0; i < sen.length; i++) for (let j = i + 1; j < sen.length; j++) { const A = tri(i); for (const t of tri(j)) if (A.has(t)) { errs.push(`R6 repeats "${t}" in sentences ${i + 1} and ${j + 1}`); break; } }
  const v = (sen[2] || '').match(/\bI (\w+)(?: (\w+))?/);
  const IRREG = ['ran','led','built','wrote','made','took','set','won','sold','taught','handled','worked','helped','sat','kept','dealt','held','grew','cut','put','sent','spent','met','gave','got','drew','chose','began','brought','bought','caught','found','read','rode','swam','spoke','thought','understood'];
  if (v && !(/ed$/.test(v[1]) || IRREG.includes(v[1]))) errs.push(`R9 "${v[0]}" is not a past-tense action`);
  if (v && v[1] === 'helped' && v[2] && /^(organised|ran|planned|built)$/.test(v[2])) errs.push('R9 broken verb after "helped"');
  if (v && v[1] === 'worked' && v[2] === 'with' && /\bwith (organise|run|plan|build)/.test(sen[2])) errs.push('R9 broken "worked with" + verb');
  const low = answer.toLowerCase(); const f = WHY_FIRM[firmKey] || {};
  for (const b of [...BANNED, ...(f.avoid || []), ...GENERIC_AVOID]) if (low.includes(b.toLowerCase())) errs.push(`R7 banned phrase "${b}"`);
  return { ok: errs.length === 0, errors: errs };
}
