// The Desk · MASTER THE SKILLS (7 Dec, Kayyor). Pick a sector → the 5 skills that job runs on.
// For each skill: what it is in one line, how a STUDENT can prove it (CV / interview), and which Desk tool practises it.
// Our own wording; general industry knowledge. Shown "From the team" until Kayyor approves a sector.
const RAO = { name: 'Kayyor Rao', role: 'Banking · MD', photo: '/img/team/rao-240.jpg' };
const T = {   // Desk tools a skill links to
  technical: { label: 'Technical questions', href: '/interview.html?mode=member&format=technical' },
  numerical: { label: 'Numerical tests', href: '/tests.html?section=numerical' },
  commercial: { label: 'Commercial tests', href: '/tests.html?section=commercial' },
  briefing: { label: 'Daily briefing', href: '/news.html' },
  cv: { label: 'Fix a CV line', href: '/cv.html?mode=deep' },
  interview: { label: 'Interview practice', href: '/interview.html?mode=member' },
  applications: { label: 'Application answers', href: '/applications.html' },
};
export const SECTORS = {
  ib: { label: 'Investment Banking', approved: false,
    focus: 'Valuing businesses, analysing deals, and advising companies on buying, selling and raising money.',
    skills: [
      { name: 'Accounting and the three statements', what: 'How the income statement, balance sheet and cash flow link, and what moves when one number changes.', prove: 'Walk through how £10 of depreciation flows through all three statements, out loud, in under a minute.', tools: ['technical', 'commercial'] },
      { name: 'Valuation (DCF and multiples)', what: 'What a business is worth, from its future cash flows and from what similar companies trade at.', prove: 'A society stock pitch or course project with a valuation in it, on your CV with the numbers.', tools: ['technical', 'cv'] },
      { name: 'Financial modelling in Excel', what: 'Building a model others can follow: clear inputs, formulas that link, checks that balance.', prove: 'A line like “Built a 3-statement model for X in Excel”, and be ready to explain one formula.', tools: ['cv', 'numerical'] },
      { name: 'M&A and how deals work', what: 'Why companies buy each other, how a deal is run, and where advisers earn their fee.', prove: 'One recent deal you can explain: who, why, what price, what could go wrong.', tools: ['briefing', 'interview'] },
      { name: 'Capital markets (debt and equity)', what: 'How companies raise money through bonds, loans and shares, and when each makes sense.', prove: 'Explain why a company might borrow rather than issue shares, with a real example.', tools: ['technical', 'briefing'] },
    ] },
  markets: { label: 'Sales & Trading', approved: false,
    focus: 'Pricing and trading financial products, managing risk, and turning market news into ideas for clients.',
    skills: [
      { name: 'Financial markets knowledge', what: 'What moves rates, currencies, equities and commodities, and how they affect each other.', prove: 'Follow one market daily and explain this week’s biggest move and why.', tools: ['briefing', 'commercial'] },
      { name: 'Asset classes and derivatives', what: 'What bonds, equities, FX and options are, and how traders use futures and options to hedge or bet.', prove: 'Explain a bond’s price–yield link, or how an option protects a position.', tools: ['technical'] },
      { name: 'Risk and P&L', what: 'Knowing how much you can lose, sizing positions, and owning your profit and loss every day.', prove: 'A trading game or portfolio where you set a stop-loss and can say what you learned from a loss.', tools: ['interview', 'cv'] },
      { name: 'Mental maths and probability', what: 'Fast, accurate numbers under pressure: percentages, odds, expected values.', prove: 'Practise timed numerical tests until you’re quick and accurate.', tools: ['numerical'] },
      { name: 'Trade ideas and market views', what: 'A clear view, the reason behind it, and what would prove you wrong.', prove: 'One pitch: “I’d buy X because Y; I’d be wrong if Z.” Two minutes, no notes.', tools: ['briefing', 'interview'] },
    ] },
  research: { label: 'Equity Research', approved: false,
    focus: 'Analysing companies, forecasting their results, and making buy, hold or sell calls backed by evidence.',
    skills: [
      { name: 'Reading financial statements', what: 'Pulling the story out of a company’s accounts: growth, margins, cash and debt.', prove: 'Take one company’s annual report and summarise what changed this year in five lines.', tools: ['technical', 'commercial'] },
      { name: 'Modelling and forecasting', what: 'Forecasting revenue, costs and earnings from clear assumptions you can defend.', prove: 'A forecast in Excel with your assumptions written out, on your CV.', tools: ['numerical', 'cv'] },
      { name: 'Valuation (DCF and multiples)', what: 'Turning a forecast into a value per share, and checking it against peers.', prove: 'A stock pitch with a price target and how you got there.', tools: ['technical'] },
      { name: 'Industry and competitor research', what: 'Knowing a sector: who wins, who loses, and why.', prove: 'Pick a sector you know and compare the top three companies on growth and margins.', tools: ['briefing', 'commercial'] },
      { name: 'Writing an investment thesis', what: 'A short, clear argument for buying or selling, with the evidence and the risks.', prove: 'A one-page note you’ve written, ideally published by a society or blog.', tools: ['applications', 'cv'] },
    ] },
  am: { label: 'Asset Management', approved: false,
    focus: 'Deciding where to invest, building portfolios, and understanding what drives returns.',
    skills: [
      { name: 'Portfolio construction', what: 'Combining investments so the whole portfolio meets its goal: return, risk and diversification.', prove: 'Explain how you’d split £10,000 across assets for a five-year goal, and why.', tools: ['technical'] },
      { name: 'Investment analysis and stock selection', what: 'Deciding which companies to own, from their numbers and their prospects.', prove: 'A stock you’d hold for five years, with three reasons and one risk.', tools: ['interview', 'commercial'] },
      { name: 'Risk management', what: 'Knowing what could go wrong in a portfolio and limiting it.', prove: 'Explain diversification and why a 20% loss needs a 25% gain to recover.', tools: ['technical', 'numerical'] },
      { name: 'Macro and market analysis', what: 'How rates, inflation and growth move different assets.', prove: 'Say what a rate rise does to bonds, growth stocks and the pound.', tools: ['briefing', 'commercial'] },
      { name: 'Performance attribution', what: 'Working out why a portfolio beat or missed its benchmark: which decisions helped and which hurt.', prove: 'Review a portfolio or trading game you ran: what worked, what didn’t, and why.', tools: ['interview'] },
    ] },
  audit: { label: 'Accounting & Audit', approved: false,
    focus: 'Producing accurate financial information, checking it, and helping businesses make decisions from it.',
    skills: [
      { name: 'Financial reporting (IFRS and UK GAAP)', what: 'The rules for how companies record and present their numbers.', prove: 'Explain an accrual, a prepayment and depreciation with everyday examples.', tools: ['technical'] },
      { name: 'Bookkeeping and reconciliation', what: 'Recording transactions correctly and checking that two records agree.', prove: 'Any job where you balanced a till, checked stock or matched invoices, with a number on your CV.', tools: ['cv', 'commercial'] },
      { name: 'Management accounting and budgeting', what: 'Costs, budgets and forecasts that help managers decide.', prove: 'A budget you ran (a society, an event) and how you kept to it.', tools: ['cv', 'numerical'] },
      { name: 'Tax and compliance', what: 'How businesses work out what they owe and stay within the rules.', prove: 'Explain why accounting profit and taxable profit differ.', tools: ['technical'] },
      { name: 'Excel and accounting software', what: 'Working accurately with large amounts of data: lookups, pivots, checks.', prove: 'A line on your CV showing what you did in Excel, not just “proficient in Excel”.', tools: ['cv', 'numerical'] },
    ] },
  deals: { label: 'Big Four Deals / Transaction Services', approved: false,
    focus: 'Checking the numbers behind a deal so buyers and lenders know what they’re paying for.',
    skills: [
      { name: 'Quality of earnings', what: 'Separating profits that will recur from one-offs.', prove: 'Explain why a buyer would strip out a one-off gain before valuing a business.', tools: ['technical'] },
      { name: 'Accounting and the three statements', what: 'Knowing where profit, cash and debt show up, and how they link.', prove: 'Walk through how a sale on credit affects all three statements.', tools: ['technical', 'commercial'] },
      { name: 'Working capital and cash', what: 'How much cash a business ties up in stock and unpaid invoices.', prove: 'Explain why a profitable business can run out of cash.', tools: ['technical', 'numerical'] },
      { name: 'Excel analysis', what: 'Cleaning and analysing large sets of figures quickly and accurately.', prove: 'A CV line where you analysed real data, with how much and what you found.', tools: ['cv', 'numerical'] },
      { name: 'Clear reporting', what: 'Turning findings into a short report a client can act on.', prove: 'Something you’ve written that someone relied on: a report, memo or summary.', tools: ['applications', 'cv'] },
    ] },
  pe: { label: 'Private Equity', approved: false,
    focus: 'Buying companies, improving them over a few years, and selling them for more than you paid.',
    skills: [
      { name: 'Investment judgement', what: 'Deciding whether a company is worth buying, and writing the case in a few lines.', prove: 'A stock pitch or case competition where you argued buy or don’t buy, with the reasons.', tools: ['interview', 'applications'] },
      { name: 'LBO modelling', what: 'Modelling a debt-funded purchase: entry price, debt paydown, exit, and the return on the equity.', prove: 'Build a simple LBO and be ready to say what drives the return.', tools: ['technical', 'numerical'] },
      { name: 'Due diligence', what: 'Testing the market and the numbers before buying: is the growth and profit real?', prove: 'Any work where you checked claims against data, with what you found.', tools: ['cv', 'commercial'] },
      { name: 'Value creation', what: 'How an owner makes a company worth more: growth, margins, add-on deals, cash.', prove: 'Explain how you’d grow a business you know in three moves.', tools: ['interview', 'briefing'] },
      { name: 'Deal structuring', what: 'How the price, the debt and management’s stake are put together.', prove: 'Explain why more debt raises the return and the risk.', tools: ['technical'] },
    ] },
  fpa: { label: 'FP&A / Commercial Finance', approved: false,
    focus: 'Planning, forecasting and explaining a business’s numbers so managers can make decisions.',
    skills: [
      { name: 'Budgeting and forecasting', what: 'Building the plan for the year and updating the view of where you’ll land.', prove: 'A budget you ran for a society or event, and how close you came.', tools: ['cv', 'numerical'] },
      { name: 'Variance analysis', what: 'Explaining the gap between plan and actual: what, why, and what next.', prove: 'Take a result that missed its target and explain the three biggest reasons.', tools: ['numerical', 'interview'] },
      { name: 'Driver-based modelling', what: 'Modelling a business from the few numbers that move it: volumes, prices, headcount.', prove: 'A simple Excel model where changing one driver updates the whole forecast.', tools: ['cv', 'numerical'] },
      { name: 'Cash and working capital', what: 'Planning cash week by week and freeing cash tied up in stock and unpaid invoices.', prove: 'Explain why a profitable business can run short of cash.', tools: ['technical'] },
      { name: 'Business partnering', what: 'Turning numbers into advice managers act on.', prove: 'A time you explained numbers to someone who isn’t a numbers person, and what they did next.', tools: ['interview'] },
    ] },
};
export function masterSkills(sector) {
  const s = SECTORS[sector]; if (!s) return null;
  return { sector, label: s.label, focus: s.focus, from: s.approved ? 'Kayyor Rao' : 'From the team', person: s.approved ? RAO : null,
    skills: s.skills.map((k, i) => ({ n: i + 1, ...k, tools: k.tools.map(t => T[t]) })) };
}
export const sectorList = () => Object.entries(SECTORS).map(([key, s]) => ({ key, label: s.label }));

// "Offer an understanding into those skills" (7 Dec): for each skill, what you actually do with it on the job, and where to start.
export const UNDERSTAND = {
  'Accounting and the three statements': { onJob: 'Every model and pitch starts from a company’s accounts. Analysts pull the numbers, spot what looks odd, and explain it.', start: 'Take one company’s annual report. Find revenue, operating profit, cash at the end of the year and total debt.' },
  'Valuation (DCF and multiples)': { onJob: 'Before any deal, the team asks “what is this worth?” A DCF gives one answer, comparable companies another; the range goes in the pitch.', start: 'Learn EV vs equity value first, then value one company on EV/EBITDA against three peers.' },
  'Financial modelling in Excel': { onJob: 'Analysts build and update models daily. Speed matters, but a model someone else can follow and trust matters more.', start: 'Build a simple 3-year revenue and profit forecast with every input in one place and nothing typed into formulas.' },
  'M&A and how deals work': { onJob: 'You’ll work on the pitch, the valuation, the buyer list and the documents. Knowing why a deal makes sense keeps the work pointed.', start: 'Follow one deal from announcement to completion in the news. Note who advised and what changed along the way.' },
  'Capital markets (debt and equity)': { onJob: 'Capital markets teams help companies raise money: pricing a bond, timing a share sale, comparing costs.', start: 'Compare a company that issued bonds with one that issued shares this year. Why did each choose that route?' },
  'Financial markets knowledge': { onJob: 'Desks start the day with what moved overnight and why. Clients expect you to know before they ask.', start: 'Read one markets briefing a day and write one line: what moved, and why.' },
  'Asset classes and derivatives': { onJob: 'Traders price and hedge products; sales explain them to clients. You need to know what each one does and when it’s used.', start: 'Learn bond price vs yield, then what a call and a put option pay at expiry.' },
  'Risk and P&L': { onJob: 'Every trader knows their position and profit or loss at any moment, and has limits on how much they can lose.', start: 'Run a paper portfolio with a fixed loss limit per position. Write down why you cut each loss.' },
  'Mental maths and probability': { onJob: 'Prices move fast. Working out a percentage, a spread or the odds in your head is part of the job, and part of the interview.', start: '10 minutes a day of timed percentage and fraction drills.' },
  'Trade ideas and market views': { onJob: 'Sales and trading pitch ideas to clients daily. A good idea has a reason, a level and a point where you’d admit you were wrong.', start: 'Write one trade idea a week in three lines: view, reason, what would prove you wrong.' },
  'Reading financial statements': { onJob: 'Analysts read results the morning they come out and tell clients what changed, often within an hour.', start: 'Pick a company reporting this month. Read the results and write five lines on what changed.' },
  'Modelling and forecasting': { onJob: 'Research models forecast a company for several years. Every assumption has to be explainable to a client.', start: 'Forecast one company’s revenue for 3 years. Write down your growth assumption and why.' },
  'Writing an investment thesis': { onJob: 'Research is sold as written notes. Clear writing with a clear call is the product.', start: 'Write a one-page buy or sell note on a company you know. Ask someone to find the weak spot.' },
  'Industry and competitor research': { onJob: 'Analysts cover a sector, not one company. Knowing how the players compare is how you spot who’s winning.', start: 'Compare the top three companies in one sector on growth, margin and debt.' },
  'Portfolio construction': { onJob: 'Portfolio managers decide how much to hold of what, so the fund meets its goal without taking more risk than it should.', start: 'Build a simple portfolio of 5 holdings with a reason for each weighting.' },
  'Investment analysis and stock selection': { onJob: 'Analysts recommend which companies to own and the portfolio manager decides. Your case has to survive hard questions.', start: 'Pick one stock you’d hold for five years. Write three reasons and the biggest risk.' },
  'Risk management': { onJob: 'Every fund checks how much it could lose, where it’s concentrated, and how it would do in a crash.', start: 'Learn diversification, drawdown and why losses need bigger gains to recover.' },
  'Macro and market analysis': { onJob: 'Rates, inflation and growth drive whole asset classes. Funds adjust as the outlook changes.', start: 'Each week, note what changed for rates and inflation, and which assets moved because of it.' },
  'Performance attribution': { onJob: 'Funds explain every quarter why they beat or missed the benchmark. Clients want the reasons, not the excuses.', start: 'Look back at any portfolio or trading game you ran: which two decisions mattered most?' },
  'Financial reporting (IFRS and UK GAAP)': { onJob: 'Auditors check that a company’s accounts follow the rules. Accountants prepare them that way in the first place.', start: 'Learn accruals, prepayments and depreciation with everyday examples.' },
  'Bookkeeping and reconciliation': { onJob: 'Most early audit work is checking that records agree: bank to ledger, stock to count, invoices to payments.', start: 'Any job where you balanced a till or checked stock is real evidence. Put the numbers on your CV.' },
  'Management accounting and budgeting': { onJob: 'Inside a business, accountants build budgets and explain why actual results differ from them.', start: 'Run the budget for a society or event. Track actual against plan.' },
  'Tax and compliance': { onJob: 'Tax teams work out what companies owe and keep them within the rules as the rules change.', start: 'Learn why accounting profit and taxable profit differ: timing vs permanent differences.' },
  'Excel and accounting software': { onJob: 'You’ll handle large sets of figures. Lookups, pivots and checks save hours and catch errors.', start: 'Learn XLOOKUP, pivot tables and a simple check that two totals agree.' },
  'Quality of earnings': { onJob: 'Deals teams tell a buyer what the business really earns, once one-offs and accounting choices are stripped out.', start: 'Find a company that reported a one-off gain or cost. Work out its profit without it.' },
  'Working capital and cash': { onJob: 'Buyers want to know how much cash a business needs just to keep running. It changes the price.', start: 'Learn receivable days and payable days, and why a growing business can run short of cash.' },
  'Excel analysis': { onJob: 'Deals work means analysing a company’s data under time pressure, accurately.', start: 'Take a public dataset and answer three questions with pivots and charts.' },
  'Investment judgement': { onJob: 'Every deal starts with a short memo: why this company, why now, what could go wrong. Most ideas are killed early.', start: 'Pick a UK private company you know. Write three reasons to buy it and the one thing that would stop you.' },
  'LBO modelling': { onJob: 'Associates build and test the LBO on every deal to see if the return clears the target.', start: 'Build a 5-year LBO: entry multiple, debt, cash paydown, exit. See what changes the IRR most.' },
  'Due diligence': { onJob: 'Before investing, the team tests the thesis with advisers, customer calls and the numbers.', start: 'Take a company’s growth claim and check it against its own accounts.' },
  'Value creation': { onJob: 'After buying, the fund works with management on a plan: growth, margins, add-on deals.', start: 'Name three ways a business you know could grow profit in five years.' },
  'Deal structuring': { onJob: 'The deal team balances price, debt and management’s stake so the return works and the business can carry it.', start: 'Learn senior vs junior debt, and why management gets sweet equity.' },
  'Budgeting and forecasting': { onJob: 'FP&A builds the yearly budget and updates the forecast every month or quarter.', start: 'Budget a society event and track actual against plan.' },
  'Variance analysis': { onJob: 'Every month-end, FP&A explains to managers why results differ from plan.', start: 'Take a company’s results vs its guidance and explain the gap.' },
  'Driver-based modelling': { onJob: 'Forecasts are built from drivers so managers can see what happens if one changes.', start: 'Model a coffee shop: customers × spend × days, minus staff and rent.' },
  'Cash and working capital': { onJob: 'Finance teams forecast cash weekly and chase faster customer payments.', start: 'Build a 13-week cash forecast for a small business you know.' },
  'Business partnering': { onJob: 'Commercial finance sits with managers and helps them decide: price, hire, invest or cut.', start: 'Explain one set of numbers to a friend outside finance in under two minutes.' },
  'Clear reporting': { onJob: 'The output is a report a buyer or lender acts on. Findings first, detail after.', start: 'Write a one-page summary of something you analysed: what you found, why it matters, what to do.' },
};
export function masterSkillsFull(sector) {
  const m = masterSkills(sector); if (!m) return null;
  return { ...m, skills: m.skills.map(k => ({ ...k, onJob: UNDERSTAND[k.name]?.onJob || null, start: UNDERSTAND[k.name]?.start || null })) };
}
