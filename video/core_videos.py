# The 9 remaining core-concept videos (EV vs equity value is done). Natural pacing; retimed to the voice later.
import sys; sys.path.insert(0, '/home/claude/thedesk/video')
from desk_video import *

V = {}
def vid(slug, title, steps, scenes, script): V[slug] = (Video(slug, title, steps), scenes, script)

vid('dcf', 'DCF valuation', 6, [
  (2.5, 'title', dict(lines=['DCF', 'valuation'], sub='Explained simply.')),
  (6.0, 'bars', dict(n=1, head='£100 next year isn’t worth £100 today.', sub='If you could earn 10% elsewhere, it’s worth about £91 now.', vmax=110, fmt='£{}',
     bars=[('£100 next year', 100, INK, 'abs'), ('Worth today', 91, GREEN, 'abs')], foot='That’s discounting.')),
  (8.0, 'bars', dict(n=2, head='Forecast the cash. Shrink it back to today.', sub='5 years of free cash flow (£m), discounted at 10%.', vmax=30, fmt='{}', top=640,
     bars=[('Year 1', 18, GREEN, 'abs'), ('Year 2', 18, GREEN, 'abs'), ('Year 3', 18, GREEN, 'abs'), ('Year 4', 18, GREEN, 'abs'), ('Year 5', 17, GREEN, 'abs')],
     foot='Later cash shrinks more: 28 in year 5 is worth 17 today.')),
  (7.0, 'bars', dict(n=3, head='Add the years after the forecast.', sub='That’s the terminal value: usually most of the total.', vmax=330, fmt='£{}m',
     bars=[('5 years of cash', 90, GREEN, 'abs'), ('Terminal value', 222, ORANGE, 'add'), ('Business value', 311, INK, 'total')], foot='Then take off debt, add cash: equity value.')),
  (6.0, 'points', dict(n=4, head='Why it matters', items=[('big', 'A DCF values a business on its own cash, not on what the market thinks today.'), ('accent', 'It’s only as good as two things:'), ('small', 'the forecast, and the discount rate (usually the WACC).')])),
  (6.0, 'question', dict(n=5, q='What drives most of a DCF’s value?', a='The terminal value, often 60–80% of it.', why='So a small change in long-term growth or the discount rate moves the answer a lot.')),
  (6.0, 'say', dict(n=6, say='A DCF values a business as today’s value of the cash it will make in future. I forecast the cash flows, add a terminal value, and discount it all back at the WACC.', then='Then: “The terminal value usually drives most of it.”')),
  (3.0, 'end', {}),
], """DCF valuation, explained simply.
A hundred pounds next year isn't worth a hundred pounds today. If you could earn ten percent elsewhere, it's worth about ninety-one pounds now. That's discounting.
A DCF does that for a whole business. Forecast five years of cash flow, then shrink each year back to today. Later cash shrinks more: twenty-eight million in year five is worth about seventeen million today.
Then add the value of all the years after the forecast. That's the terminal value, and it's usually most of the total. Take off debt and add cash, and you've got the equity value.
Why it matters: a DCF values a business on its own cash, not on what the market thinks today. But it's only as good as the forecast and the discount rate.
The follow-up they'll ask: what drives most of a DCF's value? The terminal value, often sixty to eighty percent of it.
In the interview, say: a DCF values a business as today's value of the cash it will make in future. I forecast the cash flows, add a terminal value, and discount it all back at the WACC.
Now say it out loud on The Desk.""")

vid('bonds-rates', 'Why bond prices fall when rates rise', 6, [
  (2.5, 'title', dict(lines=['Why bond prices', 'fall when', 'rates rise'], sub='Explained simply.')),
  (6.0, 'points', dict(n=1, head='Your bond pays a fixed 3%.', items=[('big', '£100 bond. £3 a year, every year, for 10 years.'), ('accent', 'Then rates rise. New bonds pay 4%.'), ('small', 'Who wants your £3 when they can get £4?')])),
  (6.5, 'bars', dict(n=2, head='So your bond’s price falls.', sub='Until £3 a year plus the £100 back is a 4% return.', vmax=110, fmt='£{}', bars=[('Before', 100, INK, 'abs'), ('After rates rise', 92, ORANGE, 'abs')], foot='Rates up, price down. Always.')),
  (6.0, 'compare', dict(n=3, head='Longer bonds fall more.', cards=[('2-year bond', '−2%', 'Rates 3% → 4%: only two years stuck at the old rate.'), ('30-year bond', '−17%', 'Rates 3% → 4%: thirty years stuck at the old rate.')])),
  (6.0, 'question', dict(n=4, q='If gilt yields rise, what happens to a pension fund holding long gilts?', a='Their value falls, and long ones fall most.', why='That sensitivity is called duration: the longer the bond, the bigger the move.')),
  (6.0, 'say', dict(n=5, say='A bond’s coupons are fixed. When rates rise, new bonds pay more, so the old bond’s price has to fall until its yield matches the market.', then='Then: “Longer bonds move more: that’s duration.”')),
  (3.0, 'end', {}),
], """Why bond prices fall when rates rise.
Your bond pays a fixed three percent: three pounds a year on a hundred-pound bond, for ten years. Then rates rise, and new bonds pay four percent. Who wants your three pounds when they can get four?
So your bond's price falls, to about ninety-two pounds, until three pounds a year plus the hundred back gives a four percent return. Rates up, price down.
And longer bonds fall more. A two-year bond is only stuck at the old rate for two years. A thirty-year bond is stuck for thirty.
The follow-up they'll ask: if gilt yields rise, what happens to a pension fund holding long gilts? Their value falls, and long ones fall most. That's duration.
In the interview, say: a bond's coupons are fixed. When rates rise, new bonds pay more, so the old bond's price has to fall until its yield matches the market.
Now say it out loud on The Desk.""")

vid('wacc', 'WACC', 6, [
  (2.5, 'title', dict(lines=['WACC'], sub='Weighted average cost of capital. Explained simply.')),
  (6.0, 'points', dict(n=1, head='A company is funded two ways.', items=[('label', 'SHAREHOLDERS'), ('big', 'Want about 10%: they’re paid last, so they take more risk.'), ('label', 'LENDERS'), ('big', 'Want about 5% after tax: they’re paid first, and interest cuts the tax bill.')])),
  (7.0, 'bars', dict(n=2, head='Blend them by how much each funds.', sub='60% equity at 10%, 40% debt at 5%.', vmax=10, fmt='{}%',
     bars=[('Equity 60% × 10%', 6, INK, 'abs'), ('+ Debt 40% × 5%', 2, ORANGE, 'add'), ('= WACC', 8, GREEN, 'total')], foot='WACC = 8%')),
  (6.0, 'points', dict(n=3, head='What it’s used for', items=[('big', 'It’s the discount rate in a DCF.'), ('accent', 'And it’s the hurdle:'), ('small', 'a project has to earn more than the WACC to create value.')])),
  (6.0, 'question', dict(n=4, q='Debt is cheaper. So why not borrow more?', a='More debt makes the company riskier.', why='Lenders and shareholders then both want more, so the WACC stops falling and starts rising.')),
  (6.0, 'say', dict(n=5, say='WACC is the blended return that lenders and shareholders expect, weighted by how much each funds the business. It’s the discount rate in a DCF.', then='Then give the numbers: 60% × 10% + 40% × 5% = 8%.')),
  (3.0, 'end', {}),
], """WACC, explained simply.
A company is funded two ways. Shareholders want about ten percent, because they're paid last and take more risk. Lenders want about five percent after tax, because they're paid first, and interest cuts the tax bill.
Blend them by how much each funds. Sixty percent equity at ten percent, plus forty percent debt at five percent, gives a WACC of eight percent.
It's the discount rate in a DCF, and it's the hurdle: a project has to earn more than the WACC to create value.
The follow-up they'll ask: debt is cheaper, so why not borrow more? Because more debt makes the company riskier, so lenders and shareholders both want more, and the WACC starts rising.
In the interview, say: WACC is the blended return that lenders and shareholders expect, weighted by how much each funds the business.
Now say it out loud on The Desk.""")

vid('terminal-value', 'Terminal value', 6, [
  (2.5, 'title', dict(lines=['Terminal', 'value'], sub='Explained simply.')),
  (6.0, 'points', dict(n=1, head='A DCF forecasts about 5 years.', items=[('big', 'But the business doesn’t stop after year 5.'), ('accent', 'Terminal value is every year after that, in one number.')])),
  (6.5, 'bars', dict(n=2, head='It’s usually most of the value.', sub='Same DCF as before (£m).', vmax=330, fmt='£{}m', bars=[('5 years of cash', 90, GREEN, 'abs'), ('Terminal value', 222, ORANGE, 'add'), ('Total', 311, INK, 'total')], foot='Here: 71% of the total.')),
  (7.0, 'compare', dict(n=3, head='Two ways to work it out', cards=[('Perpetuity growth', 'Grow forever', 'Final year’s cash × (1 + growth) ÷ (WACC − growth). Growth: around 2%.'), ('Exit multiple', 'Sell it', 'Final year’s EBITDA × what similar companies trade at, say 8×.')])),
  (6.0, 'question', dict(n=4, q='Why can’t you use 5% growth forever?', a='Nothing grows faster than the economy forever.', why='So long-term growth sits around inflation or GDP: about 2%.')),
  (6.0, 'say', dict(n=5, say='Terminal value captures all the years after the forecast. It’s usually most of a DCF, so its growth rate or exit multiple matters more than anything else.', then='Then: “I’d check it both ways: growth and exit multiple.”')),
  (3.0, 'end', {}),
], """Terminal value, explained simply.
A DCF forecasts about five years. But the business doesn't stop after year five. Terminal value is every year after that, squeezed into one number.
It's usually most of the value. In our example, ninety million from five years of cash, plus two hundred and twenty-two million of terminal value: seventy-one percent of the total.
There are two ways to work it out. Perpetuity growth: assume the cash grows at about two percent forever. Or an exit multiple: final-year EBITDA times what similar companies trade at.
The follow-up they'll ask: why can't you use five percent growth forever? Because nothing grows faster than the economy forever.
In the interview, say: terminal value captures all the years after the forecast. It's usually most of a DCF, so its assumptions matter more than anything else.
Now say it out loud on The Desk.""")

vid('three-statements', 'How the three statements link', 6, [
  (2.5, 'title', dict(lines=['How the', 'three statements', 'link'], sub='With one example.')),
  (6.0, 'compare', dict(n=1, head='Three statements', h=250, cards=[('Income statement', 'Profit', 'Sales and costs over the year.'), ('Cash flow', 'Cash', 'Money in and out over the year.'), ('Balance sheet', 'Snapshot', 'What it owns and owes on one day.')])),
  (7.0, 'bars', dict(n=2, head='Add £10 of depreciation.', sub='Income statement, tax at 25%.', vmax=12, fmt='£{}', bars=[('Depreciation', 10, ORANGE, 'abs'), ('Tax saved', 2.5, GREEN, 'abs'), ('Net income', 7.5, INK, 'abs')], foot='Net income falls £7.50.')),
  (7.0, 'points', dict(n=3, head='Then follow it through.', items=[('label', 'CASH FLOW'), ('big', 'Start at net income −7.50, add back the £10 (it’s not cash): cash +2.50.'), ('label', 'BALANCE SHEET'), ('big', 'Assets: machinery −10, cash +2.50 = −7.50. Equity: −7.50.'), ('green', 'Both sides move £7.50. It balances.')])),
  (6.0, 'question', dict(n=4, q='Why does cash go up when profit goes down?', a='Depreciation isn’t a cash cost, but it cuts the tax bill.', why='So you pay £2.50 less tax, and that’s real cash.')),
  (6.0, 'say', dict(n=5, say='Net income from the income statement starts the cash flow statement. The ending cash goes onto the balance sheet, and net income flows into retained earnings.', then='Then walk through the £10 example.')),
  (3.0, 'end', {}),
], """How the three statements link, with one example.
The income statement shows profit over the year. The cash flow shows money in and out. The balance sheet is a snapshot of what the company owns and owes.
Add ten pounds of depreciation. Profit falls by ten before tax, but tax at twenty-five percent saves two pounds fifty, so net income falls seven pounds fifty.
On the cash flow, start at minus seven fifty and add back the ten, because depreciation isn't cash. Cash goes up two fifty. On the balance sheet, machinery falls ten and cash rises two fifty: assets down seven fifty. Retained earnings down seven fifty. It balances.
The follow-up they'll ask: why does cash go up when profit goes down? Because depreciation isn't a cash cost, but it cuts the tax bill.
In the interview, say: net income starts the cash flow statement, the ending cash goes onto the balance sheet, and net income flows into retained earnings.
Now say it out loud on The Desk.""")

vid('ebitda', 'EBITDA, and why people use it', 6, [
  (2.5, 'title', dict(lines=['EBITDA'], sub='And why people use it.')),
  (7.0, 'bars', dict(n=1, head='Peel back from profit.', sub='£m', vmax=60, fmt='{}', top=620,
     bars=[('Net profit', 26, GREY, 'abs'), ('+ Tax', 9, ORANGE, 'add'), ('+ Interest', 5, ORANGE, 'add'), ('+ D&A', 10, ORANGE, 'add'), ('= EBITDA', 50, INK, 'total')], foot='Earnings before interest, tax, depreciation and amortisation.')),
  (6.0, 'points', dict(n=2, head='Why people use it', items=[('big', 'It ignores how a company is funded and taxed.'), ('accent', 'So you can compare companies fairly.'), ('small', 'That’s why it goes with enterprise value: EV / EBITDA.')])),
  (6.0, 'points', dict(n=3, head='The catch', items=[('big', 'EBITDA is not cash.'), ('small', 'It ignores spending on equipment (capex) and cash tied up in stock and unpaid bills.'), ('accent', 'A company can have big EBITDA and still run out of cash.')])),
  (6.0, 'question', dict(n=4, q='Is EBITDA the same as cash flow?', a='No. It leaves out capex, working capital, interest and tax.', why='Free cash flow is what’s actually left.')),
  (6.0, 'say', dict(n=5, say='EBITDA is operating profit before depreciation and amortisation. It lets you compare businesses regardless of how they’re funded, but it isn’t cash.', then='Then: “That’s why it pairs with EV.”')),
  (3.0, 'end', {}),
], """EBITDA, and why people use it.
Start with net profit and peel back: add back tax, interest, and depreciation and amortisation. That's EBITDA: earnings before interest, tax, depreciation and amortisation.
Why people use it: it ignores how a company is funded and taxed, so you can compare companies fairly. That's why it goes with enterprise value.
The catch: EBITDA is not cash. It ignores spending on equipment and the cash tied up in stock and unpaid bills. A company can have big EBITDA and still run out of cash.
The follow-up they'll ask: is EBITDA the same as cash flow? No. It leaves out capex, working capital, interest and tax.
In the interview, say: EBITDA lets you compare businesses regardless of how they're funded, but it isn't cash.
Now say it out loud on The Desk.""")

vid('pe-ratio', 'The P/E ratio', 6, [
  (2.5, 'title', dict(lines=['The P/E', 'ratio'], sub='Explained simply.')),
  (6.0, 'points', dict(n=1, head='Price ÷ earnings', items=[('big', 'How many pounds investors pay for each £1 of yearly profit.'), ('formula', 'Share price ÷ earnings per share')])),
  (7.0, 'compare', dict(n=2, head='Same profit. Different price.', cards=[('Company A', 'P/E 10', '£10m profit, valued at £100m.'), ('Company B', 'P/E 30', '£10m profit, valued at £300m.')])),
  (6.0, 'points', dict(n=3, head='Why would anyone pay 30?', items=[('big', 'They expect B’s profit to grow much faster.'), ('accent', 'Or they see it as safer.'), ('small', 'A high P/E is a bet on the future, not a sign it’s expensive by itself.')])),
  (6.0, 'question', dict(n=4, q='Why can’t you use P/E for a loss-making company?', a='There are no earnings to divide by.', why='So you use EV / revenue or EV / EBITDA instead.')),
  (6.0, 'say', dict(n=5, say='P/E is the share price divided by earnings per share: how much investors pay for each pound of profit. A high P/E usually means they expect faster growth.', then='Then: “It’s an equity measure, so it’s affected by debt.”')),
  (3.0, 'end', {}),
], """The P/E ratio, explained simply.
P/E is price divided by earnings: how many pounds investors pay for each pound of yearly profit.
Take two companies, both making ten million pounds of profit. Company A is valued at a hundred million: a P/E of ten. Company B is valued at three hundred million: a P/E of thirty.
Why would anyone pay thirty? Because they expect B's profit to grow much faster, or they see it as safer. A high P/E is a bet on the future.
The follow-up they'll ask: why can't you use P/E for a loss-making company? Because there are no earnings to divide by, so you use EV to revenue or EV to EBITDA instead.
In the interview, say: P/E is how much investors pay for each pound of profit. A high P/E usually means they expect faster growth.
Now say it out loud on The Desk.""")

vid('rate-rise', 'What happens when a central bank raises rates', 6, [
  (2.5, 'title', dict(lines=['When a central', 'bank raises rates'], sub='What happens next.')),
  (6.0, 'points', dict(n=1, head='Why they do it', items=[('big', 'Inflation is too high.'), ('accent', 'Make borrowing dearer, so people and companies spend less.'), ('small', 'Less demand → prices rise more slowly.')])),
  (8.0, 'chain', dict(n=2, head='What moves', steps=[('Mortgages and loans', 'cost more ↑'), ('Savings rates', 'pay more ↑'), ('Gilt yields', 'rise ↑ (prices ↓)'), ('The pound', 'often ↑'), ('Growth shares', 'fall ↓')])),
  (6.0, 'points', dict(n=3, head='Why growth shares fall most', items=[('big', 'Their profits are far in the future.'), ('small', 'A higher rate shrinks future money more when you discount it back to today.')])),
  (6.0, 'question', dict(n=4, q='Why can a rate rise be good for banks?', a='They can earn a wider gap between loans and deposits.', why='Until bad debts rise as borrowers struggle.')),
  (6.0, 'say', dict(n=5, say='A rate rise makes borrowing dearer to cool demand and bring inflation down. Bond yields rise, the currency often strengthens, and growth shares usually fall.', then='Then pick one and explain why.')),
  (3.0, 'end', {}),
], """What happens when a central bank raises rates.
Why they do it: inflation is too high. Make borrowing dearer, so people and companies spend less, and prices rise more slowly.
What moves: mortgages and loans cost more. Savings pay more. Gilt yields rise, so bond prices fall. The pound often strengthens. And growth shares usually fall.
Why growth shares fall most: their profits are far in the future, and a higher rate shrinks future money more when you discount it back to today.
The follow-up they'll ask: why can a rate rise be good for banks? They can earn a wider gap between loans and deposits, until bad debts rise.
In the interview, say: a rate rise makes borrowing dearer to cool demand and bring inflation down. Bond yields rise, the currency often strengthens, and growth shares usually fall.
Now say it out loud on The Desk.""")

vid('three-ways', 'The three ways to value a company', 6, [
  (2.5, 'title', dict(lines=['The three ways', 'to value', 'a company'], sub='Explained simply.')),
  (7.0, 'compare', dict(n=1, head='Three questions', h=260, cards=[('Comparable companies', 'What peers trade at', 'Today’s market price for similar businesses.'), ('Precedent transactions', 'What buyers paid', 'Past takeovers of similar businesses.'), ('DCF', 'Its own cash', 'Today’s value of its future cash flows.')])),
  (7.0, 'bars', dict(n=2, head='Put them side by side.', sub='A “football field”: value ranges, £m.', fmt='£{}', top=640,
     bars=[('Comps', (380, 440), GREY, 'range'), ('Precedents', (420, 480), ORANGE, 'range'), ('DCF', (400, 460), INK, 'range')], band=(420, 440), vmin=340, vmax=500, foot='Where they overlap: about £420–440m.')),
  (6.0, 'points', dict(n=3, head='Why precedents come out higher', items=[('big', 'Buyers pay for control.'), ('small', 'Owning the whole company lets you change it, so takeovers include a premium.')])),
  (6.0, 'question', dict(n=4, q='Which method is best?', a='None on its own: each answers a different question.', why='Comps show today’s market, precedents what buyers pay, and DCF what the cash is worth.')),
  (6.0, 'say', dict(n=5, say='You can value a company on comparable companies, precedent transactions, or a DCF. Bankers show all three and focus on where they overlap.', then='Then: “Precedents are usually higher because they include a control premium.”')),
  (3.0, 'end', {}),
], """The three ways to value a company.
Comparable companies: what similar listed businesses trade at today. Precedent transactions: what buyers paid in past takeovers. And DCF: today's value of the company's own future cash.
Put them side by side on a football field chart, and look where they overlap.
Why precedents come out higher: buyers pay for control. Owning the whole company lets you change it, so takeovers include a premium.
The follow-up they'll ask: which method is best? None on its own. Each answers a different question.
In the interview, say: you can value a company on comparable companies, precedent transactions or a DCF. Bankers show all three and focus on where they overlap.
Now say it out loud on The Desk.""")

if __name__ == '__main__':
    which = sys.argv[1:] or list(V)
    for slug in which:
        v, scenes, script = V[slug]
        if os.environ.get('STILLS'): stills(v, scenes, f'/tmp/vids/{slug}-stills.png', range(1, len(scenes) - 1)); continue
        out = render(v, scenes, '/tmp/vids'); open(f'/tmp/vids/{slug}-voice-script.txt', 'w').write(script); print(slug, out, sum(s[0] for s in scenes))
