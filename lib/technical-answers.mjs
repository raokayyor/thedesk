// Technical questions get the ANSWER, not a STAR framework (4 Dec, Kayyor: "how to answer it should be the actual answer").
// One entry per route in interview-bank.js: the technical question and the stretch (numbers) question.
// Three parts (Kayyor, 4 Dec: "the breakdown, the concept, and a way to answer it"):
//   concept = the idea in plain English (field `say`), breakdown = the formula / moving parts in order (field `answer`),
//   answer = one way to say it out loud (SPOKEN below).
// No STAR, no CV pane: a technical question is about knowing the idea, not a story.
export const TECHNICAL_ANSWERS = {
  ibd: {
    technical: {
      say: 'Enterprise value is what the whole business is worth to everyone who funds it. Equity value is the part that belongs to shareholders. You get from one to the other with debt and cash.',
      answer: [
        'Enterprise value (EV): the value of the business’s operations, to debt holders and shareholders together. It ignores how the business is funded.',
        'Equity value: what the shares are worth. For a listed company, share price × diluted shares.',
        'The bridge: EV = equity value + debt − cash. Add other claims too if they exist: preference shares, minority interests, sometimes leases and pension deficits.',
        'Why: a buyer of the whole business takes on its debt, so that adds to the cost; it also gets the cash, so that reduces it.',
        'Which multiple: EV goes with figures before interest (EV/EBITDA, EV/revenue). Equity value goes with figures after interest (P/E).',
      ],
    },
    stretch: {
      say: 'Equity value is 250 million: 300, minus 70 of debt, plus 20 of cash.',
      answer: [
        'Equity value = EV − debt + cash = 300 − 70 + 20 = 250 million.',
        'Assumption: all 20 million of cash is spare. If some is needed to run the business, or trapped abroad, add back less.',
        'Assumption: 70 million is all the debt and other claims. Preference shares, minority interests, leases or a pension deficit would reduce equity value further.',
        'Assumption: the debt is worth its face value. If it trades below par, the bridge changes.',
      ],
    },
  },
  markets: {
    technical: {
      say: 'A bond’s coupons are fixed. When new bonds pay more, the old bond’s price has to fall until its yield matches the market.',
      answer: [
        'A bond’s price is the present value of its fixed coupons and its final repayment.',
        'When market yields rise, those cash flows are discounted at a higher rate, so their present value, the price, falls.',
        'Intuition: nobody pays full price for a 3% bond when new ones pay 4%. The price drops until the old bond also yields about 4%.',
        'Longer bonds move more, because more of their cash flows are far in the future. That sensitivity is duration.',
      ],
    },
    stretch: {
      say: 'Roughly a 5% fall: modified duration of 5 × a 1 point rise in yield.',
      answer: [
        'Price change ≈ − modified duration × change in yield = −5 × 1% ≈ −5%.',
        'Direction: yields up, price down.',
        'It is an approximation: it treats the price–yield link as a straight line. The real curve is convex, so for a plain bond the actual fall is a little less than 5%.',
        'It works best for small moves. The bigger the move, the more the straight line misses.',
      ],
    },
  },
  corporate: {
    technical: {
      say: 'Profit records sales when they’re made. Cash only arrives when customers pay. In between, the business still has to pay its bills.',
      answer: [
        'Profit is based on accruals: a sale counts when it is made, even if the customer pays 60 days later.',
        'Cash goes out first: staff, suppliers, stock, and equipment bought upfront (in the profit figure it is spread out as depreciation).',
        'Loan repayments use cash but are not costs in the profit figure.',
        'Growing businesses are most at risk: more sales mean more cash tied up in unpaid invoices and stock.',
        'So a business can be profitable and still not have the cash to pay a bill that is due. That is a liquidity problem, not a profit problem.',
      ],
    },
    stretch: {
      say: 'There’s a 30-day gap: the business pays its suppliers 30 days before its customers pay it, so it has to fund those 30 days.',
      answer: [
        'Gap = 60 days to get paid − 30 days to pay suppliers = 30 days.',
        'Funding needed ≈ 30 days of supplier payments: what is paid out over 30 days while waiting for customers.',
        'Numbers still needed: annual sales and cost of sales (to turn days into pounds), days of stock held, growth, and how seasonal the business is.',
        'Holding stock makes the gap longer. Growth makes it bigger in pounds each month.',
      ],
    },
  },
  risk: {
    technical: {
      say: 'Expected loss is the average loss you’d expect on a loan: probability of default × exposure × loss given default.',
      answer: [
        'Probability of default (PD): the chance the borrower defaults, usually over one year.',
        'Exposure at default (EAD): how much is owed at the moment of default.',
        'Loss given default (LGD): the share of that exposure you lose after recoveries such as collateral. 1 − recovery rate.',
        'Expected loss = PD × EAD × LGD. Banks use it to price loans and set provisions.',
        'It is an average. Losses bigger than expected (unexpected loss) are what capital is held for.',
      ],
    },
    stretch: {
      say: 'Expected loss is 80,000: 2% × 10 million × 40%.',
      answer: [
        'Expected loss = 2% × 10 million × 40% = 80,000 (over the period the PD covers, usually a year).',
        'It is an average across many similar loans. This one loan will most likely lose nothing, or about 4 million (10 million × 40%) if it defaults.',
        'It does not predict which borrower defaults, or when.',
        'It does not show bad years: defaults that happen together in a downturn. That is unexpected loss.',
      ],
    },
  },
  asset: {
    technical: {
      say: 'Diversification cuts the risk of any one holding. Tracking error measures how far a fund strays from its benchmark. Even an index fund strays, because of costs and how it copies the index.',
      answer: [
        'Diversification: holding things that don’t move together, so one company’s bad news hurts less. It removes company-specific risk, not market risk.',
        'Tracking error: how much the fund’s return differs from the benchmark’s, measured as the standard deviation of that difference.',
        'Why an index fund differs from its index: fees and trading costs; cash it holds that isn’t invested; holding a sample rather than every stock; timing when the index changes; tax on dividends.',
        'An index has no costs; a real fund does. So the fund usually lags by roughly its costs.',
      ],
    },
    stretch: {
      say: 'It needs a 25% gain, because the gain is on a smaller base.',
      answer: [
        'Start at 100. A 20% fall takes it to 80.',
        'To get back to 100 it needs 20 more, on a base of 80: 20 ÷ 80 = 25%.',
        'The point: losses need bigger gains to recover, because the base has shrunk. A 50% fall needs a 100% gain.',
      ],
    },
  },
  audit: {
    technical: {
      say: 'An accrual records a cost when it’s used, not when it’s paid. A cash payment is the money actually leaving the bank.',
      answer: [
        'Accruals accounting: income and costs go in the period they relate to, whether or not cash has moved.',
        'Example: December’s electricity is used in December, but the bill is paid in January. December’s accounts still show the cost, as an accrual (a liability).',
        'When the bill is paid in January, cash goes down and the accrual is cleared. No new cost is recorded.',
        'The opposite: paying in advance, such as a year’s insurance, is a prepayment. It is an asset, used up month by month.',
      ],
    },
    stretch: {
      say: 'Before calculating, I’d ask when the year ends, whether it was paid or just invoiced, and whether the service is used evenly over the 12 months.',
      answer: [
        'When does the financial year end? That decides how many months fall in this year.',
        'Was the 12,000 paid in December, or only invoiced? Paid upfront means a prepayment.',
        'Is the service used evenly each month, or more in some months?',
        'Are there refund or cancellation terms, or a fee that depends on usage?',
        'Then, as an illustration: with a 31 December year end and even use, October to December is 3 of 12 months, so 3,000 is this year’s cost and 9,000 is a prepayment for next year.',
      ],
    },
  },
  deals: {
    technical: {
      say: 'Reported earnings are the official figure. Recurring earnings strip out one-offs. Cash flow is the money the business actually generates. Buyers pay for the recurring figure, and check it turns into cash.',
      answer: [
        'Reported earnings: the profit under accounting rules, including one-off items.',
        'Recurring (underlying) earnings: reported earnings without one-offs such as a gain on selling a building, restructuring costs or a legal settlement. That is what the business earns year after year.',
        'Cash flow: cash actually generated, after working capital and investment. Earnings can be high while cash is low.',
        'In a deal, buyers value recurring earnings, and due diligence checks the “quality of earnings”: whether the one-offs are really one-off, and whether profit turns into cash.',
      ],
    },
    stretch: {
      say: 'I’d take the 2 million gain out, value the business on 8 million of EBITDA, and check that it really is one-off.',
      answer: [
        'Underlying EBITDA = 10 − 2 = 8 million.',
        'Apply the multiple to 8, not 10. At, say, 8× EBITDA, leaving the gain in would overvalue the business by 2 × 8 = 16 million.',
        'Check it is truly one-off: a company that has a “one-off” gain every year has a recurring item.',
        'Check the other way too: one-off costs may need adding back.',
      ],
    },
  },
  tax: {
    technical: {
      say: 'Accounting profit follows accounting rules. Taxable profit follows tax rules. Some items are treated differently for good; others just fall in different years.',
      answer: [
        'Accounting profit follows accounting standards. Taxable profit follows tax law. They have different aims, so they don’t always match.',
        'Permanent differences: costs that are never deductible for tax (often fines or some entertaining), or income that is never taxed.',
        'Timing differences: the same item counted in different years, for example tax allowances on equipment at a different rate from accounting depreciation. These reverse over time.',
        'Timing differences create deferred tax in the accounts. Permanent ones don’t.',
      ],
    },
    stretch: {
      say: 'Taxable profit goes up to 110: the 10 isn’t deductible, so it’s added back.',
      answer: [
        'Start with accounting profit: 100.',
        'Add back the non-deductible expense: + 10.',
        'Taxable profit = 110, so tax is higher than accounting profit alone would suggest.',
        'It is a permanent difference: it never reverses, so it creates no deferred tax.',
      ],
    },
  },
};

export const SPOKEN = {
  ibd: {
    technical: "Enterprise value is the value of the whole business, to everyone who funds it, lenders and shareholders. Equity value is just the shareholders’ part, the market value of the shares. To get from equity value to enterprise value, you add debt and subtract cash: if I bought the whole company I’d take on its debt, but I’d also get its cash. So if the shares are worth 80 million, with 30 of debt and 10 of cash, enterprise value is 100. That’s why EV is used with EBITDA, a figure before interest, and equity value with earnings, after interest.",
    stretch: "Equity value is 300, minus 70 of debt, plus 20 of cash: 250 million. That assumes all the cash is spare and none is needed to run the business, that 70 million is all the debt, with no preference shares, minority interests or pension deficit, and that the debt is worth its face value. If any of those don’t hold, equity value comes down.",
  },
  markets: {
    technical: "A fixed-rate bond pays coupons that don’t change. If market yields rise, new bonds pay more, so nobody will pay full price for the old one. Its price falls until its yield matches the market. Mathematically, the price is the present value of its cash flows, and a higher discount rate means a lower present value. Longer bonds fall more, because more of their cash comes later. That sensitivity is duration.",
    stretch: "Roughly a 5% fall in price: modified duration of 5 times a 1 percentage point rise in yield. It’s an approximation, because it treats the price–yield relationship as a straight line. In reality it’s curved, convexity, so for a normal bond the actual fall would be a bit less than 5%, and the estimate gets worse the bigger the move.",
  },
  corporate: {
    technical: "Profit records a sale when it’s made, but the cash only arrives when the customer pays. Meanwhile the business pays staff and suppliers, buys stock, and may repay loans, which aren’t even in the profit figure. So a profitable business, especially a fast-growing one, can run out of cash before customers pay. That’s a liquidity problem, not a profit problem.",
    stretch: "There’s a 30-day gap: the business pays suppliers after 30 days but waits 60 days for its customers, so it has to fund 30 days of payments itself. To put a number on it I’d need annual sales and cost of sales, to turn days into pounds, how much stock it holds, how fast it’s growing, and whether it’s seasonal. Stock makes the gap longer, and growth makes it bigger.",
  },
  risk: {
    technical: "Expected loss is the average loss you’d expect on a loan. It’s probability of default, the chance the borrower defaults, usually over a year, times exposure at default, what’s owed when they default, times loss given default, the share you lose after recoveries. Banks use it to price loans and set provisions. It’s an average, so bigger-than-expected losses are what capital covers.",
    stretch: "Expected loss is 2% times 10 million times 40%: 80,000. But that’s an average across many similar loans. This one loan will most likely lose nothing, or about 4 million if it defaults. It doesn’t tell you which borrower defaults or when, and it doesn’t capture a bad year when lots of defaults happen together.",
  },
  asset: {
    technical: "Diversification means holding things that don’t move together, so one company’s bad news hurts less. It removes company-specific risk, but not market risk. Tracking error measures how much a fund’s returns differ from its benchmark’s. Even an index fund differs, because the index has no costs and the fund does: fees, trading costs, uninvested cash, holding a sample of stocks rather than all of them, and timing when the index changes.",
    stretch: "It needs a 25% gain. If 100 falls 20% it’s at 80, and getting back to 100 means gaining 20 on a base of 80, which is 25%. Losses need bigger gains to recover because the base has shrunk. A 50% fall needs a 100% gain.",
  },
  audit: {
    technical: "An accrual records a cost in the period it’s used, whether or not it’s been paid. A cash payment is the money actually leaving the bank. For example, if December’s electricity is paid in January, December’s accounts still show the cost, as an accrual. When it’s paid in January, cash goes down and the accrual is cleared, with no new cost. Paying in advance, like a year’s insurance, is the opposite: a prepayment.",
    stretch: "Before calculating I’d ask when the year ends, whether the 12,000 was paid or only invoiced, whether the service is used evenly each month, and whether there are refund terms. If the year ends on 31 December and use is even, October to December is 3 of the 12 months, so 3,000 is this year’s cost and 9,000 is a prepayment for next year.",
  },
  deals: {
    technical: "Reported earnings are the official profit, including one-offs. Recurring earnings strip those out, things like a gain on selling a building or restructuring costs, to show what the business earns year after year. Cash flow is the cash it actually generates after working capital and investment. In a deal, buyers pay for recurring earnings and check that profit actually turns into cash. That’s quality of earnings.",
    stretch: "I’d take the 2 million gain out and value the business on underlying EBITDA of 8 million, not 10. At, say, 8 times EBITDA, leaving it in would overvalue the business by 16 million. I’d also check it really is one-off, because a ‘one-off’ every year is recurring, and look for one-off costs that should be added back.",
  },
  tax: {
    technical: "Accounting profit follows accounting standards. Taxable profit follows tax law. They don’t always match. Some differences are permanent: costs that are never deductible, like fines, or income that’s never taxed. Others are timing differences: the same item counted in different years, like tax allowances on equipment versus accounting depreciation. Timing differences reverse, and that’s what creates deferred tax.",
    stretch: "The non-deductible expense is added back, so taxable profit is 100 plus 10: 110. Tax is higher than the accounting profit alone would suggest. It’s a permanent difference, so it never reverses and creates no deferred tax.",
  },
};

// technicalAnswer('ibd', 'technical' | 'stretch') →
// { concept:{label,text}, breakdown:{label,points[]}, answer:{label,text,note}, star:false, showCv:false }
export function technicalAnswer(route, which = 'technical') {
  const r = TECHNICAL_ANSWERS[route]?.[which];
  if (!r) return null;
  return {
    concept: { label: 'The concept', text: r.say },
    breakdown: { label: 'The breakdown', points: [...r.answer] },
    answer: { label: 'A way to answer it', text: SPOKEN[route][which], note: 'One way to say it. Learn the idea, then put it in your own words.' },
    star: false, showCv: false,
  };
}
