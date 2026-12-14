// The Desk · REFERENCE LINES from real strong CVs (14 Dec, Kayyor: "make sure Keshav and Abdullah are used as reference
// good CVs… we have to learn from this to help the weaker CVs").
// Each line is from a real student's CV, anonymised (small employers generalised, no names), sometimes lightly edited to
// be honest (simulations say so). `why` = the pattern a weaker CV can copy. Shown to OTHER students only when
// consent === true (Kayyor to get written OK from each student). Until then: internal use (calibration, reviews, Gemini).
export const REFERENCE_SOURCES = {
  'real-1': { file: 'test/real/cv-01-stacked-combined.txt', profile: 'Penultimate year, Durham, Accounting & Finance; boutique M&A + audit internships', consent: false, floor: { score: 64, experience: 7 } },
  'real-2': { file: 'test/real/cv-02-many-insights-preuni.txt', profile: 'First year, LSE, Economics; spring weeks at top firms + pre-university schemes', consent: false, floor: { score: 70, experience: 17 } },
};
export const REFERENCE_LINES = [
  { cat: 'deal', match: /\b(m&a|sell-side|buy-side|deal|pitch|information memorand|teaser|data room|acquir|target)\b/i, src: 'real-1',
    role: 'Summer Analyst · boutique M&A firm', line: 'Drafted sections of Information Memoranda and teaser documents for 2 active sell-side processes, screened potential acquirers and bolt-on targets, and managed data room materials across the transaction process',
    why: 'Names the actual documents and how many live deals. Real work, not "assisted with M&A".' },
  { cat: 'deal', match: /\b(m&a|pitch|buyers?|sponsors?|targets?)\b/i, src: 'real-2', edited: true,
    role: 'Spring Insight · Houlihan Lokey', line: 'Built a sell-side M&A pitch for a beauty sector company in a team of 5, identifying 4 strategic buyers and 4 financial sponsors',
    why: 'Counts what you produced (4 + 4) and says the team size, so your part is clear.' },
  { cat: 'audit', match: /\b(audit|variance|financial statements?|reconcil\w*|review|accounts)\b/i, src: 'real-1',
    role: 'Spring Intern · accountancy firm', line: 'Performed variance analysis and assisted in financial statement preparation for 4 SME clients, identifying discrepancies that reduced review turnaround time by 15%',
    why: 'Ends on a result with a number (15% faster), not on the task.' },
  { cat: 'tool', match: /\b(built|automat\w*|tool|macro|vba|python|excel|spreadsheet|model)\b/i, src: 'real-1',
    role: 'Summer Intern · accountancy firm', line: 'Built an automated reconciliation tool matching 100+ ledger line items, saving approximately 3 hours of manual review per week',
    why: 'Says what you built, how big it was, and the time it saved.' },
  { cat: 'competition', match: /\b(competition|selected|ranked|placed|out of|finalist|won|winner|team)\b/i, src: 'real-1',
    role: 'Analyst · university investment fund', line: 'Selected for two fund teams (TMT and Consumer) out of 80+ applicants, placing 2nd out of 12 teams in the fund\'s annual investment competition',
    why: 'Shows how selective it was (80+ applicants) and where you finished (2nd of 12).' },
  { cat: 'competition', match: /\b(selected|chosen|accepted|out of|applicants)\b/i, src: 'real-2', role: 'Committee · university M&A society',
    line: 'Selected as 1 of 18 out of hundreds of applicants for financial modelling workshops and mentorship, then elected to the executive committee to run weekly training',
    why: 'Selectivity first, then what you were trusted to do next.' },
  { cat: 'money', match: /\b(treasurer|budget|£|funds?|grants?|finance officer|accounts)\b/i, src: 'real-1',
    role: 'Vice Treasurer · college common room', line: 'Managed budgeting and financial reporting, overseeing allocation of £25,000+ across events and society grants',
    why: 'Puts a pound figure on the responsibility.' },
  { cat: 'founder', match: /\b(founded|founder|set up|started|launched|chaired|president)\b/i, src: 'real-1',
    role: 'Founder · school investment society', line: 'Founded and chaired an investment society of 42 members, designing a weekly curriculum on equity markets, macro analysis and trade ideas',
    why: 'Size (42 members) plus what you actually designed.' },
  { cat: 'founder', match: /\b(founded|brand|followers|business|customers|sales)\b/i, src: 'real-2',
    role: 'Founder · sportswear brand', line: 'Founded a sportswear brand supplying university sports teams across London, growing to 17,000+ followers across social media',
    why: 'A small business still has numbers: customers, sales or reach.' },
  { cat: 'markets', match: /\b(pitch\w* (a |an |the )?(stock|share|company)|stock pitch|shares?|buy recommendation|sell recommendation|recommendation|target price|equity research|valuation|trade idea)\b/i, src: 'real-2',
    role: 'Spring Insight · Fidelity', line: 'Pitched a buy recommendation for NEXT PLC with a 14,800p target price, based on its financials, growth drivers and key risks',
    why: 'A named company and a target price: an interviewer can ask you about it, and you can answer.' },
  { cat: 'markets', match: /\b(trading|portfolio|p&l|returns?|risk|simulation|game|bloomberg)\b/i, src: 'real-2', edited: true,
    role: 'Investment Management programme · BlackRock', line: 'In a portfolio management simulation, generated a 28.19% return while taking 5.20% risk, allocating across fixed income, commodities, cash and equities in a team of 5',
    why: 'Return AND risk, and honest that it was a simulation. Interviewers respect that more than "deployed £100m".' },
];
// The closest strong example for a weak line. internal:true ignores consent (calibration, reviews); the site must not.
export function referenceFor(text, { internal = false } = {}) {
  const ok = REFERENCE_LINES.filter(r => internal || REFERENCE_SOURCES[r.src]?.consent);
  const scored = ok.map(r => ({ r, n: (String(text).match(new RegExp(r.match.source, 'gi')) || []).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
  return scored[0]?.r || null;
}
