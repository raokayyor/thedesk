// The Desk · CV TAILOR (7 Dec, Kayyor: "make it GS, make it EY, make it Rothschild… it should be clear why a GS one is
// different to a Barclays one. It might be minor tweaks, but that insight is a great human selling point").
// Same CV, same facts, a different FILTER per firm:
//   1. what that firm's screener reads for first (the lens: groups of evidence, weighted)
//   2. bullets inside each role re-ordered so the evidence that firm cares about leads
//   3. sections / skills nudged where it matters (languages up for HSBC/Citi, projects up for advisory)
//   4. what's MISSING for that lens becomes a question, never an invented line
//   5. a plain-English "why this version is different" the student can read, and compare across firms
// Nothing is added or reworded here. Every line in the tailored CV is a line from their CV. The lenses are The Desk's
// view, shown "From the team" until Kayyor approves them (approved:true → his name).
import { normaliseCvText } from './cv-fault-framework.mjs';

const E = {   // evidence groups, read off the line text
  numbers: /\b\d[\d,.]*\s*(%|k|m|bn|£|\$|€|x)?|\b£\d/i,
  valuation: /\b(valuation|DCF|comparable|comps|EV\/EBITDA|EBITDA|multiples?|financial models?|modell?ing|three-statement|LBO|M&A|acquisition|deal|pitch(es|ed)?|information memorandum|due diligence)\b/i,
  markets: /\b(markets?|stocks?|shares|equit(y|ies)|bonds?|trading|portfolio|investment society|fund|FX|rates|macro|commodit(y|ies))\b/i,
  clients: /\b(clients?|customers?|served|serving|stakeholders?|relationship|advis(ed|ing|ory))\b/i,
  accuracy: /\b(check(ed|ing)?|reconcil\w*|audit(ed|ing)?|accura\w*|errors?|discrepanc\w*|tested|testing|verified|controls?|compliance|bookkeeping|ledgers?)\b/i,
  team: /\b(team|colleagues|together|group|committee|trained|mentored|coordinated)\b/i,
  lead: /\b(led|lead|captain\w*|president|chair\w*|founded|organis\w*|organiz\w*|ran|managed|head of)\b/i,
  writing: /\b(wrote|written|memo|report(s|ed)?|article|newsletter|research note|summar(y|ised|ized))\b/i,
  international: /\b(international|global|cross-border|abroad|overseas|Asia|China|Hong Kong|Singapore|India|Europe|languages?|Mandarin|Cantonese|Hindi|Gujarati|Spanish|French|German|Arabic|Japanese)\b/i,
  investing: /\b(invest(ed|ing|ment)?|portfolio|fund|asset management|long-term|stock pitch|returns?)\b/i,
  wealth: /\b(wealth|private clients?|high-net-worth|HNW|financial planning)\b/i,
  tech: /\b(Python|SQL|VBA|R\b|coding|automat\w*|data|dashboard)\b/i,
};

const RAO = { name: 'Kayyor Rao', role: 'Banking · MD', photo: '/img/team/rao-240.jpg' };
// weights: how much each kind of evidence counts for that firm's first read. lead = the 3–4 things shown to the student.
export const LENSES = {
  gs: { name: 'Goldman Sachs', approved: false, w: { numbers: 3, valuation: 3, markets: 2, lead: 1.5, team: 1, clients: 0.5 },
    first: ['Numbers on every line: they want scale and results, not duties.', 'Deal and markets interest you can prove: models, pitches, a portfolio.', 'Drive: something hard you kept doing alongside your degree.'],
    ask: { valuation: 'Have you built any model, valuation or stock pitch, even for a society or a course?', markets: 'Do you follow markets or run a portfolio? What’s one thing you’ve tracked?' } },
  ms: { name: 'Morgan Stanley', approved: false, w: { numbers: 3, valuation: 2, markets: 2.5, clients: 1.5, wealth: 2 },
    first: ['Numbers and results first.', 'Markets and clients together: it’s a bank with a huge wealth business.', 'A market view you can defend.'],
    ask: { markets: 'Do you follow markets or run a portfolio?', clients: 'Have you dealt with clients or customers directly? How many?' } },
  jpm: { name: 'J.P. Morgan', approved: false, w: { numbers: 3, clients: 2, valuation: 2, team: 1.5, markets: 1.5 },
    first: ['Scale: numbers on every line.', 'Clients: lending and advice go together there, so client-facing work counts.', 'Teamwork at size: a big firm wants people who work across teams.'],
    ask: { clients: 'Have you dealt with clients or customers directly? How many?' } },
  barclays: { name: 'Barclays', approved: false, w: { numbers: 2.5, clients: 2.5, team: 2, valuation: 1.5, accuracy: 1 },
    first: ['Clients and customers: a UK bank that serves businesses and people, so client-facing work moves up.', 'Values in action: teamwork and doing things properly.', 'Numbers still matter, but service counts for more here than at a US bank.'],
    ask: { clients: 'Have you dealt with customers or clients directly? How many, and what changed?' } },
  hsbc: { name: 'HSBC', approved: false, w: { international: 3, clients: 2, numbers: 2, team: 1.5 }, languagesFirst: true,
    first: ['International: languages, time abroad, cross-border work move up.', 'Clients across countries.', 'Numbers and results.'],
    ask: { international: 'Do you speak another language, or have you worked or studied abroad?' } },
  citi: { name: 'Citi', approved: false, w: { international: 2.5, clients: 2, numbers: 2.5, tech: 1 }, languagesFirst: true,
    first: ['A global network: international experience and languages move up.', 'How money moves: payments, operations, data.', 'Numbers and results.'],
    ask: { international: 'Do you speak another language, or have you worked or studied abroad?' } },
  ubs: { name: 'UBS', approved: false, w: { wealth: 3, clients: 2.5, numbers: 2, markets: 1.5, international: 1 },
    first: ['Clients first: it’s built around wealth management.', 'Trust and service: long relationships, not one-off deals.', 'Numbers and results.'],
    ask: { clients: 'Have you looked after clients or customers over time? How many?' } },
  db: { name: 'Deutsche Bank', approved: false, w: { markets: 3, numbers: 2.5, international: 1.5, valuation: 1.5 },
    first: ['Markets: trading, portfolios, following prices.', 'Numbers and results.', 'European or international links.'],
    ask: { markets: 'Do you follow markets or run a portfolio?' } },
  bofa: { name: 'Bank of America', approved: false, w: { numbers: 3, clients: 2, wealth: 1.5, valuation: 1.5, team: 1 },
    first: ['Numbers on every line.', 'Clients, companies and individuals: Merrill is part of the firm.', 'Teamwork.'],
    ask: { clients: 'Have you dealt with clients or customers directly? How many?' } },
  rothschild: { name: 'Rothschild & Co', approved: false, w: { valuation: 3.5, writing: 2.5, numbers: 2, accuracy: 1, clients: 1 }, projectsUp: true,
    first: ['Advisory depth: valuation, models, deal work lead, even from a course or society.', 'Writing: memos, reports and research count, because advice is written.', 'Precision over size: one careful piece of analysis beats a big number.'],
    ask: { valuation: 'Have you built a valuation or analysed a deal, even for a course?', writing: 'Have you written anything others relied on: a report, a memo, research?' } },
  lazard: { name: 'Lazard', approved: false, w: { valuation: 3.5, writing: 2, numbers: 2, accuracy: 1 }, projectsUp: true,
    first: ['Advisory depth: valuation and deal work lead.', 'Clear writing.', 'Careful analysis.'],
    ask: { valuation: 'Have you built a valuation or analysed a deal, even for a course?' } },
  evercore: { name: 'Evercore', approved: false, w: { valuation: 3.5, numbers: 2.5, writing: 1.5, lead: 1 }, projectsUp: true,
    first: ['Technical depth: models and valuation lead.', 'Ownership: small teams, so show what you did yourself.', 'Numbers.'],
    ask: { valuation: 'Have you built a valuation or analysed a deal, even for a course?' } },
  blackrock: { name: 'BlackRock', approved: false, w: { investing: 3, markets: 2.5, numbers: 2, tech: 1.5, writing: 1 },
    first: ['Investing: a portfolio, a stock pitch, a fund you’ve followed.', 'Data and analysis.', 'A long-term view, not deals.'],
    ask: { investing: 'Do you invest, follow a fund, or have you pitched a stock?' } },
  ey: { name: 'EY', approved: false, w: { accuracy: 3, clients: 2.5, team: 2.5, numbers: 1.5, lead: 1 },
    first: ['Accuracy: checking, reconciling, getting things right, from any job.', 'Client service and teamwork: customer-facing jobs count for more here than at a bank.', 'Your degree and grades: they matter for the professional qualification.'],
    ask: { accuracy: 'Has any job involved checking or reconciling things: cash, stock, data? What did you catch?' } },
  pwc: { name: 'PwC', approved: false, w: { accuracy: 3, clients: 2.5, team: 2.5, numbers: 1.5, tech: 1 },
    first: ['Accuracy and care.', 'Client service and teamwork.', 'Grades and the professional qualification.'],
    ask: { accuracy: 'Has any job involved checking or reconciling things? What did you catch?' } },
  deloitte: { name: 'Deloitte', approved: false, w: { accuracy: 2.5, clients: 2.5, team: 2.5, tech: 1.5, numbers: 1.5 },
    first: ['Client service and teamwork.', 'Accuracy.', 'Data and technology skills count too.'],
    ask: { accuracy: 'Has any job involved checking or reconciling things? What did you catch?' } },
  kpmg: { name: 'KPMG', approved: false, w: { accuracy: 3, clients: 2.5, team: 2.5, numbers: 1.5 },
    first: ['Accuracy and care.', 'Client service and teamwork.', 'Grades and the professional qualification.'],
    ask: { accuracy: 'Has any job involved checking or reconciling things? What did you catch?' } },
};
const ALIAS = { 'goldman sachs': 'gs', 'goldman': 'gs', 'morgan stanley': 'ms', 'j.p. morgan': 'jpm', 'jp morgan': 'jpm', 'jpmorgan': 'jpm', 'barclays': 'barclays', 'hsbc': 'hsbc',
  'citi': 'citi', 'citigroup': 'citi', 'ubs': 'ubs', 'deutsche bank': 'db', 'bank of america': 'bofa', 'bank of america / merrill': 'bofa', 'rothschild': 'rothschild', 'rothschild & co': 'rothschild',
  'lazard': 'lazard', 'evercore': 'evercore', 'blackrock': 'blackrock', 'ey': 'ey', 'pwc': 'pwc', 'deloitte': 'deloitte', 'kpmg': 'kpmg' };
export const resolveLens = f => LENSES[f] ? f : ALIAS[String(f || '').toLowerCase().trim()] || null;

const BULLET = /^\s*(?:[-•*·▪●►–]|\d{1,2}[.)])\s+/;
const HEAD = /^[A-Z][A-Z &/]{3,}$/;
const count = (k, t) => Math.min((String(t).match(new RegExp(E[k].source, 'gi')) || []).length, 2);   // two pieces of the same evidence beat one
const lineScore = (t, w) => Object.entries(w).reduce((s, [k, v]) => s + count(k, t) * v, 0);
const hits = t => Object.keys(E).filter(k => E[k].test(t));

export function tailorCv(cvText, { firm } = {}) {
  const key = resolveLens(firm); if (!key) return { unavailable: true, reason: 'No lens for this firm yet.' };
  const L = LENSES[key]; const lines = String(cvText).replace(/\r/g, '').replace(/^- /gm, '• ').split('\n');
  const out = [...lines]; const changes = [];
  // 1. inside every run of bullets (one role), strongest-for-this-firm first. Stable: ties keep their order.
  for (let i = 0; i < out.length;) {
    if (!BULLET.test(out[i])) { i++; continue; }
    let j = i; while (j < out.length && BULLET.test(out[j])) j++;
    const run = out.slice(i, j).map((t, k) => ({ t, k, s: lineScore(t, L.w) }));
    const sorted = [...run].sort((a, b) => b.s - a.s || a.k - b.k);
    if (run.length > 1) {   // every role explains its lead line, moved or not: that's the insight the student reads
      const lead = sorted[0]; const why = hits(lead.t).filter(h => L.w[h]).sort((a, b) => L.w[b] * count(b, lead.t) - L.w[a] * count(a, lead.t))[0];
      const role = (out.slice(0, i).reverse().find(t => t.trim() && !BULLET.test(t) && !/\|\s*\w+\s+\d{4}|\d{4}\s*[–-]/.test(t)) || '').split('|')[0].trim();
      changes.push({ type: lead.k !== 0 ? 'lead' : 'kept', role, line: lead.t.replace(BULLET, ''), why: lead.k !== 0 ? `Moved up: ${L.name} reads for ${WHY[why] || 'this'} first.` : `Stays first: it already shows ${WHY[why] || 'what ' + L.name + ' reads for'}.` });
    }
    sorted.forEach((x, k) => { out[i + k] = x.t; }); i = j;
  }
  // 2. languages first in skills (international lenses)
  if (L.languagesFirst) { const li = out.findIndex(t => /^\s*(?:[-•*]\s*)?languages?\s*:?\s*/i.test(t) && /^\s*(?:[-•*]\s*)?languages?\b/i.test(t)); if (li > 0) { const h = out.slice(0, li).map((t, k) => ({ t, k })).reverse().find(x => HEAD.test(x.t.trim())); const first = h ? h.k + 1 : li;
    const n = /^\s*(?:[-•*]\s*)?languages?\s*:?\s*$/i.test(out[li]) ? 2 : 1;   // "Languages" on its own line + the next line
    if (first < li) { const lang = out.splice(li, n); out.splice(first, 0, ...lang); changes.push({ type: 'section', line: lang.join(' ').replace(BULLET, ''), why: `Languages moved to the top of your skills: ${L.name} values international reach.` }); } } }
  // 3. projects above activities for advisory lenses (both sections must exist)
  if (L.projectsUp) { const p = out.findIndex(t => /^\s*projects?\b/i.test(t) && HEAD.test(t.trim())), a = out.findIndex(t => /^\s*(activities|extra-?curricular|positions)\b/i.test(t) && HEAD.test(t.trim()));
    if (p > a && a >= 0) { let pe = p + 1; while (pe < out.length && !HEAD.test(out[pe].trim())) pe++; const block = out.splice(p, pe - p); out.splice(a, 0, ...block); changes.push({ type: 'section', line: 'Projects', why: `Projects moved above activities: at ${L.name}, a valuation or analysis project is evidence of the work itself.` }); } }
  // 4. what this lens wants that the CV doesn't show → a question (never an invented line)
  const text = out.join('\n'); const asks = Object.entries(L.ask || {}).filter(([k]) => !E[k].test(text)).map(([k, q]) => ({ key: k, ask: q, because: `${L.name} reads for ${WHY[k]} first, and your CV doesn’t show it yet.` }));
  // 5. how well the CV already fits this lens (share of top-weighted evidence it shows)
  const top = Object.entries(L.w).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
  const shows = top.filter(k => E[k].test(text));
  return { firm: L.name, key, cv: text, changes, asks,
    insight: { label: `What ${L.name} reads for first`, points: L.first, from: L.approved ? 'Kayyor Rao' : 'From the team', person: L.approved ? RAO : null },
    fit: { shows: shows.map(k => WHY[k]), missing: top.filter(k => !shows.includes(k)).map(k => WHY[k]), note: `Your CV shows ${shows.length} of the 3 things ${L.name} reads for first.` },
    sameFacts: true, note: 'Same CV, same facts. Only the order changes, so what this firm cares about is read first.' };
}

const WHY = { numbers: 'numbers and results', valuation: 'valuation and deal work', markets: 'markets interest', clients: 'client and customer work', accuracy: 'accuracy and checking',
  team: 'teamwork', lead: 'leadership', writing: 'writing', international: 'international reach', investing: 'investing interest', wealth: 'wealth and private clients', tech: 'data and tech skills' };

// "Why is my Goldman CV different from my EY CV?" Two tailored versions side by side, in plain English.
export function compareTailors(cvText, firmA, firmB) {
  const a = tailorCv(cvText, { firm: firmA }), b = tailorCv(cvText, { firm: firmB }); if (a.unavailable || b.unavailable) return null;
  const firstBullets = t => t.split('\n').map((l, i, arr) => BULLET.test(l) && !BULLET.test(arr[i - 1] || '') ? l.replace(BULLET, '') : null).filter(Boolean);
  const fa = firstBullets(a.cv), fb = firstBullets(b.cv);
  const diffs = fa.map((l, i) => l !== fb[i] ? { [a.firm]: l, [b.firm]: fb[i] } : null).filter(Boolean);
  return { a: a.firm, b: b.firm, leadsDiffer: diffs, summary: `${a.firm} reads for ${a.insight.points[0].split(':')[0].toLowerCase()}; ${b.firm} reads for ${b.insight.points[0].split(':')[0].toLowerCase()}.` };
}
