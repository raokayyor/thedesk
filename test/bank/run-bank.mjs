// The Desk · run the CV bank against the framework and report agreement + failures.
// node test/bank/run-bank.mjs            → full report (writes test/bank/REPORT.md)
// node test/bank/run-bank.mjs --ci       → exits 1 if any hard check fails
import fs from 'node:fs';
import { makeCv, render, FORMATS } from './generate.mjs';
import { UPGRADES } from './snippets.mjs';
import { runFramework, competencyCheck, atsCheck, overallScore } from '../../lib/cv-fault-framework.mjs';

const CI = process.argv.includes('--ci');
const ROUTES = ['ib', 'markets', 'am', 'big4', 'consulting'], QUAL = ['weak', 'mid', 'strong'];
const analyse = (text, route) => {
  const fw = runFramework(text, { route }), comp = competencyCheck(text), ats = atsCheck(text, { route });
  const tierOf = new Map(fw._all.filter(l => !l.polish).map(l => [l.text, l.tier]));
  return { fw, comp, ats, tierOf, shown: new Set(comp.rows.filter(r => r.status === 'shown').map(r => r.id)) };
};
const sig = a => JSON.stringify([a.fw.markedCount, a.fw.hurtingCount, a.fw.sharpenCount, a.comp.rows.map(r => r.status), a.ats.level]);

// ---------- 1. Gold set: 50 CVs, labels from construction ----------
const gold = [];
let s = 1;
for (const route of ROUTES) for (let i = 0; i < 10; i++) gold.push(makeCv(s++ * 7919, { route, quality: QUAL[i % 3] }));
let lineAgree = 0, lineTotal = 0, compAgree = 0, compTotal = 0;
const lineMiss = {}, compMiss = {};
for (const cv of gold) {
  const a = analyse(render(cv), cv.route);
  for (const l of cv.labels.lines) {
    const got = a.tierOf.get(l.text) || 'none';
    lineTotal++; if (got === l.tier) lineAgree++; else { const k = `${l.text} | want ${l.tier}, got ${got}`; lineMiss[k] = (lineMiss[k] || 0) + 1; }
  }
  for (const c of ['leadership', 'teamwork', 'communication', 'commercial', 'analytical', 'drive']) {
    const want = cv.labels.comp.includes(c), got = a.shown.has(c);
    compTotal++; if (want === got) compAgree++; else { const k = `${c}: want ${want ? 'shown' : 'not shown'}, got ${got ? 'shown' : 'not shown'}`; (compMiss[k] ||= []).push(cv.seed); }
  }
}

// ---------- 2. Volume set: 400 CVs × 4 formats ----------
const hard = [];
let volume = 0, formatFails = 0, metaChecks = 0, metaFails = 0;
const formatFailEx = [], metaFailEx = [];
for (let i = 0; i < 400; i++) {
  const cv = makeCv(100000 + i * 104729);
  const base = analyse(render(cv), cv.route);
  volume++;
  // robustness
  if (!base.fw.teaserLine) hard.push(`seed ${cv.seed}: no teaser line`);
  if (base.fw.markedCount !== base.fw.hurtingCount + base.fw.sharpenCount) hard.push(`seed ${cv.seed}: counts don't add up`);
  if (sig(analyse(render(cv), cv.route)) !== sig(base)) hard.push(`seed ${cv.seed}: not deterministic`);
  // format invariance
  for (const fmt of Object.keys(FORMATS)) {
    if (fmt === 'standard') continue;
    const a = analyse(render(cv, fmt), cv.route);
    const os0 = overallScore(render(cv), cv.route).score, os1 = overallScore(render(cv, fmt), cv.route).score;
    if (sig(a) !== sig(base) || os0 !== os1) { formatFails++; if (formatFailEx.length < 8) formatFailEx.push(`seed ${cv.seed} [${fmt}] ${sig(base)} → ${sig(a)} score ${os0}→${os1}`); }
  }
  // better-must-score-better: upgrade each weak line that has a known rewrite
  for (const x of [...cv.experience, ...cv.positions]) for (const b of x.bullets) {
    if (!UPGRADES[b.t]) continue;
    metaChecks++;
    const better = render(cv).replace(b.t, UPGRADES[b.t]);
    const a = analyse(better, cv.route);
    const problems = [];
    if (a.fw.hurtingCount > base.fw.hurtingCount) problems.push('more hurting lines');
    if (a.ats.score < base.ats.score - 5) problems.push(`ATS ${base.ats.score}→${a.ats.score}`);
    if (overallScore(better, cv.route).score < overallScore(render(cv), cv.route).score - 2) problems.push('overall score went down');
    if (a.comp.shown < base.comp.shown) problems.push(`competencies ${base.comp.shown}→${a.comp.shown}`);
    if (a.tierOf.get(UPGRADES[b.t]) === 'hurting') problems.push('rewritten line still hurting');
    if (problems.length) { metaFails++; if (metaFailEx.length < 10) metaFailEx.push(`seed ${cv.seed}: "${b.t}" → "${UPGRADES[b.t]}": ${problems.join(', ')}`); }
  }
}

// ---------- 3. Ordering: weak < mid < strong on average ----------
const avg = q => { const xs = gold.filter(c => c.quality === q).map(c => analyse(render(c), c.route)); return { hurt: xs.reduce((n, a) => n + a.fw.hurtingCount, 0) / xs.length, ats: xs.reduce((n, a) => n + a.ats.score, 0) / xs.length, comp: xs.reduce((n, a) => n + a.comp.shown, 0) / xs.length }; };
const ord = { weak: avg('weak'), mid: avg('mid'), strong: avg('strong') };
const ovr = q => { const xs = gold.filter(c => c.quality === q).map(c => overallScore(render(c), c.route).score); return xs.reduce((a, b) => a + b, 0) / xs.length; };
if (!(ovr('weak') < ovr('mid') && ovr('mid') < ovr('strong'))) hard.push('ordering: overall score not weak < mid < strong');
console.log('overall avg', Math.round(ovr('weak')), Math.round(ovr('mid')), Math.round(ovr('strong')));
if (!(ord.weak.hurt > ord.mid.hurt && ord.mid.hurt > ord.strong.hurt)) hard.push('ordering: hurting lines not weak > mid > strong');
if (!(ord.weak.ats < ord.mid.ats && ord.mid.ats < ord.strong.ats)) hard.push('ordering: ATS not weak < mid < strong');
if (!(ord.weak.comp < ord.mid.comp && ord.mid.comp < ord.strong.comp)) hard.push('ordering: competencies not weak < mid < strong');

const pct = (a, b) => (100 * a / b).toFixed(1) + '%';
const top = (o, n = 15) => Object.entries(o).sort((a, b) => (b[1].length ?? b[1]) - (a[1].length ?? a[1])).slice(0, n);
const report = `# CV bank report

Generated ${new Date().toISOString().slice(0, 16)} · framework lib/cv-fault-framework.mjs

## Gold set (50 CVs, 10 per route, weak/mid/strong)
- Line tiers agree with the labels: **${pct(lineAgree, lineTotal)}** (${lineAgree}/${lineTotal} lines)
- Competencies agree with the labels: **${pct(compAgree, compTotal)}** (${compAgree}/${compTotal})

### Line disagreements (most frequent)
${top(lineMiss).map(([k, v]) => `- ${k} ×${v}`).join('\n') || '- none'}

### Competency disagreements
${top(compMiss).map(([k, v]) => `- ${k} ×${v.length} (seeds ${v.slice(0, 4).join(', ')})`).join('\n') || '- none'}

## Volume set (${volume} CVs × ${Object.keys(FORMATS).length} formats)
- Same answer across layouts (headings, bullet styles): **${pct(volume * 3 - formatFails, volume * 3)}** (${formatFails} differences)
${formatFailEx.map(x => `  - ${x}`).join('\n')}
- Better CV scores better: **${pct(metaChecks - metaFails, metaChecks)}** of ${metaChecks} upgrades (${metaFails} failures)
${metaFailEx.map(x => `  - ${x}`).join('\n')}

## Ordering (averages on the gold set)
| | hurting lines | ATS score | competencies shown |
|---|---|---|---|
${['weak', 'mid', 'strong'].map(q => `| ${q} | ${ord[q].hurt.toFixed(1)} | ${ord[q].ats.toFixed(0)} | ${ord[q].comp.toFixed(1)} |`).join('\n')}

## Hard failures
${hard.length ? hard.slice(0, 30).map(x => `- ${x}`).join('\n') : '- none'}
`;
fs.writeFileSync(new URL('./REPORT.md', import.meta.url), report);
console.log(report);
if (CI && (hard.length || formatFails || metaFails)) process.exit(1);
