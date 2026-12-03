// The Desk · THE SWEEP (3 Dec, Rao: "build the big sweep into the model").
// Same CV content rendered in many awkward real-world layouts, checked against the BAR. Ground truth comes from the generator,
// so every check is exact. Any failure → exit 1 (with --ci). This is required check #5, alongside the other four.
//
// THE BAR (what a student must never see):
//  B1 no heading, job title, employer, date or section name scored as a CV line
//  B2 every real bullet on the CV is read as a line (nothing dropped)
//  B3 the university name is exactly right (no dates, no "Sept", no degree)
//  B4 every bullet sits under the right job (its label names the employer or the title)
//  B5 the example line on the lines screen is a real line from the CV
//  B6 the "Why {route}?" proof is a real line from the CV; never "worked as a <employer>"
//  B7 the competency draft is built from a real line; never "worked as a <employer>"
//  B8 the score is 0–88, the same every run, and "up to" is never below it
//  B9 nothing throws
// B10 the same CV gets the same score whatever the layout (checked across 4 layouts per CV)
import { makeCv } from '../bank/generate.mjs';
import { runFramework, parseCv, roleLabel, academicsCheck, overallScore } from '../../lib/cv-fault-framework.mjs';
import { buildWhyRoute } from '../../lib/why-firm-answer.mjs';
import { buildCompetencyAnswer } from '../../lib/competency-answer.mjs';
import { scoreStory } from '../../lib/score-story.mjs';
import { freeInterviewQuestion } from '../../lib/free-interview.mjs';

const CI = process.argv.includes('--ci');
const SEEDS = Number(process.argv.find(a => a.startsWith('--seeds='))?.slice(8) || 500);
const ROUTE = { ib: 'Investment Banking / IBD', markets: 'Sales & Trading / Markets', am: 'Asset Management / Investing', big4: 'Accounting / Audit', consulting: 'Consulting / Advisory' };
const norm = s => String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9£%&' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const split = role => { const i = role.indexOf(', '); return { title: role.slice(0, i), employer: role.slice(i + 2) }; };
const uniOf = edu => edu.split(', ')[0];
const degOf = edu => edu.split(', ')[1];
const gradeOf = edu => edu.split(', ').slice(3).join(', ');
const datesOf = edu => edu.split(', ')[2];

// ---------- layouts: the same CV, written the way real students write it ----------
const BUL = ['- ', '• ', '● ', '▪ ', '► ', '– ', '* ', 'o ', '· ', ''];
const SECT = [
  { exp: 'EXPERIENCE', pos: 'POSITIONS OF RESPONSIBILITY', edu: 'EDUCATION', skills: 'SKILLS', int: 'INTERESTS' },
  { exp: 'Work History', pos: 'Leadership & Activities', edu: 'Education', skills: 'Skills & Languages', int: 'Hobbies' },
  { exp: 'RELEVANT EXPERIENCE:', pos: 'EXTRACURRICULARS:', edu: 'EDUCATION:', skills: 'TECHNICAL SKILLS:', int: 'INTERESTS:' },
  { exp: 'Employment', pos: 'Volunteering and Societies', edu: 'Education & Qualifications', skills: 'Additional Skills', int: 'Interests' },
];
const head = cv => [cv.name, `London · ${cv.name.toLowerCase().replace(/\s+/g, '.')}@student.ac.uk · 07700 900123`];
const eduBlock = {
  line: cv => [cv.edu],
  stacked: cv => [uniOf(cv.edu), datesOf(cv.edu).replace(' - ', ' – '), degOf(cv.edu), gradeOf(cv.edu)],
  pipes: cv => [`${uniOf(cv.edu)} | ${degOf(cv.edu)} | ${datesOf(cv.edu)}`, gradeOf(cv.edu)],
  degreeFirst: cv => [`${degOf(cv.edu)}, ${uniOf(cv.edu)}`, `${datesOf(cv.edu)} · ${gradeOf(cv.edu)}`],
  tabbed: cv => [`${uniOf(cv.edu)}\t\t\t${datesOf(cv.edu)}`, `${degOf(cv.edu)} · ${gradeOf(cv.edu)}`],
  parens: cv => [`${uniOf(cv.edu)} (${datesOf(cv.edu).replace(/[A-Za-z]+ /g, '')})`, `${degOf(cv.edu)}: ${gradeOf(cv.edu)}`],
};
const roleBlock = {
  comma: (x, b) => [`${x.role}, ${x.date}`, ...x.bullets.map(t => b + t.t)],
  pipe: (x, b) => { const { title, employer } = split(x.role); return [`${title} | ${employer} | ${x.date}`, ...x.bullets.map(t => b + t.t)]; },
  dash: (x, b) => { const { title, employer } = split(x.role); return [`${employer} — ${title} (${x.date})`, ...x.bullets.map(t => b + t.t)]; },
  stacked: (x, b) => { const { title, employer } = split(x.role); return [employer, title, x.date, ...x.bullets.map(t => b + t.t)]; },
  stackedDateMid: (x, b) => { const { title, employer } = split(x.role); return [employer, x.date, title, ...x.bullets.map(t => b + t.t)]; },
  tabbed: (x, b) => { const { title, employer } = split(x.role); return [`${employer}\t\t\t\t${x.date}`, title, ...x.bullets.map(t => b + t.t)]; },
  dateFirst: (x, b) => [`${x.date}   ${x.role}`, ...x.bullets.map(t => b + t.t + '.')],
  capsStacked: (x, b) => { const { title, employer } = split(x.role); return [employer.toUpperCase(), `${title}, ${x.date}`, ...x.bullets.map(t => b + t.t)]; },
  titleAtEmployer: (x, b) => { const { title, employer } = split(x.role); return [`${title} at ${employer}, ${x.date}`, ...x.bullets.map(t => b + t.t)]; },
};
const LAYOUTS = [];
for (const [ri, rk] of Object.keys(roleBlock).entries()) for (const [ei, ek] of Object.keys(eduBlock).entries()) {
  LAYOUTS.push({ id: `${rk}/${ek}`, role: rk, edu: ek, bul: BUL[(ri * 3 + ei) % BUL.length], sect: SECT[(ri + ei) % SECT.length], profile: (ri + ei) % 3 === 0 });
}
function render(cv, L) {
  const s = L.sect;
  const out = [...head(cv)];
  if (L.profile) out.push('', 'PROFILE', 'Motivated and hardworking student seeking a role in finance.');
  out.push('', s.edu, ...eduBlock[L.edu](cv));
  if (cv.modules) out.push(cv.modules);
  out.push('', s.exp); for (const x of cv.experience) out.push(...roleBlock[L.role](x, L.bul), '');
  out.push(s.pos); for (const x of cv.positions) out.push(...roleBlock[L.role](x, L.bul), '');
  out.push(s.skills, cv.skills, '', s.int, cv.interests);
  if (L.profile) out.push('', 'References available on request');
  return out.join('\n');
}

// ---------- the checks ----------
export { LAYOUTS, render };
if (process.env.SWEEP_CMP) { const { makeCv: mk } = await import('../bank/generate.mjs'); const cv = mk(+process.env.SEED, { quality: ['weak', 'mid', 'strong'][+process.env.SEED % 3] }); for (const id of process.env.LAYOUTS.split(',')) { const o = overallScore(render(cv, LAYOUTS.find(l => l.id === id)), { route: cv.route }); const fw = runFramework(render(cv, LAYOUTS.find(l => l.id === id)), { route: cv.route }); console.log(id, 'LINES', fw.markedCount, fw.hurtingCount, fw._all.map(f => f.tier[0] + ':' + f.text.slice(0, 40)).join(' || ')); const { atsCheck } = await import('../../lib/cv-fault-framework.mjs'); const a = atsCheck(render(cv, LAYOUTS.find(l => l.id === id)), { route: cv.route }); console.log(id, 'ATS', JSON.stringify((a.checks || []).map(c => c.id + ':' + c.status))); console.log(id, o.score, JSON.stringify(o.parts), JSON.stringify(o.academics.grade || o.academics), JSON.stringify(o.experience.roles?.map(r => [r.role, r.points]))); } process.exit(0); }
const fails = []; const per = {}; let runs = 0;
if (process.env.SWEEP_DEBUG) { const { makeCv: mk } = await import('../bank/generate.mjs'); const cv = mk(+process.env.SEED, { quality: ['weak', 'mid', 'strong'][+process.env.SEED % 3] }); const L = LAYOUTS.find(l => l.id === process.env.LAYOUT); const t = render(cv, L); console.log(t); console.log('---- parsed'); for (const l of parseCv(t).lines) console.log(l.section, '|', JSON.stringify(roleLabel(l.role || '')), '|', l.text); process.exit(0); }
const fail = (bar, L, cv, msg) => { fails.push({ bar, layout: L.id, seed: cv.seed, msg }); per[bar] = (per[bar] || 0) + 1; };
const has4 = (answer, bullets) => bullets.some(b => { const w = norm(b).split(' '); for (let i = 0; i + 4 <= w.length; i++) if (norm(answer).includes(w.slice(i, i + 4).join(' '))) return true; return false; });

for (let seed = 1; seed <= SEEDS; seed++) {
  const cv = makeCv(seed, { quality: ['weak', 'mid', 'strong'][seed % 3] });
  const roles = [...cv.experience, ...cv.positions];
  const bullets = roles.flatMap(x => x.bullets.map(b => b.t));
  const claims = cv.positions.filter(x => !x.bullets.length).flatMap(x => { const { title, employer } = split(x.role); return [title, employer]; }).map(norm);
  const allowed = new Set([...bullets, cv.skills, cv.interests, cv.modules, cv.edu, 'Motivated and hardworking student seeking a role in finance.', 'References available on request'].filter(Boolean).map(norm));
  const L = LAYOUTS[seed % LAYOUTS.length];
  const scores = [0, 13, 29, 41].map(k => LAYOUTS[(seed + k) % LAYOUTS.length]).map(Lx => { try { return [Lx.id, overallScore(render(cv, Lx), { route: cv.route }).score]; } catch { return [Lx.id, -1]; } });
  if (new Set(scores.map(x => x[1])).size > 1) fail('B10 score depends on layout', { id: scores.map(x => x[0]).join(' vs ') }, cv, scores.map(x => x[1]).join(' / '));
  for (const L2 of [L, LAYOUTS[(seed * 7 + 3) % LAYOUTS.length]]) {
    runs++;
    const text = render(cv, L2);
    try {
      const fw = runFramework(text, { route: cv.route });
      // B1 + B5
      const isClaim = t => claims.some(c => norm(t).includes(c));
      for (const f of fw._all) if (!isClaim(f.text) && ![...allowed].some(a => a === norm(f.text) || (a.length > 25 && a.includes(norm(f.text))) || (a.length > 12 && norm(f.text).includes(a)))) fail('B1 heading scored as a line', L2, cv, f.text);
      if (fw.teaserLine && !isClaim(fw.teaserLine.text) && ![...allowed].some(a => a === norm(fw.teaserLine.text) || (a.length > 25 && a.includes(norm(fw.teaserLine.text))) || (a.length > 12 && norm(fw.teaserLine.text).includes(a)))) fail('B5 example line not a real line', L2, cv, fw.teaserLine.text);
      // B2 + B4
      const parsed = parseCv(text).lines;
      for (const x of roles) { const { title, employer } = split(x.role); for (const b of x.bullets) {
        const pl = parsed.find(l => norm(l.text) === norm(b.t) || norm(l.text).includes(norm(b.t)));
        if (!pl) { fail('B2 bullet dropped', L2, cv, b.t); continue; }
        const lab = norm(roleLabel(pl.role || ''));
        if (!lab.includes(norm(employer.split(', ')[0])) && !lab.includes(norm(title))) fail('B4 bullet under wrong job', L2, cv, `${b.t} → "${roleLabel(pl.role || '')}" (want ${x.role})`);
      } }
      // B3
      const uni = academicsCheck(text, { route: cv.route }).university;
      if (uni !== uniOf(cv.edu)) fail('B3 university name wrong', L2, cv, `"${uni}" (want "${uniOf(cv.edu)}")`);
      // B6
      const why = buildWhyRoute(text, ROUTE[cv.route]);
      if (!why.unavailable) {
        // the proof sentence ("At X, I …") may turn a duty into first person ("Responsible for stock" → "I handled stock"),
        // but every content word in it must come from one real line on the CV (or the employer name)
        const proofSen = why.parts?.proof || (why.answer.match(/(?:^|\. )(At [^.]+\.)/) || [])[1] || '';
        const STOP = new Set(['at', 'i', 'a', 'an', 'the', 'and', 'of', 'to', 'for', 'in', 'on', 'with', 'my', 'handled', 'worked', 'as', 'was', 'by', 'from', 'it', 'their', 'our', 'work', 'self', 'employed']);
        const cw = norm(proofSen).split(' ').filter(w => w && !STOP.has(w));
        const okLine = bullets.some(b => { const bw = new Set(norm(b + ' ' + roles.map(x => x.role).join(' ')).split(' ')); return cw.filter(w => !bw.has(w) && !bw.has(w.replace(/s$/, '')) && !bw.has(w.replace(/ed$/, '')) && !bw.has(w.replace(/ed$/, 'e'))).length <= 1; });
        if (!proofSen || !okLine) fail('B6 Why proof not from a real line', L2, cv, proofSen || why.answer.slice(0, 160));
        for (const x of roles) { const { employer } = split(x.role); if (norm(why.answer).includes('as a ' + norm(employer)) || norm(why.answer).includes('as an ' + norm(employer))) fail('B6 Why says "worked as <employer>"', L2, cv, why.answer.slice(0, 160)); }
      }
      // B7
      const ca = buildCompetencyAnswer(text, cv.route);
      if (!ca.unavailable) {
        if (!bullets.some(b => norm(b) === norm(ca.proofLine) || norm(b).includes(norm(ca.proofLine)) || norm(ca.proofLine).includes(norm(b)))) fail('B7 competency draft not from a real line', L2, cv, ca.proofLine);
        for (const x of roles) { const { employer } = split(x.role); if (norm(ca.answer).includes('as a ' + norm(employer)) || norm(ca.answer).includes('as an ' + norm(employer)) || norm(ca.answer).includes('i was ' + norm(employer))) fail('B7 draft says "worked as <employer>"', L2, cv, ca.answer.slice(0, 140)); }
      }
      // B8
      const o1 = overallScore(text, { route: cv.route }), o2 = overallScore(text, { route: cv.route });
      if (o1.score < 0 || o1.score > 88 || o1.score !== o2.score) fail('B8 score out of range / not repeatable', L2, cv, `${o1.score} vs ${o2.score}`);
      const st = scoreStory(text, { route: cv.route });
      if (st.page2.upTo < st.page1.score) fail('B8 up-to below score', L2, cv, `${st.page1.score} → ${st.page2.upTo}`);
      freeInterviewQuestion(text, cv.route);
    } catch (e) { fail('B9 crashed', L2, cv, e.stack?.split('\n').slice(0, 2).join(' | ')); }
  }
}

const bars = ['B1 heading scored as a line', 'B2 bullet dropped', 'B3 university name wrong', 'B4 bullet under wrong job', 'B5 example line not a real line', 'B6 Why proof not from a real line', 'B6 Why says "worked as <employer>"', 'B7 competency draft not from a real line', 'B7 draft says "worked as <employer>"', 'B8 score out of range / not repeatable', 'B8 up-to below score', 'B9 crashed', 'B10 score depends on layout'];
console.log(`THE SWEEP · ${runs} CV runs · ${LAYOUTS.length} layouts`);
for (const b of bars) console.log(`  ${per[b] ? '✗' : '✓'} ${b}${per[b] ? ` · ${per[b]} failures` : ''}`);
if (fails.length) {
  const byLayout = {}; for (const f of fails) byLayout[f.layout] = (byLayout[f.layout] || 0) + 1;
  console.log('\nFailures by layout:', JSON.stringify(byLayout));
  for (const f of fails.slice(0, Number(process.argv.find(a => a.startsWith('--show='))?.slice(7) || 25))) console.log(`  [${f.bar}] ${f.layout} seed ${f.seed}: ${f.msg}`);
}
console.log(fails.length ? `\nSWEEP FAILED · ${fails.length} problems` : '\nSWEEP PASSED · meets the bar');
if (CI && fails.length) process.exit(1);
