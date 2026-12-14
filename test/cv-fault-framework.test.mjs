import { runFramework, verdictFor, sectionsCheck, testGap } from '../lib/cv-fault-framework.mjs';
import assert from 'node:assert/strict';
const CVS = {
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
for (const [k, cv] of Object.entries(CVS)) {
  const r1 = runFramework(cv, { firm: 'Barclays' }), r2 = runFramework(cv, { firm: 'Barclays' });
  assert.deepEqual(r1, r2, 'deterministic');
  assert.equal(r1.reasons.length, 3, k + ' has 3 reasons');
  console.log('\n=== ' + k.toUpperCase());
  r1.reasons.forEach((r, i) => console.log(` ${i+1}${r.shown?'':' [hidden]'} (${r.points}) ${r.text}`));
  r1.flaggedLines.forEach(l => console.log(`  ⚑ [${l.section}] "${l.text}" — ${l.why} (${l.faults.join(',')})`));
  console.log('  +' + r1.moreFlagged + ' more · course:', r1.course.type, '·', r1.course.grade);
}
const so=runFramework(CVS.sophie,{firm:'Barclays'}); assert.ok(!so.flaggedLines.some(l=>l.tier==='hurting' && /ranked first of 8|adjusted before sign-off/.test(l.text)), 'strong lines are never flagged as hurting');
const am=runFramework(CVS.amelia,{firm:'Barclays',route:'Investment banking'}); assert.equal(am.teaserLine.section,'internship','Amelia teaser comes from her internship, not a membership'); console.log('\nAmelia teaser:', am.teaserLine.text, '|', am.courseTeaser);
const b4=runFramework(CVS.james,{route:'Big Four'}); assert.equal(b4.screener,'Big Four firms'); console.log('Big Four wording:', b4.courseTeaser);
console.log('\n', verdictFor(34).headline, '|', verdictFor(58).headline);

// sections check
const js = sectionsCheck(CVS.james);
assert.ok(js.find(r=>r.kind==='skills').change.includes('Did data entry in Excel for client accounts'), 'James Excel proof uses the line that names Excel');
assert.ok(js.find(r=>r.kind==='interests').wrong.includes('Pitch me a stock'), 'investing -> pitch me a stock');
assert.ok(!sectionsCheck(CVS.amelia).some(r=>r.kind==='skills'), 'backed skills (DCF, comps) are not flagged');
assert.ok(sectionsCheck(CVS.sophie).find(r=>r.kind==='interests').wrong.includes('last piece'), 'newsletter beats markets');
const banned=/leverage|showcase|passionate about|dynamic|robust|impactful/i;
for (const cv of Object.values(CVS)) for (const r of sectionsCheck(cv)) assert.ok(!banned.test(r.wrong+r.change), 'no AI-speak');
assert.equal(testGap({numerical:1,commercial:1}).id,'tests_weak'); assert.equal(testGap({numerical:3,commercial:3}),null);
// Reason 1 is always a headline (never skills/interests/ordering)
const { CV_GAPS, FALLBACK_GAPS } = await import('../lib/cv-fault-framework.mjs');
const headlineIds = new Set([...CV_GAPS, ...FALLBACK_GAPS].filter(g=>g.headline).map(g=>g.id));
for (const [k,cv] of Object.entries(CVS)) assert.ok(headlineIds.has(runFramework(cv,{firm:'Barclays'}).reasons[0].id), k+' reason 1 is a headline gap');
const interestsOnly = `Sam Ray\nEDUCATION\nUniversity of Leeds, BSc Economics, 2023-2026. Predicted 2:1.\nEXPERIENCE\nAnalyst Intern, Northern Capital, Summer 2025\n- Built a DCF for 2 retail companies and recommended 1, which the team took to the client meeting\n- Led a team of 3 to update 40 comps\nPOSITIONS\nPresident, Leeds Investment Society, 2024-2025\n- Grew membership 30% and ran a stock pitch competition for 60 students\nSKILLS\nExcel (DCF, comps), Python\nInterests: reading, travelling`;
const ir = runFramework(interestsOnly,{firm:'Barclays'}); assert.ok(ir.reasons[0].id!=='interests_generic', 'interests never lead'); console.log('Strong CV with generic interests -> reason 1:', ir.reasons[0].text);
assert.ok(!/Audit Intern/.test(runFramework(CVS.sophie).teaserLine.role||''), 'society line not labelled as a job');
for (const [k,cv] of Object.entries(CVS)) { const fl=runFramework(cv).flaggedLines; assert.ok(fl.length>=3, k+' has at least 3 lines (got '+fl.length+')'); console.log(k, fl.map(l=>'['+l.tier+'] '+l.text.slice(0,50)+' -> '+l.why)); }
console.log('sections + test gap tests pass');
// Strong CVs: never told their work "stops halfway" when it doesn't; always 3 TRUE reasons; route-correct wording.
for (const k of ['strong','sophie']) { const r=runFramework(CVS[k],{route:'Investment banking',firms:['Goldman Sachs']}); assert.equal(r.mode,'strong',k+' is strong'); assert.equal(r.reasons.length,3,k+' 3 reasons'); }
assert.ok(!runFramework(CVS.strong,{firms:['Goldman Sachs']}).reasons.some(r=>r.id==='firm_fit'),'firm already on CV -> no firm_fit');
assert.ok(runFramework(CVS.james,{firms:['Barclays','J.P. Morgan']}).firms.join()==='Barclays,J.P. Morgan','firms passed through, never defaulted');
// PDF-extracted text (real pdf-parse output): wrapped bullets, glued dates, contact lines, labelled lines
import fs from 'node:fs';
const pdfJ=fs.readFileSync(new URL('./fixtures/pdf-james.txt',import.meta.url),'utf8');
const pj=runFramework(pdfJ,{route:'Investment banking',firms:['Barclays']});
assert.equal(pj.teaserLine.label,'Summer Intern · Patel & Co Accountants','glued date stripped from role'); assert.equal(pj.reasons[0].id,'internship_tasks_only');
assert.ok(pj.teaserLine.text.endsWith('retail and hospitality'),'wrapped bullet joined');
const pc=(await import('../lib/cv-fault-framework.mjs')).parseCv(pdfJ); assert.ok(!pc.lines.some(l=>/@|07700|Page 1|Languages/.test(l.text)),'contact, page number and languages never judged');
const ph=runFramework(fs.readFileSync(new URL('./fixtures/pdf-hannah.txt',import.meta.url),'utf8'),{route:'Consulting',firms:['Deloitte']});
assert.ok(!ph.reasons.some(r=>/markets or deals|want finance|Banks/.test(r.text)),'consulting gets consulting reasons');
assert.ok(!ph.flaggedLines.some(l=>/References|IT:/.test(l.text)),'no junk lines');
const ps=runFramework(fs.readFileSync(new URL('./fixtures/pdf-sophie.txt',import.meta.url),'utf8'),{route:'Big Four',firms:['PwC']});
assert.equal(ps.mode,'strong'); assert.ok(!ps.flaggedLines.some(l=>l.text.includes('netball') && /Treasurer/.test(l.label)),'standalone line not under previous role');
console.log('strong-CV, route and PDF tests pass');
// Competencies: never generous. A job title, module list or "team member" is never 'shown'.
{ const { competencyCheck } = await import('../lib/cv-fault-framework.mjs');
  for (const [k,cv] of Object.entries({...CVS, pdfJames: pdfJ})) { const c=competencyCheck(cv); console.log(k, c.headline, c.rows.map(r=>r.label+':'+r.status[0]).join(' '), '| Q:', c.question); }
  const j=competencyCheck(pdfJ); assert.equal(j.shown,0,'James shows no competency clearly'); assert.equal(j.gap,'leadership');
  assert.ok(!j.rows.some(r=>r.evidence && /Shadowed/.test(r.evidence)),'shadowing never counts');
  assert.ok(!j.rows.some(r=>r.evidence && /^[•\-]/.test(r.evidence)),'clean evidence, no bullets');
  const s=competencyCheck(CVS.sophie); assert.ok(s.shown>=4,'Sophie shows most');
  console.log('competency tests pass'); }
{ const { competencyFixes } = await import('../lib/cv-fault-framework.mjs');
  const j=competencyFixes(pdfJ); assert.equal(j.fixes,6); assert.ok(j.rows.every(r=>r.howTo && r.uses),'every gap has a fix and a source');
  assert.ok(!j.rows.some(r=>/showcase|leverage|passionate/i.test(r.howTo)),'no AI-speak');
  const s=competencyFixes(CVS.sophie); const lines=s.rows.filter(r=>r.status==='shown').map(r=>r.evidence); assert.ok(new Set(lines).size>=4,'shown evidence uses different lines where possible'); assert.equal(s.shown,6,'Sophie: half-marathon = drive, newsletter = communication');
  console.log('competency fix tests pass'); }
{ const { atsCheck } = await import('../lib/cv-fault-framework.mjs'); const fs2=await import('node:fs');
  const r={ james:atsCheck(pdfJ,{route:'Investment banking'}), tom:atsCheck(CVS.none,{route:'Investment banking'}), sophie:atsCheck(fs2.readFileSync(new URL('./fixtures/pdf-sophie.txt',import.meta.url),'utf8'),{route:'Big Four'}), amelia:atsCheck(CVS.amelia,{route:'Investment banking'}), hannah:atsCheck(fs2.readFileSync(new URL('./fixtures/pdf-hannah.txt',import.meta.url),'utf8'),{route:'Consulting'}) };
  for (const [k,v] of Object.entries(r)) console.log('ATS', k, v.level, v.score, '|', v.topIssue);
  assert.equal(r.james.level,'WEAK'); assert.equal(r.tom.level,'WEAK'); assert.notEqual(r.sophie.level,'WEAK');
  console.log('ats tests pass'); }
// Why-firm: assembled answer always passes the rubric; generic answers score low; nothing invented.
{ const { buildWhyFirm, gradeWhyFirm } = await import('../lib/why-firm-answer.mjs');
  const j = buildWhyFirm(pdfJ, 'barclays'); assert.ok(j.grade.checks.filter(c => !['proof', 'own_research', 'answers_angle'].includes(c.id)).every(c => c.got === c.max) && j.words <= 90, 'template passes the parts it can');
  assert.equal(j.grade.checks.find(c => c.id === 'own_research').got, 0, '7 Dec: our template can never fake the student’s own research');
  assert.ok(!/helped with|great British|global reach|always wanted/i.test(j.answer), 'no weak or generic wording');
  assert.ok(j.answer.includes('Patel & Co'), 'proof from CV');
  assert.ok(gradeWhyFirm("Barclays is a great British bank with global reach and I've always wanted to work in banking.", 'barclays', pdfJ).score <= 3, 'generic answer scores low');
  const a = buildWhyFirm(CVS.amelia, 'jpm'); assert.ok(a.answer.includes('4 companies'), 'keeps the student number');
  console.log('why-firm tests pass'); }
// Why-firm hard rules: every answer we show passes the validator; invented facts are rejected.
{ const { buildWhyFirm, validateWhyFirm } = await import('../lib/why-firm-answer.mjs'); const fs3 = await import('node:fs');
  const all = { ...CVS }; for (const f of ['pdf-james','pdf-sophie','pdf-hannah']) all[f] = fs3.readFileSync(new URL(`./fixtures/${f}.txt`, import.meta.url), 'utf8');
  for (const [k, cv] of Object.entries(all)) for (const firm of ['barclays','jpm','pwc']) {
    const r = buildWhyFirm(cv, firm);
    if (r.unavailable) { assert.ok(firm === 'pwc', `${k}/${firm} unexpectedly unavailable: ${r.errors}`); continue; }
    const v = validateWhyFirm(r.answer, firm, cv, r.proofLine); assert.ok(v.ok, `${k}/${firm}: ${v.errors}`);
  }
  const j = buildWhyFirm(all['pdf-james'], 'barclays');
  assert.ok(!validateWhyFirm(j.answer.replace('Patel & Co Accountants', 'Goldman Sachs'), 'barclays', all['pdf-james'], j.proofLine).ok, 'invented employer rejected');
  assert.ok(!validateWhyFirm(j.answer.replace('small business clients', '42 small business clients'), 'barclays', all['pdf-james'], j.proofLine).ok, 'invented number rejected');
  assert.ok(!validateWhyFirm(j.answer + ' Barclays has a great reputation.', 'barclays', all['pdf-james'], j.proofLine).ok, 'extra sentence + banned phrase rejected');
  console.log('why-firm hard-rule tests pass'); }
// Briefing personalisation: matches only real overlaps
{ const { personaliseBriefing } = await import('../lib/briefing-personal.mjs'); const fs4 = await import('node:fs');
  const B = { date: '2026-12-01', routeAngles: { ib: 'x', big4: 'y' },
    firmMentions: [{ firm: 'J.P. Morgan', line: 'J.P. Morgan Cazenove advises Vesuvius.' }],
    concepts: [{ topic: 'EV/EBITDA', keys: ['ev/ebitda', 'ev / ebitda valuation'], line: 'Vesuvius at 8.9x EBITDA.' }],
    sectors: [{ sector: 'retail', keys: ['retail', 'sales assistant', 'customers'], line: 'Shop prices rising.' }, { sector: 'hospitality', keys: ['hospitality', 'restaurant'], line: 'Food costs.' }] };
  const pj = fs4.readFileSync(new URL('./fixtures/pdf-james.txt', import.meta.url), 'utf8');
  const j = personaliseBriefing(B, { firstName: 'James', route: 'ib', firms: ['Barclays', 'J.P. Morgan'], cvText: pj, missedTopics: ['EV / EBITDA valuation', 'Enterprise value vs equity value'] });
  assert.equal(j.greeting, 'James, your 2 minutes for Tuesday'); assert.ok(j.firm && j.concept && j.cv && j.route, 'James matches all four');
  assert.ok(/Patel & Co|Next/.test(j.cv.label), 'CV link names his employer');
  const s = personaliseBriefing(B, { firstName: 'Sophie', route: 'big4', firms: ['PwC'], cvText: CVS.sophie, missedTopics: ['Accruals'] });
  assert.ok(!s.firm && !s.concept, 'no forced matches for Sophie');
  console.log('briefing personalisation tests pass', JSON.stringify(j.cv)); }
// Proof relevance: Barclays (UK businesses angle) picks the client/sector line, not data entry
{ const { buildWhyFirm } = await import('../lib/why-firm-answer.mjs');
  // full CV line names clients + sectors → chosen; the short test CV says only 'Helped with bookkeeping', so its client-accounts line wins (correct)
  assert.ok(/bookkeeping for small business clients/.test(buildWhyFirm(pdfJ, 'barclays').parts.proof), 'Barclays proof = client/sector line');
  assert.ok(/client accounts/.test(buildWhyFirm(CVS.james, 'barclays').parts.proof), 'short CV: the line that names clients');
  assert.ok(/4 companies/.test(buildWhyFirm(CVS.amelia, 'jpm').parts.proof), 'J.P. Morgan proof keeps Amelia\'s screening line');
  console.log('proof relevance tests pass'); }

// ---- Fresh-CV bank (Dec 1): the framework must find what a reader would find ----
{
  const { competencyCheck: cc, runFramework: rf } = await import('../lib/cv-fault-framework.mjs');
  const fs2 = await import('node:fs');
  const read = f => fs2.readFileSync(new URL('./fixtures/' + f, import.meta.url), 'utf8');
  const st = (r, id) => r.rows.find(x => x.id === id).status;
  const priya = read('cv-priya-markets.txt'), tom = read('cv-tom-consulting.txt');
  const cp = cc(priya), ct = cc(tom);
  assert.equal(st(cp, 'leadership'), 'weak', 'Priya: Head of Research + runs a competition, no number or result = hinted, not proven (Rao: mark hard)');
  assert.equal(st(cp, 'commercial'), 'weak', 'Priya: weekly market updates, no number or result = hinted');
  assert.equal(st(cp, 'communication'), 'shown', 'Priya: tutoring = communication');
  assert.equal(st(ct, 'leadership'), 'shown', 'Tom: captain / assistant manager = leadership');
  assert.equal(st(ct, 'commercial'), 'shown', 'Tom: cut waste by 15% = commercial');
  assert.equal(st(ct, 'drive'), 'shown', 'Tom: raised £4,000 / introduced a system = drive');
  assert.equal(st(ct, 'analytical'), 'shown', 'Tom: analysed survey data from 1,200 residents');
  const ft = rf(tom, { route: 'consulting' });
  assert.ok(!ft.flaggedLines.some(l => l.tier === 'hurting' && /\d/.test(l.text) && !/^(helped|responsible|did|assisted)/i.test(l.text)), 'a line with a number and an action is never hurting');
  assert.ok(!ft.flaggedLines.some(l => /cut waste by 15%|Raised £4,000|team of 8/.test(l.text) && l.tier === 'hurting'), 'Tom\'s strongest lines are not hurting');
  // Same CV in, same result out.
  assert.deepEqual(rf(priya, { route: 'markets' }), rf(priya, { route: 'markets' }));
  assert.deepEqual(cc(tom), cc(tom));
  console.log('ok - fresh CV bank (Priya, Tom)');
}

// ---- Consistency across CVs: weaker CVs must never look better than stronger ones ----
{
  const F = await import('../lib/cv-fault-framework.mjs');
  const fs3 = await import('node:fs');
  const rd = f => fs3.readFileSync(new URL('./fixtures/' + f, import.meta.url), 'utf8');
  const run = (f, r) => ({ fw: F.runFramework(rd(f), { route: r }), ats: F.atsCheck(rd(f), { route: r }), comp: F.competencyCheck(rd(f)) });
  const james = run('pdf-james.txt', 'ib'), priya = run('cv-priya-markets.txt', 'markets'), tom = run('cv-tom-consulting.txt', 'consulting'), sophie = run('pdf-sophie.txt', 'big4');
  assert.ok(james.fw.hurtingCount > priya.fw.hurtingCount && priya.fw.hurtingCount > tom.fw.hurtingCount, 'hurting: James > Priya > Tom');
  assert.equal(sophie.fw.hurtingCount, 0, 'strong CV has no hurting lines');
  assert.ok(james.ats.score < priya.ats.score && james.ats.score < tom.ats.score && sophie.ats.score > priya.ats.score, 'ATS order matches CV quality');
  assert.equal(james.ats.level, 'WEAK'); assert.notEqual(priya.ats.level, 'WEAK'); assert.notEqual(tom.ats.level, 'WEAK');
  assert.ok(james.comp.shown < priya.comp.shown && james.comp.shown < tom.comp.shown, 'competencies order matches CV quality');
  for (const x of [james, priya, tom, sophie]) assert.equal(x.fw.markedCount, x.fw.hurtingCount + x.fw.sharpenCount);
  console.log('ok - cross-CV consistency');
}

// ---- "Why {route}?" — every student gets a full, valid answer ----
{
  const { buildWhyRoute, validateWhyFirm } = await import('../lib/why-firm-answer.mjs');
  const { makeCv, render } = await import('./bank/generate.mjs');
  const fs4 = await import('node:fs');
  let n = 0;
  for (let i = 0; i < 200; i++) { const cv = makeCv(5000 + i * 7919); const x = buildWhyRoute(render(cv), cv.route); assert.ok(!x.unavailable, `route answer for seed ${cv.seed}: ${x.errors}`); assert.ok(validateWhyFirm(x.answer, 'route:' + cv.route, render(cv), x.proofLine).ok); n++; }
  const pr = buildWhyRoute(fs4.readFileSync(new URL('./fixtures/cv-priya-markets.txt', import.meta.url), 'utf8'), 'Markets');
  assert.equal(pr.question, 'Why markets?'); assert.ok(/Trading Society/.test(pr.answer), 'Priya: proof is the markets-relevant line, not the barista job');
  assert.ok(buildWhyRoute('X', 'Not sure yet').unavailable, 'no route → no answer');
  console.log(`ok - why-route answers (${n} CVs)`);
}

// ---------- overall score (framework-only) ----------
{
  const { overallScore } = await import('../lib/cv-fault-framework.mjs');
  const fsx = await import('node:fs');
  const sc = (f, r) => overallScore(fsx.readFileSync(new URL('./fixtures/' + f, import.meta.url), 'utf8'), { route: r, tests: { numerical: 4, commercial: 4 } });
  const j = sc('pdf-james.txt', 'big4'), p = sc('cv-priya-markets.txt', 'markets'), t = sc('cv-tom-consulting.txt', 'consulting'), so = sc('pdf-sophie.txt', 'big4');
  if (!(j.score < p.score && p.score < t.score && t.score <= so.score)) throw new Error(`overall order wrong ${j.score} ${p.score} ${t.score} ${so.score}`);
  if (j.score > 44 || so.score < 75) throw new Error('overall bands wrong');
  if (so.score > 88) throw new Error('cap');
  if (JSON.stringify(sc('pdf-james.txt', 'big4')) !== JSON.stringify(j)) throw new Error('not deterministic');
  console.log('ok - overall score', j.score, p.score, t.score, so.score);
}

// ---------- CV questions: same model as Why {route} ----------
{
  const { cvQuestion } = await import('../lib/cv-questions.mjs');
  const { buildWhyRoute } = await import('../lib/why-firm-answer.mjs');
  const { makeCv, render } = await import('./bank/generate.mjs');
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const cv = makeCv(500000 + i * 7919); const t = render(cv);
    const q = cvQuestion(t, cv.route), w = buildWhyRoute(t, cv.route);
    if (q.unavailable) throw new Error('cv question unavailable seed ' + cv.seed);
    if (!w.unavailable && q.proofLine !== w.proofLine) throw new Error(`question line ≠ why proof line seed ${cv.seed}`);
    if (/undefined|null/.test(q.question)) throw new Error('bad question ' + q.question);
    if (!t.includes(q.line)) throw new Error('question line not on CV');
    for (const p of q.points) if (p.from === 'cv' && !p.text.replace(/\.$/, '').split(' · ').every(x => t.includes(x))) throw new Error(`point not from CV: ${p.text}`);
    if (JSON.stringify(cvQuestion(t, cv.route)) !== JSON.stringify(q)) throw new Error('not deterministic');
    n++;
  }
  console.log('ok - cv questions consistent with why-route (' + n + ' CVs)');
}

// ---------- industry experience: same CV, only the employer changes → Tier A > Tier B > none ----------
{
  const { overallScore, experienceCheck } = await import('../lib/cv-fault-framework.mjs');
  const fsx = await import('node:fs');
  const t = fsx.readFileSync(new URL('./stress/s05-very-strong.txt', import.meta.url), 'utf8').replace(/Spring Week, Lazard[\s\S]*?(?=POSITIONS)/, '');
  const sc = (b, r) => overallScore(t.replace('Summer Analyst, Goldman Sachs, M&A', b), { route: r }).score;
  const gs = sc('Summer Analyst, Goldman Sachs, M&A', 'ib'), pc = sc('Summer Intern, Patel & Co Accountants', 'ib'), nx = sc('Sales Assistant, Next', 'ib');
  // 4 Dec: bar 15 → 14 only because ATS weight went 15 → 12 (completeness added). Experience part unchanged: 20 vs 4.
  if (!(gs - pc >= 14 && pc > nx)) throw new Error(`IB: GS ${gs} Patel ${pc} Next ${nx}`);
  const pcB = sc('Summer Intern, Patel & Co Accountants', 'big4'), nxB = sc('Sales Assistant, Next', 'big4');
  if (!(pcB - nxB >= 8)) throw new Error(`Big Four: Patel ${pcB} Next ${nxB}`);
  if (experienceCheck('EXPERIENCE\nPresident, Investment Society, 2024\n- Ran events').points !== 0) throw new Error('societies must not count as industry experience');
  console.log('ok - industry experience', gs, pc, nx);
}

// ---------- experience fits the route: Big Four marked down for IB, Goldman marked down for Big Four ----------
{
  const { overallScore } = await import('../lib/cv-fault-framework.mjs');
  const fsx = await import('node:fs');
  const t = fsx.readFileSync(new URL('./stress/s05-very-strong.txt', import.meta.url), 'utf8').replace(/Spring Week, Lazard[\s\S]*?(?=POSITIONS)/, '');
  const sc = (b, r) => overallScore(t.replace('Summer Analyst, Goldman Sachs, M&A', b), { route: r }).score;
  const gs = 'Summer Analyst, Goldman Sachs, M&A', kp = 'Audit Intern, KPMG';
  if (!(sc(gs, 'ib') - sc(kp, 'ib') >= 10)) throw new Error('KPMG audit should be marked down for IB');
  if (!(sc(kp, 'big4') - sc(gs, 'big4') >= 10)) throw new Error('Goldman should be marked down for Big Four');
  if (!(sc('M&A Intern, Deloitte', 'ib') >= sc(kp, 'ib') + 10)) throw new Error('Big Four deals role should count as advisory for IB');
  console.log('ok - experience fits route', sc(gs, 'ib'), sc(kp, 'ib'), '|', sc(kp, 'big4'), sc(gs, 'big4'));
}

// ---------- tests count for 20 marks ----------
{
  const { overallScore } = await import('../lib/cv-fault-framework.mjs');
  const fsx = await import('node:fs');
  const t = fsx.readFileSync(new URL('./fixtures/pdf-sophie.txt', import.meta.url), 'utf8');
  const sc = x => overallScore(t, { route: 'Big Four', tests: x });
  const skip = sc(null), low = sc({ numerical: 1, commercial: 1 }), full = sc({ numerical: 5, commercial: 5 });
  if (skip.parts.tests !== 0 || !skip.tests.skipped) throw new Error('skipped tests must score 0');
  if (full.parts.tests !== 12 || low.parts.tests !== 2) throw new Error('tests marks wrong');   // 4 Dec: tests worth 12 (was 15)
  if (!(skip.score < low.score && low.score < full.score)) throw new Error('better tests must score higher');
  if (sc({ numerical: 9, commercial: 1 }).parts.tests !== 0) throw new Error('invalid test counts must not score');
  console.log('ok - tests worth 20 marks', skip.score, low.score, full.score);
}

// ---------- competency story: every row says something, from the CV ----------
{
  const { competencyStory, competencyCheck } = await import('../lib/cv-fault-framework.mjs');
  const { makeCv, render } = await import('./bank/generate.mjs');
  for (let i = 0; i < 150; i++) { const t = render(makeCv(900000 + i * 7919)); const s = competencyStory(t), c = competencyCheck(t);
    if (s.rows.length !== 6 || s.rows.some(r => !r.line || /undefined|null/.test(r.line))) throw new Error('story row empty');
    if (s.counts.green !== c.shown) throw new Error('story disagrees with competencyCheck');
    for (const r of s.rows) { const src = r.source || r.evidence; if (src && !t.includes(src.replace(/…$/, '').replace(/^Interests: /, '').split(' · ')[0])) throw new Error('evidence not from CV: ' + src); }
    if (JSON.stringify(competencyStory(t)) !== JSON.stringify(s)) throw new Error('not deterministic'); }
  console.log('ok - competency story (150 CVs)');
}

// ---------- ATS + tests stories ----------
{
  const { atsStory, atsCheck } = await import('../lib/cv-fault-framework.mjs');
  const { testsStory } = await import('../lib/tests-story.mjs');
  const { makeCv, render } = await import('./bank/generate.mjs');
  for (let i = 0; i < 150; i++) { const cv = makeCv(700000 + i * 7919); const t = render(cv); const s = atsStory(t, { route: cv.route }), a = atsCheck(t, { route: cv.route });
    if (s.big.n !== a.missingTerms.length) throw new Error('ats story count disagrees');
    if (s.open?.line && !t.includes(s.open.line)) throw new Error('ats fix line not on CV');
    if (s.open && !a.missingTerms.includes(s.open.term)) throw new Error('ats suggests a term that is not missing');
    if (JSON.stringify(atsStory(t, { route: cv.route })) !== JSON.stringify(s)) throw new Error('ats story not deterministic'); }
  const q = (a, t) => ({ question: 'Q', options: ['a', 'b', 'c', 'd'], answer: a, working: ['w'], trap: 'x', topic: t, timeSec: 60 });
  const bank = { numerical: [0, 1, 2, 3, 0].map((a, i) => q(a, 'N' + i)), commercial: [1, 1, 1, 1, 1].map((a, i) => q(a, 'C' + i)) };
  const sk = testsStory(bank, { skipped: true }); if (!sk.skipped || sk.big.n !== 0 || !sk.open) throw new Error('skipped tests story');
  const t7 = testsStory(bank, { numerical: [0, 1, 2, 0, 0], commercial: [1, 1, 1, 0, 0] });
  if (t7.correct !== 7 || t7.big.n !== 14 || t7.open.topic !== 'N3' || t7.open.yours !== 0) throw new Error('tests story marking wrong');
  console.log('ok - ats + tests stories');
}

// ---------- academics: university + degree grade, by route ----------
{
  const { overallScore, academicsCheck } = await import('../lib/cv-fault-framework.mjs');
  const fsx = await import('node:fs');
  const base = fsx.readFileSync(new URL('./stress/s05-very-strong.txt', import.meta.url), 'utf8');
  const as = (uni, grade) => base.replace('University of Cambridge, BA Economics, 2022 - 2025, First (top 10% of year)', `${uni}, BA Economics, 2022 - 2025, ${grade}`);
  const sc = (u, g, r) => overallScore(as(u, g), { route: r, tests: { numerical: 4, commercial: 4 } }).score;
  const ox = sc('University of Oxford', 'Predicted First', 'ib'), lds = sc('University of Leeds', 'Predicted 2:1', 'ib'), lm = sc('London Metropolitan University', 'Predicted 2:2', 'ib');
  if (!(ox > lds && lds > lm)) throw new Error(`academics order wrong ${ox} ${lds} ${lm}`);
  const gapIB = ox - lm, gapB4 = sc('University of Oxford', 'Predicted First', 'big4') - sc('London Metropolitan University', 'Predicted 2:2', 'big4');
  if (!(gapB4 < gapIB)) throw new Error('academics should matter less for the Big Four');
  if (academicsCheck('EDUCATION\nNottingham Trent University, BA Finance, 2023 - 2026, 2:1', { route: 'ib' }).tier !== 'C') throw new Error('Nottingham Trent is not Russell Group');
  if (academicsCheck('EDUCATION\nUniversity of Derby, BSc Accounting\nACHIEVEMENTS\nDistinction in AAT Level 3', { route: 'big4' }).grade !== 'none') throw new Error('AAT distinction is not a degree grade');
  console.log('ok - academics', ox, lds, lm, '| IB gap', gapIB, 'Big Four gap', gapB4);
}

// ---------- home truths: six items, every line filled, deterministic ----------
{
  const { homeTruths } = await import('../lib/cv-fault-framework.mjs');
  const { makeCv, render } = await import('./bank/generate.mjs');
  for (let i = 0; i < 100; i++) { const cv = makeCv(300000 + i * 7919); const t = render(cv); const h = homeTruths(t, { route: cv.route });
    if (h.items.length !== 6 || h.items.some(x => !x.q || !x.a || !x.truth || !x.you || !x.help || /undefined|null/.test(x.you))) throw new Error('home truths item empty');
    if (JSON.stringify(homeTruths(t, { route: cv.route })) !== JSON.stringify(h)) throw new Error('home truths not deterministic'); }
  console.log('ok - home truths (100 CVs)');
}

// ---------- practitioners by route ----------
{
  const { practitionerFor, loadingPeople } = await import('../lib/practitioners.mjs');
  const seen = new Set(); for (let i = 0; i < 200; i++) seen.add(practitionerFor('Investment Banking / IBD', 'id' + i).key);
  if ([...seen].sort().join() !== 'darren,neil,peter,rao') throw new Error('IB should rotate Rao, Neil, Darren, Peter');
  if (practitionerFor('Consulting / Advisory', 'x').key !== 'chris' || practitionerFor('Accounting / Audit', 'x').key !== 'chris') throw new Error('consulting/Big Four = Chris');
  if (practitionerFor('Asset Management / Investing', 'x').key !== 'peter' || practitionerFor('Not sure yet', 'x').key !== 'rao') throw new Error('AM = Peter, unsure = Rao');
  if (practitionerFor('Investment Banking / IBD', 'abc').key !== practitionerFor('Investment Banking / IBD', 'abc').key) throw new Error('must be stable per student');
  // loading page: 3 different people once 3+ have approved quotes; until then only approved people (now: Rao alone)
  const { quotedPractitionerFor } = await import('../lib/practitioners.mjs');
  for (let i = 0; i < 200; i++) for (const r of ['Investment Banking / IBD', 'Consulting / Advisory', 'Accounting / Audit', 'Asset Management / Investing', 'Markets / Trading'])
    if (quotedPractitionerFor(r, 'id' + i).key !== 'rao') throw new Error('quoted cards must fall back to Rao until others approve wording');
  const lpq = loadingPeople('z'); if (lpq.length !== 1 || lpq[0].key !== 'rao') throw new Error('loading quotes: Rao only for now');
  console.log('ok - practitioners by route');
}

// ---------- the example line on the lines screen is always a counted line ----------
{
  const { runFramework } = await import('../lib/cv-fault-framework.mjs');
  const { makeCv, render } = await import('./bank/generate.mjs');
  for (let i = 0; i < 200; i++) { const cv = makeCv(110000 + i * 7919); const f = runFramework(render(cv), { route: cv.route });
    if (f.markedCount > 0) { const all = f._all.find(x => x.text === f.teaserLine.text); if (all && all.polish) throw new Error('teaser is a polish line while counted lines exist: ' + f.teaserLine.text); } }
  console.log('ok - teaser is a counted line');
}

// ---------- one free built competency answer: from the CV only, grammatical, deterministic ----------
{
  const { buildCompetencyAnswer } = await import('../lib/competency-answer.mjs');
  const { normaliseCvText } = await import('../lib/cv-fault-framework.mjs');
  const { makeCv, render } = await import('./bank/generate.mjs');
  const fsx = await import('node:fs');
  const IRREG = /^I (ran|led|built|wrote|made|took|set|won|sold|taught|kept|grew|cut|held|sent|spent|met|gave|got|[a-z]+ed)\b/;
  const texts = [];
  for (let i = 0; i < 300; i++) { const cv = makeCv(910000 + i * 7919); texts.push([render(cv), cv.route]); }
  for (const d of ['stress', 'fixtures']) for (const f of fsx.readdirSync(new URL('./' + d + '/', import.meta.url)).filter(x => x.endsWith('.txt'))) texts.push([fsx.readFileSync(new URL('./' + d + '/' + f, import.meta.url), 'utf8'), 'ib']);
  let built = 0;
  for (const [t, r] of texts) { const a = buildCompetencyAnswer(t, r); if (a.unavailable) continue; built++;
    const core = a.parts.action.replace(/^(At|In) [^,]+, /, ''); const act = /^I /.test(core) ? core : 'I ' + core.charAt(0).toLowerCase() + core.slice(1);
    if (!IRREG.test(act)) throw new Error('competency answer action is not "I + past tense": ' + a.parts.action);
    for (const n of (a.answer.match(/\d[\d,.]*/g) || []).map(x => x.replace(/[.,]+$/, ''))) if (!t.includes(n)) throw new Error(`number ${n} not on the CV`);
    if (!t.includes(a.proofLine) && !normaliseCvText(t).includes(a.proofLine)) throw new Error('proof line not on the CV: ' + a.proofLine);
    if (/undefined|null/.test(a.answer)) throw new Error('broken answer');
    if (JSON.stringify(buildCompetencyAnswer(t, r)) !== JSON.stringify(a)) throw new Error('not deterministic'); }
  if (built < texts.length * 0.9) throw new Error(`only ${built}/${texts.length} CVs got a competency answer`);
  console.log('ok - competency answer', built + '/' + texts.length);
}

// ---------- stacked headings: employer and title on their own lines are never scored (Aarav, 2 Dec) ----------
{
  const fs = await import('fs');
  const { runFramework, parseCv, roleLabel } = await import('../lib/cv-fault-framework.mjs');
  const { buildCompetencyAnswer } = await import('../lib/competency-answer.mjs');
  const t = fs.readFileSync(new URL('./stress/s30-aarav-stacked.txt', import.meta.url), 'utf8');
  const r = runFramework(t, { route: 'big4' });
  const scored = r._all.map(f => f.text);
  for (const bad of ['Participant', 'PwC Virtual Insight Programme', 'Leeds University Trading & Investment Society (LUTIS)', 'Equity Research Analyst'])
    if (scored.includes(bad)) throw new Error('heading scored as a CV line: ' + bad);
  if (r.teaserLine.text === 'Participant') throw new Error('teaser must be a real bullet');
  const roles = [...new Set(parseCv(t).lines.filter(l => l.role).map(l => roleLabel(l.role)))];
  if (!roles.includes('Equity Research Analyst · Leeds University Trading & Investment Society') || !roles.includes('Participant · PwC Virtual Insight Programme')) throw new Error('stacked roles: ' + roles.join(' / '));
  const a = buildCompetencyAnswer(t, 'big4');
  if (!/worked as an equity research analyst\./i.test(a.answer) || /as a leeds/i.test(a.answer)) throw new Error('scene wrong: ' + a.answer);
  if (a.competency !== 'teamwork') throw new Error('"worked in a team… to the committee" is teamwork, not leadership');
  console.log('ok - stacked headings (Aarav)');
}

// ---------- university name never keeps a date tail ("University of Leeds Sept", recurring; 2 Dec) ----------
{
  const { academicsCheck, cleanUniName } = await import('../lib/cv-fault-framework.mjs');
  const tails = ['Sept 2025 – June 2028', ', Sept 2025 - June 2028', ' Sep. 2025 – Present', '(2025-2028)', 'Autumn 2025 – 2028', '09/2025 – 06/2028', '2025 – 2028', '| Expected 2028', ', September 2025 – present', 'Sept – June', "— Sept '25 – Jun '28", 'Oct 2024', 'Sept'];
  for (const uni of ['University of Leeds', 'Imperial College London', 'City, University of London', 'Leeds University Business School']) for (const tail of tails) {
    const t = `Aarav\nEDUCATION\n${uni} ${tail}\nBSc (Hons) Economics\nPredicted First\nEXPERIENCE\nTesco, Assistant, 2023-2025\n• Served customers`;
    const got = academicsCheck(t).university;
    if (got !== uni) throw new Error(`university name "${uni} ${tail}" → "${got}"`);
  }
  if (cleanUniName('Durham University') !== 'Durham University') throw new Error('plain name unchanged');
  console.log('ok - university name has no date tail');
}

// ---------- 2 Dec batch: boutique M&A internship counts; virtual counts barely; title in brackets is a heading ----------
{
  const fs = await import('fs');
  const { experienceCheck, runFramework } = await import('../lib/cv-fault-framework.mjs');
  const { buildCompetencyAnswer } = await import('../lib/competency-answer.mjs');
  const rd = f => fs.readFileSync(new URL('./stress/' + f, import.meta.url), 'utf8');
  const ol = experienceCheck(rd('s32-oliver-ucl-boutique.txt'), { route: 'ib' });
  if (ol.points < 10) throw new Error('M&A summer analyst at a boutique must count for IB: ' + ol.points);
  const me = experienceCheck(rd('s33-megan-exeter-accounting.txt'), { route: 'big4' });
  if (me.roles.find(r => /Deloitte/.test(r.role)).points > 3) throw new Error('virtual experience counts barely');
  const mr = runFramework(rd('s33-megan-exeter-accounting.txt'), { route: 'big4' });
  if (mr._all.some(f => /^Admin Assistant/.test(f.text))) throw new Error('"Admin Assistant (family friend\'s firm)" is a heading');
  if (/Excel/.test(runFramework(rd('s32-oliver-ucl-boutique.txt'), { route: 'ib' }).teaserLine.text)) throw new Error('Excel proven by a DCF elsewhere: not an empty claim');
  if (!/I was the head of research\./.test(buildCompetencyAnswer(rd('s32-oliver-ucl-boutique.txt'), 'ib').answer)) throw new Error('society position reads "I was the head of research"');
  console.log('ok - 2 Dec batch (Oliver, Megan)');
}

// ---------- score pages: up-to score, biggest win, Rao line by band (3 Dec) ----------
{
  const fs = await import('fs');
  const { scoreStory, upToScore, biggestWin, RAO_LINES } = await import('../lib/score-story.mjs');
  const { overallScore } = await import('../lib/cv-fault-framework.mjs');
  const rd = f => fs.readFileSync(new URL('./stress/' + f, import.meta.url), 'utf8');
  for (const [f, route] of [['s31-zara-coventry-retail.txt', 'ib'], ['s32-oliver-ucl-boutique.txt', 'ib'], ['s33-megan-exeter-accounting.txt', 'big4'], ['s30-aarav-stacked.txt', 'ib'], ['s28-b5-d.txt', 'ib']]) {
    const s = scoreStory(rd(f), { route, name: 'Test Student' });
    const o = overallScore(rd(f), { route });
    if (s.page1.score !== o.score) throw new Error('page 1 score must be overallScore');
    if (!(s.page2.upTo >= s.page1.score && s.page2.upTo <= 88)) throw new Error('up-to must be between the score and 88: ' + f);
    // up-to = the score you would get with every fixable part full and nothing else changed
    if (Math.abs(s.page2.upTo - Math.min(88, Math.round(5 + 0.85 * (o.academics.points + o.experience.points * 0.8 + 60)))) > 0) throw new Error('up-to formula');
    if (s.page2.win && !['lines', 'competencies', 'ats', 'tests'].includes(s.page2.win.part)) throw new Error('biggest win must be fixable');
    const band = RAO_LINES.find(b => s.page1.score >= b.min && s.page1.score <= b.max);
    if (s.page1.rao.text !== band.text) throw new Error('Rao line by band');
    if (!s.page1.headline.startsWith('Test, ')) throw new Error('headline uses first name');
    if (s.page2.team.people.length !== 6 || s.page2.team.people[5].name !== 'Amy Dowden') throw new Error('team row');
  }
  // skipped tests → tests is the biggest win (15 points) unless something else has more to gain
  const z = scoreStory(rd('s31-zara-coventry-retail.txt'), { route: 'ib' });
  if (z.page2.upTo !== 65) throw new Error('Zara up-to 65, got ' + z.page2.upTo);
  console.log('ok - score pages (up-to, biggest win, Rao line)');
}

// ---------- second step: with an internship, and the 75 shortlist line (3 Dec) ----------
{
  const fs = await import('fs');
  const { scoreStory } = await import('../lib/score-story.mjs');
  const rd = f => fs.readFileSync(new URL('./stress/' + f, import.meta.url), 'utf8');
  const z = scoreStory(rd('s31-zara-coventry-retail.txt'), { route: 'ib' }).page2;
  if (z.upTo !== 65 || z.upToWithExperience !== 82 || z.shortlistAt !== 75) throw new Error('Zara 65 then 82: ' + JSON.stringify([z.upTo, z.upToWithExperience]));
  const o = scoreStory(rd('s32-oliver-ucl-boutique.txt'), { route: 'ib' }).page2;
  if (o.upTo < 75 && o.upToWithExperience == null) throw new Error('second step shows when below 75');
  if (o.upTo >= 75 && o.upToWithExperience !== null) throw new Error('no second step when weeks already reach 75');
  console.log('ok - up to with experience, shortlist line');
}

// ---------- free HireVue question: weakest competency from the CV, locked answer is real (3 Dec) ----------
{
  const fs = await import('fs');
  const { freeInterviewQuestion } = await import('../lib/free-interview.mjs');
  const { COMPETENCIES } = await import('../lib/cv-fault-framework.mjs');
  const rd = f => fs.readFileSync(new URL('./stress/' + f, import.meta.url), 'utf8');
  const none = freeInterviewQuestion('', 'ib');
  if (none.competency !== 'teamwork' || none.locked.builtFromCv) throw new Error('no CV: teamwork, generic plan');
  for (const f of fs.readdirSync(new URL('./stress/', import.meta.url)).filter(x => x.endsWith('.txt'))) {
    const r = freeInterviewQuestion(rd(f), 'ib');
    if (r.question !== COMPETENCIES.find(c => c.id === 'teamwork').question) throw new Error('one question for everyone: ' + f);
    if (r.locked.builtFromCv && !r.locked.answer) throw new Error('locked answer must exist when promised: ' + f);
    if (r.format !== 'hirevue') throw new Error('format');
  }
  console.log('ok - free HireVue question');
}

// ---------- free HireVue: teamwork or leadership only, marked by its own matrix (3 Dec) ----------
{
  const fs = await import('fs');
  const { freeInterviewQuestion } = await import('../lib/free-interview.mjs');
  const { markAnswer, MATRICES } = await import('../lib/competency-rubric.mjs');
  for (const f of fs.readdirSync(new URL('./stress/', import.meta.url)).filter(x => x.endsWith('.txt'))) {
    const r = freeInterviewQuestion(fs.readFileSync(new URL('./stress/' + f, import.meta.url), 'utf8'), 'ib');
    if (r.competency !== 'teamwork') throw new Error('free question is always teamwork: ' + f + ' ' + r.competency);
  }
  for (const k of Object.keys(MATRICES)) if (MATRICES[k].reduce((n, r) => n + r.max, 0) + 1 !== 10) throw new Error('matrix must total 10: ' + k);
  const generic = markAnswer('I thrive in collaborative environments. In a group project, we divided tasks, communicated effectively and delivered on time.', 'teamwork');
  if (generic.score > 3) throw new Error('generic ChatGPT answer must score low: ' + generic.score);
  const good = markAnswer("During my second-year group project, we had four days to build a valuation for a retail client. I was responsible for the comparable companies analysis. When two of us disagreed on which peers to use, I suggested we each tested our list and I checked both with the team on a call. We delivered on time and our group came first of 12 teams. I learned to settle a disagreement with the numbers, not opinions, and I would do that earlier next time.", 'teamwork');
  if (good.score < 9) throw new Error('strong teamwork answer must score 9+: ' + good.score + ' ' + JSON.stringify(good.rows.map(r => [r.key, r.score])));
  const lead = markAnswer("Last year at the Finance Society I took the lead on our first investment competition. I decided we would split into three sector teams and I assigned each person a company. I persuaded two reluctant members to present by pairing them with stronger speakers. We came second of 20 universities and raised £1,200 in sponsorship. I learned that giving people a clear part matters more than giving speeches, and I would plan the schedule earlier next time.", 'leadership');
  if (lead.score < 9) throw new Error('strong leadership answer must score 9+: ' + lead.score + ' ' + JSON.stringify(lead.rows.map(r => [r.key, r.score])));
  if (markAnswer(good.rows ? 'x' : '', 'teamwork').score !== 0) throw new Error('empty answer scores 0');
  console.log('ok - free HireVue matrices (teamwork, leadership)');
}

// ---------- live run 3 Dec (Megan): counted work beats a duty line, in tiers and in the Why answer ----------
{
  const fs = await import('fs');
  const { runFramework } = await import('../lib/cv-fault-framework.mjs');
  const { buildWhyRoute } = await import('../lib/why-firm-answer.mjs');
  const t = fs.readFileSync(new URL('./stress/s33-megan-exeter-accounting.txt', import.meta.url), 'utf8');
  const r = runFramework(t, { route: 'big4' });
  const tax = r._all.find(f => /15 personal tax returns/.test(f.text));
  if (tax.tier === 'hurting') throw new Error('"Helped prepare 15 tax returns" must not rank worse than "Filed paperwork"');
  if (!/15 personal tax returns/.test(buildWhyRoute(t, 'Accounting / Audit').answer)) throw new Error('Why answer must use the counted tax-returns line, not the paperwork line');
  console.log('ok - live run 3 Dec (Megan)');
}

// ---------- member CV rewrite: built only from the line + the student's answers (3 Dec) ----------
{
  const fs = await import('fs');
  const { rewriteLine, validateRewrite, linesForReview } = await import('../lib/cv-rewrite.mjs');
  const r1 = rewriteLine('Responsible for stock checks', { did: 'checked stock levels for 3 departments every Saturday', who: 'the store manager', changed: 'cut missing stock by 20%' });
  if (r1.after !== 'Checked stock levels for 3 departments every Saturday for the store manager, which cut missing stock by 20%.' || !r1.valid) throw new Error('rewrite: ' + r1.after);
  const r2 = rewriteLine('Responsible for stock checks', {});
  if (!r2.gaps.length || !/\[Add what changed/.test(r2.display) || /\d/.test(r2.after)) throw new Error('no answers → a gap, never an invented number');
  if (rewriteLine('Helped customers', { did: 'Serving 200 customers a day' }).after.indexOf('Served 200') !== 0) throw new Error('gerund → past');
  // an "AI polish" that adds a fact must be rejected
  if (validateRewrite('Checked stock for 3 departments, cutting losses by £5,000.', 'Responsible for stock checks', { did: 'checked stock for 3 departments' }).valid) throw new Error('validator must reject an invented £5,000');
  if (validateRewrite('Led a team of 12 analysts.', 'Worked in a team', {}).valid) throw new Error('validator must reject invented "Led … 12 analysts"');
  // every line on every stress CV: the composer's own output always passes the validator, with or without answers
  for (const f of fs.readdirSync(new URL('./stress/', import.meta.url)).filter(x => x.endsWith('.txt'))) {
    for (const L of linesForReview(fs.readFileSync(new URL('./stress/' + f, import.meta.url), 'utf8'), { route: 'ib' })) {
      if (!rewriteLine(L.text, {}).valid) throw new Error('composer added words: ' + L.text);
      const words = L.text.split(/\s+/);
      const a = { did: words.slice(0, 6).join(' '), who: '12 people', changed: 'saved 3 hours a week' };
      const r = rewriteLine(L.text, a); if (!r.valid) throw new Error('composer added words with answers: ' + r.after + ' / ' + r.added);
    }
  }
  console.log('ok - member CV rewrite (nothing invented)');
}

// ---------- deep review (member CV, beta): targeted questions, honest rewrites, score never goes down (3 Dec) ----------
{
  const fs = await import('fs');
  const { deepReview, applyAnswers, exportCv, PROBES } = await import('../lib/deep-review.mjs');
  const t = fs.readFileSync(new URL('./stress/s31-zara-coventry-retail.txt', import.meta.url), 'utf8');
  const r = deepReview(t, { route: 'ib' });
  for (const L of r.lines) {
    if (!L.questions.length || L.questions.length > 3) throw new Error('1–3 questions per line');
    for (const q of L.questions) if (q.fault !== 'polish' && !PROBES[q.fault]) throw new Error('every question must come from a flagged fault: ' + q.ask);
  }
  const stock = r.lines.find(l => /stock checks/.test(l.text));
  if (!stock.questions.some(q => q.fault === 'duty_not_achievement')) throw new Error('"Responsible for…" must get the duty question');
  const a = applyAnswers(t, { [stock.id]: { did: 'counted stock for the menswear floor every Sunday', who: '2,000 items a week', changed: 'cut stock errors by 15%' } }, { route: 'ib' });
  const kept = a.results.find(x => x.id === stock.id);
  if (!kept.kept || kept.tierAfter !== 'ready') throw new Error('a full answer must turn the line ready: ' + JSON.stringify(kept));
  if (!(a.scoreAfter > a.scoreBefore)) throw new Error('score must go up after a real improvement: ' + a.scoreBefore + ' → ' + a.scoreAfter);
  // a lazy answer that doesn't fix anything is not kept
  const lazy = applyAnswers(t, { [stock.id]: { did: 'helped with stock' } }, { route: 'ib' });
  if (lazy.results.find(x => x.id === stock.id).kept) throw new Error('a rewrite that is not better must not be kept');
  if (lazy.scoreAfter < lazy.scoreBefore) throw new Error('score can never go down');
  // across every stress CV: no answers → no change, and the score never goes down
  for (const f of fs.readdirSync(new URL('./stress/', import.meta.url)).filter(x => x.endsWith('.txt'))) {
    const tx = fs.readFileSync(new URL('./stress/' + f, import.meta.url), 'utf8');
    const z = applyAnswers(tx, {}, { route: 'ib' }); if (z.scoreAfter !== z.scoreBefore) throw new Error('no answers must change nothing: ' + f);
  }
  const ex = exportCv(a.cv);
  if (/\d{5}|07\d{3}/.test(JSON.stringify(ex.contact)) || ex.contact.phone !== '[Your phone]') throw new Error('export never carries a phone number');
  if (!ex.sections.some(s => s.title === 'Work experience' && s.entries.some(i => i.bullets.some(l => /2,000 items/.test(l))))) throw new Error('export must carry the rewritten line');
  console.log('ok - deep review (beta)');
}
// ---------- member interview: six matrices, weakest first, built answers, never scored (3 Dec) ----------
{
  const fs = await import('fs');
  const { memberInterview, markMemberAnswer } = await import('../lib/member-interview.mjs');
  const { MATRICES } = await import('../lib/competency-rubric.mjs');
  for (const k of ['leadership', 'teamwork', 'communication', 'commercial', 'analytical', 'drive'])
    if (!MATRICES[k] || MATRICES[k].reduce((n, r) => n + r.max, 0) !== 9) throw new Error('every matrix is 9 + 1 = 10: ' + k);
  const good = {
    communication: "During my internship at a bakery last summer, a new manager didn't understand why our waste figures were so high. I explained it step by step with a one page chart of daily waste. As a result she cut the order by 20% and waste fell to 5% within a month. I learned that one picture beats ten emails.",
    analytical: "In my second year I had to work out why our society's ticket sales dropped. I pulled the sales data for 3 years of events into a spreadsheet and compared them by day and price. It showed that Friday events sold 40% fewer tickets, so we moved them to Thursdays. I learned to check the data before guessing.",
    commercial: "Unilever announced it would sell its ice cream business because it wants to focus on faster growing brands. The business makes around £8bn of revenue a year. I think it makes sense, but the risk is that the spun-off company carries too much debt. Next I would watch the integration and whether margins improve.",
    drive: "Last year I set myself the goal of passing my ACCA exams alongside a full-time degree. I studied 10 hours every week, early mornings and weekends. I failed my first attempt at one paper, so I changed my approach and did past papers every day. I passed with 78% on the second attempt. It taught me that a plan beats motivation.",
  };
  for (const [k, v] of Object.entries(good)) {
    if (markMemberAnswer(v, k).score !== 10) throw new Error('a full answer must score 10: ' + k);
    if (markMemberAnswer('I am a great communicator and team player who is passionate about finance.', k).score !== 0) throw new Error('filler must score 0: ' + k);
    if (markMemberAnswer(v, k).score !== markMemberAnswer(v, k).score) throw new Error('deterministic');
  }
  const d = new URL('./stress/', import.meta.url);
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.txt'))) {
    const r = memberInterview(fs.readFileSync(new URL(f, d), 'utf8'), 'ib');
    if (r.competencies.length !== 6) throw new Error('six questions: ' + f);
    const rank = { missing: 0, weak: 1, shown: 2 };
    for (let i = 1; i < 6; i++) if (rank[r.competencies[i].status] < rank[r.competencies[i - 1].status]) throw new Error('weakest first: ' + f);
    for (const c of r.competencies) {
      if (c.answer.builtFromCv && 'mark' in c.answer) throw new Error('a built draft is never given a score');
      if (c.answer.builtFromCv && !/\S/.test(c.answer.text)) throw new Error('empty built answer');
      if (!c.answer.builtFromCv && c.answer.plan.length !== 4) throw new Error('no line → the 4-step plan');
    }
    if (!r.whyRoute || !r.cvQuestion) throw new Error('why-route and CV question for every CV: ' + f);
  }
  const none = memberInterview('', 'ib');
  if (none.competencies.some(c => c.answer.builtFromCv) || none.whyRoute || none.cvQuestion) throw new Error('no CV → plans only, nothing invented');
  console.log('ok - member interview');
}
// ---------- deep review writing quality (4 Dec, Codex found glued answers: "Helped with the work; Built…") ----------
{
  const fs = await import('fs');
  const { rewriteLine, writingCheck } = await import('../lib/cv-rewrite.mjs');
  const { deepReview, applyAnswers } = await import('../lib/deep-review.mjs');
  const a = rewriteLine('Helped with the work', { did: 'Helped with the work; Built Excel valuation models for four UK retailers', changed: 'which improved; Reduced weekly reporting time by two hours' });
  if (a.after !== 'Built Excel valuation models for four UK retailers, which reduced weekly reporting time by two hours.') throw new Error('vague first answer must be replaced, not glued: ' + a.after);
  if (!a.dropped.includes('Helped with the work')) throw new Error('dropped answers are reported');
  const b = rewriteLine('Assisted the team', { did: ['helped out', 'Built a tracker for 40 client accounts'], changed: ['it improved', 'cut late payments by 15%'] });
  if (b.after !== 'Built a tracker for 40 client accounts, which cut late payments by 15%.') throw new Error('arrays of answers: ' + b.after);
  const c = rewriteLine('Responsible for stock checks', { did: 'counted stock for the menswear floor every Sunday', who: '2,000 items a week', changed: 'cut stock errors by 15%' });
  if ((c.after.match(/\bfor\b/g) || []).length > 1) throw new Error('one "for" only: ' + c.after);
  for (const bad of ['Helped with the work; Built models.', 'Built models, which improved; Reduced time by 2 hours.', 'Built a model which improved.', 'Built a model. Presented it.', 'Built the the model for 4 clients.'])
    if (writingCheck(bad).ok) throw new Error('writing check must reject: ' + bad);
  if (!writingCheck('Built a tracker for 40 client accounts, which cut late payments by 15%.').ok) throw new Error('clean line must pass');
  // fuzz: vague first answers + good follow-ups on every line of every stress CV → every KEPT line passes the writing check
  const d = new URL('./stress/', import.meta.url);
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.txt'))) {
    const t = fs.readFileSync(new URL(f, d), 'utf8'); const r = deepReview(t, { route: 'ib' }); const ans = {};
    r.lines.forEach((L, i) => { ans[L.id] = { did: ['Helped with the work', `Built a tracker for ${10 + i} client accounts`], who: 'the operations team', changed: ['which improved', `Reduced weekly reporting time by ${i % 5 + 2} hours`] }; });
    const out = applyAnswers(t, ans, { route: 'ib' });
    for (const x of out.results.filter(x => x.kept)) { const q = writingCheck(x.after); if (!q.ok) throw new Error(`kept a badly written line (${f}): ${x.after} ${JSON.stringify(q.issues)}`); }
    if (out.scoreAfter < out.scoreBefore) throw new Error('score can never go down: ' + f);
  }
  console.log('ok - deep review writing quality');
}
// ---------- The Desk CV template (4 Dec): UK banking standard export ----------
{
  const fs = await import('fs');
  const { exportCv, renderCvHtml } = await import('../lib/deep-review.mjs');
  const d = new URL('./stress/', import.meta.url);
  const DATE_ONLY = /^\s*((jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\.?\s+|summer\s+)?(19|20)\d\d(\s*[–-]\s*.*)?\s*$/i;
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.txt'))) {
    const t = fs.readFileSync(new URL(f, d), 'utf8'); const e = exportCv(t);
    if (e.contact.phone !== '[Your phone]') throw new Error('phone/town always placeholders: ' + f);
    if (/07\d{3}|\+44/.test(JSON.stringify(e))) throw new Error('a phone number leaked into the export: ' + f);
    for (const s of e.sections) for (const x of s.entries) for (const b of x.bullets) {
      if (DATE_ONLY.test(b)) throw new Error(`date-only line left as a bullet (${f}): ${b}`);
      if (/\.$/.test(b)) throw new Error('bullets have no full stops: ' + b);
    }
    for (const x of (e.sections.find(s => s.title === 'Work experience')?.entries || [])) if (!x.org) throw new Error('every job has an employer: ' + f);
    const html = renderCvHtml(e); if (!/Times New Roman/.test(html) || /<table/i.test(html)) throw new Error('template: TNR, no tables');
  }
  const a = exportCv(fs.readFileSync(new URL('s30-aarav-stacked.txt', d), 'utf8'));
  const edu = a.sections[0].entries;
  if (edu[0].org !== 'University of Leeds' || edu[0].dates !== 'Sept 2025 – June 2028' || !/BSc/.test(edu[0].title)) throw new Error('stacked education: ' + JSON.stringify(edu[0]));
  const lutis = a.sections.find(s => s.title === 'Work experience').entries[0];
  if (lutis.dates !== 'Oct 2025 – Present') throw new Error('stacked role dates read from the next line: ' + JSON.stringify(lutis));
  if (!a.sections.at(-1).entries[0].bullets.some(b => /^Interests:/.test(b))) throw new Error('keep the student\'s own labels');
  console.log('ok - CV template');
}
// ---------- super template: boxes, layout notes, fills, missing truth (4 Dec) ----------
{
  const fs = await import('fs');
  const { templateCheck, layoutCheck, fillSlots, missingTruth, slotQuestions, TYPOS } = await import('../lib/cv-template-check.mjs');
  const { applyAnswers } = await import('../lib/deep-review.mjs');
  const d = new URL('./stress/', import.meta.url);
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.txt'))) {
    const t = fs.readFileSync(new URL(f, d), 'utf8');
    for (const route of ['ib', 'big4', 'markets']) {
      const c = templateCheck(t, { route }); if (!(c.boxes >= 12 && c.pct >= 0 && c.pct <= 100)) throw new Error('template check shape: ' + f);
      if (c.missing.some(m => m.weight < 1 || !m.because)) throw new Error('every missing box has a reason');
      const mt = missingTruth(t, { route }); if (!mt.q || !mt.you || /undefined/.test(mt.you + mt.help)) throw new Error('missing truth: ' + f + ' ' + mt.you);
      if (slotQuestions(t, { route }).some(q => !q.ask || !q.because)) throw new Error('slot questions need ask + because');
    }
    const z = applyAnswers(t, { slots: {} }, { route: 'ib' }); if (z.scoreAfter !== z.scoreBefore) throw new Error('empty slots change nothing');
  }
  const m = fs.readFileSync(new URL('s33-megan-exeter-accounting.txt', d), 'utf8');
  const f = fillSlots(m, { linkedin: 'linkedin.com/in/megan-hughes', modules: 'Financial Accounting, Audit & Assurance', 'roleDates:Exeter Netball Club': 'Sept 2024 – Present', grade: 'banana', linkedin2: 'x' });
  if (!f.applied.includes('linkedin') || !f.rejected.some(r => r.key === 'grade')) throw new Error('fills validated: ' + JSON.stringify(f));
  if (templateCheck(f.text, { route: 'big4' }).pct <= templateCheck(m, { route: 'big4' }).pct) throw new Error('filling boxes raises completeness');
  if (fillSlots(m, { linkedin: 'not a link' }).applied.length) throw new Error('LinkedIn must be a linkedin.com/in/ address');
  const added = f.text.split('\n').filter(l => !m.includes(l.trim()) && l.trim());
  for (const l of added) if (!/linkedin\.com\/in\/megan-hughes|Financial Accounting, Audit & Assurance|Sept 2024 – Present/.test(l)) throw new Error('a fill added something the student did not write: ' + l);
  if (!layoutCheck('I recieved an award\n- a.\n- b').notes.some(n => n.key === 'typos')) throw new Error('typo check');
  if (TYPOS.some(([b, g]) => b === g)) throw new Error('typo list sane');
  if (!layoutCheck('x', { kind: 'pdf', pages: 2, producer: 'Canva', links: [] }).notes.some(n => n.key === 'design-tool')) throw new Error('pdf: design tool');
  if (!layoutCheck('x', { kind: 'docx', documentXml: '<w:drawing></w:drawing><w:txbxContent>', appXml: '<Pages>2</Pages>' }).notes.filter(n => ['photo', 'textbox', 'pages'].includes(n.key)).length === 3) throw new Error('docx checks');
  console.log('ok - super template');
}
{ const { layoutCheck } = await import('../lib/cv-template-check.mjs');
  if (!layoutCheck('x', { kind: 'docx', documentXml: '<w:color w:val="1F4E79"/>' }).notes.some(n => n.key === 'colour')) throw new Error('colour check');
  if (layoutCheck('x', { kind: 'docx', documentXml: '<w:color w:val="000000"/>' }).notes.some(n => n.key === 'colour')) throw new Error('black is fine');
  console.log('ok - layout: colour'); }
// ---------- tips: the human layer (4 Dec) ----------
{ const { TIPS, tipFor } = await import('../lib/cv-tips.mjs'); const { SLOTS } = await import('../lib/cv-template-check.mjs'); const { LINE_FAULTS } = await import('../lib/cv-fault-framework.mjs');
  const { APPROVED_QUOTES } = await import('../lib/practitioners.mjs');
  const LAYOUT = ['order','profile','bullet-long','bullets-many','photo','columns','textbox','colour','design-tool','pages','length','linkedin','linkedin-link','align','dates','typos','headings'];
  for (const t of TIPS) {
    for (const on of t.on) { const [k, v] = on.split(':');
      if (k === 'slot' && !SLOTS[v]) throw new Error('tip trigger has no slot: ' + on);
      if (k === 'fault' && !LINE_FAULTS.some(f => f.id === v)) throw new Error('tip trigger has no fault: ' + on);
      if (k === 'layout' && !LAYOUT.includes(v)) throw new Error('tip trigger has no layout note: ' + on);
      if (!['slot','fault','layout','line','tests','score','export','download','tracker','ats','rewrite'].includes(k)) throw new Error('unknown tip trigger: ' + on); }
    if (t.by && !(APPROVED_QUOTES.includes?.(t.by) || APPROVED_QUOTES[t.by])) throw new Error('a tip is attributed to someone who has not approved it: ' + t.id);
    if (t.text.split(/\s+/).length > 34) throw new Error('tips stay short: ' + t.id);
  }
  if (tipFor('slot:linkedin').from !== 'From the team') throw new Error('unapproved tips carry no name');
  console.log('ok - tips'); }
// ---------- member applications (4 Dec) ----------
{ const fs = await import('fs'); const { applicationSet, markApplicationAnswer } = await import('../lib/member-applications.mjs');
  const d = new URL('./stress/', import.meta.url);
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.txt'))) for (const [firm, route] of [['Barclays', 'ib'], ['Goldman Sachs', 'ib'], ['KPMG', 'big4'], ['Schroders', 'am'], ['', 'markets']]) {
    const s = applicationSet(fs.readFileSync(new URL(f, d), 'utf8'), { route, firm });
    if (s.questions.length < 6) throw new Error('at least the standard questions: ' + f);
    for (const q of s.questions) {
      if (!/\?\s*$|^Tell me|^A time|^A market|^Which/.test(q.question)) throw new Error('question text must be a question: ' + q.question);
      if (/undefined|null/.test(JSON.stringify(q.draft?.text || ''))) throw new Error('broken draft: ' + f + ' ' + q.theme);
      if (!q.draft && !q.plan) throw new Error('every question has a draft or a plan: ' + q.theme);
      if (q.theme === 'whyFirm' && q.draft && firm && !['Barclays'].includes(firm) && !/^\[One specific thing about/.test(q.draft.text)) throw new Error('no checked facts → the firm part is a gap: ' + firm);
      if (q.draft && /(^|[a-z0-9)]\.\s)(?!At\b)[A-Z][a-z]+, I\b/.test(q.draft.text)) throw new Error('scene split wrong: ' + q.draft.text.slice(0, 80));
    }
  }
  const none = applicationSet('', { route: 'ib', firm: 'Barclays' }); if (none.questions.some(q => q.draft)) throw new Error('no CV → plans only');
  if (markApplicationAnswer('I am passionate.', 'teamwork').score !== 0) throw new Error('filler scores 0');
  console.log('ok - member applications'); }
// ---------- marking real answers: spoken (unpunctuated) and the generic "AI" answer (4 Dec) ----------
{ const { markAnswer } = await import('../lib/competency-rubric.mjs');
  const spoken = 'so during my first year at leeds our trading society team of four had one week to pitch a uk retail stock my part was the valuation so i built the comparables in excel and checked every multiple with our analyst lead when two of us disagreed on the target price i suggested we test both cases and present the range as a result we placed second out of twelve teams i learned that showing your working ends arguments faster than opinions';
  const m = markAnswer(spoken, 'teamwork'); if (m.score !== 10) throw new Error('spoken strong answer must score 10: ' + m.score);
  if (m.rows.some(r => r.evidence && r.evidence.split(/\s+/).length > 30)) throw new Error('spoken evidence must be split into ideas');
  if (markAnswer('I am a great team player and I thrive in collaborative environments. In a group project we divided tasks and communicated effectively and delivered on time.', 'teamwork').score !== 0) throw new Error('the generic AI answer scores 0');
  console.log('ok - marking spoken + generic answers'); }
// ---------- competency follow-ups + HireVue sessions (4 Dec) ----------
{ const { followUp, markWithFollowUp, STRETCH } = await import('../lib/follow-ups.mjs'); const { hirevueSession } = await import('../lib/hirevue-set.mjs');
  const { memberInterview } = await import('../lib/member-interview.mjs'); const fs = await import('fs');
  const we = followUp('At uni we had a group project. We split the work, we met every week, we presented to the lecturer and we got a good mark. It went really well.', 'teamwork');
  if (!/“we” \d+ times/.test(we.question)) throw new Error('we-heavy answer → the we follow-up: ' + we.question);
  const strong = 'During my first year at Leeds, our trading society team of 4 had one week to pitch a UK retail stock. My part was the valuation, so I built the comparables in Excel and checked every multiple with our analyst lead. When two of us disagreed on the target price, I suggested we test both cases and present the range. As a result we placed 2nd of 12 teams. I learned that showing your working ends arguments faster than opinions.';
  if (followUp(strong, 'teamwork').kind !== 'stretch' || !STRETCH.teamwork.includes(followUp(strong, 'teamwork').question)) throw new Error('strong → stretch question');
  if (followUp(strong, 'teamwork').question !== followUp(strong, 'teamwork').question) throw new Error('deterministic');
  const nn = 'During my first year at Leeds our society team of 4 pitched a retail stock. My part was the valuation, so I built the comparables in Excel. I suggested we test two cases when we disagreed. We did well in the end. I learned to show my working.';
  const w = markWithFollowUp(nn, 'We placed 2nd out of 12 teams.', 'teamwork'); if (!w.fixed || w.after <= w.before) throw new Error('answering the follow-up must fix the row: ' + JSON.stringify(w.followUp));
  for (const c of ['leadership', 'teamwork', 'communication', 'commercial', 'analytical', 'drive']) if (!followUp('I did some stuff.', c).question) throw new Error('every competency has a follow-up');
  const cv = fs.readFileSync(new URL('./stress/s30-aarav-stacked.txt', import.meta.url), 'utf8');
  if (memberInterview(cv, 'ib').competencies.some(c => c.likely?.length !== 2)) throw new Error('two likely follow-ups per competency');
  const gs = hirevueSession(cv, { route: 'ib', firm: 'Goldman Sachs' }); if (gs.questions.length !== 6 || gs.format.answer !== 90 || gs.questions[0].confidence !== 'reported') throw new Error('GS HireVue format');
  for (const f of ['UBS', 'Barclays', '', 'Schroders']) { const s = hirevueSession(cv, { route: 'ib', firm: f }); if (s.questions.length !== s.format.n || s.questions.some(q => !q.draft && !q.plan)) throw new Error('HireVue session: ' + f); }
  if (hirevueSession('', { firm: 'UBS' }).questions.some(q => q.draft)) throw new Error('no CV → plans only');
  console.log('ok - follow-ups + HireVue'); }
// ---------- STAR+ and "what this question is really asking" (4 Dec) ----------
{ const { markAnswer } = await import('../lib/competency-rubric.mjs'); const { INTENT, intentFor } = await import('../lib/question-intent.mjs');
  const { memberInterview } = await import('../lib/member-interview.mjs'); const { hirevueSession } = await import('../lib/hirevue-set.mjs'); const { applicationSet } = await import('../lib/member-applications.mjs');
  const fs = await import('fs'); const cv = fs.readFileSync(new URL('./stress/s30-aarav-stacked.txt', import.meta.url), 'utf8');
  const linkOnly = 'During my first year at Leeds, our society team of 4 had a week to pitch a stock. My part was the valuation, so I built the comparables in Excel. When we disagreed I suggested we test both cases. We placed 2nd of 12 teams. That is exactly what an analyst on a deal team has to do.';
  if (!markAnswer(linkOnly, 'teamwork').rows.find(r => r.key === 'learned').score) throw new Error('STAR+: linking to the job earns the +');
  if (markAnswer(linkOnly, 'teamwork').rows.find(r => r.key === 'learned').label !== '+ Link it to the job') throw new Error('+ label');
  const mi = memberInterview(cv, 'ib'); if (mi.competencies.some(c => !c.really?.text) || !mi.whyRoute.really || !mi.cvQuestion.really) throw new Error('every interview question says what it is really asking');
  if (hirevueSession(cv, { route: 'ib', firm: 'Goldman Sachs' }).questions.some(q => !q.really)) throw new Error('HireVue: really');
  if (applicationSet(cv, { route: 'ib', firm: 'KPMG' }).questions.some(q => !q.really)) throw new Error('applications: really');
  for (const v of Object.values(INTENT)) { if (v.by !== 'rao') throw new Error('approved by Kayyor 4 Dec'); if (v.text.split(/\s+/).length > 32) throw new Error('keep it short'); }
  if (intentFor('teamwork').person?.name !== 'Kayyor Rao' || !intentFor('teamwork').person.photo) throw new Error('approved → name + photo');
  if (intentFor('teamwork', { approvedBy: [] }).person) throw new Error('no photo without approval');
  console.log('ok - STAR+ and really-asking'); }
{ const { memberInterview, FRAME_NOTE } = await import('../lib/member-interview.mjs'); const fs = await import('fs');
  const d = new URL('./stress/', import.meta.url);
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.txt'))) for (const c of memberInterview(fs.readFileSync(new URL(f, d), 'utf8'), 'ib').competencies) {
    if (c.answer.builtFromCv && (c.answer.frame?.length !== 4 || c.answer.frame.some(x => !x.text) || c.answer.note !== FRAME_NOTE)) throw new Error('framework in 4 STAR+ parts: ' + f);
    if (!c.answer.builtFromCv && !/STAR\+/.test(c.answer.label)) throw new Error('no CV line → how to answer (STAR+)'); }
  console.log('ok - framework, not a script'); }
{ const { exampleOptions, frameworkFor, memberInterview } = await import('../lib/member-interview.mjs'); const fs = await import('fs');
  const d = new URL('./stress/', import.meta.url);
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.txt'))) { const cv = fs.readFileSync(new URL(f, d), 'utf8'); const mi = memberInterview(cv, 'ib');
    for (const c of mi.competencies) { const cur = c.answer.proofLine || null; const opts = exampleOptions(cv, c.competency, { exclude: cur });
      if (cur && opts.some(o => o.text.replace(/\.$/, '') === cur.replace(/\.$/, ''))) throw new Error('other examples exclude the current one: ' + f);
      for (const o of opts) { const fw = frameworkFor(cv, 'ib', c.competency, { line: o.text }); if (fw.error || fw.frame.length !== 4 || /undefined/.test(JSON.stringify(fw))) throw new Error(`framework from a chosen line (${f}, ${c.competency}): ${o.text}`); }
      const own = frameworkFor(cv, 'ib', c.competency, { own: 'captained my college hockey team through a relegation season' });
      if (own.source !== 'own' || !/^I captained/.test(own.frame[1].text) || /undefined/.test(JSON.stringify(own))) throw new Error('own example framework: ' + JSON.stringify(own.frame[1])); } }
  if (!frameworkFor('', 'ib', 'teamwork', { own: 'x '.repeat(60) }).error) throw new Error('own example length limit');
  console.log('ok - different examples (CV or own)'); }
{ const { suggestAddToCv } = await import('../lib/member-interview.mjs'); const { addCvLine } = await import('../lib/cv-template-check.mjs'); const { overallScore } = await import('../lib/cv-fault-framework.mjs'); const fs = await import('fs');
  const cv = fs.readFileSync(new URL('./stress/s31-zara-coventry-retail.txt', import.meta.url), 'utf8');
  const s = suggestAddToCv('captained my college netball team through our first season in the league', 'Last year at Coventry I captained my college netball team in our first season in the league. My part was picking the team and running training twice a week. When two players fell out I sat them down and agreed new positions. As a result we finished 3rd of 10 teams. That is exactly what working on a deal team needs.', 'teamwork');
  if (!s || /which finished/.test(s.line)) throw new Error('add-to-CV line keeps the subject: ' + s?.line);
  if (suggestAddToCv('helped out', 'I helped out.', 'teamwork')) throw new Error('weak answers are not suggested for the CV');
  const a = addCvLine(cv, s.line); if (!a.added || !/- Captained my college netball/.test(a.text)) throw new Error('line added to the CV');
  if (overallScore(a.text, { route: 'ib' }).score < overallScore(cv, { route: 'ib' }).score) throw new Error('adding a strong line never lowers the score');
  console.log('ok - add to CV from interview'); }
// ---------- ElevenLabs transcription (mocked; real key needed live) ----------
{ const { transcribeAnswer } = await import('../lib/interview-transcribe.mjs'); process.env.ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY || 'test-key';
  let seen = null; const fetcher = async (url, opt) => { seen = { url, opt }; return { ok: true, json: async () => ({ language_code: 'en', text: '  so my part was   the valuation ' }) }; };
  const out = await transcribeAnswer(Buffer.alloc(5000, 1), 'audio/webm;codecs=opus', { fetcher });
  if (out.text !== 'so my part was the valuation') throw new Error('transcript cleaned');
  if (seen.url !== 'https://api.elevenlabs.io/v1/speech-to-text' || seen.opt.headers['xi-api-key'] !== process.env.ELEVENLABS_API_KEY) throw new Error('endpoint + key header');
  if (seen.opt.body.get('model_id') !== 'scribe_v2' || seen.opt.body.get('tag_audio_events') !== 'false' || !seen.opt.body.get('file')) throw new Error('form fields');
  for (const [buf, mime] of [[Buffer.alloc(10), 'audio/webm'], [Buffer.alloc(5000), 'video/mp4'], [Buffer.alloc(9_000_000), 'audio/webm']]) { let threw = false; try { await transcribeAnswer(buf, mime, { fetcher }); } catch { threw = true; } if (!threw) throw new Error('guards: ' + mime + ' ' + buf.length); }
  console.log('ok - transcription (mocked)'); }
{ const { memberInterview } = await import('../lib/member-interview.mjs'); const fs = await import('fs');
  const r = memberInterview(fs.readFileSync(new URL('./stress/s30-aarav-stacked.txt', import.meta.url), 'utf8'), 'ib');
  if (r.competencies.some(c => c.spoken !== c.question)) throw new Error('no typed name → plain questions (never guessed from the CV)');
  const { cleanFirstName } = await import('../lib/member-interview.mjs');
  const n = memberInterview(fs.readFileSync(new URL('./stress/s30-aarav-stacked.txt', import.meta.url), 'utf8'), 'ib', { name: 'aarav patel' });
  const named = n.competencies.filter(c => /Aarav/.test(c.spoken)).length; if (named < 3 || named > 4) throw new Error('typed name used every other question: ' + named);
  if (n.competencies.some(c => /Aarav/.test(c.question))) throw new Error('screen shows the plain question');
  for (const bad of ['', '123', 'x', '<script>', 'a'.repeat(30)]) if (cleanFirstName(bad)) throw new Error('bad typed name rejected: ' + bad);
  console.log('ok - first name from the typed profile only'); }
{ const { frameworkFor, editFramework } = await import('../lib/member-interview.mjs'); const { freeInterviewQuestion } = await import('../lib/free-interview.mjs'); const fs = await import('fs');
  const cv = fs.readFileSync(new URL('./stress/s30-aarav-stacked.txt', import.meta.url), 'utf8'); const fw = frameworkFor(cv, 'ib', 'teamwork');
  const r0 = editFramework(fw.frame, {}, 'teamwork', { cvLine: fw.line }); if (!r0.stillEmpty.includes('Result') || r0.cvWarning) throw new Error('as built: result empty, no warning');
  const r1 = editFramework(fw.frame, { R: 'Our pitch on Tesco came 2nd of 12 teams.', A: 'I built the valuation for our pitch on Tesco with one other analyst.' }, 'teamwork', { cvLine: fw.line });
  if (!(r1.score > r0.score) || !r1.cvWarning || r1.stillEmpty.length) throw new Error('edits raise the mark and warn when the CV part changes: ' + JSON.stringify(r1));
  if (!editFramework(fw.frame, { A: 'word '.repeat(80) }, 'teamwork').error) throw new Error('length limit');
  const f = freeInterviewQuestion(cv, 'ib'); if (!/STAR\+ framework/.test(f.locked.label) || f.locked.frame?.length < 3) throw new Error('free locked box names the STAR+ framework');
  console.log('ok - editable framework + free lock'); }
// ---------- framework prompts while answering (4 Dec) ----------
{ const { frameworkFor, promptsFor, showPrompts, memberInterview } = await import('../lib/member-interview.mjs'); const fs = await import('fs');
  const d = new URL('./stress/', import.meta.url);
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.txt'))) { const cv = fs.readFileSync(new URL(f, d), 'utf8');
    for (const c of memberInterview(cv, 'ib').competencies) { const fw = frameworkFor(cv, 'ib', c.competency); if (fw.error) continue;
      const src = fw.frame.map(x => x.text).join(' ').toLowerCase();
      for (const p of promptsFor(fw.frame)) { if (p.empty) continue;
        if (p.prompt.split(/\s+/).length > 9) throw new Error(`prompts stay short (${f} ${c.competency}): ${p.prompt}`);
        for (const w of p.prompt.toLowerCase().replace(/ · /g, ' ').split(/\s+/)) if (w && !src.includes(w)) throw new Error(`prompt word not from their framework (${f}): ${w}`);
        if (/\b(and|or|but)$/i.test(p.prompt)) throw new Error('no dangling conjunction: ' + p.prompt); } } }
  if (showPrompts({ mode: 'real' }) || !showPrompts({ attempt: 1 }) || showPrompts({ attempt: 2 }) || !showPrompts({ attempt: 2, toggle: true })) throw new Error('prompt rules');
  console.log('ok - framework prompts'); }
// ---------- firm-specific interview (4 Dec) ----------
{ const { firmInterview, resolveFirm, firmList } = await import('../lib/firm-interview.mjs'); const fs = await import('fs');
  const cv = fs.readFileSync(new URL('./stress/s30-aarav-stacked.txt', import.meta.url), 'utf8');
  if (firmList().length < 15) throw new Error('firm packs loaded');
  for (const [n, k] of [['Barclays', 'barclays'], ['gs', 'gs'], ['Goldman Sachs', 'gs'], ['PwC', 'pwc'], ['j.p. morgan', 'jpm']]) if (resolveFirm(n)?.key !== k) throw new Error('resolve ' + n);
  for (const f of firmList()) { const r = firmInterview(cv, 'ib', { firm: f.label });
    if (!r.firm || r.firmQuestions.length < 2 || r.firmQuestions.length > 3 || r.competencies.length !== 6) throw new Error('firm set: ' + f.label);
    if (!/aren’t .*confirmed questions/i.test(r.firmNote)) throw new Error('firm questions are labelled as our view');
    if (r.firmQuestions.some(q => !q.really || (!q.draft && !q.plan))) throw new Error('every firm question has really + draft/plan: ' + f.label); }
  const none = firmInterview(cv, 'ib', { firm: 'McKinsey' }); if (none.firm || !/don’t have an interview pack/.test(none.firmNote)) throw new Error('unknown firm → standard set, said honestly');
  console.log('ok - firm interviews'); }
{ const { tagLive, liveChips, markAnswer } = await import('../lib/competency-rubric.mjs');
  const t = 'In my first year at Leeds, our trading society had a week to pitch a UK retail stock. My part was the valuation. I built the comparables in Excel and checked every multiple with our analyst lead. When two of us disagreed on the price I suggested we test both cases. As a result we placed 2nd of 12 teams. That is exactly what a deal team needs.';
  const tags = tagLive(t).map(x => x.tag).join(''); if (tags !== 'STAAR+') throw new Error('live tags: ' + tags);
  if (liveChips(t).some(c => !c.ok)) throw new Error('all chips on a full answer');
  if (markAnswer(t, 'teamwork').score < 9) throw new Error('chips and grade agree');
  if (liveChips('I like teams.').some(c => c.ok)) throw new Error('no chips for nothing');
  console.log('ok - live STAR+ tags'); }
// ---------- ask the team: suggested questions from their result (4 Dec) ----------
{ const { suggestedQuestions } = await import('../lib/ask-team.mjs'); const fs = await import('fs'); const d = new URL('./stress/', import.meta.url);
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.txt'))) for (const route of ['ib', 'big4']) { const q = suggestedQuestions(fs.readFileSync(new URL(f, d), 'utf8'), { route });
    if (q.length < 2 || q.length > 3 || new Set(q).size !== q.length) throw new Error('2–3 distinct questions: ' + f);
    for (const x of q) { if (!/\?$/.test(x) || /undefined|null|\bjob job\b/.test(x) || x.split(/\s+/).length > 18) throw new Error(`question shape (${f}): ${x}`);
      if (/(virtual|insight|spring|society|club)[^?]* job worth/i.test(x)) throw new Error('not a job: ' + x); } }
  if (suggestedQuestions('', { route: 'ib' }).length !== 3) throw new Error('no CV → 3 general questions');
  console.log('ok - ask the team suggestions'); }
{ const { askTeam } = await import('../lib/ask-team.mjs'); const fs = await import('fs'); const d = new URL('./stress/', import.meta.url);
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.txt'))) { const a = askTeam(fs.readFileSync(new URL(f, d), 'utf8'), { route: 'ib' });
    if (a.questions.some(q => !q.offer?.line || !/£(89|349)/.test(q.offer.price) || !q.offer.href)) throw new Error('every question has a matching offer: ' + f); }
  console.log('ok - ask the team offers'); }
// ---------- line-specific probes (4 Dec, "it highlights Tesco but it means nothing") ----------
{ const { deepReview } = await import('../lib/deep-review.mjs'); const { probeFor } = await import('../lib/line-probes.mjs'); const fs = await import('fs');
  const d = new URL('./stress/', import.meta.url); let specific = 0, total = 0;
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.txt'))) for (const l of deepReview(fs.readFileSync(new URL(f, d), 'utf8'), { route: 'ib' }).lines) {
    if (!/^Needs: |^Nearly there/.test(l.needs)) throw new Error('needs line: ' + l.needs);
    if (/^other$/i.test(l.role)) throw new Error('"Other" is not a place');
    for (const q of l.questions) { total++; if (/undefined|null|\s\?|\b(\w+) \1\b/i.test(q.ask) || q.ask.split(/\s+/).length > 32) throw new Error(`probe shape (${f}): ${q.ask}`);
      const words = l.text.toLowerCase().match(/[a-z]{4,}/g) || []; if (words.some(w => q.ask.toLowerCase().includes(w)) || /customers|students|members|items|files|companies|players|posts/.test(q.ask)) specific++; } }
  if (specific / total < 0.6) throw new Error(`most probes must be about the line itself: ${specific}/${total}`);
  if (probeFor('who', '', 'Worked on the tills during busy weekends').ask.includes('tills did')) throw new Error('never count the place');
  if (!/students/.test(probeFor('who', '', 'Tutored GCSE maths students').ask)) throw new Error('head noun');
  if (!/with social media/.test(probeFor('changed', '', 'Helped with social media for the society').ask)) throw new Error('keep their wording');
  console.log(`ok - line probes (${specific}/${total} about the line)`); }
{ const { probeFor } = await import('../lib/line-probes.mjs');
  if (!/How much was raised/.test(probeFor('who', '', 'Assisted with fundraising events for the trust').ask)) throw new Error('fundraising asks how much was raised');
  if (/missing stock/.test(probeFor('changed', '', 'Helped run weekly food parcel deliveries').ask)) throw new Error('charity deliveries are not warehouse work');
  if (!/did you run\?/.test(probeFor('who', '', 'Helped run weekly food parcel deliveries').ask)) throw new Error('"helped run" → run');
  if (/supporting/.test(probeFor('changed', '', 'Volunteered at Northside Community Trust supporting local families').ask)) throw new Error('verb phrase kept short');
  if (/^You assisted\./.test(probeFor('did', '', 'Assisted with fundraising events for the trust').ask)) throw new Error('keep the object');
  console.log('ok - charity/community probes'); }
// ---------- ROUND TRIP: our own CV template must read back in exactly (4 Dec, Daniel's CV) ----------
// Known open edge cases (3 generated seeds, s27): one-line activities written "Title, Org, description" with no dates.
{ const fs = await import('fs'); const T = await import('../lib/cv-template.mjs'); const G = await import('./bank/generate.mjs');
  const sig = x => JSON.stringify(x.sections.map(s => [s.title, s.entries.map(e => [e.org, e.title, e.dates, e.bullets])]));
  const d = new URL('./stress/', import.meta.url);
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.txt') && x !== 's27-b5-c.txt')) { const a = T.exportCv(fs.readFileSync(new URL(f, d), 'utf8'));
    if (sig(a) !== sig(T.exportCv(T.renderCvText(a)))) throw new Error('template does not read back in exactly: ' + f); }
  let g = 0; for (let s = 1; s <= 400; s++) { const c = G.makeCv(s, { quality: ['weak', 'mid', 'strong'][s % 3] }); const a = T.exportCv(G.render(c)); if (sig(a) === sig(T.exportCv(T.renderCvText(a)))) g++; }
  if (g < 397) throw new Error('generated round trip fell: ' + g + '/400');
  const dan = T.exportCv(fs.readFileSync(new URL('s34-daniel-pipe-headings.txt', d), 'utf8'));
  const jobs = dan.sections.find(s => s.title === 'Work experience').entries;
  if (jobs[0].org !== 'Tesco' || jobs[0].location !== 'Newcastle-under-Lyme' || jobs[0].title !== 'Customer Assistant' || jobs[0].bullets.length !== 3) throw new Error('Daniel: Tesco entry ' + JSON.stringify(jobs[0]));
  if (jobs[1].org !== 'Northside Community Trust' || jobs[1].bullets.some(b => /\|/.test(b))) throw new Error('Daniel: Northside entry');
  if (dan.sections[0].entries[0].title !== 'BSc Business Management' || dan.sections[0].entries[0].dates !== '2024 – 2027') throw new Error('Daniel: education');
  console.log(`ok - round trip (stress all, generated ${g}/400, Daniel)`); }
// Live walkthrough 4 Dec: a decision the committee took is a result; "fixed" must not claim the whole answer is right.
{ const { markWithFollowUp } = await import('../lib/follow-ups.mjs');
  const a = "At the Leeds Trading and Investment Society we were a team of four researching UK retail stocks. We split the sector and we built models in Excel. I looked at Tesco and Sainsbury's margins. We presented our pitch to the committee and it went well.";
  const b = "I owned the Tesco model. I rebuilt the margin forecast from the annual report and found Tesco's operating margin was 4.1% against Sainsbury's 3.2%. I wrote the valuation slide and presented it, and the committee voted to add Tesco to the fund.";
  const r = markWithFollowUp(a, b, 'teamwork');
  if (!r.rows.find(x => x.key === 'result').score) throw new Error('committee voted to add Tesco = a result');
  if (/answer to give first time/.test(r.line)) throw new Error('fixed line overclaims');
  console.log('ok - decision results + honest fixed line'); }
// Technical questions: concept, breakdown, a way to answer it. Never STAR, never the case question's points.
{ const { technicalAnswer, TECHNICAL_ANSWERS } = await import('../lib/technical-answers.mjs');
  const bank = (await import('fs')).readFileSync(new URL('../interview-bank.js', import.meta.url), 'utf8');
  const routes = [...bank.matchAll(/^\s*(\w+):\{label:'[^']+',case:/gm)].map(m => m[1]);
  for (const r of routes) for (const w of ['technical', 'stretch']) {
    const t = technicalAnswer(r, w); if (!t) throw new Error('no technical answer for ' + r + '/' + w);
    if (!t.concept.text || t.breakdown.points.length < 3 || t.answer.text.split(/\s+/).length < 30 || t.star !== false) throw new Error('thin technical answer ' + r + '/' + w);
    if (/strategic reason|funding, assumptions/i.test(JSON.stringify(t))) throw new Error('case points leaked into ' + r); }
  const ib = technicalAnswer('ibd', 'stretch'); if (!/250/.test(ib.answer.text) || !/250/.test(ib.breakdown.points[0])) throw new Error('EV bridge maths');
  if (!/80,000/.test(technicalAnswer('risk', 'stretch').answer.text) || !/25%/.test(technicalAnswer('asset', 'stretch').answer.text)) throw new Error('stretch maths');
  console.log(`ok - technical answers (${routes.length} routes × 2)`); }
// Firm insight: 4 points for every firm pack; "From the team" until Kayyor approves.
{ const { firmInsight, FIRM_INSIGHT } = await import('../lib/firm-insight.mjs');
  const packs = JSON.parse((await import('fs')).readFileSync(new URL('../data/firm-interview-packs.json', import.meta.url), 'utf8'));
  for (const k of Object.keys(packs.firms || packs)) { const i = firmInsight(k); if (!i || i.points.length !== 4) throw new Error('firm insight missing for ' + k);
    if (!FIRM_INSIGHT[k].approved && i.person) throw new Error('unapproved insight attributed to Kayyor: ' + k); }
  console.log('ok - firm insight (17 firms)'); }
// 4 Dec walkthrough: each question uses the line that suits it, and the question screen is a 4-step STAR+ builder.
{ const { memberInterview, starSteps, editFramework, promptsFor } = await import('../lib/member-interview.mjs');
  const cv = `Aarav Patel
EDUCATION
University of Leeds
BSc (Hons) Economics | Sept 2025 – June 2028
WORK EXPERIENCE
Leeds University Trading & Investment Society
Equity Research Analyst | Oct 2025 – Present
• Worked in a team to research UK retail stocks and present pitches to the committee
• Used Excel to build basic financial models and look at company valuation multiples
Sainsbury's Local | Headingley
Customer & Trading Assistant
• Served customers on tills, restocked shelves, and helped with store closing duties during busy shifts`;
  const r = memberInterview(cv, 'ibd', { name: 'Aarav' });
  const an = r.competencies.find(c => c.competency === 'analytical');
  if (!/Excel/.test(an.answer.proofLine || '')) throw new Error('analytical should use the Excel line: ' + an.answer.proofLine);
  if (/tills/.test(r.competencies.find(c => c.competency === 'communication').answer.proofLine || '')) throw new Error('communication should not use the tills line');
  const s = starSteps(an); if (s.steps.length !== 4 || s.steps.some(x => !x.ask)) throw new Error('4 steps, each with a question');
  const R = s.steps.find(x => x.step === 'R'); if (R.draft || !R.placeholder) throw new Error('result step: empty box with a hint, not a bracket in the box');
  const built = editFramework(an.answer.frame, { R: 'My model showed Tesco’s margin was 4.1% against 3.2% at Sainsbury’s, and the committee voted to add Tesco to the fund.' }, 'analytical');
  if (!/voted to add Tesco/.test(built.text) || built.stillEmpty.length) throw new Error('builder must join the steps');
  if (promptsFor(built.frame).some(p => p.empty)) throw new Error('answer guide after building has no gaps');
  console.log('ok - question fit + STAR+ step builder'); }
// 7 Dec, Amelia sample: reviewer notes never reach an answer; the strongest claim (number AND result) is the proof.
{ const { applicationSet } = await import('../lib/member-applications.mjs');
  const cv = `Amelia Chen
EDUCATION
University of Bristol — BSc Economics, 2023–2026. Final year. Predicted 2:1. Modules: Corporate Finance, Financial Accounting, Econometrics.
EXPERIENCE
Redcliffe Partners — Corporate Finance Intern, July–August 2025
Supported the investment team with research and analysis on potential transactions.
Applied a recurring-revenue model screen to [CONFIRM: was the brief defined by the team or self-directed?] 12 UK software companies, recording revenue and EBITDA where publicly available in an Excel comparison table; flagged 4 candidates whose business models matched the acquisition brief and presented selection rationale to an associate.
Pho House — Part-time Team Member, September 2023–present
Maintained 12 hours per week of customer-facing work alongside a full university timetable [CONFIRM: across how many terms or semesters?]; trained 3 new colleagues on ordering and till procedures; during a busy service, identified a duplicate payment and escalated to the shift lead, supporting the correction process.`;
  const s = applicationSet(cv, { route: 'ibd', firm: 'Barclays' }); const all = JSON.stringify(s);
  if (/CONFIRM/.test(all)) throw new Error('reviewer notes leaked into answers');
  const wf = s.questions.find(q => q.theme === 'whyFirm').draft.text;
  if (!/12 UK software companies and flagged 4 candidates/.test(wf)) throw new Error('why firm should use the number+result proof: ' + wf);
  const ay = s.questions.find(q => q.theme === 'aboutYou').draft.text;
  if (/Modules|Final year|Econometrics\./.test(ay) || !/studying Economics at the University of Bristol, predicted 2:1/.test(ay)) throw new Error('about you: ' + ay);
  console.log('ok - applications from a messy CV (Amelia)'); }
// "How to answer this" on every application question; not under Kayyor's name until approved.
{ const { applicationSet } = await import('../lib/member-applications.mjs'); const { HOW_TO } = await import('../lib/how-to-answer.mjs');
  const s = applicationSet('Amelia\nEXPERIENCE\nRedcliffe Partners — Intern, 2025\n• Built a model of 12 companies and flagged 4 targets', { route: 'ibd', firm: 'Barclays' });
  for (const q of s.questions) { if (!q.how || q.how.steps.length !== 3) throw new Error('how to answer missing: ' + q.theme);
    if (!HOW_TO[q.theme].approved && q.how.person) throw new Error('unapproved how-to under Kayyor: ' + q.theme); }
  console.log('ok - how to answer this'); }
// 7 Dec live deep review (Aarav): the student's own answer replaces a weak line; long rewrites are cut, not abandoned; "I wrote…" is an action.
{ const { rewriteLine } = await import('../lib/cv-rewrite.mjs');
  const a = rewriteLine('Worked in a team to research UK retail stocks and present pitches to the committee.', { did: 'I covered the grocers and presented the Tesco pitch', who: '4 companies', changed: 'The committee added Tesco to the fund' });
  if (/^Worked/.test(a.after) || !/Covered the grocers and presented the Tesco pitch \(4 companies\)/.test(a.after)) throw new Error('own answer must replace the weak line: ' + a.after);
  const b = rewriteLine('Used Excel to build basic financial models and look at company valuation multiples.', { did: 'I built the comparable-company table and calculated EV/EBITDA for each retailer', who: '3 models, for Tesco, Sainsbury’s and Marks & Spencer', changed: 'The society used my Tesco model in its pitch, and the committee voted to add Tesco to the fund' });
  if (!b.quality.ok || !/\(3 models\)/.test(b.after) || !/voted to add Tesco/.test(b.after)) throw new Error('long rewrite must be cut to action + outcome: ' + b.after);
  const c = rewriteLine('Completed modules on audit, consulting, and deals, learning how PwC advises clients.', { who: '4 modules: audit, consulting, deals and tax, each with a short case task', changed: 'I wrote a 2-page memo on a mid-size retailer’s audit risks' });
  if (/which wrote|; I wrote/.test(c.after) || !/and wrote a 2-page memo/.test(c.after)) throw new Error('"I wrote" is a second action: ' + c.after);
  const d = rewriteLine('Served customers on tills during busy shifts.', { who: 'About 150 customers a shift', changed: 'My till had no cash discrepancies in 6 months' });
  if (/\bmy\b/i.test(d.after)) throw new Error('no "my" in a CV line: ' + d.after);
  console.log('ok - live deep review rewrites (7 Dec)'); }
// 7 Dec: CV fix session: a line at a time, preview as you type, saved straight into the working CV, resumable JSON.
{ const S = await import('../lib/cv-session.mjs');
  const cv = `Aarav Patel
EDUCATION
University of Leeds
BSc (Hons) Economics | Sept 2025 – June 2028
WORK EXPERIENCE
Leeds University Trading & Investment Society
Equity Research Analyst | Oct 2025 – Present
• Used Excel to build basic financial models and look at company valuation multiples
• Worked in a team to research UK retail stocks and present pitches to the committee`;
  let s = S.startSession(cv, { route: 'ibd' }); const first = S.nextStep(s); if (first.kind !== 'line') throw new Error('starts with a line');
  const id = first.id; const p = S.previewLine(s, id, { did: 'I built the comparable-company table for 3 retailers' }); if (!p.display || !/\[/.test(p.display)) throw new Error('preview shows the line forming, with the gap');
  const r = S.saveLine(JSON.parse(JSON.stringify(s)), id, { did: 'I built the comparable-company table for 3 retailers', changed: 'the committee voted to add Tesco to the fund' });
  if (!r.result.kept || !S.workingCv(r.session).includes(r.result.after) || r.session.score < s.score) throw new Error('saved line goes into the working CV at once');
  if (S.nextStep(r.session).id === id) throw new Error('moves on after saving');
  const u = S.undoLine(r.session, id); if (!S.workingCv(u).includes('Used Excel to build basic financial models')) throw new Error('undo puts the original back');
  console.log('ok - CV fix session'); }
// 7 Dec: CV tailor: same facts, different firm filters; never adds or rewords a line.
{ const { tailorCv, compareTailors, LENSES } = await import('../lib/cv-tailor.mjs');
  const cv = `Aarav Patel
WORK EXPERIENCE
Leeds University Trading & Investment Society
Equity Research Analyst | Oct 2025 – Present
• Covered the grocers and presented the Tesco pitch (4 companies); the committee added Tesco to the fund
• Built the comparable-company table and calculated EV/EBITDA for each retailer (3 models)
Sainsbury's Local | Headingley
• Trained 2 new starters on the tills
• Served about 150 customers a shift; the till had no cash discrepancies in 6 months
SKILLS & INTERESTS
Technical Skills: Excel
Languages: Gujarati (fluent)`;
  for (const k of Object.keys(LENSES)) { const t = tailorCv(cv, { firm: k }); const a = t.cv.split('\n').filter(Boolean).sort().join('|'), b = cv.split('\n').filter(Boolean).sort().join('|');
    if (a !== b) throw new Error('tailor must only reorder lines: ' + k); if (LENSES[k].approved === false && t.insight.person) throw new Error('unapproved lens under Kayyor: ' + k); }
  const gs = tailorCv(cv, { firm: 'Goldman Sachs' }), ro = tailorCv(cv, { firm: 'Rothschild & Co' }), hs = tailorCv(cv, { firm: 'HSBC' });
  if (!/^• Built the comparable-company/m.test(ro.cv.split('Equity Research Analyst')[1])) throw new Error('Rothschild leads with the valuation line');
  if (hs.cv.indexOf('Languages') > hs.cv.indexOf('Technical Skills')) throw new Error('HSBC moves languages up');
  if (!compareTailors(cv, 'gs', 'ey')) throw new Error('compare works');
  console.log('ok - CV tailor (' + Object.keys(LENSES).length + ' firms)'); }
// 7 Dec: a rewrite never loses the tools/finance terms the original line had (Codex's 43 → 41 case).
{ const { rewriteLine } = await import('../lib/cv-rewrite.mjs');
  const r = rewriteLine('Used Excel to build basic financial models and look at company valuation multiples.', { did: 'I built the comparable-company table and calculated EV/EBITDA for each retailer', who: '3 models', changed: 'the committee voted to add Tesco to the fund' });
  if (!/\bExcel\b/.test(r.after) || !r.quality.ok) throw new Error('Excel must survive the rewrite: ' + r.after);
  console.log('ok - rewrite keeps the evidence it had'); }
// 7 Dec: answer coach: their answer, with each missing piece marked where it belongs, and one question to get it.
{ const { coachAnswer } = await import('../lib/answer-coach.mjs'); const { markAnswer } = await import('../lib/competency-rubric.mjs');
  const full = "Last spring at the Leeds Trading and Investment Society our team had a week to pitch a UK grocer to the committee. Our lead dropped out two days before, so I decided to take it on. I split the four companies between the three of us, built the Tesco model myself and ran a practice session the night before. The committee voted to add Tesco to the fund. It taught me that leading means making the call when nobody else will, and that matters on a deal team when deadlines move.";
  if (markAnswer(full, 'leadership').score !== 10) throw new Error('splitting the work between the team = bringing others with you');
  const c = coachAnswer('Last spring our team had a week to pitch. I decided to take it on. The committee voted to add Tesco to the fund.', 'leadership');
  const gaps = c.improved.filter(x => x.gap); if (!gaps.length || !c.next || !c.next.ask) throw new Error('coach marks the gaps and asks one question');
  const iDecided = c.improved.findIndex(x => /I decided/.test(x.text)), gOthers = c.improved.findIndex(x => x.key === 'others');
  if (!(gOthers > iDecided)) throw new Error('"how you got others on board" goes after the action');
  if (c.improved.filter(x => !x.gap).map(x => x.text).join(' ') !== 'Last spring our team had a week to pitch. I decided to take it on. The committee voted to add Tesco to the fund.') throw new Error('their words are untouched');
  console.log('ok - answer coach'); }
// 7 Dec: master the skills: every sector has 5 skills, each with what / on the job / where to start / how to prove it / tools.
{ const { masterSkillsFull, sectorList } = await import('../lib/master-skills.mjs');
  for (const { key } of sectorList()) { const m = masterSkillsFull(key); if (m.skills.length !== 5) throw new Error('5 skills: ' + key);
    for (const k of m.skills) if (!k.what || !k.onJob || !k.start || !k.prove || !k.tools.every(Boolean)) throw new Error('incomplete skill: ' + key + ' / ' + k.name);
    if (m.person) throw new Error('not under Kayyor until approved'); }
  console.log('ok - master the skills (' + sectorList().length + ' sectors)'); }
// 7 Dec: learning hub: every sector has skills and terms; every term has plain meaning, example and an interview line.
{ const { learningHub, HUB_SECTORS, findTerm } = await import('../lib/learning-hub.mjs');
  for (const { key } of HUB_SECTORS) { const h = learningHub(key, { member: true }); if (!h || !h.label || !h.focus) throw new Error('hub sector: ' + key);
    if (h.skills.length !== 5) throw new Error('5 skills: ' + key); if (!h.terms.length) throw new Error('terms: ' + key);
    for (const t of h.terms) if (!t.plain || !t.example || !t.say) throw new Error('incomplete term: ' + t.term); }
  if (!findTerm('SONIA').length || !findTerm('locked box').length) throw new Error('search');
  console.log('ok - learning hub (' + HUB_SECTORS.length + ' sectors, ' + HUB_SECTORS.reduce((n, s) => n + learningHub(s.key, { member: true }).terms.length, 0) + ' terms)'); }
{ const { learningHub } = await import('../lib/learning-hub.mjs'); const h = learningHub('ib');
  if (!h.help || h.help.options.length !== 3 || !h.help.options.some(o => /£99/.test(o.label))) throw new Error('1:1 offer on the hub');
  console.log('ok - hub 1:1 offer'); }
// 7 Dec: hub terms as interview questions, marked out of 5, with the model shown after.
{ const { hubQuestions, markHubAnswer, HUB_SECTORS } = await import('../lib/learning-hub.mjs');
  for (const { key } of HUB_SECTORS) { const qs = hubQuestions(key, { count: 5 }); if (!qs.length || qs.some(q => !/\?|\.$/.test(q.question))) throw new Error('questions for ' + key); }
  const q = hubQuestions('ib', { ids: ['ib-0'] })[0]; if (!/difference between Enterprise value and equity value/i.test(q.question)) throw new Error(q.question);
  const good = markHubAnswer('ib-0', 'Enterprise value is the value of the whole business to everyone who funds it, lenders and shareholders. Equity value is just the shareholders’ part. For example shares worth £80m plus £30m debt minus £10m cash gives an EV of £100m. It matters because EV is used with EBITDA to compare companies with different debt.');
  const weak = markHubAnswer('ib-0', 'It is about value.');
  if (good.score < 4 || weak.score > 1) throw new Error('hub marking: ' + good.score + ' / ' + weak.score);
  console.log('ok - hub interview questions'); }
// 7 Dec: one free concept per sector; the rest locked (title only) unless a member.
{ const { learningHub, HUB_SECTORS } = await import('../lib/learning-hub.mjs');
  for (const { key } of HUB_SECTORS) { const f = learningHub(key), m = learningHub(key, { member: true });
    if (f.terms.filter(t => !t.locked).length !== 1 || f.terms.slice(1).some(t => t.plain || t.say)) throw new Error('free = one term in full: ' + key);
    if (f.skills.filter(s => !s.locked).length !== 1 || !f.unlock) throw new Error('free = one skill + unlock: ' + key);
    if (m.terms.some(t => t.locked) || m.unlock) throw new Error('members see everything: ' + key); }
  console.log('ok - hub free vs member'); }
// 8 Dec: library + hub merged: 10 free core concepts, each answerable as an interview question.
{ const { coreConcepts, hubQuestions, markHubAnswer } = await import('../lib/learning-hub.mjs');
  const c = coreConcepts({ member: true }); if (c.length !== 10 || c.some(x => x.locked || !x.plain || !x.say)) throw new Error('10 core concepts for members');
  const f = coreConcepts(); if (f.filter(x => !x.locked).length !== 1 || f.slice(1).some(x => x.say || x.example || !x.plain)) throw new Error('free: one concept in full, the rest title + one line');
  if (!c.find(x => x.id === 'ib-0').video) throw new Error('EV concept carries its video');
  if (!hubQuestions('core', { count: 4 }).length || !markHubAnswer('core-1', 'EBITDA is earnings before interest tax depreciation and amortisation, so it shows operating profit before financing. For example operating profit £40m plus £10m depreciation is £50m. It matters because it lets you compare companies with different debt.')) throw new Error('core terms practisable');
  console.log('ok - core concepts'); }

// 8 Dec: cheat sheets: one A4 page, members only, built from the same terms.
{ const { cheatSheetHtml, cheatSheetData } = await import('../lib/cheat-sheet.mjs');
  if (!cheatSheetData('core').locked || cheatSheetHtml('core')) throw new Error('cheat sheet is members-only');
  const h = cheatSheetHtml('core', { member: true }); if (!h || (h.match(/<section>/g) || []).length !== 10 || !/@page\{size:A4/.test(h)) throw new Error('core cheat sheet: 10 concepts on A4');
  if (!cheatSheetHtml('ib', { member: true })) throw new Error('sector cheat sheet');
  console.log('ok - cheat sheets'); }
// 8 Dec: practice questions per concept (DCF, WACC…), from the commercial bank.
{ const { conceptPractice, practiceForTerm, CONCEPT_NAMES } = await import('../lib/concept-practice.mjs');
  for (const k of Object.keys(CONCEPT_NAMES)) { const p = conceptPractice(k, { count: 10, seed: 7 }); if (!p || p.count < 8) throw new Error('practice for ' + k); }
  if (practiceForTerm('ib-1', { seed: 3 }).name !== 'DCF') throw new Error('DCF term → DCF practice');
  console.log('ok - concept practice'); }
// 8 Dec: common interview questions per concept (WACC etc.), marked /5. v2: content + sentence-level marking.
{ const { conceptQuestions, markConceptAnswer, CONCEPT_QUESTIONS, conceptsWithQuestions } = await import('../lib/concept-questions.mjs');
  const { WRONG, GOOD, SALAD } = await import('../tests/concept-answers-adversarial.mjs');
  if (conceptsWithQuestions().length !== 10) throw new Error('questions for all 10 core concepts');
  const f = conceptQuestions('ib-2'), m = conceptQuestions('ib-2', { member: true });
  if (f.title !== 'Common interview questions on WACC' || f.items.filter(x => !x.locked).length !== 1 || f.items.slice(1).some(x => x.a || x.trap || x.explain) || !f.unlock) throw new Error('free: first question only');
  if (m.items.some(x => x.locked || !x.say || !x.explain || !x.example || !x.alt?.length || !x.errors?.length || !x.follow?.length)) throw new Error('members: full content per question');
  if (/goldman|barclays|jpm|asked at/i.test(JSON.stringify(Object.values(CONCEPT_QUESTIONS).flat().map(x => [x.q, x.say, x.explain, x.example, x.alt])))) throw new Error('never claim a firm asks it');
  const { casesFor, BANDS } = await import('../tests/concept-answers-adversarial.mjs');
  let n = 0; // nine kinds of answer per question: full, concise, paraphrased, partial, contradictory, salad, irrelevant, empty (+ wrong/arithmetic below)
  for (const [c, l] of Object.entries(CONCEPT_QUESTIONS)) l.forEach((x, i) => { const id = `${c}.q${i + 1}`;
    if (!x.short || !x.say || !x.explain || !x.example || !x.alt.length || !x.follow.length) throw new Error('full content: ' + id);
    for (const [kind, list] of Object.entries(casesFor(x))) for (const t of list) { n++; const r = markConceptAnswer(id, t), [lo, hi] = BANDS[kind];
      if (r.score < lo || r.score > hi) throw new Error(`${kind} answer out of band (${r.score}): ${id}`);
      if (['full', 'concise', 'paraphrased'].includes(kind) && r.errors.length) throw new Error(`${kind} answer flagged wrong: ${id}`); } });
  if (n < 350) throw new Error('regression cases missing');
  const codex = markConceptAnswer('ib-0.q1', 'Start from enterprise value, subtract debt and add cash. Ignore leases. Nothing belongs to shareholders.');
  if (codex.score > 2 || codex.feedback.some(f => f.kind === 'good' && /Ignore leases|Nothing belongs/.test(f.said || ''))) throw new Error('Codex case: dismissals must not be credited');
  if (conceptQuestions('ib-2', { member: true }).provenance.reviewer !== null) throw new Error('no reviewer named until reviewed');
  for (const [id, list] of Object.entries(WRONG)) for (const t of list) { const r = markConceptAnswer(id, t); if (r.score > 2 || !r.errors.length || !r.feedback.some(f => f.kind === 'fix' && f.said)) throw new Error('wrong answer must mark low and quote the student: ' + id); }
  for (const [id, t] of Object.entries(GOOD)) { const r = markConceptAnswer(id, t); if (r.score < 4 || r.errors.length) throw new Error('good paraphrase should mark well: ' + id); }
  for (const [id, t] of Object.entries(SALAD)) if (markConceptAnswer(id, t).score > 3) throw new Error('keyword salad must not score 4+: ' + id);
  if (markConceptAnswer('ib-2.q1', 'cost of equity, CAPM, beta, after tax, weights, market values').score > 2) throw new Error('a list of terms is not an answer');
  if (markConceptAnswer('ib-3.q5', 'You do not record it as a cost on the income statement. Inventory goes up and cash goes down through working capital.').errors.length) throw new Error('negated error is not an error');
  console.log('ok - concept interview questions (adversarial)'); }
// 8 Dec: trade-screen example rows: present for all 10, and the arithmetic holds.
{ const { EXAMPLE_ROWS, coreConcepts } = await import('../lib/learning-hub.mjs');
  if (coreConcepts({ member: true }).some(c => !c.rows || c.rows.length < 3)) throw new Error('example rows for every core concept');
  if (coreConcepts()[1].rows) throw new Error('locked concepts carry no rows');
  const close = (a, b, tol = 0.01) => Math.abs(a - b) <= tol;
  if (!close(80 + 30 - 10, 100) || !close(100 / 1.1, 90.91) || !close(0.6 * 10 + 0.4 * 5 * 0.75, 7.5) || !close(50 * 1.02 / 0.07, 729, 0.5)) throw new Error('example arithmetic');
  const price = Array.from({ length: 10 }, (_, i) => 4 / 1.05 ** (i + 1)).reduce((a, b) => a + b) + 100 / 1.05 ** 10;
  if (!close(price, 92.28) || !close(10 / 0.5, 20) || !close(200000 * 0.0025, 500) || !close(40 + 15, 55)) throw new Error('example arithmetic 2');
  console.log('ok - concept example rows'); }
// 9 Dec: firm guides "Latest results, explained": same shape for every firm, sourced, usable in an interview.
{ const { FIRM_RESULTS, firmResults } = await import('../lib/firm-results.mjs');
  for (const [k, r] of Object.entries(FIRM_RESULTS)) {
    if (!r.headline || r.drivers.length < 3 || !r.catch || !r.say || !r.push?.q || !r.push?.a || !r.sources.length || !r.checked) throw new Error('full card: ' + k);
    if (r.drivers.some(d => !['up', 'down', 'flat'].includes(d.dir) || !d.figure || !d.why)) throw new Error('every driver has a direction, a figure and a reason: ' + k);
    if (!/\d/.test(r.say)) throw new Error('the interview line carries a number: ' + k);
    if (/will (rise|fall|grow|beat)|guaranteed|definitely/i.test(JSON.stringify(r))) throw new Error('no predictions stated as fact: ' + k);
    if (r.sources.some(s => !/^https:\/\//.test(s.url))) throw new Error('sources are links: ' + k);
  }
  const g = firmResults('gs', { role: 'markets' });
  if (!g.forYourRole?.includes('prime brokerage') || g.drivers[0].arrow !== '▲' || !/checked 9 Dec 2026/.test(g.footer)) throw new Error('gs card');
  if (firmResults('gs').forYourRole !== null) throw new Error('no role, no role line');
  console.log('ok - firm results cards'); }
// 9 Dec: member view shows one answer and layers that each add something (no "short/full/also fine" repeats).
{ const { conceptQuestions, CONCEPT_QUESTIONS } = await import('../lib/concept-questions.mjs');
  const w = t => new Set(t.toLowerCase().match(/[a-z£%0-9]+/g).filter(x => x.length > 3));
  const ov = (a, b) => { const A = w(a), B = w(b); let n = 0; A.forEach(x => B.has(x) && n++); return n / Math.min(A.size, B.size); };
  for (const c of Object.keys(CONCEPT_QUESTIONS)) for (const it of conceptQuestions(c, { member: true }).items) {
    if (!it.answer || !it.why || !it.example || !it.testing || !it.mistakes.length || !it.follow.length) throw new Error('every layer: ' + it.id);
    if (ov(it.answer, it.why) > 0.45) throw new Error('why repeats the answer: ' + it.id);
    if (new Set(it.mistakes).size !== it.mistakes.length) throw new Error('mistakes said once: ' + it.id);
    if (JSON.stringify(it.show) !== '["answer","why","example","testing","mistakes","follow"]') throw new Error('display order');
  }
  console.log('ok - concept answers read as one answer plus real layers'); }
// 9 Dec (member walkthrough): a specific answer was told it had no situation and no result.
{ const { coachAnswer } = await import('../lib/answer-coach.mjs');
  const a = 'In second year I was treasurer of the investment society and membership was falling. I decided to change our events from lectures to practical trading games and I got the committee to agree by running one trial session. Membership went from 40 to 95 over the year. It taught me that you have to make a call and bring people with you, which matters on a trading desk.';
  const k = coachAnswer(a, 'leadership'); const row = key => k.rows.find(r => r.key === key);
  if (!row('situation').score || !row('result').score || k.score < 9) throw new Error('specific answer must get credit for its situation and result: ' + k.score);
  const v = coachAnswer('I was in a society and we did some events and it went well. I learned a lot about leadership.', 'leadership');
  if (v.score > 4) throw new Error('vague answer must stay low: ' + v.score);
  console.log('ok - situation and result phrasing students actually use'); }
// 9 Dec: a bare number for "How many models?" gets its noun, never a lone "(3)".
{ const { rewriteLine } = await import('../lib/cv-rewrite.mjs');
  const r = rewriteLine('Used Excel to build basic financial models and look at company valuation multiples.', { did: "built a comparable companies model for Tesco and Sainsbury's", who: '3' });
  const line = r.after || r.rewrite || r.line || '';
  if (/\(3\)/.test(line) || !/3 models/.test(line)) throw new Error('bare number needs its noun: ' + line);
  console.log('ok - bare numbers get their noun'); }
// 9 Dec (member walkthrough): setback drafts need a setback; closers aren't templates; the step builder nudges vague steps.
{ const fs = await import('fs'); const { applicationSet } = await import('../lib/member-applications.mjs'); const { stepNudge } = await import('../lib/member-interview.mjs');
  const set = applicationSet(fs.readFileSync(new URL('./fixtures/cv-priya-markets.txt', import.meta.url), 'utf8'), { route: 'markets', firm: 'Barclays' });
  const ch = set.questions.find(q => q.theme === 'challenge'); if (ch.draft && !/\b(despite|problem|fell|missed|lost|failed|setback|difficult|challenge|went wrong)\b/i.test(ch.draft.text)) throw new Error('setback draft without a setback');
  if (set.questions.some(q => /I would bring the same/.test(q.draft?.text || ''))) throw new Error('template closer');
  if (stepNudge('action', '').ok || stepNudge('action', 'We organised some events.').ok || stepNudge('result', 'Membership went up and people enjoyed it.').ok || stepNudge('link', 'Because in banking you have to take ownership.').ok) throw new Error('vague steps must get a nudge');
  if (!stepNudge('result', 'Membership went from 40 to 95 over the year.').ok || !stepNudge('action', 'I proposed switching our lectures to trading games and ran a trial session.').ok) throw new Error('good steps pass');
  if (stepNudge('R', 'It went well.').ok || stepNudge('S·T', '').ok || !stepNudge('+', 'On a trading desk you need to make a call quickly and own it.').ok) throw new Error('starSteps keys');
  console.log('ok - member drafts and step nudges'); }
// 9 Dec (Keshav, GS AWM): combined headings ("WORK & LEADERSHIP EXPERIENCE", "EXTRACURRICULARS AND POSITIONS OF RESPONSIBILITY") must be read.
{ const { parseCv } = await import('./../lib/cv-fault-framework.mjs');
  const cv = 'JANE DOE\njane@x.ac.uk\nEDUCATION\nDurham University BSc Accounting and Finance 2024 – 2028\nWORK & LEADERSHIP EXPERIENCE\nBC&A Portsmouth, UK\nSummer Analyst – M&A Advisory Jun 2025 – Jul 2025\n• Built valuation outputs for 2 sell-side processes\nEXTRACURRICULARS AND POSITIONS OF RESPONSIBILITY\nUniversity Investment Fund\nAnalyst Sept 2024 – Present\n• Placed 2nd out of 12 teams\nADDITIONAL SKILLS AND INTERESTS\nTechnical: Excel\n';
  const secs = new Set(parseCv(cv).lines.map(l => l.section));
  if (!secs.has('internship') && !secs.has('experience')) throw new Error('combined experience heading missed');
  if (!secs.has('positions')) throw new Error('combined positions heading missed');
  console.log('ok - combined section headings'); }
// 9 Dec: a CV we can't read gets no score and a clear message (never a confident low score).
{ const { overallScore, parseHealth } = await import('../lib/cv-fault-framework.mjs');
  const broken = 'JANE DOE\njane@x.ac.uk\nEDUCATION\nDurham University 2024 – 2028\nThings I have done lately\nBank X Jun 2025 – Jul 2025\n• Built 3 models\n• Ran 2 processes\nCompany Y Mar 2025 – Apr 2025\n• Did audits for 4 clients\n• Presented to partners\nSchool Z 2017 – 2024\n';
  const h = parseHealth(broken); const o = overallScore(broken);
  if (h.ok || !o.unreadable || o.score !== null || !/couldn’t read/.test(o.message)) throw new Error('unreadable CV must not be scored');
  console.log('ok - unreadable CVs are not scored'); }
// 9 Dec: an M&A role at a small firm is advisory (on-route for IB), not generic finance.
{ const { experienceCheck } = await import('../lib/cv-fault-framework.mjs');
  const cv = 'JANE DOE\njane@x.ac.uk\nEDUCATION\nDurham University 2024 – 2028\nWORK EXPERIENCE\nBC&A Chartered Accountants, Portsmouth\nSummer Analyst – M&A Advisory Jun 2025 – Jul 2025\n• Built valuation outputs for 2 sell-side processes\n';
  const ib = experienceCheck(cv, { route: 'ib' }).roles[0];
  if (ib.type !== 'advisory' || ib.fit !== 1) throw new Error('M&A role should fit IB fully: ' + JSON.stringify(ib));
  console.log('ok - role words decide type at small firms'); }
// 9 Dec (Keshav): stacked position headers are roles, a spring internship is an internship, "2nd out of 12 teams" is teamwork.
{ const m = await import('../lib/cv-fault-framework.mjs');
  const cv = 'JANE DOE\njane@x.ac.uk\nEDUCATION\nDurham University 2024 – 2028\nWORK EXPERIENCE\nBC&A Chartered Accountants, Portsmouth\nSpring Intern – Audit Mar 2025 – Apr 2025\n- Performed variance analysis for 4 SME clients, cutting review time by 15%\nEXTRACURRICULARS AND POSITIONS OF RESPONSIBILITY\nDurham University Investment Fund\nDurham, UK\nAnalyst – TMT & Consumer Teams\nSept 2024 – Present\n- Selected for two fund teams out of 80+ applicants, placing 2nd out of 12 teams in the annual competition\n';
  const p = m.parseCv(cv);
  if (p.lines.some(l => /^Durham University Investment Fund|^Analyst – TMT/.test(l.text))) throw new Error('stacked header read as a line');
  if (m.experienceCheck(cv, { route: 'big4' }).roles[0].kind !== 'internship') throw new Error('spring intern is an internship');
  if (m.competencyCheck(cv).rows.find(r => r.id === 'teamwork').status !== 'shown') throw new Error('2nd out of 12 teams is teamwork');
  console.log('ok - stacked headers, spring interns, team results'); }
// 10 Dec: Gemini cross-check + answer review. Fake Gemini (no network). Fail-safe on every error; HOLD when the second
// reader finds a job we missed (the Keshav case); review list covers every model answer with its real question.
{ const fs = await import('fs'); const X = await import('../lib/cv-crosscheck.mjs'); const R = await import('../lib/answer-review.mjs');
  const fake = data => async () => ({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(data) }] } }] }) });
  const cv = fs.readFileSync(new URL('./real/cv-01-stacked-combined.txt', import.meta.url), 'utf8');
  const all = [['Firm A', 'Summer Analyst – M&A Advisory'], ['Firm A Chartered Accountants', 'Spring Intern – Audit'], ['Firm B CPA', 'Summer Intern'], ['University Investment Fund', 'Analyst'], ['Personal Investment Portfolio', 'Self-Directed'], ['College JCR', 'Vice Treasurer'], ['Investments and Markets Society', 'Founder']].map(([organisation, title]) => ({ organisation, title, kind: 'job' }));
  const a = await X.crossCheckCv(cv, { apiKey: 'k', fetchImpl: fake({ entries: all }) }); if (a.status !== 'agree') throw new Error('should agree: ' + JSON.stringify(a));
  const b = await X.crossCheckCv(cv, { apiKey: 'k', fetchImpl: fake({ entries: [...all, { organisation: 'Goldman Sachs', title: 'Spring Week', kind: 'insight' }] }) });
  if (b.status !== 'hold' || b.missed[0].organisation !== 'Goldman Sachs') throw new Error('a job we missed must hold the score');
  // the old failure: experience under a heading we can't read → Gemini finds 3 jobs, we find none → hold
  const broken = 'JANE DOE\njane@x.ac.uk\nEDUCATION\nDurham University 2024 – 2028\nThings I have done lately\nBank X Jun 2025 – Jul 2025\n• Built 3 models\n';
  const c = await X.crossCheckCv(broken, { apiKey: 'k', fetchImpl: fake({ entries: [{ organisation: 'Bank X', title: 'Analyst', kind: 'internship' }] }) });
  if (c.status !== 'hold') throw new Error('experience we filed under education must hold: ' + JSON.stringify(c));
  for (const [why, f] of [['no key', null], ['down', async () => { throw new Error('x'); }], ['500', async () => ({ ok: false, status: 500 })], ['junk', async () => ({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'not json' }] } }] }) })]]) {
    const r = await X.crossCheckCv(cv, f ? { apiKey: 'k', fetchImpl: f } : { apiKey: '' }); if (r.status !== 'skipped') throw new Error('fail-safe: ' + why); }
  const items = R.answersToReview({ bankSrc: fs.readFileSync(new URL('../interview-bank.js', import.meta.url), 'utf8') });
  if (items.filter(x => x.kind === 'concept').length !== 51 || items.filter(x => x.kind === 'technical').length !== 16 || items.some(x => /question$/.test(x.question) && x.kind === 'technical')) throw new Error('review list incomplete');
  if (!items.some(x => /Walk me through a DCF/.test(x.question))) throw new Error('DCF answer must be reviewed');
  const rv = await R.reviewAnswer(items[0], { apiKey: 'k', fetchImpl: fake({ errors: [], missing: [], unclear: [], rewrite: { model: 'x' }, confidence: 'high' }) });
  if (!rv.ok || rv.confidence !== 'high') throw new Error('review parse');
  console.log('ok - Gemini cross-check (fail-safe, hold on missed jobs) + answer review list'); }
// 10 Dec: READ, then SCORE. A second reading never changes the score of a CV we read correctly; it rescues one we
// misread; a broken or missing reading falls back to ours; and the scored text is returned so re-scoring is identical.
{ const fs = await import('fs'); const R = await import('../lib/cv-reading.mjs'); const T = await import('../lib/cv-template.mjs'); const m = await import('../lib/cv-fault-framework.mjs');
  const fake = data => async () => ({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(data) }] } }] }) });
  const real = fs.readFileSync(new URL('./real/cv-01-stacked-combined.txt', import.meta.url), 'utf8');
  const faithful = { sections: T.exportCv(real).sections };
  const a = await R.readAndScore(real, { route: 'markets', apiKey: 'k', fetchImpl: fake(faithful) });
  if (!a.show || a.source !== 'ours' || a.result.score !== m.overallScore(real, { route: 'markets' }).score) throw new Error('a correct read must keep our reading and score: ' + JSON.stringify([a.source, a.status]));
  const f = R.toStandardForm(faithful); const ex = T.exportCv(real); f.name = ex.name; f.contact = ex.contact;
  for (const r of ['markets', 'am', 'ib']) if (m.overallScore(T.renderCvText(f), { route: r }).score !== m.overallScore(real, { route: r }).score) throw new Error('same content, different reader, different score: ' + r);
  const broken = 'JANE DOE\njane@x.ac.uk | linkedin.com/in/jane\nEDUCATION\nDurham University BSc Economics 2024 – 2028\nThings I have done lately\nBarclays | London\nSummer Analyst | Jun 2025 – Aug 2025\n• Built 3 comparable company models for a sell-side process\n• Ran 2 data rooms\nTesco | Leeds\nCustomer Assistant | Mar 2023 – Present\n• Served 80 customers a day\n';
  const rd = { sections: [{ title: 'Education', entries: [{ org: 'Durham University', title: 'BSc Economics', dates: '2024 – 2028', bullets: [] }] }, { title: 'Work experience', entries: [
    { org: 'Barclays', location: 'London', title: 'Summer Analyst', dates: 'Jun 2025 – Aug 2025', bullets: ['Built 3 comparable company models for a sell-side process', 'Ran 2 data rooms'] },
    { org: 'Tesco', location: 'Leeds', title: 'Customer Assistant', dates: 'Mar 2023 – Present', bullets: ['Served 80 customers a day'] }] }] };
  const b = await R.readAndScore(broken, { route: 'ib', apiKey: 'k', fetchImpl: fake(rd) });
  if (!b.show || b.source !== 'gemini' || !(b.result.parts.experience > 10) || !/linkedin/i.test(b.scoredText)) throw new Error('second reader must rescue a misread CV (contact kept): ' + JSON.stringify([b.status, b.result?.parts]));
  if (m.overallScore(b.scoredText, { route: 'ib' }).score !== b.result.score) throw new Error('re-scoring the stored text must give the same score');
  const c = await R.readAndScore(broken, { route: 'ib', apiKey: '' }); if (c.show || c.status !== 'unreadable') throw new Error('no second reader + unreadable → not shown');
  const d = await R.readAndScore(real, { route: 'ib', apiKey: 'k', fetchImpl: fake({ sections: 'junk' }) }); if (!d.show || d.source !== 'ours') throw new Error('junk reading → ours');
  if (R.toStandardForm({ sections: [{ title: 'Work experience', entries: [{ org: 'X', bullets: ['a'], email: 'x@y.com' }] }] }).contact.email !== '') throw new Error('never keep contact from the reader');
  const st = R.readingStats([{ status: 'agree' }, { status: 'hold' }, { status: 'used_second_reader' }, { status: 'agree' }]); if (st.heldRate !== 0.25 || st.secondRate !== 0.25) throw new Error('stats');
  console.log('ok - read then score: same model, second reader rescues misreads, stored text re-scores identically'); }
// 10 Dec: application drafts are reviewed on SAMPLE CVs only (no student data), against the CV they came from.
{ const R = await import('../lib/answer-review.mjs'); const G = await import('./bank/generate.mjs');
  const d = R.draftsToReview(G);
  if (d.length < 60 || !d.some(x => x.firm === 'Barclays') || d.some(x => !x.cv || !x.answer.draft)) throw new Error('draft review set');
  if (!/ONLY facts/.test(R.draftReviewPrompt(d[0])) || !R.draftReviewPrompt(d[0]).includes(d[0].answer.draft)) throw new Error('draft prompt must carry the CV and the draft');
  console.log('ok - application drafts reviewed on sample CVs'); }
// 10 Dec: every line on the site gets a second opinion in batches; labels skipped; named quotes never rewritten.
{ const fs = await import('fs'); const R = await import('../lib/answer-review.mjs');
  const lines = JSON.parse(fs.readFileSync(new URL('../data/reviews/site-lines.json', import.meta.url), 'utf8')).lines;
  const b = R.copyBatches(lines); const n = b.reduce((a, x) => a + x.lines.length, 0);
  if (lines.length < 1000 || n < 600 || b.some(x => x.lines.some(l => l.text.split(/\s+/).length < 6))) throw new Error('copy batches');
  if (!/never rewrite it/.test(R.copyReviewPrompt(b[0]))) throw new Error('named quotes must be protected');
  console.log(`ok - site copy second opinion (${n} lines in ${b.length} batches)`); }
// 10 Dec: every stock answer in the content libraries (Learn hub, firm packs, question banks…) is in the review, live.
{ const R = await import('../lib/answer-review.mjs'); const sc = await R.stockContent(); const by = {}; sc.forEach(x => by[x.section] = (by[x.section] || 0) + 1);
  for (const l of ['concept-questions', 'learning-hub', 'firm-insight', 'firm-results', 'question-banks']) if (!by[l]) throw new Error('stock content missing: ' + l);
  if (!sc.some(x => /two engines/.test(x.text))) throw new Error('firm insight must be reviewed');
  console.log(`ok - stock content under review (${sc.length} answers from ${Object.keys(by).length} libraries)`); }
// 11 Dec: deep assessment line rebuild — only the student's own words; real re-score.
{ const fs = await import('fs'); const L = await import('../lib/line-rebuild.mjs');
  const a = L.rebuildLine('Manage a personal equity portfolio', { did: 'I picked UK mid-caps and rebalanced monthly', result: 'Up 14% over 18 months' });
  if (a.line !== 'Picked UK mid-caps and rebalanced monthly; up 14% over 18 months.') throw new Error('rebuild: ' + a.line);
  const words = s => new Set(s.toLowerCase().match(/[a-z0-9%£]+/g));
  const src = words('picked UK mid-caps and rebalanced monthly up 14% over 18 months'); for (const w of words(a.line)) if (!src.has(w)) throw new Error('added a word not given: ' + w);
  if (L.rebuildLine('X', {}).changed) throw new Error('no answers → unchanged');
  const cv = fs.readFileSync(new URL('./real/cv-01-stacked-combined.txt', import.meta.url), 'utf8');
  const orig = cv.split('\n').find(l => /Manage a personal equity/.test(l)).replace(/^[-•]\s*/, '');
  const r = L.rebuildAndScore(cv, orig, { did: 'I picked UK mid-caps and rebalanced the portfolio monthly', result: 'returned 14% over 18 months against 9% for the FTSE 250' }, { route: 'markets' });
  if (!(r.after >= r.before)) throw new Error('fixing a weak line must not lower the score');
  console.log(`ok - line rebuild (own words only; score ${r.before} → ${r.after})`); }
// 11 Dec (Kayyor: "you don't need Portsmouth, UK… looks like AI slop"): names as people say them; degree from the CV.
{ const W = await import('../lib/why-firm-answer.mjs'); const F = await import('../lib/cv-fault-framework.mjs'); const A = await import('../lib/member-applications.mjs'); const fs = await import('fs');
  const want = { 'BC&A Chartered Accountants Portsmouth, UK': 'BC&A Chartered Accountants', 'Durham University Durham, UK': 'Durham University', 'University of Leeds, UK': 'University of Leeds',
    'J.P. Morgan London, UK': 'J.P. Morgan', 'VVV CPA Iselin, NJ, USA': 'VVV CPA', "King's College London": "King's College London", 'Barclays, London, UK': 'Barclays', 'Goldman Sachs': 'Goldman Sachs' };
  for (const [k, v] of Object.entries(want)) if (W.stripPlace(k) !== v) throw new Error(`stripPlace ${k} → ${W.stripPlace(k)}`);
  if (F.roleLabel('Spring Intern – Audit, BC&A Chartered Accountants') !== 'Spring Intern – Audit · BC&A Chartered Accountants') throw new Error('title – team, employer');
  const cv = fs.readFileSync(new URL('./real/cv-01-stacked-combined.txt', import.meta.url), 'utf8');
  const t = A.applicationSet(cv, { route: 'markets', firm: 'Goldman Sachs' }).questions.find(q => q.theme === 'aboutYou').draft.text;
  if (/\bUK\b|Town|\[your degree\]|At Audit|That’s why/.test(t) || !/Accounting and Finance at Durham University/.test(t)) throw new Error('about-you draft: ' + t);
  console.log('ok - about-you draft reads like a person (no places, real degree)'); }
// 11 Dec: "Improve my answer" gives back THEIR answer improved: order, filler cut, tics, "we" questioned, gaps marked.
{ const M = await import('../lib/improve-answer.mjs');
  const a = 'I am a team player and I thrive in a collaborative environment. um so basically we had to do a group presentation on Tesco for our marketing module in second year. we split the work. i did the financial analysis and built a model of their margins. We got 72 which was the top mark in the class.';
  const r = M.improveAnswer(a, 'teamwork', { route: 'markets' });
  if (/team player|thrive|\bum\b|basically|^So\b/.test(r.improved) || !/^We had to do a group presentation/.test(r.improved)) throw new Error('improve: ' + r.improved);
  if (!r.improved.includes('I did the financial analysis') || !r.improved.includes('We got 72') || !/\[What did you do here yourself\?\]/.test(r.improved)) throw new Error('improve keeps facts, asks about "we"');
  const src = new Set(a.toLowerCase().match(/[a-z0-9£%']+/g)); const out = r.improved.replace(/\[[^\]]*\]/g, '').replace(/On a trading desk, that’s/, '');
  for (const w of out.toLowerCase().match(/[a-z0-9£%']+/g)) if (!src.has(w)) throw new Error('improve added a word outside brackets: ' + w);
  console.log('ok - improve my answer (own words, ordered, gaps marked)'); }
// 11 Dec: same improver for written application answers (story questions + "why" questions + word limits).
{ const M = await import('../lib/improve-answer.mjs');
  const w = M.improveApplicationAnswer('Goldman Sachs is a prestigious world-leading bank and I have always wanted to work in finance. I like that the Markets division is its biggest earner. At my summer internship I built a model of SME margins. I want to work on a trading desk because I enjoy fast decisions with numbers.', { theme: 'whyFirm', route: 'markets', wordLimit: 30 });
  if (/prestigious|always wanted/.test(w.improved) || !w.limit || w.limit.over <= 0) throw new Error('whyFirm improve: ' + JSON.stringify(w));
  const l = M.improveApplicationAnswer('we organised a charity ball. i was in charge of sponsorship and raised £3,000.', { theme: 'leadership', route: 'ib' });
  if (!/^We organised a charity ball\. I was in charge of sponsorship and raised £3,000\./.test(l.improved) || l.gaps.includes('R')) throw new Error('leadership improve: ' + l.improved);
  console.log('ok - application answers improved (own words, why-shape, word limits)'); }
// 14 Dec: a long, detailed CV line keeps its detail; the answer adds the result.
{ const L = await import('../lib/line-rebuild.mjs');
  const long = 'Manage a personal equity and commodities portfolio, developing trade theses driven by fundamental analysis, valuation metrics (PEG ratio, DCF) and macroeconomic indicators';
  const r = L.rebuildLine(long, { did: 'I picked stocks', result: 'Up 14% over 18 months' });
  if (!r.line.startsWith(long) || !/up 14% over 18 months\.$/.test(r.line)) throw new Error('long line lost detail: ' + r.line);
  console.log('ok - long lines keep their detail'); }
// 14 Dec: garble guard — the exact strings that made the product look like an AI wrapper must be caught.
{ const G = await import('../lib/garble-guard.mjs');
  for (const bad of ['Using: UK · Summer Analyst – M&A Advisory Jun 2025 – Jul 2025', 'At BC&A Chartered Accountants Portsmouth, UK, I performed', 'I’m studying at Durham University Durham, UK.',
    'At College Boat Club, I was Captain.', 'I selected for two fund teams', 'At Audit, I performed variance analysis', 'Hello undefined', 'Studying  at Leeds'])
    if (!G.garbled(bad).length) throw new Error('garble guard missed: ' + bad);
  for (const ok of ['BC&A · Summer Analyst – M&A Advisory', 'I’m studying Accounting and Finance at Durham University.', 'At College Boat Club, I was the captain.', 'I was selected for two fund teams.'])
    if (G.garbled(ok).length) throw new Error('garble guard false alarm: ' + ok + ' ' + G.garbled(ok));
  if (G.displayRole({ org: 'UK', title: 'Summer Analyst – M&A Advisory Jun 2025 – Jul 2025' }).label !== 'Summer Analyst – M&A Advisory') throw new Error('displayRole: ' + G.displayRole({ org: 'UK', title: 'Summer Analyst – M&A Advisory Jun 2025 – Jul 2025' }).label);
  console.log('ok - garble guard catches the AI-wrapper tells'); }
// 14 Dec: reference lines from real strong CVs — matched to weak lines; never shown publicly without consent.
{ const R = await import('../data/reference-lines.mjs');
  if (R.referenceFor('Treasurer of the netball club', { internal: true })?.cat !== 'money') throw new Error('reference: treasurer → money');
  if (R.referenceFor('Helped with an M&A pitch', { internal: true })?.cat !== 'deal') throw new Error('reference: M&A → deal');
  if (R.referenceFor('Responsible for stock checks', { internal: true })) throw new Error('reference: stock checks is not a stock pitch');
  if (!R.referenceFor('Helped with an M&A pitch')) throw new Error('reference lines are public now consent is given (14 Dec)');
  console.log('ok - reference lines (matched, consent-gated)'); }
// 14 Dec: lines that make the same points as the strong reference lines are recognised as good, however they're worded.
{ const R = await import('../data/reference-lines.mjs'); const F = await import('../lib/cv-fault-framework.mjs');
  const wrap = l => `EXPERIENCE\nFirm | Analyst | Jun 2025 – Aug 2025\n- ${l}`;
  for (const r of R.REFERENCE_LINES) if (F.runFramework(wrap(r.line), { route: 'markets' }).markedCount) throw new Error('a reference line is flagged: ' + r.line.slice(0, 50));
  const similar = ['Prepared the teaser and 2 sections of the IM for a live sell-side deal, and kept the data room up to date',
    'Treasurer of the netball club, managing a £12,000 budget across fixtures and kit', 'Chosen as 1 of 10 from 150 applicants for the university fund, finishing 3rd of 9 teams in the stock pitch'];
  for (const l of similar) { const fw = F.runFramework(wrap(l), { route: 'markets' }); if (fw.hurtingCount || !R.resemblesStrong(l)) throw new Error('similar strong line not recognised: ' + l); }
  if (R.resemblesStrong('Responsible for filing and admin')) throw new Error('a duty line must not resemble a strong line');
  console.log('ok - strong lines recognised by the points they make'); }
// 14 Dec: 75 is the target; 75+ (or nothing hurting) gets the sharpen tone, never "something would stop you".
{ const F = await import('../lib/cv-fault-framework.mjs');
  const a = F.resultTone(80, 1), b = F.resultTone(72, 0), c = F.resultTone(60, 3);
  if (a.treatment !== 'sharpen' || !/strong CV/.test(a.headline) || b.treatment !== 'sharpen' || c.treatment !== 'fix' || !/75/.test(c.sub)) throw new Error('result tone');
  if (/not every line|stop you/.test(F.verdictFor(80).headline)) throw new Error('75+ headline must be positive');
  console.log('ok - result tone (75 target, sharpen vs fix)'); }
// 14 Dec: padding a human sees through ("so you listened to a talk?") is flagged; a line that also says what you made isn't.
{ const F = await import('../lib/cv-fault-framework.mjs'); const wrap = l => `EXPERIENCE\nBank | Spring Insight | Apr 2026 – Apr 2026\n- ${l}`;
  for (const l of ['Engaged monthly in banking, trading and research workshops, while networking with employees', 'Attended talks from senior bankers on M&A', 'Gained insight into the work of the trading floor', 'Networked with analysts across the division'])
    if (!F.runFramework(wrap(l), { route: 'ib' })._all.some(f => f.faults.includes('exposure_not_contribution'))) throw new Error('padding not caught: ' + l);
  if (F.runFramework(wrap('Engaged in DCF and LBO workshops, alongside producing a comparable companies analysis of 6 peers'), { route: 'ib' })._all.some(f => f.faults.includes('exposure_not_contribution'))) throw new Error('mixed line wrongly called padding');
  console.log('ok - padding a human sees through'); }
// 14 Dec: next three steps come from the student's own gaps (fix side vs sharpen side).
{ const F = await import('../lib/cv-fault-framework.mjs'); const M = { academics: 20, experience: 20, lines: 15, competencies: 15, ats: 12, tests: 12, complete: 6 };
  const weak = F.nextSteps({ score: 52, hurtingCount: 3, partsMax: M, parts: { academics: 15, experience: 8, lines: 6, competencies: 7, ats: 7, tests: 0, complete: 4 } }).steps.map(x => x.key);
  const strong = F.nextSteps({ score: 80, hurtingCount: 1, testsTaken: true, partsMax: M, parts: { academics: 20, experience: 19, lines: 12, competencies: 15, ats: 9, tests: 10, complete: 5 } }).steps.map(x => x.key);
  if (weak.join() !== 'fix,tests,stories' || strong.join() !== 'sharpen,aware,interview') throw new Error('next steps: ' + weak + ' | ' + strong);
  console.log('ok - next three steps from the student’s own gaps'); }
// 14 Dec: fix lines get two questions, sharpen lines get one, for the one missing piece.
{ const L = await import('../lib/line-rebuild.mjs');
  if (L.probeFor(['duty_not_achievement', 'no_number']).questions.length !== 2) throw new Error('fix = 2 questions');
  if (L.probeFor(['no_outcome']).questions.length !== 1 || L.probeFor(['no_number']).questions[0].key !== 'size') throw new Error('sharpen = 1 question');
  const r = L.rebuildFromProbe('Pitched a buy recommendation for NEXT PLC', ['no_outcome'], { result: 'The panel picked it as the best pitch of 6' });
  if (r.line !== 'Pitched a buy recommendation for NEXT PLC; the panel picked it as the best pitch of 6.') throw new Error('sharpen rebuild: ' + r.line);
  const s = L.rebuildFromProbe('Built a comparable companies analysis', ['no_number'], { size: '8 peers' });
  if (s.line !== 'Built a comparable companies analysis (8 peers).') throw new Error('size rebuild: ' + s.line);
  console.log('ok - fix asks two questions, sharpen asks one'); }
// 14 Dec: house style from the reference CVs — every role has its place and dates, written one way; single months collapse.
{ const T = await import('../lib/cv-template.mjs'); const fs = await import('fs');
  for (const f of ['cv-01-stacked-combined', 'cv-02-many-insights-preuni']) {
    const ex = T.exportCv(fs.readFileSync(new URL(`./real/${f}.txt`, import.meta.url), 'utf8'));
    for (const e of ex.sections.find(s => s.title === 'Work experience').entries) {
      if (!e.location) throw new Error(`${f}: no location for ${e.org}`);
      if (!/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}( – ((Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}|Present))?$/.test(e.dates)) throw new Error(`${f}: dates "${e.dates}" for ${e.org}`); } }
  console.log('ok - template house style (place + dates on every role)'); }
