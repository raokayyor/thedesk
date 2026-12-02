// The Desk · CV test bank generator. Deterministic (seeded): same seed → same CVs.
// Each CV comes with labels derived from snippets.mjs (the "right answers").
import { PROOF_RX } from '../../lib/cv-fault-framework.mjs';
import { BULLETS, POSITIONS, JOBS, SKILLS, EDU, MODULES, INTERESTS } from './snippets.mjs';

export function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const pick = (r, a) => a[Math.floor(r() * a.length)];
const pickN = (r, a, n) => { const c = [...a]; const out = []; while (out.length < n && c.length) out.push(c.splice(Math.floor(r() * c.length), 1)[0]); return out; };
const ROUTES = ['ib', 'markets', 'am', 'big4', 'consulting'];
const ROUTE_NAME = { ib: 'Investment banking', markets: 'Markets', am: 'Asset management', big4: 'Big Four', consulting: 'Consulting' };
const NAMES = ['Aisha Khan', 'Ben Carter', 'Chloe Wright', 'Daniel Okafor', 'Ella Morgan', 'Farah Ali', 'George Evans', 'Hana Suzuki', 'Isaac Mensah', 'Jade Thompson', 'Kieran Doyle', 'Leah Cohen', 'Mo Rahman', 'Nina Petrova', 'Oliver Grant', 'Priya Nair', 'Ryan Walsh', 'Sara Lindqvist', 'Tom Hughes', 'Zara Ahmed'];
const DATES = ['Jun 2025 - Aug 2025', 'Sep 2023 - Present', 'Jul 2024 - Aug 2024', 'Apr 2024', 'Oct 2023 - Jun 2025', 'Jan 2024 - Present'];
const byTier = t => BULLETS.filter(b => b.tier === t);
const LEAD_TITLE = /\b(manager|captain|president|head of|editor|founder|chair)\b/i;

// quality: 'weak' | 'mid' | 'strong' controls the mix of bullet tiers.
export function makeCv(seed, { quality, route } = {}) {
  const r = rng(seed);
  quality ||= pick(r, ['weak', 'mid', 'strong']);
  route ||= pick(r, ROUTES);
  const mix = { weak: [0.65, 0.3, 0.05], mid: [0.25, 0.4, 0.35], strong: [0.0, 0.25, 0.75] }[quality];
  const bullet = () => { const x = r(); const t = x < mix[0] ? 'hurting' : x < mix[0] + mix[1] ? 'sharpen' : 'none'; return pick(r, byTier(t)); };
  const roles = [pick(r, JOBS[route]), pick(r, JOBS.any)];
  const used = new Set();
  const uniq = () => { for (let i = 0; i < 20; i++) { const b = bullet(); if (!used.has(b.t)) { used.add(b.t); return b; } } return bullet(); };
  const experience = roles.map((role, i) => ({ role, date: DATES[i % DATES.length], bullets: Array.from({ length: 2 + Math.floor(r() * 2) }, uniq) }));
  const posCount = quality === 'weak' ? 1 : 2;
  const posPool = quality === 'weak' ? POSITIONS.filter(p => /^Member|^Volunteer/.test(p.role)) : POSITIONS;
  const positions = pickN(r, posPool, posCount).map((p, i) => ({ role: p.role, date: ['2023 - 2024', 'Sep 2024 - Present'][i % 2], comp: p.comp,
    bullets: p.lines.filter(t => !used.has(t)).map(t => { used.add(t); return BULLETS.find(b => b.t === t); }) }));
  const cv = { seed, quality, route, routeName: ROUTE_NAME[route], name: pick(r, NAMES), edu: pick(r, EDU), modules: r() < 0.6 ? pick(r, MODULES) : null,
    experience, positions, skills: SKILLS[quality === 'strong' ? 'good' : quality === 'weak' ? 'soft' : 'plain'], interests: pick(r, INTERESTS) };
  cv.labels = labelsFor(cv);
  return cv;
}

export function labelsFor(cv) {
  const lines = [...cv.experience, ...cv.positions].flatMap(x => x.bullets.map(b => ({ text: b.t, tier: b.tier })));
  const comp = new Set();
  // A competency is PROVEN only by a bullet with a number or a result (same bar as the framework). Titles alone don't count.
  // ...or by any bullet under the same role, if another bullet in that role carries the proof (same rule as the framework).
  for (const x of [...cv.experience, ...cv.positions]) { const roleProof = x.bullets.some(b => PROOF_RX.test(b.t) && !/^(shadowed|observed|attended)/i.test(b.t)); x.bullets.forEach(b => { if (PROOF_RX.test(b.t) || roleProof) b.comp.forEach(c => comp.add(c)); }); }
  return { lines, comp: [...comp].sort(), hurting: lines.filter(l => l.tier === 'hurting').length, sharpen: lines.filter(l => l.tier === 'sharpen').length };
}

// Formats: same content, different layout. A fair framework must give the same answer for every format.
export const FORMATS = {
  standard: { exp: 'EXPERIENCE', pos: 'POSITIONS OF RESPONSIBILITY', edu: 'EDUCATION', skills: 'SKILLS', int: 'INTERESTS', bullet: '- ' },
  dots: { exp: 'Work Experience', pos: 'Leadership and Activities', edu: 'Education', skills: 'Skills', int: 'Interests', bullet: '• ' },
  plain: { exp: 'Professional Experience', pos: 'Extracurricular Activities', edu: 'Education', skills: 'Technical Skills', int: 'Interests and Hobbies', bullet: '' },
  titlecase: { exp: 'Employment History', pos: 'Positions of Responsibility', edu: 'Education and Qualifications', skills: 'Key Skills', int: 'Hobbies', bullet: '* ' },
  numbered: { exp: 'EXPERIENCE', pos: 'POSITIONS OF RESPONSIBILITY', edu: 'EDUCATION', skills: 'SKILLS', int: 'INTERESTS', bullet: '#. ' },
  tabbed: { exp: 'Experience', pos: 'Positions', edu: 'Education', skills: 'Skills', int: 'Interests', bullet: '\t* ' },
};
export function render(cv, fmt = 'standard') {
  const f = FORMATS[fmt];
  const role = x => `${x.role}, ${x.date}`;
  const out = [cv.name.toUpperCase(), `London | ${cv.name.toLowerCase().replace(/\s+/g, '.')}@student.ac.uk`, f.edu, cv.edu];
  if (cv.modules) out.push(cv.modules);
  out.push(f.exp);
  const bul = (b, i) => (f.bullet === '#. ' ? `${i + 1}. ` : f.bullet) + b.t;
  for (const x of cv.experience) { out.push(role(x)); x.bullets.forEach((b, i) => out.push(bul(b, i))); }
  out.push(f.pos);
  for (const x of cv.positions) { out.push(role(x)); x.bullets.forEach((b, i) => out.push(bul(b, i))); }
  out.push(f.skills, cv.skills, f.int, cv.interests);
  return out.join('\n');
}
