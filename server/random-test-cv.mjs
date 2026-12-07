import {randomInt} from 'node:crypto';
import {exportCv,renderCvHtml} from '../lib/cv-template.mjs';
import {overallScore} from '../lib/cv-fault-framework.mjs';
export const TEST_UNIVERSITIES=['University of Exeter','Keele University','University of Leeds','University of Warwick','University of Manchester','University of Nottingham'];
export function randomTestCv(university='',pick=randomInt){
 if(university&&!TEST_UNIVERSITIES.includes(university))throw Object.assign(Error('Choose one of the listed universities.'),{status:400});
 const firstName=['Daniel','Priya','James','Maya','Oliver','Sofia','Rohan','Amelia','Ethan','Grace','Aaron','Chloe'][pick(12)],surname=['Reed','Shah','Morgan','Patel','Clarke','Ahmed','Turner','Wilson','Singh','Taylor'][pick(10)],name=firstName+' '+surname,uni=university||TEST_UNIVERSITIES[pick(TEST_UNIVERSITIES.length)],bank=['Barclays','RBC','Nomura','Stifel'][pick(4)],companies=10+pick(9),errors=2+pick(4),team=4+pick(3),members=70+pick(9)*10,budget=3000+pick(7)*500,sponsors=2+pick(3),raised=1000+pick(7)*100,grade=72+pick(6),language=['French (conversational)','Spanish (conversational)','Gujarati (fluent)'][pick(3)],short=uni.replace(/^University of /,'').replace(/ University$/,''),start=2024;
 const cv=`${name}
${firstName.toLowerCase()}.${surname.toLowerCase()}@example.com | linkedin.com/in/${firstName.toLowerCase()}-${surname.toLowerCase()}-sample

EDUCATION
${uni}
BSc Economics | September ${start} - June ${start+3}
- Expected First-Class Honours (${grade}% average)
- Relevant modules: Corporate Finance, Econometrics, Financial Accounting
- A-levels: Mathematics (A*), Economics (A), History (A)

WORK EXPERIENCE
${bank}
Summer Analyst | June 2026 - August 2026
- Built comparable-company valuation tables for ${companies} UK businesses in Excel and flagged ${errors} pricing outliers for an associate's review.
- Checked 120 financial statements against source filings, corrected ${errors} EBITDA discrepancies and delivered the analysis before the client presentation.

${short} Investment Society
Equity Research Analyst | October 2025 - Present
- Analysed 6 consumer companies using DCF models and Bloomberg data, then presented a stock pitch adopted by the society's investment committee.
- Wrote a weekly markets briefing for ${members} members and explained the investment risks in 3 committee presentations.

EXTRACURRICULAR ACTIVITIES
${short} Finance Society
Treasurer | September 2025 - Present
- Led a team of ${team} students to run 4 careers events for ${members} members and secured ${sponsors} sponsors to cover the venue costs.
- Managed a GBP ${budget.toLocaleString('en-GB')} budget in Excel, reconciled expenses each month and finished the year GBP 400 under budget.
- Raised GBP ${raised.toLocaleString('en-GB')} for a local food bank by completing a half marathon alongside a full-time degree.

SKILLS & INTERESTS
Technical Skills: Excel (valuation models, pivot tables), Python (pandas), PowerPoint, Bloomberg
Languages: English (native), ${language}
Certifications: Bloomberg Market Concepts (2026)
Interests: Distance running (half marathon, 1h 45m), five-a-side football, business history`;
 const document=exportCv(cv),score=overallScore(cv,{route:'ibd',tests:{skipped:true}});
 return {fictional:true,cv,name,firstName,university:uni,route:'ibd',firm:'barclays',score:score.score,parts:score.parts,cvHtml:renderCvHtml(document)};
}
