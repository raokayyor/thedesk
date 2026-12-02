import { HELDOUT } from './heldout.mjs';
import { runFramework, competencyCheck, atsCheck } from '../../lib/cv-fault-framework.mjs';
let la = 0, lt = 0, ca = 0, ct = 0; const out = [];
for (const h of HELDOUT) {
  const fw = runFramework(h.cv, { route: h.route }), comp = competencyCheck(h.cv), ats = atsCheck(h.cv, { route: h.route });
  const tier = new Map(fw._all.filter(l => !l.polish).map(l => [l.text, l.tier]));
  out.push(`## ${h.name} — ATS ${ats.level} ${ats.score} · hurting ${fw.hurtingCount} · sharpen ${fw.sharpenCount}`);
  for (const [t, want] of Object.entries(h.lines)) { const got = tier.get(t) || 'none'; lt++; if (got === want) la++; else out.push(`- LINE "${t}": want ${want}, got ${got}`); }
  const shown = new Set(comp.rows.filter(r => r.status === 'shown').map(r => r.id));
  for (const c of ['leadership', 'teamwork', 'communication', 'commercial', 'analytical', 'drive']) { const want = h.comp.includes(c), got = shown.has(c); ct++; if (want === got) ca++; else out.push(`- COMP ${c}: want ${want ? 'shown' : 'not shown'}, got ${got ? 'shown (' + comp.rows.find(r => r.id === c).evidence + ')' : 'not shown'}`); }
}
console.log(`HELD-OUT: lines ${la}/${lt} (${(100 * la / lt).toFixed(0)}%), competencies ${ca}/${ct} (${(100 * ca / ct).toFixed(0)}%)\n` + out.join('\n'));
if (process.argv.includes('--ci') && (la !== lt || ca !== ct)) process.exit(1);   // held-out must be 100% to deploy
