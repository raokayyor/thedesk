// The Desk · LEARNING HUB (7 Dec, Kayyor: "a learning hub to master skills and terminology").
// Per sector: the 5 skills (lib/master-skills.mjs) + the terms you must be able to explain.
// Every term: what it means in plain English, a worked example, and how to say it in an interview.
// Our own wording, standard industry knowledge. "From the team" until Kayyor approves a sector.
import { SECTORS, masterSkillsFull } from './master-skills.mjs';

// [term, plain meaning, example, say it in an interview]
export const TERMS = {
  ib: [
    ['Enterprise value vs equity value', 'Enterprise value is the whole business, for everyone who funds it. Equity value is the shareholders’ part.', 'Shares worth £80m, debt £30m, cash £10m → EV £100m.', 'EV is what you’d pay for the whole business; you get to equity value by taking off debt and adding back cash.'],
    ['DCF', 'Discounted cash flow: a business is worth today’s value of the cash it will make in future.', 'Forecast 5 years of free cash flow, add a value for the years after, discount it all back.', 'A DCF values the business on its own cash flows, so it’s only as good as the forecast and the discount rate.'],
    ['WACC', 'Weighted average cost of capital: the blended return lenders and shareholders expect. Used as the DCF discount rate.', '60% equity at 10% and 40% debt at 5% after tax → WACC of about 8%.', 'WACC is the hurdle: the business has to earn more than this to create value.'],
    ['How the 3 statements link', 'Profit flows to the balance sheet through retained earnings; cash flow explains the change in cash.', '£10 more depreciation → profit down £10 less tax, cash up by the tax saved, assets down £10.', 'Net income starts the cash flow statement, and the ending cash lands on the balance sheet.'],
    ['Trading comps', 'Valuing a company by what similar listed companies trade at, for example on EV/EBITDA.', 'Peers trade at 8× EBITDA; target EBITDA £50m → EV of about £400m.', 'Comps tell you what the market pays today for businesses like this one.'],
    ['Precedent transactions', 'Valuing a company by what buyers paid for similar companies in past deals.', 'Recent takeovers in the sector at 10× EBITDA, higher than comps because they include a control premium.', 'Precedents usually come out higher than comps because buyers pay for control.'],
    ['Accretion / dilution', 'Whether a deal raises or lowers the buyer’s earnings per share.', 'Buyer pays with shares on a higher P/E than the target’s → usually accretive.', 'If the buyer’s EPS goes up after the deal, it’s accretive; down, dilutive.'],
    ['LBO and IRR', 'A leveraged buyout funds a purchase mostly with debt. IRR is the yearly return on the equity put in.', 'Buy for £100m with £40m equity, sell for £150m after 5 years with debt paid down → strong IRR.', 'Debt boosts the equity return, which is why IRR is the number a buyout investor watches.'],
    ['Pitchbook', 'The slide deck a bank uses to win a mandate: market view, valuation, buyer ideas, why us.', 'A sell-side pitch to a family company thinking about a sale.', 'The pitchbook is how a bank shows a client it understands their business before it’s hired.'],
    ['NDA, teaser, IM', 'The sale process documents: NDA (keep it confidential), teaser (anonymous one-pager), IM (the full information memorandum).', 'Buyers get the teaser, sign the NDA, then receive the IM.', 'The teaser gets interest, the NDA protects the seller, and the IM gives serious buyers the detail.'],
    ['Takeover Code and Rule 2.7', 'UK rules for takeovers of listed companies. A Rule 2.7 announcement is a firm intention to make an offer.', 'Once a 2.7 is announced, the buyer is normally bound to proceed.', 'In the UK, a 2.7 announcement is the point the deal becomes firm.'],
    ['Scenario and sensitivity analysis', 'Testing how the answer changes if the assumptions change.', 'Valuation at 3%, 5% and 7% revenue growth.', 'Sensitivities show which assumption the value really depends on.'],
  ],
  markets: [
    ['Bid / ask spread', 'Bid is what a dealer will pay, ask is what they’ll sell at. The gap is the spread.', 'Bid 99.50, ask 99.60: the spread is 0.10.', 'Market makers earn the spread for providing liquidity, and it widens when markets get nervous.'],
    ['Market making', 'Always quoting a price to buy and sell, and managing the risk of the positions that leaves you with.', 'A bank quotes gilts all day and hedges what it ends up holding.', 'A market maker is paid to take the other side, so the job is managing that inventory.'],
    ['Bonds, yields and gilts', 'A bond pays fixed coupons; its yield is the return at today’s price. Gilts are UK government bonds.', 'Gilt prices fall, yields rise.', 'Price and yield move in opposite directions, because the coupons are fixed.'],
    ['Bank Rate and SONIA', 'Bank Rate is the Bank of England’s policy rate. SONIA is the overnight sterling rate most UK loans and swaps now reference.', 'A floating-rate loan priced at SONIA + 2%.', 'SONIA follows Bank Rate closely, so when the MPC moves, borrowing costs move with it.'],
    ['FX and what moves GBP', 'Currency prices. Sterling moves on interest rate expectations, growth, inflation and politics.', 'Markets expect a rate cut → the pound usually weakens.', 'The pound is mostly driven by where rates are expected to go relative to other countries.'],
    ['CPI and macro data', 'Inflation (CPI), jobs and growth figures, released on set dates, that move markets.', 'CPI comes in above forecast → markets price in higher rates → gilt yields rise.', 'Markets move on the surprise against expectations, not the number itself.'],
    ['FTSE 100 / 250', 'The 100 and next 250 largest companies listed in London. The 100 is global; the 250 is more UK-focused.', 'A weaker pound helps the FTSE 100 more than the 250.', 'The FTSE 100 earns mostly overseas; the 250 is a better read on the UK economy.'],
    ['Futures, options, swaps', 'Futures fix a price for later; options give a right, not an obligation; swaps exchange one set of payments for another.', 'A company swaps floating-rate interest for fixed to lock in its costs.', 'Derivatives let clients hedge a risk they don’t want, or take one they do.'],
    ['The Greeks', 'How an option’s price moves: delta (with the underlying), gamma (how fast delta moves), vega (with volatility).', 'An option with delta 0.5 moves about 50p for each £1 move in the share.', 'Delta tells you your exposure; gamma tells you how fast that exposure changes.'],
    ['Risk and VaR', 'Value at Risk: the loss a portfolio shouldn’t exceed on, say, 99% of days.', '1-day 99% VaR of £1m: on 99 days out of 100, you expect to lose less than £1m.', 'VaR is a limit, not a worst case: it says nothing about the 1 bad day in 100.'],
    ['Pitching a trade idea', 'A clear view, the reason, the entry level and where you’d be wrong.', '“Buy 10-year gilts: inflation is falling faster than expected; wrong if CPI rebounds.”', 'A good trade idea always says what would make you change your mind.'],
  ],
  research: [
    ['Business model and revenue drivers', 'How the company makes money and what moves sales: volume, price, mix.', 'A supermarket: number of shoppers × basket size.', 'I start with what actually drives revenue, then work out what could change it.'],
    ['Industry structure and key risks', 'Who competes, how much power buyers and suppliers have, and what could go wrong.', 'Four big grocers and two fast-growing discounters.', 'Industry structure tells you who keeps the profits.'],
    ['Key ratios: ROE, ROCE, margins', 'Return on equity, return on capital employed, and profit as a share of sales.', 'ROCE of 15% when debt costs 6%: the business creates value.', 'ROCE above the cost of capital is the clearest sign a business creates value.'],
    ['P/E, EV/EBITDA, DDM', 'Price ÷ earnings; enterprise value ÷ EBITDA; dividend discount model, which values a share on its future dividends.', 'A utility valued on its dividends with a DDM.', 'I use EV/EBITDA to compare companies with different debt, and P/E for a quick equity view.'],
    ['Earnings drivers and forecasts', 'The few assumptions that move profit most, and a forecast built on them.', 'Margin up 1 point at a retailer can lift profit 20%.', 'A forecast is only as good as the two or three assumptions that drive it.'],
    ['Results, trading updates, earnings calls', 'When companies report numbers and management answers analysts’ questions.', 'Results beat forecasts but guidance is cut → shares fall.', 'Markets react to guidance and surprises, not just the headline.'],
    ['Catalysts and triggers', 'Events that could make the market re-value a share: results, a deal, a new product.', 'A sale of a division due next quarter.', 'A view needs a catalyst, or the market can ignore it for a long time.'],
    ['Buy / Hold / Sell and price targets', 'The analyst’s call and the price they expect in about 12 months.', 'Target 450p vs price 380p → upside of about 18% → Buy.', 'The call depends on the gap between my target and today’s price, and how confident I am.'],
    ['Pitching a FTSE stock', 'A two-minute case: what the company does, your view, why the market is wrong, and the risk.', '“Buy X: margins are recovering faster than consensus expects; risk: a price war.”', 'I’d pitch it as: the view, the evidence, the catalyst, and what would make me wrong.'],
  ],
  am: [
    ['Portfolio construction', 'Combining holdings so the portfolio meets its goal at an acceptable level of risk.', '60% equities, 30% bonds, 10% cash for a balanced fund.', 'Portfolio construction is about how holdings work together, not just picking winners.'],
    ['Risk vs return', 'Higher expected returns usually mean more risk of loss.', 'Equities have beaten cash over long periods, with bigger falls along the way.', 'You don’t get higher returns without taking more risk; the question is how much the client can take.'],
    ['Asset allocation', 'How money is split between equities, bonds, property and cash. It drives most of a portfolio’s result.', 'Moving 10% from equities to bonds before a downturn.', 'Asset allocation decides most of the outcome before a single stock is picked.'],
    ['Active vs passive and OCF', 'Active tries to beat an index; passive tracks it. The OCF (ongoing charges figure) is the yearly fund cost.', 'An index fund at 0.1% OCF vs an active fund at 0.8%.', 'Active funds must beat the index by more than their extra fees to be worth it.'],
    ['Benchmark and alpha', 'The benchmark is the index a fund is judged against; alpha is the return above it from skill.', 'Fund +9%, benchmark +7% → about 2% alpha.', 'Alpha is the part of the return the manager actually added.'],
    ['Top-down vs bottom-up', 'Top-down starts from the economy and sectors; bottom-up starts from individual companies.', 'Top-down: rates falling → favour housebuilders. Bottom-up: this company is cheap.', 'Most managers mix both: the macro view sets the tilt, the company work picks the names.'],
    ['Value vs growth', 'Value buys cheap companies; growth pays up for fast-growing ones.', 'Banks are often value stocks; software firms often growth.', 'Growth stocks are more sensitive to rates because more of their value is far in the future.'],
    ['Sharpe, alpha, beta, tracking error', 'Sharpe: return per unit of risk. Beta: how much a fund moves with the market. Tracking error: how far it strays from its benchmark.', 'Beta 1.2: the fund tends to move 12% when the market moves 10%.', 'A high Sharpe ratio means you’re being paid well for the risk you’re taking.'],
    ['Drawdown', 'The fall from a peak to a low.', '100 → 80 is a 20% drawdown, and needs 25% to recover.', 'Drawdowns matter because losses need bigger gains to recover.'],
    ['Rebalancing', 'Bringing a portfolio back to its target weights after markets move.', 'Equities rise from 60% to 70%; sell some to get back to 60%.', 'Rebalancing makes you sell what’s risen and buy what’s fallen, which keeps risk in check.'],
    ['ESG and the UK Stewardship Code', 'Environmental, social and governance factors; the Stewardship Code sets out how UK investors should engage with the companies they own.', 'A fund voting against a pay package it thinks is too high.', 'Stewardship is about acting as an owner, not just trading the shares.'],
  ],
  pe: [
    ['Sourcing and investment thesis', 'Finding companies to buy, and the short argument for why this one will make money.', '“Fragmented UK market; buy the leader, add smaller rivals, sell in 5 years.”', 'The thesis is the 3 reasons we’ll make money, and everything in diligence tests it.'],
    ['Commercial and financial due diligence', 'Checking the market and the numbers before committing: is the growth real, are the profits real?', 'Customer calls plus a quality-of-earnings report.', 'Diligence is there to prove or kill the thesis before the money goes in.'],
    ['LBO model', 'A model of buying with lots of debt, paying it down from cash flow, and selling later.', 'Entry at 8× EBITDA, 5× debt, exit at 8× after 5 years.', 'The LBO shows how much of the return comes from debt paydown, growth and the exit multiple.'],
    ['IRR and MoIC', 'IRR is the yearly return; MoIC (multiple on invested capital) is how many times the money came back.', '£50m in, £125m out after 5 years → 2.5× MoIC, about 20% IRR.', 'MoIC tells you how much; IRR tells you how fast.'],
    ['Value creation levers', 'How the owner increases value: growth, margin improvement, acquisitions, paying down debt.', 'Buy-and-build: buy smaller rivals at lower multiples.', 'The best deals don’t rely on selling for a higher multiple; they grow the profits.'],
    ['Multiple expansion', 'Selling at a higher multiple than you bought at.', 'Buy at 8×, sell at 10× EBITDA.', 'Multiple expansion is a bonus, not a plan: you can’t control what the market pays.'],
    ['Debt tranches and capital structure', 'Layers of debt with different risk and cost (senior, mezzanine), plus the equity on top.', 'Senior debt at 3× EBITDA, mezzanine at 1×, equity for the rest.', 'More debt raises the equity return, but leaves less room if trading weakens.'],
    ['Management rollover and sweet equity', 'Managers reinvest some of their sale proceeds (rollover) and get extra equity on good terms (sweet equity) to align them.', 'Management gets 10% of the equity for a small investment.', 'Sweet equity makes management think like owners.'],
    ['Locked box vs completion accounts', 'Locked box fixes the price on a past balance sheet date; completion accounts adjust the price after the deal closes.', 'Locked box with protection against cash “leaking” to the seller.', 'Locked box gives the seller price certainty; completion accounts protect the buyer more.'],
    ['Exit strategies', 'How the owner sells: to a trade buyer, to another fund, or through a listing.', 'Sold to a larger competitor after 5 years.', 'You plan the exit before you buy, because it decides the return.'],
  ],
  fpa: [
    ['Budget vs forecast vs reforecast', 'The budget is the plan for the year; a forecast is the latest expected outcome; a reforecast updates it mid-year.', 'Budget £10m sales; Q2 reforecast £9.5m.', 'The budget is the target; the forecast is the honest view of where we’ll land.'],
    ['Variance analysis', 'Explaining the gap between actual results and the budget.', 'Costs £200k over budget: £150k higher energy prices, £50k more overtime.', 'A good variance explanation says what happened, why, and what we’ll do about it.'],
    ['Revenue and cost drivers', 'The few numbers that move sales and costs: volumes, prices, headcount.', 'Revenue = customers × orders each × average order value.', 'Once you know the drivers, you can explain any result.'],
    ['Margin analysis', 'How much profit each £1 of sales leaves, and why it’s changing.', 'Gross margin down 2 points because of discounting.', 'Margin tells you whether growth is actually making money.'],
    ['Capex vs opex', 'Capex buys long-term assets and is spread over years; opex is day-to-day running costs, expensed straight away.', 'A new machine is capex; the electricity to run it is opex.', 'Capex hits cash now but profit over years; opex hits both now.'],
    ['Working capital management', 'Managing stock, money owed by customers and money owed to suppliers.', 'Collecting from customers 10 days faster frees up cash.', 'Working capital is cash tied up in running the business; managing it well funds growth.'],
    ['Cash flow planning', 'Forecasting cash in and out so the business never runs short.', 'A 13-week cash forecast during a tight quarter.', 'Profit is an opinion; cash is a fact, so we forecast it week by week.'],
    ['Scenario and sensitivity analysis', 'Testing results under different assumptions.', 'Base, upside and downside cases for next year.', 'Scenarios help the business decide before it’s forced to.'],
    ['KPIs and performance tracking', 'The handful of measures that show whether the business is on track.', 'Customer churn, average order value, cost per hire.', 'A good KPI is one someone can actually act on.'],
    ['Month-end and management accounts', 'Closing the books each month and reporting results to managers.', 'Management accounts out by day 5 of the next month.', 'Month-end is where the numbers become decisions.'],
  ],
  audit: [
    ['Accruals and prepayments', 'An accrual records a cost used but not yet paid; a prepayment is a cost paid in advance.', 'December electricity paid in January is accrued in December.', 'Accruals accounting matches costs to the period they belong to.'],
    ['Materiality', 'The size of error that could change a reader’s decision. Auditors focus their work above it.', 'Materiality set at 5% of profit before tax.', 'Materiality tells the audit team where to focus.'],
    ['Reconciliation', 'Checking that two records agree, and explaining any difference.', 'Bank statement vs cash ledger.', 'A reconciliation is the simplest way to catch an error.'],
    ['Internal controls', 'The checks a business uses to stop errors and fraud: approvals, separation of duties, reviews.', 'The person who approves a payment isn’t the one who makes it.', 'Strong controls mean the auditor can rely on the numbers more.'],
    ['True and fair', 'The audit opinion: the accounts give a true and fair view.', 'A clean audit opinion in the annual report.', 'An audit gives reasonable assurance, not a guarantee.'],
    ['Going concern', 'Whether the business can keep operating for at least the next 12 months.', 'An auditor reviews cash forecasts and debt deadlines.', 'Going concern is the auditor checking the business will still be standing.'],
    ['IFRS and UK GAAP', 'The rulebooks for company accounts: IFRS for listed groups, UK GAAP (FRS 102) for most private companies.', 'A listed group reports under IFRS.', 'The standards make accounts comparable between companies.'],
    ['Deferred tax', 'Tax that arises because accounting and tax rules count the same item in different years.', 'Faster tax allowances on equipment than accounting depreciation.', 'Deferred tax comes from timing differences, which reverse over time.'],
  ],
};
const SECTOR_EXTRA = {
  pe: { label: 'Private Equity', focus: 'Buying companies, improving them over a few years, and selling them for more than you paid.' },
  fpa: { label: 'FP&A / Commercial Finance', focus: 'Planning, forecasting and explaining a business’s numbers so managers can make decisions.' },
};
export const HUB_SECTORS = [
  ...Object.entries(SECTORS).map(([key, s]) => ({ key, label: s.label })), ...Object.entries(SECTOR_EXTRA).map(([key, s]) => ({ key, label: s.label })),
].filter((s, i, a) => (TERMS[s.key] || SECTORS[s.key]) && a.findIndex(x => x.key === s.key) === i);

const termRows = sector => TERMS[sector] || (sector === 'deals' ? TERMS.audit.filter(t => /Accruals|Materiality|Reconciliation/.test(t[0])) : []);
// 7 Dec (Kayyor): one free concept per sector, the rest members only. Free: the first term in full and the first skill in full;
// everything else shows its title with locked:true (no detail sent to the page).
export function learningHub(sector, { member = false } = {}) {
  const skills0 = masterSkillsFull(sector); const extra = SECTOR_EXTRA[sector];
  const terms0 = termRows(sector).map(([term, plain, example, say], i) => ({ id: sector + '-' + i, term, plain, example, say, video: (typeof VIDEOS !== 'undefined' && VIDEOS[sector + '-' + i]) || null }));
  const lock = (x, i, keep) => member || i === 0 ? { ...x, locked: false } : { ...Object.fromEntries(keep.map(k => [k, x[k]])), locked: true, hasVideo: !!x.video };
  const terms = terms0.map((t, i) => lock(t, i, ['id', 'term']));
  const skills = skills0 ? { ...skills0, skills: skills0.skills.map((k, i) => lock(k, i, ['n', 'name'])) } : null;
  if (!skills && !terms.length) return null;
  return { sector, label: skills?.label || extra?.label, focus: skills?.focus || extra?.focus, skills: skills?.skills || [], terms, member,
    unlock: member ? null : { label: 'Unlock every concept', text: `Members get all ${terms0.length} ${skills?.label || extra?.label || ''} terms and skills, each with an example and how to say it in an interview, plus interview practice on every one.`, href: '/signup.html?plan=member' },
    from: 'From the team', person: null,
    check: { label: 'Test yourself', href: '/tests.html?section=commercial' },
    // 7 Dec (Kayyor): "offer the 1:1 options on the page… need more info or want concepts explained". Prices as on one-to-one.html.
    help: { label: 'Want it explained 1:1?', text: `Talk ${skills?.label || extra?.label || 'it'} through with someone who’s done the job: the concepts, how to say them in an interview, and where you’re stuck.`,
      options: [{ label: 'One session · £99', detail: 'One concept or one interview, explained properly.', href: '/one-to-one.html?topic=' + sector },
        { label: 'Member + two 1:1s · £349', detail: 'Membership plus two sessions with a practitioner.', href: '/signup.html?plan=plus' },
        { label: 'Ask the team a question', detail: 'Members: one written question, answered by a practitioner.', href: '/my.html#ask-team' }] } };
}
// Search across every sector's terms (for the hub's search box).
export function findTerm(q) {
  const s = String(q || '').toLowerCase().trim(); if (s.length < 2) return [];
  return Object.entries(TERMS).flatMap(([sector, list]) => list.filter(([t, p]) => t.toLowerCase().includes(s) || p.toLowerCase().includes(s)).map(([term, plain, example, say]) => ({ sector, term, plain, example, say }))).slice(0, 12);
}

// ---------- 7 Dec (Kayyor): "ask those questions in interviews, from the learning hub" ----------
// Every term becomes an interview question. Marked out of 5, the way a technical answer is heard:
// defines it (2) · gives an example or number (1) · says why it matters (1) · clear and short (1).
// After answering, the student sees the plain meaning, the example and the interview line as the model.
const STOP = new Set('about after again against because before being between business company companies could every other their there these those which while would where what when with from into over than that this have will your more most much many only some such them they then just also each like make made does done'.split(' '));
const stem = w => w.toLowerCase().replace(/[^a-z0-9%£]/g, '').slice(0, 6);
const keyTokens = t => [...new Set(String(t.plain).split(/\s+/).map(w => w.replace(/[^A-Za-z0-9%£/-]/g, '')).filter(w => w.length > 4 && !STOP.has(w.toLowerCase())).map(stem))].slice(0, 8);
const lc1 = t => /^The /.test(t) ? 'the ' + t.slice(4) : /^[A-Z]{2,}\b|^[A-Z][a-z]+ [A-Z][a-z]|^IFRS|^FTSE/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
function questionFor(term) {
  const parts = term.split(/\s+vs\.?\s+/i);
  if (parts.length > 1) { const p = parts.map(lc1); return `What’s the difference between ${p.length === 2 ? p.join(' and ') : p.slice(0, -1).join(', ') + ' and ' + p.slice(-1)}?`; }
  if (/^(how|why|what)/i.test(term)) return term.replace(/^./, c => c.toUpperCase()) + '?';
  if (/^(pitching|reading|writing)/i.test(term)) return `Talk me through ${term.toLowerCase()}.`;
  return `Explain ${lc1(term)}. Why does it matter?`;
}
export function hubQuestions(sector, { count = 5, seed = 0, ids = null } = {}) {
  const list = termRows(sector).map(([term, plain, example, say], i) => ({ id: sector + '-' + i, term, plain, example, say }));
  const pick = ids ? list.filter(t => ids.includes(t.id)) : list.map((t, i) => ({ t, k: (i * 7 + seed * 13) % list.length })).sort((a, b) => a.k - b.k).map(x => x.t).slice(0, count);
  return pick.map(t => ({ id: t.id, sector, term: t.term, question: questionFor(t.term), kind: 'hub',
    really: { label: 'What this question is really asking', text: 'Do you understand it well enough to explain it simply, with an example, and say why it matters?', from: 'From the team', person: null },
    model: { concept: t.plain, example: t.example, say: t.say } }));
}
export function markHubAnswer(id, answer) {
  const [sector, i] = String(id).split(/-(?=\d+$)/); const row = termRows(sector)[+i]; if (!row) return null;
  const t = { term: row[0], plain: row[1], example: row[2], say: row[3] }; const a = String(answer || ''); const toks = new Set(a.split(/\s+/).map(stem));
  const keys = keyTokens(t); const hit = keys.filter(k => toks.has(k));
  const words = (a.match(/\S+/g) || []).length;
  const rows = [
    { key: 'define', label: 'Explains what it is', max: 2, got: hit.length >= 3 ? 2 : hit.length >= 1 ? 1 : 0, fix: 'Say what it is in one plain sentence first.' },
    { key: 'example', label: 'Gives an example or a number', max: 1, got: /\d|£|%|\b(for example|e\.g\.|say|imagine|if a|like when)\b/i.test(a) ? 1 : 0, fix: 'Add a quick example with a number.' },
    { key: 'why', label: 'Says why it matters', max: 1, got: /\b(because|so that|which means|that means|matters|important|used (to|for|when)|helps|tells you|shows)\b/i.test(a) ? 1 : 0, fix: 'Finish with why it matters: what it tells you, or what it’s used for.' },
    { key: 'clear', label: 'Clear and short', max: 1, got: words >= 15 && words <= 120 ? 1 : 0, fix: words < 15 ? 'Say a bit more: a definition, an example and why it matters.' : 'Shorter: under a minute out loud.' },
  ];
  const score = rows.reduce((s, r) => s + r.got, 0); const miss = rows.filter(r => r.got < r.max);
  return { term: t.term, score, max: 5, rows, headline: score === 5 ? 'Clear, with an example and why it matters. That’s the answer.' : 'Next time: ' + miss[0].fix,
    model: { concept: t.plain, example: t.example, say: t.say }, usedWords: hit.length };
}

// ---------- 8 Dec: library + learning hub become ONE place (learn.html) ----------
// "Start here": the 10 core concepts every route gets asked, all FREE (they were free in the library), each with a video slot.
// Reuses sector terms where they exist; adds the four the library had that the sectors didn't.
TERMS.core = [
  ['Terminal value', 'The value of all the years after a DCF’s forecast period, squeezed into one number.', 'Forecast 5 years; the terminal value often makes up over half of the total.', 'Most of a DCF’s value sits in the terminal value, so its growth or exit-multiple assumption matters most.'],
  ['EBITDA, and why people use it', 'Earnings before interest, tax, depreciation and amortisation: a rough measure of operating profit before financing and non-cash charges.', 'Operating profit £40m + depreciation £10m = EBITDA £50m.', 'EBITDA lets you compare businesses regardless of how they’re funded, but it isn’t cash: it ignores capex and working capital.'],
  ['What happens when a central bank raises rates', 'Borrowing gets more expensive, saving pays more, and money moves across markets.', 'Bank Rate up 0.25% → mortgages up, gilt yields up, the pound often stronger, growth shares under pressure.', 'A rate rise cools demand to bring inflation down, and every asset reprices to the new cost of money.'],
  ['The three ways to value a company', 'Comparable companies (what peers trade at), precedent transactions (what buyers paid) and DCF (the company’s own cash flows).', 'Comps say £380–420m, precedents £420–480m, DCF £400–450m: shown together on a “football field” chart.', 'Each method answers a different question, so bankers show all three and look at where they overlap.'],
];
const CORE = [['ib', 0], ['ib', 1], ['ib', 2], ['core', 0], ['ib', 3], ['markets', 2], ['core', 1], ['research', 3], ['core', 2], ['core', 3]];
// 8 Dec (Kayyor): one concept free, the rest locked. Free users still see every title and its one-line meaning (the hook);
// the example, the interview line, the video and the practice are for members. The free one is EV vs equity value (it has the video).
// 8 Dec (Kayyor: "make it look like a trade screen a touch"): each core concept's example as a small price-style table.
// [label, value]; the last row is the answer (shown in green). Figures checked in tests.
export const EXAMPLE_ROWS = {
  'ib-0': [['Shares (equity value)', '£80m'], ['+ Debt', '£30m'], ['− Cash', '£10m'], ['Enterprise value', '£100m']],
  'ib-1': [['Cash in year 1', '£100.00'], ['Discount rate', '10.0%'], ['Worth today', '£90.91']],
  'ib-2': [['Equity 60% × 10%', '6.0%'], ['Debt 40% × 5% × (1 − 25% tax)', '1.5%'], ['WACC', '7.5%']],
  'core-0': [['Final-year cash flow', '£50m'], ['Growth / WACC', '2.0% / 9.0%'], ['Terminal value', '£729m']],
  'ib-3': [['Depreciation', '+£10'], ['Net income (20% tax)', '−£8'], ['Cash', '+£2']],
  'markets-2': [['10-year bond, coupon', '4.0%'], ['Market yield', '5.0%'], ['Price per £100', '£92.28']],
  'core-1': [['Operating profit', '£40m'], ['+ D&A', '£15m'], ['EBITDA', '£55m']],
  'research-3': [['Share price', '£10.00'], ['Earnings per share', '£0.50'], ['P/E', '20.0x']],
  'core-2': [['Bank Rate', '+0.25%'], ['£200k tracker mortgage', '+£500 a year'], ['Spending', 'cools']],
  'core-3': [['Comparables', '£800m–£950m'], ['Precedents', '£900m–£1.1bn'], ['DCF', '£850m–£1bn'], ['Where they overlap', '£900m–£950m']],
};
export function coreConcepts({ member = false } = {}) {
  return CORE.map(([s, i], k) => { const [term, plain, example, say] = TERMS[s][i]; const id = s + '-' + i, video = VIDEOS[id] || null;
    return member || k === 0 ? { id, term, plain, example, say, locked: false, video, rows: EXAMPLE_ROWS[id] || null } : { id, term, plain, locked: true, hasVideo: !!video }; });
}
// Video for a term, when it exists (file name in /video/; voiceover done in ElevenLabs).
export const VIDEOS = { 'ib-0': { src: '/video/ev-vs-equity-value.mp4', seconds: 67, poster: '/img/learn/ev.jpg' },
  'ib-1': { src: '/video/dcf.mp4', seconds: 65, poster: '/img/learn/dcf.jpg' }, 'ib-2': { src: '/video/wacc.mp4', seconds: 51, poster: '/img/learn/wacc.jpg' },
  'core-0': { src: '/video/terminal-value.mp4', seconds: 51, poster: '/img/learn/terminal-value.jpg' }, 'ib-3': { src: '/video/three-statements.mp4', seconds: 58, poster: '/img/learn/three-statements.jpg' },
  'markets-2': { src: '/video/bonds-rates.mp4', seconds: 52, poster: '/img/learn/bonds-rates.jpg' }, 'core-1': { src: '/video/ebitda.mp4', seconds: 51, poster: '/img/learn/ebitda.jpg' },
  'research-3': { src: '/video/pe-ratio.mp4', seconds: 50, poster: '/img/learn/pe-ratio.jpg' }, 'core-2': { src: '/video/rate-rise.mp4', seconds: 51, poster: '/img/learn/rate-rise.jpg' },
  'core-3': { src: '/video/three-ways.mp4', seconds: 45, poster: '/img/learn/three-ways.jpg' } };
