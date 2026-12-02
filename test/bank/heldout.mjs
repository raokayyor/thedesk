// Held-out CVs: written fresh, with phrasings NOT in snippets.mjs, so rules can't have been tuned to them.
// This is the honest measure of how the framework does on CVs it has never seen.
// lines: { text: tier }  ('hurting' | 'sharpen' | 'none'); comp: competencies a fair reader would credit.
export const HELDOUT = [
  { name: 'Ade (IB, Nottingham, retail + society)', route: 'ib', cv: `ADE OKONJO
ade.okonjo@nottingham.ac.uk
EDUCATION
University of Nottingham, BSc Finance, Accounting and Management, 2023 - 2026, Predicted 2:1
EXPERIENCE
Customer Assistant, Tesco, Oct 2023 - Present
- Look after the produce aisle and deal with customer queries
- Chosen as one of 3 staff to train new starters across the store
Insight Day, HSBC, Mar 2025
- Learnt about the different divisions of the bank
POSITIONS OF RESPONSIBILITY
Vice President, Nottingham Investment Society, 2024 - 2025
- Grew attendance at our weekly stock pitches from 15 to 60 students
- Set up a mentoring scheme pairing 25 first years with final years
SKILLS
Excel, PowerPoint
INTERESTS
Basketball, music production`,
    lines: { 'Look after the produce aisle and deal with customer queries': 'hurting', 'Chosen as one of 3 staff to train new starters across the store': 'none',
      'Learnt about the different divisions of the bank': 'hurting', 'Grew attendance at our weekly stock pitches from 15 to 60 students': 'none',
      'Set up a mentoring scheme pairing 25 first years with final years': 'none' },
    comp: ['leadership', 'commercial', 'drive'] },
  { name: 'Grace (Big Four, Cardiff, accounts work)', route: 'big4', cv: `GRACE LLEWELLYN
grace.llewellyn@cardiff.ac.uk
EDUCATION
Cardiff University, BSc Accounting, 2022 - 2025, 2:1
WORK EXPERIENCE
Finance Assistant, Cardiff City Council, Jun 2024 - Sep 2024
- Matched 400+ supplier payments to invoices each week and chased 30 overdue ones
- Updated the fixed asset register
Payroll Clerk (part-time), Jenkins Builders Ltd, Sep 2022 - Present
- Process weekly pay for 45 staff, 15 hours a week alongside my degree
LEADERSHIP AND ACTIVITIES
Treasurer, Cardiff Netball Club, 2023 - 2024
- Kept the club accounts and reported to the committee each month
SKILLS
Excel (VLOOKUP, pivot tables), Sage, Xero
INTERESTS
Netball, baking`,
    lines: { 'Matched 400+ supplier payments to invoices each week and chased 30 overdue ones': 'none', 'Updated the fixed asset register': 'sharpen',
      'Process weekly pay for 45 staff, 15 hours a week alongside my degree': 'none', 'Kept the club accounts and reported to the committee each month': 'sharpen' },
    comp: ['analytical', 'drive', 'communication'] },
  { name: 'Josh (Markets, Bath, weak)', route: 'markets', cv: `JOSH REID
josh.reid@bath.ac.uk
EDUCATION
University of Bath, BSc Economics, 2024 - 2027
EXPERIENCE
Bar Staff, The Raven, Sep 2024 - Present
- Serving drinks and cleaning up at the end of the night
- Was trusted with cashing up
Work Experience, Family friend's estate agency, Jul 2023
- Helped out in the office for a week
ACTIVITIES
Member of the Trading Society
SKILLS
Hard working, good communication, Microsoft Office
INTERESTS
Gym, football, crypto`,
    lines: { 'Serving drinks and cleaning up at the end of the night': 'hurting', 'Was trusted with cashing up': 'hurting',
      'Helped out in the office for a week': 'hurting', 'Member of the Trading Society': 'sharpen' },
    comp: [] },
  { name: 'Mei (Consulting, LSE, strong)', route: 'consulting', cv: `MEI CHEN
mei.chen@lse.ac.uk
EDUCATION
London School of Economics, BSc Management, 2023 - 2026, Predicted First
EXPERIENCE
Pro Bono Consultant, 180 Degrees Consulting, Oct 2024 - Mar 2025
- Interviewed 14 volunteers and recommended a rota change the charity adopted, freeing 6 hours a week
- Built a cost model showing the charity could save £9,000 a year by switching venue
Sales Associate, Uniqlo, Jun 2024 - Sep 2024
- Hit 120% of my weekly sales target in 9 of 12 weeks
POSITIONS OF RESPONSIBILITY
Founder, LSE Case Club, 2024 - Present
- Started a weekly case practice group that now has 70 members
SKILLS
Excel, PowerPoint, Python (pandas)
INTERESTS
Badminton (university team), Mandarin`,
    lines: { 'Interviewed 14 volunteers and recommended a rota change the charity adopted, freeing 6 hours a week': 'none',
      'Built a cost model showing the charity could save £9,000 a year by switching venue': 'none', 'Hit 120% of my weekly sales target in 9 of 12 weeks': 'none',
      'Started a weekly case practice group that now has 70 members': 'none' },
    comp: ['leadership', 'commercial', 'analytical', 'drive', 'communication'] },
  { name: 'Sam (AM, Edinburgh, mid)', route: 'am', cv: `SAM MACLEOD
sam.macleod@ed.ac.uk
EDUCATION
University of Edinburgh, MA Economics and Statistics, 2022 - 2026
EXPERIENCE
Summer Intern, Baillie Gifford, Jul 2025 - Aug 2025
- Researched European semiconductor companies for the global equity team
- Produced a 10-page note on ASML that the analyst used in a team meeting
Waiter, The Witchery, 2023 - 2025
- Worked weekend shifts in a busy fine-dining restaurant
POSITIONS OF RESPONSIBILITY
Portfolio Manager, Edinburgh University Investment Fund, 2024 - 2025
- Managed a £20,000 student portfolio sector with 4 analysts, returning 8% over the year
SKILLS
Excel, Bloomberg, Python
INTERESTS
Hill walking, chess`,
    lines: { 'Researched European semiconductor companies for the global equity team': 'sharpen', 'Produced a 10-page note on ASML that the analyst used in a team meeting': 'none',
      'Worked weekend shifts in a busy fine-dining restaurant': 'hurting', 'Managed a £20,000 student portfolio sector with 4 analysts, returning 8% over the year': 'none' },
    comp: ['leadership', 'commercial', 'communication', 'analytical'] },
];
