// Common interview questions per core concept (8 Dec, Kayyor: "what are the main questions being asked on WACC?").
// Shown under each concept on Learn: first answer free, the rest members only.
// Label is always "Common interview questions on X" — never "asked at <firm>": we can't confirm which firm asks what.
// checked:false until Kayyor or a practitioner has been through them in the copy studio.
// Each question: q, a (2–3 lines), trap (the usual mistake), keys (points a spoken answer should hit, for marking /5).
import { TERMS } from './learning-hub.mjs';
const ORDER = ['ib-0', 'ib-1', 'ib-2', 'core-0', 'ib-3', 'markets-2', 'core-1', 'research-3', 'core-2', 'core-3']; // Learn's core order

const K = (label, rx) => [label, rx];

export const CONCEPT_QUESTIONS = {
  'ib-0': [
    { q: 'Walk me from enterprise value to equity value.', a: 'Start with enterprise value. Take off debt and debt-like items such as leases, pension deficits, preference shares and minority interests, then add back cash. What is left belongs to shareholders.', trap: 'Getting the cash the wrong way round: you add cash to get to equity value, and take it off to get to EV.',
      keys: [K('Start from EV', /enterprise value|\bev\b/i), K('Subtract debt', /(minus|subtract|take (off|away)|less|deduct)\w*[^.]{0,30}debt|debt[^.]{0,20}(off|subtract)/i), K('Add cash', /add\w*[^.]{0,20}cash|plus cash|cash[^.]{0,15}back/i), K('Debt-like items', /lease|pension|preference|minorit|non-controlling/i), K('Left for shareholders', /shareholder|equity holder|owners/i)] },
    { q: 'Why do you take cash off when you calculate enterprise value?', a: 'Whoever buys the whole business gets its cash too, so the cash effectively reduces what they pay. EV is meant to value the operating business only.', trap: 'Saying cash adds to enterprise value.',
      keys: [K('Buyer gets the cash', /buyer|acquir|whoever buys|you get/i), K('Reduces the real price', /reduc|offset|lower|net/i), K('Operating business only', /operat|core business|not part of/i)] },
    { q: 'Which multiples use enterprise value and which use equity value?', a: 'EV goes with figures before interest that belong to every funder: revenue, EBITDA, EBIT. Equity value goes with figures after interest that belong to shareholders, like net income, so P/E.', trap: 'Mixing them, for example EV over net income.',
      keys: [K('EV with EBITDA or revenue', /(\bev\b|enterprise value)[^.]{0,40}(ebitda|revenue|sales|ebit)/i), K('Equity value with net income or P/E', /p\s*\/\s*e|price.{0,10}earnings|net income|earnings per share/i), K('Before vs after interest', /before interest|after interest|all (funders|investors|capital)/i), K('Match the value to the figure', /match|consistent|goes with|pair|same (group|providers)|belong/i)] },
    { q: 'A company raises £100m of debt and keeps it as cash. What happens to EV and equity value?', a: 'Neither changes. Debt goes up £100m and cash goes up £100m, so net debt is the same, EV is the same and equity value is the same.', trap: 'Saying EV goes up because debt went up.',
      keys: [K('Neither changes', /(no|neither|doesn.?t|does not|nothing)[^.]{0,20}chang|stay[s]? the same|unchanged/i), K('Cash rises too', /cash[^.]{0,20}(up|rise|increase)|(up|rise|increase)[^.]{0,20}cash/i), K('Net debt unchanged', /net debt/i)] },
    { q: 'Can equity value be higher than enterprise value?', a: 'Yes, when a company holds more cash than debt. Cash-rich tech companies often do.', trap: 'Saying it can never happen.',
      keys: [K('Yes', /\byes\b|it can|can be/i), K('More cash than debt', /net cash|more cash than debt|cash[^.]{0,20}(exceed|more than|bigger)/i)] },
  ],
  'ib-1': [
    { q: 'Walk me through a DCF.', a: 'Forecast unlevered free cash flow for five to ten years, work out a terminal value for the years after, and discount both back at WACC. Add them up for enterprise value, then go to equity value and divide by diluted shares.', trap: 'Discounting unlevered cash flows at the cost of equity.',
      keys: [K('Forecast free cash flow', /forecast|project/i), K('Unlevered', /unlevered|free cash flow|fcf/i), K('Terminal value', /terminal/i), K('Discount at WACC', /discount[^.]{0,30}wacc|wacc/i), K('EV to equity to per share', /equity value|per share|diluted|net debt/i)] },
    { q: 'Why do you use unlevered free cash flow?', a: 'It is the cash available to every funder before interest, so it matches WACC and gives you enterprise value.', trap: 'Taking off interest and then discounting at WACC, which counts the cost of debt twice.',
      keys: [K('Before interest', /before (interest|debt|financing)/i), K('All funders', /all (funders|investors|capital|providers)|debt and equity/i), K('Matches WACC', /wacc|consistent|match/i), K('Gives EV', /enterprise value|\bev\b/i)] },
    { q: 'How do you get from EBIT to unlevered free cash flow?', a: 'EBIT times one minus the tax rate, add back depreciation and amortisation, take off capex, and take off the increase in working capital.', trap: 'Forgetting working capital.',
      keys: [K('Tax on EBIT', /tax/i), K('Add back D&A', /depreciation|amorti[sz]ation|d\s*&\s*a/i), K('Minus capex', /capex|capital expenditure/i), K('Working capital', /working capital/i)] },
    { q: 'What are the two ways to work out terminal value?', a: 'Perpetuity growth: final-year cash flow grown once, divided by WACC minus the growth rate. Or exit multiple: final-year EBITDA times an EV/EBITDA multiple. Use each to sense-check the other.', trap: 'A growth rate above long-run growth in the economy.',
      keys: [K('Perpetuity growth', /perpetuity|gordon|growth (model|method|rate)/i), K('Exit multiple', /exit multiple|multiple/i), K('WACC minus g', /wacc\s*(minus|-|−)\s*g|minus (the )?growth/i), K('Cross-check', /check|compare|implied/i)] },
    { q: 'When would you not use a DCF?', a: 'When cash flows are hard to forecast or negative for years, like an early-stage company, or for banks, where debt is the raw material. There you use other methods, such as dividend discount or price to book for banks.', trap: 'Saying a DCF works for everything.',
      keys: [K('Unpredictable or negative cash flow', /negative|unpredict|hard to forecast|early.stage|start.?up/i), K('Banks or financials', /bank|financial|insur/i), K('Name an alternative', /dividend discount|ddm|price.to.book|p\s*\/\s*b|comps|comparable|multiple/i)] },
  ],
  'ib-2': [
    { q: 'Walk me through how you calculate WACC.', a: 'Take the cost of equity, usually from CAPM, and the after-tax cost of debt. Weight each by its share of the funding at market values, and add them up.', trap: 'Forgetting the tax saving on debt, or weighting by book values.',
      keys: [K('Cost of equity', /cost of equity/i), K('CAPM', /capm|beta|risk.free/i), K('After-tax cost of debt', /after.tax|(1|one)\s*(minus|-|−)\s*(the )?tax|tax shield/i), K('Weight by share of funding', /weight|proportion|share of|percentage/i), K('Market values', /market value/i)] },
    { q: 'Why do you use the after-tax cost of debt?', a: 'Interest is tax-deductible, so debt really costs the interest rate times one minus the tax rate.', trap: 'Using the pre-tax rate.',
      keys: [K('Interest is tax-deductible', /deductible|tax (relief|shield|saving)|reduces tax/i), K('Times one minus tax', /(1|one)\s*(minus|-|−)\s*(the )?tax/i)] },
    { q: 'Why is equity more expensive than debt?', a: 'Shareholders are paid last and have no fixed return, so they take more risk and want more back. Lenders rank first and get fixed interest, and that interest is tax-deductible too.', trap: 'Saying it is because dividends are bigger than interest.',
      keys: [K('Equity paid last', /last|residual|bottom|after (lenders|debt)/i), K('No fixed return', /no fixed|not guaranteed|variable|uncertain/i), K('More risk, more return', /risk/i), K('Debt ranks first or is tax-deductible', /first|senior|priority|deductible|tax/i)] },
    { q: 'If a company takes on more debt, what happens to its WACC?', a: 'At first it usually falls, because you are swapping in cheaper, tax-deductible debt. Push it too far and the cost of both debt and equity rises with the risk of financial distress, so WACC climbs again.', trap: 'A flat "it falls", with no limit.',
      keys: [K('Falls at first', /fall|drop|decrease|lower|goes down/i), K('Debt is cheaper', /cheaper|less expensive|lower cost/i), K('Then rises with distress risk', /distress|bankrupt|default|too (much|far)|eventually|rises again|u.shape/i), K('Cost of equity rises too', /cost of equity[^.]{0,30}(rise|up|increase)|equity[^.]{0,20}riskier/i)] },
    { q: 'How would you find beta for a private company?', a: 'Take the betas of similar listed companies, unlever them to strip out their debt, take the median, then relever it at the private company’s own capital structure.', trap: 'Using one peer’s raw beta as it is.',
      keys: [K('Listed peers', /peer|comparable|similar (listed|public)|comps/i), K('Unlever', /unlever/i), K('Median or average', /median|average|mean/i), K('Relever at target structure', /relever|re-lever|target.{0,20}(capital structure|debt)/i)] },
    { q: 'Do you weight WACC by book values or market values?', a: 'Market values, ideally the target capital structure, because WACC is about what investors want today, not what was paid in the past.', trap: 'Using book equity.',
      keys: [K('Market values', /market/i), K('Target structure', /target|long.term|optimal/i), K('What investors want today', /today|current|now|investors/i)] },
  ],
  'core-0': [
    { q: 'Why is terminal value such a big part of a DCF?', a: 'It covers every year after the forecast, and there are a lot of them. It is often more than half of the total, which is why its assumptions matter most.', trap: 'Treating it as a small plug at the end.',
      keys: [K('Covers all later years', /after the forecast|beyond|every year after|forever|perpetu/i), K('Often over half the value', /half|most of|majority|large share|50|60|70/i), K('Assumptions matter', /assumption|sensitive|growth rate|multiple/i)] },
    { q: 'Perpetuity growth or exit multiple: which is better?', a: 'Neither on its own. Perpetuity growth rests on theory; the exit multiple ties to what the market pays. Work out both and check the growth rate or multiple each one implies.', trap: 'Picking one with no cross-check.',
      keys: [K('Use both', /both|neither|each/i), K('Growth is theory', /theor|intrinsic|cash flow/i), K('Multiple is market', /market|comps|comparable/i), K('Check what each implies', /implied|implies|check|sense/i)] },
    { q: 'What growth rate would you use for terminal value?', a: 'At or below long-run growth in the economy, often around 2 to 3% for a UK business. No company outgrows the economy forever.', trap: 'Using 5% or more.',
      keys: [K('At or below GDP or inflation', /gdp|economy|inflation/i), K('Low single digits', /\b[1-3](\.\d)?\s*%|two|three|low/i), K('Cannot outgrow forever', /forever|indefinitely|can.?t outgrow|cannot outgrow/i)] },
    { q: 'What happens to terminal value if WACC goes up by 1%?', a: 'It falls, often by a lot. You divide by WACC minus growth, so the gap widens, and you discount the result harder too.', trap: 'Saying it goes up.',
      keys: [K('It falls', /fall|drop|decrease|lower|goes down/i), K('Divide by WACC minus g', /wacc\s*(minus|-|−)|denominator|divide/i), K('Discounted harder', /discount/i)] },
    { q: 'Do you discount terminal value?', a: 'Yes, back from the end of the forecast to today, at the same WACC.', trap: 'Adding it in without discounting.',
      keys: [K('Yes', /\byes\b|you do|it is/i), K('From end of forecast', /end of|final year|year (5|five|10|ten)/i), K('Same WACC', /wacc|same rate/i)] },
  ],
  'ib-3': [
    { q: 'Walk me through the three financial statements.', a: 'The income statement runs from revenue down to net income. The balance sheet shows assets, liabilities and equity on one date. The cash flow statement starts from net income and adjusts for non-cash items and working capital to show how cash changed.', trap: 'Describing each one without saying how they link.',
      keys: [K('Income statement', /income statement|p\s*&\s*l|profit and loss/i), K('Balance sheet', /balance sheet/i), K('Cash flow statement', /cash flow/i), K('Net income starts the cash flow', /net income|profit[^.]{0,30}(top|start)/i), K('A link', /link|flows (to|into)|retained earnings|ending cash/i)] },
    { q: 'How do the three statements link?', a: 'Net income goes to the top of the cash flow statement and into retained earnings on the balance sheet. Closing cash on the cash flow statement is the cash on the balance sheet.', trap: 'Missing the cash link.',
      keys: [K('Net income to cash flow', /net income[^.]{0,40}cash flow/i), K('Retained earnings', /retained earnings/i), K('Closing cash to balance sheet', /(closing|ending) cash|cash[^.]{0,30}balance sheet/i)] },
    { q: 'Depreciation goes up by £10 and tax is 20%. Walk me through it.', a: 'Income statement: operating profit down £10, net income down £8. Cash flow: start £8 lower, add back the £10, so cash is up £2. Balance sheet: cash up £2, assets down £10 net, so assets down £8; retained earnings down £8. It balances.', trap: 'Forgetting the tax saving.',
      keys: [K('Net income down 8', /\b8\b|eight/i), K('Add back depreciation', /add\w* back/i), K('Cash up 2', /\b2\b|two/i), K('Retained earnings down', /retained earnings/i), K('It balances', /balanc/i)] },
    { q: 'If you could only look at one statement, which would you pick?', a: 'Most bankers say the cash flow statement: cash is harder to dress up and shows what the business really generates. The balance sheet is a fair answer too if you explain why.', trap: 'Giving an answer with no reason.',
      keys: [K('Pick one', /cash flow|balance sheet|income statement/i), K('Give a reason', /because|since|as it|shows|harder/i)] },
    { q: 'A company buys £20 of stock with cash. What changes?', a: 'Income statement: nothing yet. Cash flow: £20 out through working capital. Balance sheet: stock up £20, cash down £20.', trap: 'Putting it through the income statement.',
      keys: [K('No income statement change', /(no|nothing)[^.]{0,30}income statement|income statement[^.]{0,20}(no|nothing|unchanged)/i), K('Working capital', /working capital/i), K('Stock up, cash down', /(stock|inventor)[^.]{0,40}(cash)|cash[^.]{0,40}(stock|inventor)/i)] },
  ],
  'markets-2': [
    { q: 'Why do bond prices fall when yields rise?', a: 'The coupon is fixed. If new bonds pay more, an old bond is only worth buying at a lower price, which lifts its yield to match.', trap: 'Saying the coupon changes.',
      keys: [K('Coupon is fixed', /fixed|coupon/i), K('New bonds pay more', /new bonds|market rates|elsewhere/i), K('Price falls to match', /price[^.]{0,30}(fall|drop|lower)|(fall|drop|lower)[^.]{0,30}price/i)] },
    { q: 'What is a gilt?', a: 'A bond issued by the UK government. Conventional gilts pay a fixed coupon; index-linked gilts rise with inflation.', trap: 'Calling it a share.',
      keys: [K('UK government bond', /government|uk|treasury|dmo/i), K('Fixed coupon', /coupon|fixed/i), K('Index-linked', /index.linked|inflation|rpi/i)] },
    { q: 'What is duration?', a: 'How sensitive a bond’s price is to a move in yields: roughly the percentage price change for a 1% move. Longer bonds have higher duration.', trap: 'Treating it as the same thing as maturity.',
      keys: [K('Price sensitivity to yields', /sensitiv|how much the price|price change/i), K('Per 1% move', /1\s*%|one per ?cent|percentage point/i), K('Longer means higher', /longer|maturity/i)] },
    { q: 'What is the yield curve, and what does an inverted one tell you?', a: 'Yields plotted against maturity. Normally longer bonds yield more. When short yields sit above long ones, markets usually expect rate cuts and slower growth.', trap: 'Saying it guarantees a recession.',
      keys: [K('Yield against maturity', /maturit|term|plot/i), K('Normally upward', /normal|upward|longer[^.]{0,20}higher/i), K('Inverted means short above long', /short[^.]{0,30}(above|higher)/i), K('Expect cuts or slowdown', /cut|slow|recession|weaker/i)] },
    { q: 'What moves gilt yields?', a: 'Where markets expect Bank Rate to go, inflation, how much the government is borrowing, and how confident investors are in it.', trap: 'Giving one factor only.',
      keys: [K('Bank Rate expectations', /bank rate|interest rate|bank of england|boe|mpc/i), K('Inflation', /inflation|cpi/i), K('Government borrowing', /borrow|deficit|supply|issuance|debt/i), K('Investor confidence', /confiden|credib|risk|demand/i)] },
  ],
  'core-1': [
    { q: 'Why do people use EBITDA?', a: 'It shows profit from running the business before financing, tax and charges for past spending, so you can compare companies with different debt, tax and assets.', trap: 'Calling it cash flow.',
      keys: [K('Before interest and tax', /before (interest|financing)|interest|tax/i), K('Before D&A', /depreciation|amorti[sz]ation|d\s*&\s*a/i), K('Compare companies', /compar/i), K('Different debt or assets', /debt|capital structure|financ|asset/i)] },
    { q: 'Why is EBITDA not the same as cash flow?', a: 'It leaves out real cash items: capex, changes in working capital, tax and interest.', trap: 'Saying they are the same.',
      keys: [K('Capex', /capex|capital expenditure/i), K('Working capital', /working capital/i), K('Tax and interest', /tax|interest/i)] },
    { q: 'When would you look at EBIT instead of EBITDA?', a: 'When capex is heavy and differs between peers. Depreciation then reflects real reinvestment you should not ignore.', trap: 'Saying EBITDA is always better.',
      keys: [K('Heavy capex', /capex|capital.intensive|asset.heavy|reinvest/i), K('Depreciation is real', /depreciation[^.]{0,30}(real|cost)|real cost/i)] },
    { q: 'What is adjusted EBITDA, and why be careful with it?', a: 'EBITDA with one-off costs added back. Useful, but companies can stretch "one-off" to flatter the number, so check what has been added back.', trap: 'Taking it at face value.',
      keys: [K('One-offs added back', /one.off|exceptional|non.recurring|add\w* back/i), K('Can flatter', /flatter|inflate|stretch|aggressive|manipulat/i), K('Check the add-backs', /check|look at|scrutin/i)] },
    { q: 'How did IFRS 16 change EBITDA?', a: 'Lease costs moved out of operating costs into depreciation and interest, so EBITDA went up for companies with lots of leases. Compare like with like.', trap: 'Not adjusting when comparing companies.',
      keys: [K('Leases', /lease/i), K('Moved to depreciation and interest', /depreciation|interest/i), K('EBITDA went up', /(up|higher|increase|rose)/i), K('Like with like', /like.for.like|like with like|consistent|compar/i)] },
  ],
  'research-3': [
    { q: 'What does a P/E of 20 mean?', a: 'Investors pay £20 for every £1 of yearly earnings: about 20 years of today’s profit.', trap: 'Reading it as a percentage return.',
      keys: [K('£20 per £1 of earnings', /20[^.]{0,30}(1|one)|every (pound|£1)/i), K('Years of profit', /years/i)] },
    { q: 'Why might two companies in the same sector trade on different P/Es?', a: 'Faster expected growth, steadier or higher-quality earnings, lower risk, or different debt levels.', trap: 'Saying one is simply mispriced.',
      keys: [K('Growth', /growth|growing/i), K('Quality or stability', /quality|stable|steady|predict/i), K('Risk', /risk/i), K('Debt', /debt|leverage|gearing/i)] },
    { q: 'When would you use EV/EBITDA instead of P/E?', a: 'When companies carry different amounts of debt or pay different tax. EV/EBITDA looks at the whole business before financing, so debt does not skew it.', trap: 'Saying the two always agree.',
      keys: [K('Different debt', /debt|leverage|capital structure/i), K('Before financing', /before (interest|financing)|whole business|all (funders|investors)/i), K('Tax or D&A differences', /tax|depreciation/i)] },
    { q: 'Why can’t you use P/E for a loss-making company?', a: 'Negative earnings give a meaningless P/E. Use EV/revenue, or EV/EBITDA if EBITDA is positive.', trap: 'Quoting a negative P/E.',
      keys: [K('Negative earnings', /negative|loss|no earnings/i), K('Use revenue or EBITDA multiple', /revenue|sales|ebitda/i)] },
    { q: 'What is the dividend discount model, and when do you use it?', a: 'It values a share as today’s value of the dividends it will pay. It suits steady payers like banks, insurers and utilities.', trap: 'Using it for a company that pays no dividend.',
      keys: [K('Present value of dividends', /dividend/i), K('Discounted', /discount|present value|today/i), K('Steady payers', /bank|utilit|insur|steady|stable|mature/i)] },
  ],
  'core-2': [
    { q: 'The Bank of England raises Bank Rate. What happens?', a: 'Borrowing costs more and saving pays more. Mortgages and loans get dearer, spending slows and inflation should ease. Gilt yields usually rise and sterling tends to strengthen.', trap: 'Only giving one effect.',
      keys: [K('Borrowing dearer', /borrow|mortgage|loan/i), K('Saving pays more', /sav/i), K('Spending and inflation cool', /spending|demand|inflation/i), K('Yields up', /yield|gilt|bond/i), K('Sterling', /sterling|pound|gbp|currency/i)] },
    { q: 'What do higher rates do to banks?', a: 'Often good for margins at first, as loan rates reset faster than deposit rates. But more borrowers may struggle to repay.', trap: 'Saying it is only good, or only bad.',
      keys: [K('Margins widen', /margin|net interest/i), K('Loans reprice faster', /faster|reprice|deposit/i), K('More bad debts', /default|bad debt|impairment|struggle|repay|credit/i)] },
    { q: 'What do higher rates do to share prices?', a: 'Usually pull them down: future profits are discounted at a higher rate and borrowing costs more. Companies whose profits are far in the future are hit hardest.', trap: 'Forgetting the discount-rate effect.',
      keys: [K('Higher discount rate', /discount/i), K('Borrowing costs', /borrow|debt|interest cost/i), K('Growth companies hit hardest', /growth|far in the future|tech|long.duration/i)] },
    { q: 'Why raise rates to fight inflation?', a: 'Dearer borrowing and better returns on savings cool spending and demand, which takes pressure off prices.', trap: 'Saying rates set prices directly.',
      keys: [K('Cools spending or demand', /spending|demand|consum/i), K('Through borrowing and saving', /borrow|sav/i), K('Eases prices', /price|inflation/i)] },
    { q: 'How do higher rates change a DCF valuation?', a: 'They lift the cost of debt and of equity, so WACC rises and the value falls.', trap: 'Forgetting the cost of equity moves too.',
      keys: [K('Cost of debt up', /cost of debt|debt/i), K('Cost of equity up', /cost of equity|risk.free|equity/i), K('WACC up', /wacc|discount rate/i), K('Value down', /(value|valuation)[^.]{0,20}(fall|down|lower|drop)|(fall|down|lower|drop)[^.]{0,20}(value|valuation)/i)] },
  ],
  'core-3': [
    { q: 'What are the main ways to value a company?', a: 'Trading comparables, precedent transactions and a DCF. For a private equity buyer you would add an LBO analysis.', trap: 'Naming only one.',
      keys: [K('Comparables', /comparable|comps|trading/i), K('Precedent transactions', /precedent|transaction|deal/i), K('DCF', /dcf|discounted cash flow/i), K('LBO', /lbo|leveraged buyout/i)] },
    { q: 'Which method usually gives the highest value?', a: 'Usually precedent transactions, because buyers pay a premium for control. A DCF can land highest or lowest depending on its assumptions.', trap: 'Giving a fixed ranking with no reason.',
      keys: [K('Precedents', /precedent|transaction/i), K('Control premium', /control|premium/i), K('DCF depends on assumptions', /depend|assumption/i)] },
    { q: 'How do you choose comparable companies?', a: 'Same sector, then similar size, growth, margins and geography.', trap: 'Picking by sector alone.',
      keys: [K('Sector', /sector|industry|business model/i), K('Size', /size|revenue|market cap/i), K('Growth or margins', /growth|margin/i), K('Geography', /geograph|country|region|market/i)] },
    { q: 'Why might precedent transactions be less useful?', a: 'Deals happened in different markets, few are truly similar, and the data can be thin.', trap: 'Saying they are always the best guide.',
      keys: [K('Different market conditions', /condition|time|market|cycle|old/i), K('Few truly similar', /similar|compar|few/i), K('Thin data', /data|disclos|information/i)] },
    { q: 'How would you present the results?', a: 'A football field chart: a bar for each method showing its range of values, to land on a range for the company.', trap: 'Giving a single number.',
      keys: [K('Football field', /football field/i), K('Range per method', /range|bar/i)] },
  ],
};

const termName = id => { const [s, i] = id.split('-'); return TERMS[s]?.[Number(i)]?.[0] || id; };

// The block under a concept on Learn. Free: first answer open; members: all open.
export function conceptQuestions(conceptId, { member = false } = {}) {
  const list = CONCEPT_QUESTIONS[conceptId]; if (!list) return null;
  const name = termName(conceptId);
  const items = list.map((x, i) => {
    const id = `${conceptId}.q${i + 1}`;
    return member || i === 0 ? { id, q: x.q, a: x.a, trap: x.trap, locked: false } : { id, q: x.q, locked: true };
  });
  const lockedCount = items.filter(x => x.locked).length;
  return { conceptId, name, title: `Common interview questions on ${name}`, items, lockedCount,
    unlock: lockedCount ? `${lockedCount} more answers, with the trap in each, for members.` : null, checked: false };
}

// Mark a spoken or typed answer out of 5 against the points it should hit.
export function markConceptAnswer(id, answer) {
  const m = String(id || '').match(/^(.+)\.q(\d+)$/); if (!m) return null;
  const x = CONCEPT_QUESTIONS[m[1]]?.[Number(m[2]) - 1]; if (!x) return null;
  const text = String(answer || '');
  const got = x.keys.filter(([, rx]) => rx.test(text)).map(([l]) => l);
  const missed = x.keys.filter(([, rx]) => !rx.test(text)).map(([l]) => l);
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const score = words < 6 ? 0 : Math.round(5 * got.length / x.keys.length);
  return { id, question: x.q, score, outOf: 5, got, missed, model: x.a, trap: x.trap };
}

// Every concept that has a question set, in Learn's core order.
export const conceptsWithQuestions = () => ORDER.filter(id => CONCEPT_QUESTIONS[id]);
