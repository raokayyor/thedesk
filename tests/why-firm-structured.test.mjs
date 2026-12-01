import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
import{buildWhyFirm,validateWhyFirm,gradeWhyFirm,skillFor,WHY_FIRM_SCRIPT,SKILL_FROM_LINE}from'../lib/why-firm-answer.mjs';
import{structuredWhy}from'../lib/structured-why-firm.mjs';
const cv=n=>readFileSync(new URL('../test/fixtures/pdf-'+n+'.txt',import.meta.url),'utf8');
test('supplied PDF fixtures produce deterministic validated four-part answers and real rubric scores',()=>{for(const [n,score]of[['james',9],['sophie',10],['hannah',10]])for(const f of['barclays','jpm']){const r=buildWhyFirm(cv(n),f);assert(!r.unavailable,JSON.stringify(r));assert.equal(r.grade.score,score);assert(r.words<=90);assert(validateWhyFirm(r.answer,f,cv(n),r.proofLine).ok);assert.deepEqual(r,buildWhyFirm(cv(n),f));}});
test('generic answer is actually scored and unsupported firms do not generate',()=>{assert.equal(gradeWhyFirm("Barclays is a great British bank with global reach and I've always wanted to work in banking.",'barclays',cv('james')).score,1);assert(buildWhyFirm(cv('james'),'unknown-firm').unavailable);});
test('R2 preserves the approved Barclays opening; deal flow remains separate',()=>{
 const raw=cv('james'),r=buildWhyFirm(raw,'barclays');assert.equal(r.parts.angle,WHY_FIRM_SCRIPT.barclays.say);assert(r.answer.startsWith(WHY_FIRM_SCRIPT.barclays.say));assert(validateWhyFirm(r.answer,'barclays',raw,r.proofLine).ok);
 if(r.dealFlow){assert(r.dealFlow.fact);assert(!r.answer.includes(r.dealFlow.fact));assert(!validateWhyFirm(r.answer.replace(r.parts.angle,r.dealFlow.fact),'barclays',raw,r.proofLine).ok);}
});
test('validator rejects invented employers, numbers, approved but unmatched skills, missing actions and added sentences',()=>{const raw=cv('james'),r=buildWhyFirm(raw,'barclays');for(const bad of[r.answer.replace('Patel & Co Accountants','Goldman Sachs'),r.answer.replace(r.parts.proof,r.parts.proof.replace('data','42 data')),r.answer.replace(r.parts.proof,'At Patel & Co Accountants, bookkeeping for clients.'),r.answer.replace(r.parts.bring,WHY_FIRM_SCRIPT.barclays.bring.replace('{skill}',SKILL_FROM_LINE.at(-2)[1])),r.answer+' Barclays has a great reputation.'])assert(!validateWhyFirm(bad,'barclays',raw,r.proofLine).ok,bad);});
test('skill matching does not turn bare tools, prices, markets or large-company ledgers into unsupported skills',()=>{for(const line of['Built models of customer behaviour','Recorded £400 in a comparison table','Researched markets','Reconciled ledgers for a multinational manufacturer','Read about DCF valuation','Presented attendance figures to the class','Data entry for client accounts'])assert.equal(skillFor(line),null,line);});
test('selected firms remain authoritative, including unavailable first firms and empty targets',()=>{const row={input:{cvText:cv('james'),profile:{targetFirms:['PwC','Barclays'],targetSector:'Big Four'}}};assert.match(structuredWhy(row).answer,/PwC/);assert.throws(()=>structuredWhy(row,'','Goldman Sachs'));row.input.profile.targetFirms=['Barclays'];const r=structuredWhy(row,'A great bank.');assert.equal(r.draft.grade.score,9);assert(r.originalGrade);});

const upstreamCVs = {
james: `James Patel
EDUCATION
Leeds University Business School, BSc Accounting and Finance, 2023-2026. Predicted 2:1.
A-levels: Maths A, Economics A, History B.
EXPERIENCE
Sales Assistant, Next (part-time), Sep 2023 - present
- Helped customers and worked on the till
- Responsible for stock
- Worked weekends
Summer Intern, Patel & Co Accountants (family friend's firm), July 2024
- Helped with bookkeeping
- Did data entry in Excel for client accounts
- Shadowed the partner in client meetings
POSITIONS
Member, Leeds Finance Society
Football team member
SKILLS
Excel, PowerPoint, good communication, team player, hard working
Interests: investing, football, travelling`,
amelia: `Amelia Chen
EDUCATION
University of Bristol, BSc Economics, 2023-2026. Predicted 2:1.
EXPERIENCE
Corporate Finance Intern, Redcliffe Partners, Jul-Aug 2025
- Researched 12 UK software companies for a prospective acquisition screen
- Recorded business descriptions, revenue and EBITDA in an Excel comparison table
- Flagged 4 companies for further review because their recurring revenue models matched the screen brief
- Presented the comparison table and selection reasons to an associate
Team Member, Pho House (part-time), 2024-2025
- Trained 3 new colleagues on ordering and till procedures
- Worked 12 hours per week alongside university
POSITIONS
Member, Economics Society
LVMH valuation, University Corporate Finance project, 2025
- Built a DCF and trading-comparables valuation
- Tested revenue growth assumptions of 3%, 5% and 7% and presented valuation sensitivity to a 4-person seminar team
SKILLS
Excel (DCF, comps, pivot tables), PowerPoint`,
strong: `Priya Shah
EDUCATION
LSE, BSc Mathematics and Economics, 2023-2026. Predicted First.
EXPERIENCE
Spring Week, Goldman Sachs, Apr 2025
- Built a 3-statement model for a consumer company and pitched a buy recommendation to 2 VPs, which was selected as the top team pitch
Analyst Intern, Mid-market PE fund, Jul-Aug 2025
- Screened 40 healthcare targets and recommended 3, 1 of which went to IC
POSITIONS
President, LSE Investment Society: led 25 analysts, grew membership 40%
SKILLS
Excel (LBO, DCF, VBA), Python`,
sophie: `Sophie Grant
EDUCATION
University of Warwick, BSc Economics, 2023-2026. Predicted First.
EXPERIENCE
Spring Insight Programme, a UK investment bank, April 2025
- Worked in a team of 5 to build a pitch for a mid-cap acquisition and presented it to 2 Vice Presidents; our team's pitch was ranked first of 8
Audit Intern, regional accountancy firm, July-August 2025
- Tested 40 revenue transactions for a manufacturing client and flagged 3 that were booked in the wrong period, which the senior adjusted before sign-off
POSITIONS
Treasurer, Warwick Investment Society, 2024-2025
- Managed a £6,000 budget and organised 4 speaker events with 120+ attendees in total
Member, university netball team
SKILLS
Excel (DCF, comps, pivot tables), Python (pandas)
Interests: half-marathon running (1:52), writing a weekly markets newsletter for 300 subscribers`,
none: `Tom Lee
EDUCATION
University of Kent, BA History, 2024-2027.
EXPERIENCE
Barista, Costa Coffee (part-time), Oct 2024 - present
- Made drinks and served customers
- Opened and closed the shop
SKILLS
Microsoft Office, hard working, team player
Interests: reading, gym`,
};
test('all supplied upstream CVs validate for both approved firms; Amelia keeps four companies',()=>{for(const [name,raw]of Object.entries(upstreamCVs))for(const firm of ['barclays','jpm']){const r=buildWhyFirm(raw,firm);assert(!r.unavailable,name+'/'+firm+': '+JSON.stringify(r.errors));}assert.match(buildWhyFirm(upstreamCVs.amelia,'jpm').answer,/4 companies/);});
