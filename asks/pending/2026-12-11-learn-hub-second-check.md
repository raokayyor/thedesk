You are a senior UK banker who interviews graduates, and a sharp editor. British English.

Below are model interview answers and follow-up answers for UK students. They must be (a) correct and (b) sound like a sharp student talking in an interview, not a textbook or a robot.

For EACH item, only report problems. Return JSON only:
{"problems":[{"id":"…","type":"error"|"robotic"|"unclear","quote":"exact words","fix":"your replacement for those words, same length or shorter","why":"one line"}]}
If an item is fine, leave it out. Be strict on errors, strict on robotic phrasing, but do not nitpick style that is natural speech.

## ib-0:0 Q: Walk me from enterprise value to equity value.
A: Start with enterprise value and take off net debt, so debt minus cash. Then take off anything else that ranks ahead of shareholders, like leases, pension deficits, preference shares and minority interests. If the company owns stakes in other businesses, add those back. What’s left is equity value.
  F0 Q: Why do you take off minority interests?
  F0 A: EV includes all of any subsidiary you consolidate, but part of it belongs to other shareholders, so that part comes off.
  F1 Q: Where do pension deficits come in?
  F1 A: A deficit is money the company owes its pension scheme, so it works like debt. It comes off before you get to shareholders, usually after tax.
  F2 Q: And if the company owns a stake in another business?
  F2 A: Then you add it back. EV is usually built on the core business’s profit, so a stake it doesn’t consolidate isn’t in there, but it still belongs to shareholders.
## ib-0:1 Q: Why do you take cash off when you calculate enterprise value?
A: Because if you buy the whole business you get its cash as well, so the cash effectively cuts the price you’re really paying. EV is meant to value the operating business, not cash sitting on the balance sheet.
  F0 Q: What about cash the business needs to run day to day?
  F0 A: Some analysts leave a minimum level of operating cash in and only take off the excess.
  F1 Q: Does all cash come off?
  F1 A: Not always. Cash that’s trapped abroad or tied up as a deposit can’t really be used, so some people only take off the cash that’s genuinely spare.
  F2 Q: Is it the same for a buyer?
  F2 A: Broadly, yes. If you buy the company you get its cash, so it lowers what you’re really paying. That’s why buyers look at EV, not just the share price.
## ib-0:2 Q: Which multiples use enterprise value and which use equity value?
A: Enterprise value goes with numbers that belong to all funders, before interest: revenue, EBITDA, EBIT. Equity value goes with numbers after interest that belong to shareholders, like net income, so P/E. The top and bottom of the multiple have to match.
  F0 Q: Why not EV over net income?
  F0 A: Net income is after lenders have been paid interest, so it belongs only to shareholders. EV includes lenders’ claims, so the two don’t match.
  F1 Q: Where does EV/revenue fit?
  F1 A: It’s an EV multiple, because revenue belongs to the whole business. It’s handy for companies that don’t make a profit yet.
  F2 Q: What about price to book?
  F2 A: That’s equity over equity: the share price against the book value of shareholders’ equity. You see it a lot for banks.
## ib-0:3 Q: A company raises £100m of debt and keeps it as cash. What happens to EV and equity value?
A: Neither changes. Debt goes up by £100m but so does cash, so net debt is the same. Enterprise value stays the same and so does equity value.
  F0 Q: What if they spend the £100m buying back shares?
  F0 A: Cash falls back, so net debt rises by £100m. EV stays the same and equity value falls by £100m.
  F1 Q: And if they used the £100m to buy another company?
  F1 A: Then net debt goes up by £100m, but EV goes up too, because you’ve added a business. Whether equity value goes up depends on whether they paid a fair price.
  F2 Q: Does the share price change?
  F2 A: Not in theory, because shareholders are no better or worse off. In practice the market might react to what it thinks the money’s for.
## ib-0:4 Q: Can equity value be higher than enterprise value?
A: Yes. If a company has more cash than debt, so it has net cash, equity value is higher than enterprise value. You see it in cash-rich tech companies.
  F0 Q: Can enterprise value be negative?
  F0 A: Yes, if net cash is bigger than the market value of the equity. It’s rare, and usually means the market doubts the business.
  F1 Q: So what’s a negative EV telling you?
  F1 A: That the market values the business at less than its spare cash. Either it expects the company to burn through that cash, or it doesn’t think the cash is really available to shareholders.
  F2 Q: Would you use EV/EBITDA for a company with loads of net cash?
  F2 A: You can, but the multiple can look tiny. I’d check P/E as well, because the cash is a big part of what shareholders own.
## ib-1:0 Q: Walk me through a DCF.
A: I’d forecast the company’s unlevered free cash flow for five to ten years: that’s operating profit after tax, plus depreciation, minus capex and the change in working capital. Then I’d work out a terminal value for everything after that, using a perpetuity growth rate or an exit multiple. I discount each year’s cash flow and the terminal value back to today at WACC, and add them up to get enterprise value. To get to equity value, I take off net debt and other claims like minority interests, then divide by fully diluted shares for a value per share.
  F0 Q: What drives the answer most?
  F0 A: The discount rate and the terminal value assumptions. Small changes in either move the value a lot.
  F1 Q: Why five to ten years?
  F1 A: Long enough to get the business to a steady state, short enough that the forecast still means something. A fast-growing company needs the longer end.
  F2 Q: How would you check your answer?
  F2 A: Against trading comps and recent deals. And I’d look at what exit multiple my terminal value implies. If it’s way off what similar companies trade on, something’s wrong.
## ib-1:1 Q: Why do you use unlevered free cash flow?
A: Unlevered free cash flow is cash before interest, so it’s available to everyone who funds the business, lenders and shareholders. That matches WACC, which blends both their costs, and gives you enterprise value.
  F0 Q: When would you use levered cash flow instead?
  F0 A: In a levered DCF: take off interest and debt repayments, discount at the cost of equity, and you get equity value directly.
  F1 Q: So what discount rate goes with levered cash flow?
  F1 A: The cost of equity, because levered cash flow is what’s left for shareholders after lenders are paid. It gives you equity value directly, not enterprise value.
  F2 Q: Why does that make companies easier to compare?
  F2 A: Because it’s before interest, so two businesses with different amounts of debt are judged on how well they run, not how they’re financed.
## ib-1:2 Q: How do you get from EBIT to unlevered free cash flow?
A: Take EBIT and take off tax at the company’s tax rate, so EBIT times one minus the tax rate. Add back depreciation and amortisation, because they aren’t cash. Take off capex, and take off any increase in working capital.
  F0 Q: Why does an increase in working capital reduce cash?
  F0 A: More money is tied up in stock or in customers who haven’t paid yet, so less is in the bank.
  F1 Q: What’s EBIT after tax called?
  F1 A: NOPAT, net operating profit after tax. Some people say EBIAT. Same idea.
  F2 Q: Why take off capex but add back depreciation?
  F2 A: Depreciation is the accounting cost spread over years, not cash going out. Capex is the cash actually spent this year, so that’s what comes off.
## ib-1:3 Q: What are the two ways to work out terminal value?
A: Perpetuity growth: take the final year’s cash flow, grow it by a long-run rate, and divide by WACC minus that growth rate. Or the exit multiple: final-year EBITDA times an EV/EBITDA multiple from comparable companies. I’d work out both and use each to check the other.
  F0 Q: What growth rate would you use?
  F0 A: At or below long-run growth in the economy, roughly 2 to 3%.
  F1 Q: Which cash flow goes in the perpetuity formula?
  F1 A: The final year’s unlevered free cash flow, grown by one year. And the answer is a value at the end of the forecast, so you still discount it back.
  F2 Q: Where does the exit multiple come from?
  F2 A: Usually what similar listed companies trade on today, sometimes backed up by recent deals. Today’s multiples might be high or low, so it’s worth testing a range.
## ib-1:4 Q: When would you not use a DCF?
A: When the cash flows are too hard to forecast or negative for years, like an early-stage company. And for banks and insurers, because debt is part of what they sell, so free cash flow doesn’t mean much. There you’d use comparable companies, or for banks a dividend discount model or price to book.
  F0 Q: Why doesn’t a normal DCF work for a bank?
  F0 A: For a bank, debt and deposits are raw material, not just funding, so you can’t separate operating cash flow from financing.
  F1 Q: What about a mining company?
  F1 A: A mine has a limited life, so you wouldn’t assume it runs forever. You’d value the cash flows over the life of the mine instead, often called a NAV.
  F2 Q: And a start-up that’s losing money?
  F2 A: You could still do a DCF, but almost all the value would sit in the terminal value, so it’s close to guesswork. Most people lean on revenue multiples or recent funding rounds.
## ib-2:0 Q: Walk me through how you calculate WACC.
A: Work out the cost of equity, usually with CAPM: the risk-free rate plus beta times the equity risk premium. Work out the cost of debt, what it would cost to borrow today, not the old coupon, and take the tax saving off, so cost of debt times one minus the tax rate. Then weight each by its share of the total funding at market values and add them together.
  F0 Q: Where does the risk-free rate come from?
  F0 A: Usually the yield on a long-dated government bond: for a UK company, a 10-year gilt.
  F1 Q: What goes into the cost of debt?
  F1 A: What the company would pay to borrow today, from the yield on its bonds or its credit rating, not the coupon on old debt.
  F2 Q: Book or market values for the weights?
  F2 A: Market values, ideally the company’s target mix, because WACC is about what investors want today, not what was raised years ago.
## ib-2:1 Q: Why do you use the after-tax cost of debt?
A: Interest is tax-deductible, so every pound of interest cuts the tax bill. The real cost of debt is the interest rate times one minus the tax rate.
  F0 Q: Is the tax saving always worth the full rate?
  F0 A: Only if the company makes enough taxable profit to use it. A loss-maker gets little benefit.
  F1 Q: Why not put the tax saving in the cash flows instead?
  F1 A: Because unlevered cash flow is worked out as if there’s no debt. So the tax benefit of debt has to go somewhere, and it goes into WACC through the after-tax cost of debt.
  F2 Q: Does every company get the full saving?
  F2 A: Only if it makes enough profit to use the deduction. A loss-making company doesn’t get it straight away, so the saving is worth less.
## ib-2:2 Q: Why is equity more expensive than debt?
A: Shareholders are paid last. Lenders get fixed interest and rank first if things go wrong; shareholders get whatever’s left, with no guaranteed return. More risk means they want a higher return. Interest is also tax-deductible, which makes debt cheaper still.
  F0 Q: So why not fund everything with debt?
  F0 A: Too much debt raises the risk of financial distress, so lenders charge more and shareholders want more too.
  F1 Q: Isn’t equity free? You don’t have to pay dividends.
  F1 A: No. Shareholders still expect a return, through dividends or the share price going up. If they don’t get it, they sell, and raising money gets harder.
  F2 Q: How would you actually work out the cost of equity?
  F2 A: Usually CAPM: the risk-free rate, plus beta times the equity risk premium, which is the extra return investors want for holding shares instead of gilts.
## ib-2:3 Q: If a company takes on more debt, what happens to its WACC?
A: At first WACC usually falls. Debt is cheaper than equity and the interest is tax-deductible. The cost of equity does go up as soon as you add debt, because shareholders are taking more risk, but to begin with the cheaper debt wins. Past a point, the risk of financial distress takes over, the cost of both debt and equity climbs, and WACC rises again. The lowest point is the optimal capital structure.
  F0 Q: Why does the cost of equity rise with more debt?
  F0 A: Shareholders are paid after lenders, so more debt makes their returns more volatile. Beta goes up when you relever.
  F1 Q: Why is debt cheaper than equity in the first place?
  F1 A: Lenders get paid first and often have security over assets, so they take less risk and accept a lower return. And interest is tax-deductible, which dividends aren’t.
  F2 Q: In a DCF, do you use today’s capital structure or a target one?
  F2 A: Usually a target, long-run mix, often based on peers, because you’re valuing the business over many years, not just today.
## ib-2:4 Q: How would you find beta for a private company?
A: Take the betas of similar listed companies. Unlever each one to strip out the effect of its debt, take the median, then relever that at the private company’s own target capital structure. Then use it in CAPM.
  F0 Q: What’s the relevering formula?
  F0 A: Levered beta = unlevered beta × (1 + (1 − tax rate) × debt/equity).
  F1 Q: How do you pick the comparable companies?
  F1 A: Listed companies doing the same thing in a similar market, ideally a similar size. Pure plays are best, so a peer isn’t half something else.
  F2 Q: Why unlever and relever? Why not just average them?
  F2 A: Because each peer’s beta includes the effect of its own debt. You strip that out to get the business risk on its own, then put back the debt your company actually has.
## ib-2:5 Q: Do you weight WACC by book values or market values?
A: Market values, ideally the company’s target long-term mix, because WACC is about the return investors want today. Book values are accounting history, not what investors would pay today.
  F0 Q: What if the company’s debt doesn’t trade?
  F0 A: Use the book value of debt as a stand-in. It’s usually close to market value unless rates or credit quality have moved a lot.
  F1 Q: Why the target mix, not today’s?
  F1 A: Because the DCF values cash flows over many years. If the company’s halfway through paying down debt, today’s mix won’t last.
  F2 Q: Is the market value of debt very different from book?
  F2 A: Often not by much, unless rates or the company’s credit have moved a lot since it borrowed. That’s why people often use book value for debt as a shortcut.
## core-0:0 Q: Why is terminal value such a big part of a DCF?
A: Because it covers every year after the forecast, which is most of the company’s life. It’s often more than half of the total value, sometimes 70% or more, so the growth rate or exit multiple behind it matters more than anything else.
  F0 Q: How would you make a DCF rely on it less?
  F0 A: Forecast for longer, until growth and margins settle, so less value sits in the terminal year.
  F1 Q: So what moves the value most?
  F1 A: Small changes in the growth rate or WACC. Because the terminal value is so big, half a percent either way can move the whole valuation a lot. That’s why you show a sensitivity table.
  F2 Q: Is 70% a red flag?
  F2 A: Not on its own. For a growing company it’s normal. But if it’s 90%, most of your answer depends on what happens after year five, and I’d say that clearly.
## core-0:1 Q: Perpetuity growth or exit multiple: which is better?
A: Neither on its own. Perpetuity growth rests on the company’s own cash flows; the exit multiple ties the value to what the market pays for similar companies. I’d calculate both and check the multiple the growth method implies, and the growth rate the multiple implies.
  F0 Q: Which do bankers tend to show?
  F0 A: Often the exit multiple, because clients think in multiples, with perpetuity growth as the check.
  F1 Q: How would you check the growth rate behind an exit multiple?
  F1 A: Work backwards: take the terminal value from the multiple and ask what growth rate it implies. If it says 6% a year forever, the multiple’s too high.
  F2 Q: When would the two give very different answers?
  F2 A: When the market’s paying a lot more or less than the cash flows justify, in a boom or a slump. That gap’s worth explaining, not hiding.
## core-0:2 Q: What growth rate would you use for terminal value?
A: At or below long-run growth in the economy, usually around 2 to 3% for a UK business, roughly inflation plus a little real growth. No company can grow faster than the economy forever, or it would end up bigger than the economy. For a declining business it can be zero or even negative.
  F0 Q: Would you ever use a negative growth rate?
  F0 A: Yes, for a business in long-term decline, like print media.
  F1 Q: Could it be higher than 3%?
  F1 A: For a business in a fast-growing economy, maybe a little. But it should never be above long-run growth in the economy it sells into, and I’d keep it below the risk-free rate too.
  F2 Q: What do people actually use?
  F2 A: Long-run inflation plus a little real growth. For a UK business that usually lands around 2%.
## core-0:3 Q: What happens to terminal value if WACC goes up by 1%?
A: It falls, and often by a lot. In the perpetuity formula you divide by WACC minus growth, so a higher WACC makes that gap bigger and the terminal value smaller. Then you discount it back at the higher rate too, so the value today falls further. With an exit multiple, the terminal value itself doesn’t change, but its value today still falls.
  F0 Q: And if the growth rate rises by 1%?
  F0 A: Terminal value rises, because the gap between WACC and growth narrows.
  F1 Q: Does it matter which method you used?
  F1 A: Yes. With an exit multiple the terminal value itself doesn’t change, it’s just discounted more. With perpetuity growth it’s hit twice: a smaller terminal value and heavier discounting.
  F2 Q: Why is it so sensitive?
  F2 A: Because you’re dividing by WACC minus growth, which is a small number. Go from 9% minus 2% to 10% minus 2%, and you’re dividing by 8 instead of 7. That’s about 12% less before you’ve even discounted it.
## core-0:4 Q: Do you discount terminal value?
A: Yes. Terminal value is what the business is worth at the end of the forecast, say year five, so you discount it back to today at the same WACC as the cash flows.
  F0 Q: Same discount factor as the final-year cash flow?
  F0 A: Broadly yes, because it’s valued at the end of the forecast. Mid-year conventions can shift it slightly, so be consistent.
  F1 Q: Does that apply to the exit multiple method too?
  F1 A: Yes. Either way the terminal value is a value at the end of the forecast, so it’s discounted back the same way.
  F2 Q: What if you’re using levered cash flow?
  F2 A: Then you discount everything, terminal value included, at the cost of equity instead of WACC.
## ib-3:0 Q: Walk me through the three financial statements.
A: The income statement runs from revenue down to net income over a period. The balance sheet shows assets, liabilities and equity at one date, and assets always equal liabilities plus equity. The cash flow statement shows how cash changed, split into operating, investing and financing; the operating part starts from net income and adjusts for non-cash items and working capital. Net income links them: it starts the cash flow statement and adds to retained earnings.
  F0 Q: What links the cash flow statement back to the balance sheet?
  F0 A: Working capital changes, capex and PP&E, debt raised or repaid, dividends, and closing cash.
  F1 Q: What are the three parts of the cash flow statement?
  F1 A: Operating, investing and financing. Operating is cash from running the business, investing is mostly capex, and financing is borrowing, repaying and dividends.
  F2 Q: Why can a profitable company run out of cash?
  F2 A: Profit counts sales when they’re made, not when the cash arrives. If customers pay slowly or stock piles up, the cash isn’t there to pay the bills.
## ib-3:1 Q: How do the three statements link?
A: Net income from the income statement is the first line of the cash flow statement, and it adds to retained earnings on the balance sheet, less any dividends. The cash flow statement’s closing cash is the cash on the balance sheet. Depreciation, capex and working capital changes also move balance sheet lines.
  F0 Q: Where do dividends show up?
  F0 A: In the financing section of the cash flow statement, and they reduce retained earnings. They’re not an expense on the income statement.
  F1 Q: Where does capex go?
  F1 A: It’s cash out under investing on the cash flow statement, and it adds to PP&E on the balance sheet. Then it comes through the income statement over time as depreciation.
  F2 Q: And raising debt?
  F2 A: Cash in under financing, and debt goes up on the balance sheet. Later, the interest goes through the income statement.
## ib-3:2 Q: Depreciation goes up by £10 and tax is 20%. Walk me through it.
A: Income statement: operating profit falls by £10, tax falls by £2, so net income falls by £8. Cash flow statement: start £8 lower, add back the £10 of depreciation, so cash is up £2. Balance sheet: cash up £2 and PP&E down £10, so assets fall by £8, and retained earnings fall by £8. It balances.
  F0 Q: What if the depreciation weren’t tax-deductible?
  F0 A: Net income falls £10, you add back £10, so cash doesn’t change. PP&E and retained earnings both fall £10.
  F1 Q: Why does cash go up if profit goes down?
  F1 A: Because depreciation isn’t cash. The only real cash effect is the £2 of tax you save.
  F2 Q: What if tax were 25%?
  F2 A: Net income falls by £7.50, you add back £10, so cash is up £2.50. PP&E is down £10, so assets fall £7.50, and retained earnings fall £7.50. Still balances.
## ib-3:3 Q: If you could only look at one statement, which would you pick?
A: I’d pick the cash flow statement. Cash is much harder to dress up than profit, and it shows whether the business actually generates money, which is what keeps it alive. Some people pick the balance sheet, because with two of them you can rebuild a lot, but either way you need a reason.
  F0 Q: What can the cash flow statement hide?
  F0 A: Timing: delaying payments to suppliers or selling receivables can flatter operating cash flow for a while.
  F1 Q: Why not the income statement?
  F1 A: Because profit can look healthy while the business runs out of cash. Plenty of companies have gone bust while reporting a profit.
  F2 Q: Give me a reason someone would pick the balance sheet.
  F2 A: It shows what the company owns and owes, so you can see if it’s borrowed too much. And with the start and end balance sheets you can rebuild a lot of the cash flow.
## ib-3:4 Q: A company buys £20 of stock with cash. What changes?
A: Nothing on the income statement yet, because buying stock isn’t a cost until it’s sold. On the cash flow statement, the increase in inventory is a £20 cash outflow in working capital. On the balance sheet, inventory goes up £20 and cash goes down £20, so total assets don’t change.
  F0 Q: And if they bought it on credit?
  F0 A: No cash moves: inventory up £20 and trade payables up £20.
  F1 Q: And when it’s sold for £30?
  F1 A: Revenue £30, cost of sales £20, so £10 of profit before tax. Inventory goes down £20, and cash or money owed by the customer goes up £30.
  F2 Q: Why isn’t buying stock a cost straight away?
  F2 A: Because the cost is matched to the sale. Until it’s sold, it’s still an asset sitting on the balance sheet.
## markets-2:0 Q: Why do bond prices fall when yields rise?
A: Because the coupon is fixed. If new bonds come out paying more, nobody will pay full price for an old bond paying less, so its price falls until its yield matches the market.
  F0 Q: Which bonds move most when yields change?
  F0 A: Long-dated bonds with low coupons: they have the highest duration.
  F1 Q: Can you show me with numbers?
  F1 A: A bond paying £4 a year forever is worth £100 when yields are 4%. If yields go to 5%, it’s worth £4 divided by 0.05, so £80.
  F2 Q: Why do yields rise in the first place?
  F2 A: Usually because markets expect higher interest rates or higher inflation, or investors want more to lend to that borrower.
## markets-2:1 Q: What is a gilt?
A: A gilt is a bond issued by the UK government, through the Debt Management Office. Conventional gilts pay a fixed coupon twice a year and repay their face value at maturity. Index-linked gilts have coupons and repayment that rise with inflation, measured by RPI. Gilt yields are the UK’s benchmark risk-free rate.
  F0 Q: Why are gilt yields used as the risk-free rate?
  F0 A: The UK government is very unlikely to default on sterling debt, since it can raise taxes or create the currency.
  F1 Q: What does an index-linked gilt follow?
  F1 A: UK inflation, measured by RPI. So the coupons and the amount you get back rise with prices.
  F2 Q: Who buys gilts?
  F2 A: Mostly pension funds and insurers, which need long-term safe assets, plus banks and overseas investors. The Bank of England also built up a big holding through quantitative easing.
## markets-2:2 Q: What is duration?
A: Duration tells you how sensitive a bond’s price is to a change in yields: roughly the percentage price change for a 1% move in yields. Longer bonds and lower coupons mean higher duration, so more price risk.
  F0 Q: What’s convexity?
  F0 A: How duration itself changes as yields move. It makes the simple duration estimate less accurate for big moves.
  F1 Q: Is that the same as Macaulay duration?
  F1 A: Not quite. Macaulay duration is the weighted average time until you get your money back, in years. Modified duration turns that into price sensitivity. They’re close, which is why people mix them up.
  F2 Q: Why do longer bonds have higher duration?
  F2 A: Because more of the cash comes later, and later cash is hit harder when you discount at a higher rate.
## markets-2:3 Q: What is the yield curve, and what does an inverted one tell you?
A: The yield curve plots yields against maturity. Normally it slopes up, because lenders want more to lock money away for longer. When it inverts, with short yields above long ones, markets usually expect the central bank to cut rates because growth is slowing. It has often come before recessions, but it isn’t a guarantee.
  F0 Q: What would steepen the curve?
  F0 A: Expected rate cuts at the short end, or worries about inflation or government borrowing pushing long yields up.
  F1 Q: Why might an inversion not mean a recession this time?
  F1 A: The curve can be distorted, by central bank buying or heavy pension fund demand for long bonds. So it’s a warning sign, not a forecast.
  F2 Q: Which part of the curve does the Bank of England control?
  F2 A: The short end, through Bank Rate. Longer yields are set by the market, based on growth, inflation and how much the government borrows.
## markets-2:4 Q: What moves gilt yields?
A: Mostly where markets expect Bank Rate to go, and inflation. Then how much the government needs to borrow, and how confident investors are in its plans. Global yields matter too: gilts often move with US Treasuries.
  F0 Q: What happened to gilts in autumn 2022?
  F0 A: The mini-budget’s unfunded tax cuts caused a sharp sell-off in gilts, and the Bank of England stepped in to buy long-dated gilts to calm the market.
  F1 Q: Is it different at the short and long end?
  F1 A: Yes. Short gilts follow where Bank Rate is expected to go. Long gilts care more about inflation, government borrowing and demand from pension funds.
  F2 Q: What’s quantitative tightening done?
  F2 A: The Bank of England has been shrinking the gilts it bought, including selling some. More supply for the market to absorb can push yields up.
## core-1:0 Q: Why do people use EBITDA?
A: EBITDA shows profit from running the business before interest, tax, depreciation and amortisation. Taking those out lets you compare companies with different debt, different tax positions and different asset bases, and it’s the base for EV/EBITDA multiples.
  F0 Q: When does EBITDA mislead?
  F0 A: For capital-heavy or fast-growing businesses, because it ignores capex and working capital.
  F1 Q: Why does it pair with EV?
  F1 A: Because both are before interest, so both belong to everyone who funds the business, lenders and shareholders.
  F2 Q: What’s the biggest thing it ignores?
  F2 A: Capex. A business that has to keep buying expensive kit can look great on EBITDA and still have very little cash left.
## core-1:1 Q: Why is EBITDA not the same as cash flow?
A: Because it leaves out real cash. It ignores capex, the cash spent replacing and adding assets; changes in working capital; tax; and interest. A business can have strong EBITDA and still burn cash.
  F0 Q: Which businesses show the biggest gap?
  F0 A: Capital-heavy ones like telecoms and utilities, and fast-growing ones tying up working capital.
  F1 Q: So which number would you use for cash?
  F1 A: Free cash flow: cash from operations minus capex. That’s what’s actually left to pay lenders and shareholders, or to invest.
  F2 Q: Can cash flow ever be higher than EBITDA?
  F2 A: For a while, yes, if working capital shrinks, say customers start paying faster or stock runs down. But that doesn’t last.
## core-1:2 Q: When would you look at EBIT instead of EBITDA?
A: When capex is heavy and differs between companies. There, depreciation reflects real money the business must keep spending, so ignoring it flatters the capital-heavy ones. EBIT keeps that cost in.
  F0 Q: Where would EBITDA still be the better measure?
  F0 A: Where assets differ for accounting reasons, like amortisation from past acquisitions, rather than real reinvestment needs.
  F1 Q: Give me an example.
  F1 A: A telecoms firm with lots of network kit against a software company. Depreciation is a real, ongoing cost for the telecoms firm, so EBIT is the fairer comparison.
  F2 Q: Is depreciation a good guide to capex?
  F2 A: Roughly, for a mature business, because it reflects wear on assets you’ll have to replace. For a growing company, capex is usually well above depreciation.
## core-1:3 Q: What is adjusted EBITDA, and why be careful with it?
A: Adjusted EBITDA adds back costs the company calls one-offs, like restructuring or deal fees. It can give a fairer view of the ongoing business, but companies can stretch what counts as one-off to flatter the number, so check every add-back and whether it keeps coming back.
  F0 Q: Where does this matter most?
  F0 A: In leveraged loans and private equity deals, where debt limits and price are often set on adjusted EBITDA.
  F1 Q: Which add-backs would worry you?
  F1 A: Restructuring costs that turn up every year, or share-based pay being added back. If it’s a cost of running the business, it isn’t a one-off.
  F2 Q: Is adjusted EBITDA an official measure?
  F2 A: No. It isn’t defined under IFRS, so every company can work it out differently. Always check how they got there.
## core-1:4 Q: How did IFRS 16 change EBITDA?
A: Under IFRS 16 most leases go on the balance sheet. The old rent cost is replaced by depreciation on the leased asset and interest on the lease liability, both below EBITDA. So EBITDA went up for companies with lots of leases, like retailers and airlines. When you compare companies, make sure they’re treated the same way, and count lease liabilities in net debt.
  F0 Q: What happens to net debt?
  F0 A: It rises, because lease liabilities count as debt-like, so leverage looks higher.
  F1 Q: Does that change EV/EBITDA?
  F1 A: Not much if you’re consistent: EBITDA goes up, but so does EV, because lease liabilities count as debt. The problem is mixing companies treated differently.
  F2 Q: Is it the same in the US?
  F2 A: No. Under US rules many leases still show as an operating cost above EBITDA, so you need to adjust before comparing a UK company with a US one.
## research-3:0 Q: What does a P/E of 20 mean?
A: Investors are paying £20 for every £1 of the company’s yearly earnings. Put another way, at today’s profit it would take about 20 years of earnings to add up to the price. It’s an earnings yield of 5%.
  F0 Q: Is 20 expensive?
  F0 A: Depends on the sector and growth: high for a utility, cheap for a fast-growing software company.
  F1 Q: Trailing or forward?
  F1 A: Worth asking. Trailing uses last year’s earnings, forward uses next year’s forecast. A growing company looks cheaper on forward earnings.
  F2 Q: What’s the PEG ratio?
  F2 A: The P/E divided by the growth rate. A P/E of 20 with 20% growth is a PEG of 1, which can be better value than a P/E of 12 with no growth at all.
## research-3:1 Q: Why might two companies in the same sector trade on different P/Es?
A: Usually because the market expects one to grow faster, or sees its earnings as steadier and higher quality, or lower risk. Debt matters too, because more debt makes earnings riskier. And sometimes one-offs distort this year’s earnings.
  F0 Q: How would you compare them fairly?
  F0 A: Look at P/E against growth, the PEG ratio, or use EV/EBITDA to remove differences in debt.
  F1 Q: Could accounting make a difference?
  F1 A: Yes. Different depreciation or revenue rules change reported earnings, so the P/Es aren’t comparing like with like.
  F2 Q: What about returns on capital?
  F2 A: A company that needs less investment to grow keeps more of its profit, so the market usually pays a higher multiple for it.
## research-3:2 Q: When would you use EV/EBITDA instead of P/E?
A: When companies have different amounts of debt or different tax and depreciation. P/E is after interest, so it’s distorted by how a company is financed. EV/EBITDA looks at the whole business before financing, so you’re comparing operations. It also still works when earnings are negative but EBITDA is positive.
  F0 Q: When is P/E the better choice?
  F0 A: For banks and insurers, where EBITDA doesn’t mean much, and for stable companies financed in similar ways.
  F1 Q: And if earnings are negative?
  F1 A: Then P/E doesn’t work at all, but EBITDA might still be positive, so EV/EBITDA is the better choice.
  F2 Q: Where can EV/EBITDA mislead?
  F2 A: When capex differs a lot. It ignores depreciation, so it flatters capital-heavy businesses.
## research-3:3 Q: Why can’t you use P/E for a loss-making company?
A: Because with negative earnings the P/E is negative and meaningless. Instead use EV/revenue, or EV/EBITDA if EBITDA is positive, or a forward P/E once the company is expected to make a profit.
  F0 Q: What’s the risk with EV/revenue?
  F0 A: It ignores profitability, so a low-margin business can look cheap. Compare margins alongside it.
  F1 Q: Could you still do a DCF?
  F1 A: Yes, if you can forecast when it turns profitable. But most of the value sits years out, so the answer’s very sensitive.
  F2 Q: Why not just use a negative P/E?
  F2 A: Because it doesn’t rank properly. A bigger loss gives a P/E closer to zero, which would look cheaper, so the number means nothing.
## research-3:4 Q: What is the dividend discount model, and when do you use it?
A: The dividend discount model values a share as today’s value of all the dividends it’s expected to pay, discounted at the cost of equity. It suits mature companies that pay steady dividends, like banks, insurers and utilities.
  F0 Q: Why is it popular for banks?
  F0 A: Bank cash flows are hard to separate from financing, but dividends are clear and tied to capital rules.
  F1 Q: What’s the catch with the formula?
  F1 A: The growth rate has to be below the cost of equity, or the formula breaks. And the answer is very sensitive to that growth rate.
  F2 Q: What if a company doesn’t pay dividends?
  F2 A: Then it isn’t much use. You’d look at its cash flows or earnings instead.
## core-2:0 Q: The Bank of England raises Bank Rate. What happens?
A: Borrowing costs more and saving pays more. Mortgages and loans get dearer, so spending slows and inflation should ease. Gilt yields usually rise, especially short-dated ones, and sterling tends to strengthen. If the market expected the rise, the moves are smaller.
  F0 Q: Why might sterling not rise?
  F0 A: If the rise was already expected, or if markets think it will hurt growth.
  F1 Q: What happens to gilt prices?
  F1 A: They fall, because yields go up. Short-dated gilts usually move most.
  F2 Q: And shares?
  F2 A: Usually down, especially growth companies, because future cash flows are discounted at a higher rate. Banks can be the exception.
## core-2:1 Q: What do higher rates do to banks?
A: Often good for their margins at first, because loan rates go up faster than the rates they pay on deposits. But more borrowers may struggle to repay, so bad debts can rise, and demand for new loans can fall. For investment banks, dearer borrowing usually means fewer deals.
  F0 Q: What about the bonds banks hold?
  F0 A: Their market value falls as yields rise, which can mean losses if the bank has to sell them.
  F1 Q: And investment banking?
  F1 A: Usually tougher. Dearer borrowing means fewer deals and less debt issuance, so advisory and financing fees can fall.
  F2 Q: Why does demand for loans fall?
  F2 A: Because loans and mortgages cost more, so people and companies borrow less.
## core-2:2 Q: What do higher rates do to share prices?
A: They usually pull them down. Future cash flows are discounted at a higher rate, and borrowing costs more, which eats into profits. Companies whose profits are far in the future, like fast-growing tech, are hit hardest.
  F0 Q: Which sectors can do well?
  F0 A: Banks and insurers can benefit from higher yields; housebuilders and heavily indebted companies usually suffer.
  F1 Q: Why does it hit growth companies hardest?
  F1 A: Because most of their cash comes years from now, and the further out the cash, the more a higher discount rate cuts it.
  F2 Q: Do bonds compete with shares?
  F2 A: Yes. If gilts pay 4 or 5% with almost no risk, investors need a better reason to own shares.
## core-2:3 Q: Why raise rates to fight inflation?
A: Dearer borrowing and better returns on savings cool spending and investment. Less demand takes the pressure off prices. It also shows the Bank is serious, which helps stop people expecting high inflation to last.
  F0 Q: Why does it take time?
  F0 A: Many mortgages are fixed, so higher rates only reach households as deals end. The full effect can take a year or two.
  F1 Q: How long does it take?
  F1 A: Usually a year or two to feed through fully, which is why the Bank has to look ahead, not at today’s inflation.
  F2 Q: Does sterling play a part?
  F2 A: It can. Higher rates can draw money into sterling, which makes imports cheaper and helps bring prices down.
## core-2:4 Q: How do higher rates change a DCF valuation?
A: Higher rates push up the risk-free rate, which lifts the cost of equity, and they raise the cost of debt. So WACC goes up, future cash flows are discounted harder, and the value falls, especially through the terminal value.
  F0 Q: Might the forecasts change too?
  F0 A: Yes: higher rates can slow demand and raise interest costs, so cash flow forecasts may come down as well.
  F1 Q: Does interest go into the cash flows?
  F1 A: Not in an unlevered DCF. The main effect is through the discount rate, though dearer debt can squeeze investment and growth.
  F2 Q: Which companies lose most value?
  F2 A: Those whose cash comes furthest out, so young, fast-growing companies, because so much of their value sits in the terminal value.
## core-3:0 Q: What are the main ways to value a company?
A: The main three are trading comparables, what similar listed companies trade at; precedent transactions, what buyers paid for similar companies; and a DCF, the value of the company’s own cash flows. For a private equity buyer you’d add an LBO analysis, to see what they could afford to pay.
  F0 Q: Which would you trust most?
  F0 A: It depends: for a stable business with good forecasts, the DCF; in a sale, precedents show what buyers actually pay.
  F1 Q: What’s the difference between the first two and a DCF?
  F1 A: Comparables and precedents are relative: what others pay. A DCF is intrinsic: what the company’s own cash flows say it’s worth.
  F2 Q: Why do precedents usually come out higher?
  F2 A: Because buyers pay a premium to take control, often 20 to 40% over the share price.
## core-3:1 Q: Which method usually gives the highest value?
A: Usually precedent transactions, because buyers pay a premium to take control of a company, often 20 to 40% above the share price. A DCF can come out highest or lowest depending on the assumptions, and an LBO is usually lowest because it’s capped by the return the buyer needs.
  F0 Q: Why is an LBO often lowest?
  F0 A: The price is limited by how much debt the business can carry and the return the fund needs, often around 20% a year.
  F1 Q: When might a DCF come out highest?
  F1 A: When it’s built on management’s forecasts, which are often optimistic. That’s why you check it against comps.
  F2 Q: Why can a trade buyer pay more than private equity?
  F2 A: Because it can make savings by combining the businesses, and it doesn’t need to hit a fixed return when it sells.
## core-3:2 Q: How do you choose comparable companies?
A: Start with companies in the same sector with a similar business model, then narrow by size, growth, margins and geography. You want companies investors would see as genuine alternatives.
  F0 Q: What if there are only two good comparables?
  F0 A: Widen the search, say to other regions, give the closest ones more weight, or lean more on other methods.
  F1 Q: Do they have to be listed?
  F1 A: For trading comps, yes, because you need a share price, ideally with plenty of trading and analyst forecasts.
  F2 Q: What would you leave out?
  F2 A: Companies with a one-off distorting their numbers, or a big business mostly in another sector, even if they look similar on paper.
## core-3:3 Q: Why might precedent transactions be less useful?
A: Deals happen in different market conditions, so a multiple paid in a boom may not hold today. Few deals are truly similar, each has its own synergies and premium, and for private deals the numbers often aren’t disclosed.
  F0 Q: How would you make them more useful?
  F0 A: Use recent deals, adjust for market conditions, and focus on the closest few rather than averaging everything.
  F1 Q: What’s in a precedent multiple that isn’t in a comp?
  F1 A: The control premium, and any savings the buyer expected to make. That’s why they usually come out higher.
  F2 Q: How far back would you go?
  F2 A: Usually a few years, but you’re trading relevance for numbers. Older deals happened in different markets.
## core-3:4 Q: How would you present the results?
A: On a football field chart: a horizontal bar for each method showing its range of values, stacked one above another, so you can see where they overlap and land on a range for the company.
  F0 Q: What else would you put on it?
  F0 A: For a listed company, the 52-week trading range and analysts’ price targets.
  F1 Q: Would you show EV or share price?
  F1 A: Either, but say which. For a listed company, value per share is easiest to compare with today’s price.
  F2 Q: How would you pick the final range?
  F2 A: Where the methods overlap, leaning towards the ones I trust most for that company, and I’d explain why.
