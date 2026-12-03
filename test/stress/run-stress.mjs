// Stress test: unseen, awkward CVs x 5 routes. Prints every output for a human read + automatic consistency checks.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { overallScore, runFramework, competencyCheck, atsCheck } from '../../lib/cv-fault-framework.mjs';
import { buildWhyRoute } from '../../lib/why-firm-answer.mjs';
import { cvQuestion } from '../../lib/cv-questions.mjs';
// fileURLToPath, not .pathname: .pathname gives "/C:/..." on Windows, which became "C:\\C:\\" (Codex, 3 Dec).
const dir = path.dirname(fileURLToPath(import.meta.url)) + path.sep;
const ROUTES = ['ib', 'markets', 'am', 'big4', 'consulting'];
const quiet = process.argv.includes('--ci'); const problems = [];
// same CV, every common bullet style (incl. numbered, none, tabs, Windows line endings)
const B = /^[ \t]*(?:[-•*·▪]|\d+[.)])[ \t]+/gm;
const STYLES = { dot: t => t.replace(B, '• '), star: t => t.replace(B, '* '), tabStar: t => t.replace(B, '\t* '), indent: t => t.replace(B, '    - '),
  none: t => t.replace(B, ''), numbered: t => { let n = 0; return t.replace(B, () => `${++n}. `); }, crlf: t => t.replace(/\n/g, '\r\n') };
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.txt')).sort()) {
  const t = fs.readFileSync(dir + f, 'utf8');
  const fw = runFramework(t, { route: 'ib' }), comp = competencyCheck(t);
  if (!quiet) console.log(`\n================ ${f}  | hurting ${fw.hurtingCount} sharpen ${fw.sharpenCount} | comps ${comp.shown}/6`);
  for (const r of ROUTES) {
    const s = overallScore(t, { route: r }), w = buildWhyRoute(t, r), q = cvQuestion(t, r);
    for (const [k, fn] of Object.entries(STYLES)) { const s2 = overallScore(fn(t), { route: r });
      if (s.score !== s2.score) problems.push(`${f} ${r}: score changes with bullet style "${k}" ${s.score}→${s2.score}`); }
    if (!w.unavailable && !q.unavailable && w.proofLine !== q.proofLine) problems.push(`${f} ${r}: question line ≠ why proof`);
    if (!q.unavailable && !t.toLowerCase().replace(/\bi (also )?/g, "").includes(q.line.toLowerCase().replace(/\bi (also )?/g, ""))) problems.push(`${f} ${r}: question line not on CV`);
    if (/undefined|null|At ,|At a ,/.test((w.answer || '') + q.question)) problems.push(`${f} ${r}: broken text`);
    if (!quiet) {
      console.log(`\n-- ${r} | score ${s.score} ${s.verdict.band} (lines ${s.parts.lines} comp ${s.parts.competencies} ats ${s.parts.ats})`);
      console.log('  WHY:', w.unavailable ? 'UNAVAILABLE ' + w.errors : `[${w.theme} ${w.grade.score}/10] ` + w.parts.link.slice(0, 50) + '… || ' + w.parts.proof + ' || ' + w.parts.bring);
      console.log('  Q  :', q.unavailable ? 'UNAVAILABLE' : q.question);
      if (!q.unavailable) console.log('      ', q.points.map(p => p.label + (p.text ? ': ' + p.text.slice(0, 50) : ' (gap)')).join(' | '), '|', q.locked.label);
    }
  }
}
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'ok - stress CVs consistent');
if (problems.length) process.exit(1);   // fail the build, never just print
