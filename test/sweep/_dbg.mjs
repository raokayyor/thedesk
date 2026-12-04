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
