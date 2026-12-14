// The Desk · every required check in one command: `node test/run-all.mjs`. Exit 0 only if every check passes.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CHECKS = [
  ['Unit tests', ['test/cv-fault-framework.test.mjs']],
  ['400-CV bank', ['test/bank/run-bank.mjs', '--ci']],
  ['Stress (bullet styles)', ['test/stress/run-stress.mjs', '--ci']],
  ['Held-out CVs (must be 100%)', ['test/bank/run-heldout.mjs', '--ci']],
  ['THE SWEEP (layouts + the bar)', ['test/sweep/run-sweep.mjs', '--ci']],
  ['PROBE SWEEP (every question, every line)', ['test/probe-sweep/run-probe-sweep.mjs', '--ci']],
  ['REAL CVs (anonymised, must all pass)', ['test/real/run-real.mjs', '--ci']],
  ['OUTPUT SWEEP (no garbled text a student would see)', ['test/output-sweep/run-output-sweep.mjs', '--ci']],
];
let failed = 0;
for (const [name, args] of CHECKS) {
  const r = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8' });
  const ok = r.status === 0; if (!ok) failed++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
  if (!ok) console.log((r.stdout + r.stderr).split('\n').slice(-25).join('\n'));
}
console.log(failed ? `\n${failed} of ${CHECKS.length} checks FAILED. Do not deploy.` : `\nAll ${CHECKS.length} checks passed.`);
process.exit(failed ? 1 : 0);
