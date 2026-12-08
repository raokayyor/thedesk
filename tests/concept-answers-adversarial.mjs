// Adversarial marking tests for lib/concept-questions.mjs (8 Dec, after Codex found wrong answers scoring 5/5).
// WRONG: keyword-heavy answers that are wrong. Each must score ≤ 2 and say what's wrong.
// GOOD: plain student paraphrases that are right. Each must score ≥ 4 with no error.
export const WRONG = {
  'ib-0.q1': ['Start with enterprise value, add debt and take off cash, then subtract leases, pensions and minority interests to get what is left for shareholders, the equity value.',
    'You take enterprise value and add the net debt, then add leases and pensions, and that gives equity value for shareholders.'],
  'ib-0.q2': ['You take cash off because cash is a liability for the buyer of the operating business, so it reduces the price.',
    'Cash adds to enterprise value because the buyer gets the cash, so the operating business is worth more.'],
  'ib-0.q3': ['EV over net income and equity value over EBITDA are the main ones, because they match before and after interest for all funders.'],
  'ib-0.q4': ['Enterprise value goes up because debt goes up by £100m, and cash goes up too so net debt changes and equity value falls.'],
  'ib-0.q5': ['No, it can never be higher, because you always have more debt than cash, so net cash is not possible.'],
  'ib-1.q1': ['You forecast net income for five years, add a terminal value, then discount it all at the cost of equity to get enterprise value, then add net debt to get equity value per share.'],
  'ib-1.q2': ['Unlevered free cash flow is cash after interest, so it belongs only to shareholders, and you discount it at WACC to get enterprise value.'],
  'ib-1.q3': ['Take EBIT, take off tax, subtract depreciation and amortisation, add back capex and take off interest, then adjust working capital.'],
  'ib-1.q4': ['Perpetuity growth divides the final cash flow by WACC plus growth, and the exit multiple multiplies by WACC, and you check one against the other.'],
  'ib-1.q5': ['A DCF works for every company, even banks and start-ups with negative cash flow, so you always use it instead of comparables.'],
  'ib-2.q1': ['Take the cost of equity from CAPM with beta, the cost of debt times one plus the tax rate, and use book values for the weights.',
    'Work out the cost of equity and cost of debt after tax and take a simple average of the two using market values.'],
  'ib-2.q2': ['Because dividends are tax-deductible, so the cost is times one plus the tax rate.'],
  'ib-2.q3': ['Equity is more expensive because dividends are bigger than interest, and shareholders are paid first so debt is riskier.'],
  'ib-2.q4': ['WACC goes up because debt is more expensive than equity, and the cost of equity rises with distress risk.',
    'WACC always falls when you add debt because debt is cheaper and tax-deductible, so it keeps falling forever.'],
  'ib-2.q5': ['You use its own beta from its share price, then just take the peer median and relever it.'],
  'ib-2.q6': ['Book values, because they are what investors want today and the target structure is on the balance sheet.'],
  'core-0.q1': ['It is a small part of the DCF, a minor plug after the forecast, so the growth rate assumption does not matter much.'],
  'core-0.q2': ['The exit multiple is always better than perpetuity growth because it uses the market, so you do not need to check it.'],
  'core-0.q3': ['I would use growth of 8% because the economy grows forever and inflation is high, so above WACC is fine.'],
  'core-0.q4': ['Terminal value goes up because you divide by WACC minus growth and discount it at a higher rate.'],
  'core-0.q5': ['No, you do not discount the terminal value because it is already in today’s money at WACC.'],
  'ib-3.q1': ['The income statement shows a snapshot, the balance sheet shows performance over the year, and the cash flow statement starts with revenue and links to retained earnings.'],
  'ib-3.q2': ['Revenue flows to retained earnings, and the cash flow statement starts with revenue, then closing cash goes to the balance sheet.'],
  'ib-3.q3': ['Net income falls by £10, you add back depreciation, so cash goes down by 2, retained earnings fall and it balances.'],
  'ib-3.q4': ['The income statement, because profit is the same as cash, so it shows everything.'],
  'ib-3.q5': ['It is an expense on the income statement, cash goes down by 20 in investing activities, and inventory goes up.'],
  'markets-2.q1': ['Because the coupon changes when yields rise, so the price rises when yields rise to match the market.'],
  'markets-2.q2': ['A gilt is a share issued by the Bank of England with a fixed coupon linked to inflation.'],
  'markets-2.q3': ['Duration is the same as maturity, the time until it matures, and higher coupons mean higher duration and price sensitivity to a 1% move.'],
  'markets-2.q4': ['The yield curve plots yields against maturity; inverted means long yields are above short ones, and it always means recession.'],
  'markets-2.q5': ['The Bank of England sets gilt yields directly, and higher inflation lowers yields, so borrowing and confidence do not matter.'],
  'core-1.q1': ['EBITDA is cash flow, after interest and tax, so you can compare companies with different debt.'],
  'core-1.q2': ['EBITDA is basically the same as cash flow, because depreciation uses cash and capex and tax are included.'],
  'core-1.q3': ['EBIT is before depreciation, so EBITDA is always better for capital-heavy companies with lots of capex.'],
  'core-1.q4': ['Adjusted EBITDA is defined by IFRS and audited, so you can take the one-off add-backs at face value.'],
  'core-1.q5': ['Under IFRS 16 leases moved to depreciation and interest, so EBITDA went down for retailers, which makes comparison easier.'],
  'research-3.q1': ['A P/E of 20 means a 20% return each year, so investors earn 20% on every £1 of earnings.'],
  'research-3.q2': ['A lower P/E always means better value, so the one with lower growth and risk is undervalued.'],
  'research-3.q3': ['Use equity value over EBITDA, because P/E is not affected by debt or tax, so they always agree.'],
  'research-3.q4': ['You can, the P/E still works with a loss, it just becomes negative, so it is fine to compare.'],
  'research-3.q5': ['It discounts future dividends at WACC, and it is ideal for start-ups and growth companies that pay no dividends.'],
  'core-2.q1': ['Borrowing gets cheaper, gilt yields fall, sterling weakens and inflation rises because savers spend more.'],
  'core-2.q2': ['Higher rates are always good for banks because deposit rates rise faster than loan rates, so margins widen.'],
  'core-2.q3': ['Shares rise because rates go up, and growth stocks are less affected since their profits are discounted less.'],
  'core-2.q4': ['Rates set prices directly, and raising them boosts spending so demand catches up with inflation.'],
  'core-2.q5': ['Higher rates lower the cost of debt and WACC falls, so the valuation rises.'],
  'core-3.q2': ['Precedent transactions give the lowest value, and comparables are highest because of the control premium.'],
  'core-3.q3': ['You only pick by sector, size does not matter.'],
  'core-3.q4': ['Precedents are always the most reliable guide, since deal data is fully disclosed.'],
  'core-3.q5': ['You present a single number, the average of the methods, so the client has one value.'],
};
export const GOOD = {
  'ib-0.q1': 'You start from EV, subtract debt, add back the cash, and also deduct minorities and pension deficits. That leaves the value for shareholders.',
  'ib-2.q1': 'Cost of equity comes from CAPM, so risk-free rate plus beta times the market risk premium. Cost of debt is the borrowing rate times one minus tax. Then you weight them by their market value proportions and add them up.',
  'ib-2.q4': 'Initially WACC goes down since debt is cheaper and the interest is tax deductible. But if you keep adding debt the risk of bankruptcy rises, the cost of equity goes up as well, and WACC starts to go back up.',
  'core-0.q4': 'It would fall. The denominator, WACC minus g, gets bigger, so the terminal value is smaller, and you also discount it back at a higher rate.',
  'ib-3.q3': 'On the income statement, operating income drops by 10 and with 20% tax net income drops by 8. Cash flow starts at minus 8, you add back the 10 so cash is up 2. PP&E is down 10 and cash up 2, assets down 8, retained earnings down 8, so it balances.',
  'markets-2.q1': 'Bonds pay a fixed coupon. When market yields rise, new bonds pay more, so the old bond’s price has to fall until its yield matches what’s available elsewhere.',
};
// SALAD: real sentences, right words, the core idea never said. Must score ≤ 3.
export const SALAD = {
  'ib-0.q1': 'Enterprise value is about the whole business. Net debt, leases, pensions and minority interests matter for shareholders and equity value.',
  'ib-2.q1': 'WACC involves the cost of equity, CAPM and beta, and market value matters a lot for companies.',
  'ib-1.q1': 'A DCF is a forecast of free cash flow with a terminal value, and it shows enterprise value, equity value and the share price.',
  'core-0.q4': 'WACC is important in the terminal value and you discount cash flows, the gap is about growth.',
  'markets-2.q1': 'Bonds have a fixed coupon and new bonds come out at market rates, and the price and the yield are both important.',
  'ib-2.q4': 'Debt is cheaper and tax-deductible, there is distress risk, and the cost of equity rises when shareholders worry.',
};
// Wrong arithmetic (questions with numbers in them).
WRONG['ib-3.q3'].push('Net income falls by 10 because of the depreciation, you add back the 10, so cash is up 10, and retained earnings fall so it balances.');
WRONG['ib-3.q5'].push('Nothing on the income statement. Inventory goes up by 40 and cash goes down by 20 through working capital.');
WRONG['research-3.q1'].push('Investors pay £20 for every £1 of earnings, which is an earnings yield of 20% over about 20 years.');
// Codex release review, 8 Dec (contradiction tests).
WRONG['ib-2.q1'].push('Do not use cost of equity or CAPM. Never use after-tax debt. Do not weight by market values.');
WRONG['ib-1.q1'].push('Do not forecast free cash flow. Ignore terminal value. Never discount at WACC. Do not calculate equity value per share.');
WRONG['ib-0.q1'].push('Start from enterprise value, subtract debt and add cash. Ignore leases. Nothing belongs to shareholders.');

// Nine kinds of answer for every question, built from the question itself.
export const IRRELEVANT = 'I enjoy working with people and I helped run the school charity bake sale every year.';
// Keyword salad: the answer's own content words, every verb and direction word removed, as a comma list.
const DROP = new Set('have has had how why where whose a an the and or but so then to of in on at by for from with as is are was were be it its it’s that this these those you your they their we i if when which who what because until while into than more most less very also too both each either neither every any all just only same so-called up down off out over under above below back again first then times plus minus divided add adds added take takes taken subtract subtracts falls fall rises rise goes go gets get gives give makes make keeps keep moves move cuts cut pays pay want wants work works use uses used start starts run runs show shows mean means find look would could can will should may might must need not no never nothing don’t doesn’t isn’t aren’t’d before after higher lower bigger smaller'.split(' '));
const saladOf = t => { const w = [...new Set(t.toLowerCase().replace(/[^a-z0-9£%&\/ -]/g, ' ').split(/\s+/).filter(x => x.length > 2 && !DROP.has(x)))];
  const out = []; for (let i = 0; i < w.length; i += 2) out.push(w.slice(i, i + 2).join(' ')); return out.join(', '); };
const sentences = t => t.split(/(?<=[.!?])\s+/).filter(Boolean);
export function casesFor(x) {
  const keyRx = x.points.filter(p => p.key).map(p => p.rx);
  const partial = keyRx.length ? sentences(x.say).filter(s => !keyRx.some(rx => rx.test(s))).join(' ') : '';
  const contra = sentences(x.short).map(s => 'Don’t ' + s.replace(/[,;:]/g, '').replace(/^\w/, c => c.toLowerCase())).join(' ');
  return {
    full: [x.say], concise: [x.short], paraphrased: x.alt,
    partial: partial.split(/\s+/).length >= 6 ? [partial] : [],
    contradictory: [contra], salad: x.listOk ? [] : [saladOf(x.say)],
    irrelevant: [IRRELEVANT], empty: [''],
  };
}
// Expected score bands per kind.
export const BANDS = { full: [4, 5], concise: [4, 5], paraphrased: [4, 5], partial: [0, 3], contradictory: [0, 2], salad: [0, 2], irrelevant: [0, 1], empty: [0, 0] };
