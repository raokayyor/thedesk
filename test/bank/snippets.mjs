// The Desk · CV test bank: line snippets with KNOWN labels.
// tier: 'hurting' = wording that works against you; 'sharpen' = real but missing a result/number; 'none' = decent, shouldn't be flagged.
// comp: competencies this line genuinely evidences (what a fair human reader would credit).
// These labels are Claude's draft. [RAO/HR] check them in REVIEW.md — they are the "right answers" the framework is measured against.

export const BULLETS = [
  // ---------- hurting: duty / exposure / weak verb ----------
  { t: 'Responsible for filing and admin', tier: 'hurting', comp: [] },
  { t: 'Responsible for stock', tier: 'hurting', comp: [] },
  { t: 'Helped the finance team with month-end tasks', tier: 'hurting', comp: [] },
  { t: 'Helped with collections', tier: 'hurting', comp: [] },
  { t: 'Assisted the team with various projects', tier: 'hurting', comp: [] },
  { t: 'Attended client meetings and took notes', tier: 'hurting', comp: [] },
  { t: 'Shadowed analysts on the trading floor', tier: 'hurting', comp: [] },
  { t: 'Did data entry for client accounts', tier: 'hurting', comp: [] },
  { t: 'Worked on the till and served customers', tier: 'hurting', comp: [] },
  { t: 'Duties included answering the phone and booking appointments', tier: 'hurting', comp: [] },
  { t: 'Involved in organising the summer ball', tier: 'hurting', comp: [] },
  { t: 'Supported senior staff with daily tasks', tier: 'hurting', comp: [] },
  // ---------- sharpen: real action, missing result or number ----------
  { t: 'Researched options for a new bus route and presented findings to the transport committee', tier: 'sharpen', comp: ['communication'] },
  { t: 'Prepared weekly sales reports for the area manager', tier: 'sharpen', comp: [] },
  { t: 'Wrote articles on markets for the student newspaper', tier: 'sharpen', comp: ['communication', 'commercial'] },
  { t: 'Write weekly market updates for the society', tier: 'sharpen', comp: ['communication', 'commercial'] },
  { t: 'Organised socials and speaker events for members', tier: 'sharpen', comp: [] },
  { t: 'Ran the society Instagram account', tier: 'sharpen', comp: [] },
  { t: 'Tutor GCSE students in maths and English', tier: 'sharpen', comp: ['communication'] },
  { t: 'Reconciled supplier invoices against purchase orders', tier: 'sharpen', comp: ['analytical'] },
  { t: 'Built a spreadsheet to track weekly stock levels', tier: 'sharpen', comp: ['analytical'] },
  { t: 'Compared pricing across local competitors for the owner', tier: 'sharpen', comp: ['commercial'] },
  { t: 'Run a paper trading competition for first-year students', tier: 'sharpen', comp: ['leadership', 'commercial'] },
  { t: 'Coordinated volunteers at weekend food collections', tier: 'sharpen', comp: [] },
  // ---------- none: decent lines (action + number, usually a result) ----------
  { t: 'Introduced a new stock ordering system that cut waste by 15%', tier: 'none', comp: ['commercial', 'drive'] },
  { t: 'Analysed survey data from 1,200 residents in Excel', tier: 'none', comp: ['analytical'] },
  { t: 'Ran Friday and Saturday shifts with a team of 8', tier: 'none', comp: ['leadership', 'teamwork'] },
  { t: 'Trained 5 new staff members on the till and opening procedures', tier: 'none', comp: ['leadership', 'communication'] },
  { t: 'Built a DCF model for a FTSE 250 retailer and presented a buy recommendation to 3 analysts', tier: 'none', comp: ['analytical', 'commercial', 'communication'] },
  { t: 'Screened 40 small companies against 5 lending criteria and flagged 6 for review', tier: 'none', comp: ['analytical', 'commercial'] },
  { t: 'Raised £4,000 in sponsorship for new equipment', tier: 'none', comp: ['commercial', 'drive'] },
  { t: 'Grew the society newsletter from 200 to 900 subscribers in one year', tier: 'none', comp: ['communication', 'drive'] },
  { t: 'Managed a £6,000 events budget and organised 4 speaker events with 120+ attendees', tier: 'none', comp: ['leadership', 'commercial'] },
  { t: 'Worked in a team of 5 to build a pitch for a mid-cap acquisition and presented it to a panel of 3 bankers', tier: 'none', comp: ['teamwork', 'commercial', 'communication'] },
  { t: 'Tested 60 expense claims against policy and found 4 errors worth £1,200', tier: 'none', comp: ['analytical'] },
  { t: 'Led a squad of 20 rowers and set the weekly training plan', tier: 'none', comp: ['leadership', 'teamwork'] },
  { t: 'Cut till errors by 30% by introducing an end-of-shift checklist', tier: 'none', comp: ['drive'] },
  { t: 'Sold £15,000 of advertising for the yearbook, beating the target by 20%', tier: 'none', comp: ['commercial', 'drive'] },
];

// Upgrades: a weak line → the same experience written well (used by "better must score better" tests).
export const UPGRADES = {
  'Responsible for filing and admin': 'Reorganised 3 years of client files so the team found documents in minutes instead of hours',
  'Helped the finance team with month-end tasks': 'Prepared 12 month-end reconciliations for the finance team, all signed off first time',
  'Did data entry for client accounts': 'Entered and checked 300 client transactions a week with no errors flagged in review',
  'Worked on the till and served customers': 'Served 150+ customers a shift and cut queue times by 20% by reorganising the till area',
  'Assisted the team with various projects': 'Built the comparison table the team used to choose between 3 suppliers, saving £8,000 a year',
  'Prepared weekly sales reports for the area manager': 'Prepared weekly sales reports for 6 stores that the area manager used to set staffing levels',
  'Organised socials and speaker events for members': 'Organised 6 speaker events with 80+ attendees each, doubling membership to 240',
  'Ran the society Instagram account': 'Grew the society Instagram from 300 to 1,500 followers in one term',
  'Helped with collections': 'Ran weekend collections with 12 volunteers, collecting 2 tonnes of food for 300 families',
};

// Position titles (headings in Positions of responsibility) and what they evidence on their own.
export const POSITIONS = [
  { role: 'President, Finance Society', comp: ['leadership'], lines: ['Organised socials and speaker events for members'] },
  { role: 'Head of Research, Trading Society', comp: ['leadership', 'commercial'], lines: ['Write weekly market updates for the society', 'Run a paper trading competition for first-year students'] },
  { role: 'Captain, College Boat Club', comp: ['leadership'], lines: ['Led a squad of 20 rowers and set the weekly training plan', 'Raised £4,000 in sponsorship for new equipment'] },
  { role: 'Treasurer, Investment Society', comp: [], lines: ['Managed a £6,000 events budget and organised 4 speaker events with 120+ attendees'] },
  { role: 'Member, Finance Society', comp: [], lines: [] },
  { role: 'Member, University netball team', comp: [], lines: [] },
  { role: 'Editor, Business section, student newspaper', comp: ['leadership'], lines: ['Wrote articles on markets for the student newspaper'] },
  { role: 'Volunteer, Local foodbank', comp: [], lines: ['Coordinated volunteers at weekend food collections'] },
];

export const JOBS = {
  ib: ['Summer Intern, Patel & Co Accountants', 'Spring Insight, Barclays', 'Finance Intern, Harrison & Co', 'Credit Intern, Lloyds Banking Group'],
  markets: ['Spring Insight, Deloitte', 'Summer Analyst, Peel Hunt', 'Trading Intern, Marex'],
  am: ['Summer Intern, Rathbones', 'Investment Intern, Family office', 'Spring Week, Schroders'],
  big4: ['Audit Intern, Mazars', 'Finance Assistant, NHS Trust', 'Accounts Assistant, Local garage'],
  consulting: ['Summer Intern, Northumbria County Council', 'Strategy Intern, Charity', 'Analyst Intern, Retail start-up'],
  any: ['Sales Assistant, Next', 'Barista, Starbucks', 'Assistant Manager, The Old Bell pub', 'Waiter, Pizza Express', 'Maths Tutor, Self-employed', 'Retail Assistant, Boots'],
};

export const SKILLS = {
  good: 'Excel (pivot tables, VLOOKUP, DCF models), Python (pandas), Bloomberg Market Concepts certificate',
  plain: 'Excel, PowerPoint, Word',
  soft: 'Excel, PowerPoint, good communication, team player, hard working',
};

export const EDU = [
  'University of Leeds, BSc Accounting and Finance, Sep 2023 - Jun 2026, Predicted 2:1',
  'University of Warwick, BSc Mathematics and Economics, Oct 2023 - Jun 2026, Predicted First',
  'Durham University, BA History, Oct 2022 - Jun 2025, 2:1',
  'University of Bristol, BSc Economics, Sep 2024 - Jun 2027, Predicted 2:1',
  'University of Exeter, BA Business, Sep 2023 - Jun 2026, Predicted 2:1',
  'King\'s College London, BSc Physics, Sep 2023 - Jun 2026, Predicted 2:1',
];
export const MODULES = ['Modules: Corporate Finance, Econometrics, Statistics', 'Dissertation: The economics of the 1840s railway boom', 'Modules: Financial Accounting, Audit, Tax'];
export const INTERESTS = ['Football, travel, reading', 'Chess (rating 1650), running half marathons', 'Rowing, history podcasts', 'Investing, cooking, F1', 'Netball, piano (Grade 7)'];
