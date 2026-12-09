// Firm guides: "Latest results, explained" (9 Dec, Kayyor: "it's weak… we need it better so students can use it").
// One card per firm, same shape every time, built for using in an interview, not for defining terms:
//   headline  – the 3–4 numbers, one line
//   drivers   – what moved, each with a direction (up / flat / down) and the reason the firm gave
//   catch     – the one thing a sharp candidate notices beyond the headline
//   say       – a line to say out loud: one number + one view
//   push      – the follow-up an interviewer is likely to ask, with a short answer
//   byRole    – what to take from it for the student's division
// Rules: every figure comes from the firm's own release, presentation or filing (sources[]); checked date shown;
// no prediction stated as fact; approved:false until a practitioner has read it.

export const FIRM_RESULTS = {
  gs: {
    firm: 'Goldman Sachs', period: 'Q3 2026', reported: '2026-10-13', checked: '2026-12-09', approved: false,
    headline: 'Net revenues $18.68bn · net earnings $5.29bn · EPS $17.01 · ROE 18.7%. Goldman called it its second-highest quarter for revenue, and a record year to date.',
    drivers: [
      { dir: 'up', label: 'Equities', figure: '$6.44bn, +72% on a year ago', why: 'Higher revenues in both financing and intermediation: lending to and trading for hedge fund and other institutional clients.' },
      { dir: 'up', label: 'Investment banking fees', figure: '$3.22bn, +21%', why: 'More completed M&A (advisory) and much more equity underwriting, mainly IPOs and follow-on offerings.' },
      { dir: 'flat', label: 'FICC (bonds, currencies, commodities)', figure: '$3.47bn, −1%', why: 'Essentially unchanged on the year, and down on the previous quarter.' },
      { dir: 'up', label: 'Asset & Wealth Management', figure: '$5.05bn, +14%', why: 'Steady growth, also up 10% on the previous quarter.' },
    ],
    catch: 'The investment banking backlog fell on the quarter, mainly in advisory: fewer deals are lined up than three months earlier, even though fees this quarter were strong.',
    say: 'Goldman’s Q3 was driven by equities, up about 70% on the year, mostly financing and trading for hedge fund clients. Advisory was strong too, but the backlog fell, so I’d watch whether deal fees hold up into next year.',
    push: { q: 'Why might that equities strength not last?', a: 'A lot of it comes from hedge funds being active and borrowing. If markets calm down or funds cut their leverage, financing and trading revenues usually come down with them.' },
    byRole: {
      markets: 'Equities financing and intermediation drove the quarter. Know what prime brokerage is and why hedge funds pay for it.',
      banking: 'Advisory and IPOs were strong, but the backlog fell. Ask about the pipeline; it shows you read past the headline.',
      am: 'Asset & Wealth Management grew 14%. Fee income is steadier than trading, which is why banks want more of it.',
    },
    sources: [
      { label: 'Goldman Sachs Q3 2026 results release', url: 'https://www.goldmansachs.com/pressroom/press-releases/2026/2026-10-13-q3-results' },
      { label: 'Q3 2026 earnings results (PDF)', url: 'https://www.goldmansachs.com/pressroom/press-releases/current/pdfs/2026-q3-results.pdf' },
      { label: 'Q3 2026 earnings presentation (PDF)', url: 'https://www.goldmansachs.com/pressroom/press-releases/current/pdfs/2026-q3-earnings-results-presentation.pdf' },
    ],
  },
};

const ROLE = { ib: 'banking', banking: 'banking', markets: 'markets', sales: 'markets', trading: 'markets', research: 'markets', am: 'am', wealth: 'am' };
const ARROW = { up: '▲', down: '▼', flat: '▬' };

// The card for a firm guide. role (optional) picks the "for your role" line; free users get the whole card (it's a trust builder).
export function firmResults(key, { role } = {}) {
  const r = FIRM_RESULTS[key]; if (!r) return null;
  const rk = ROLE[role] || null;
  return { key, firm: r.firm, title: 'Latest results, explained', period: r.period,
    headline: r.headline,
    drivers: r.drivers.map(d => ({ ...d, arrow: ARROW[d.dir] })),
    catch: r.catch, say: r.say, push: r.push,
    forYourRole: rk ? r.byRole[rk] || null : null, byRole: r.byRole,
    sources: r.sources, footer: `From The Desk team · figures from ${r.firm}’s own results · checked ${new Date(r.checked).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`,
    approved: r.approved };
}
export const firmsWithResults = () => Object.keys(FIRM_RESULTS);
