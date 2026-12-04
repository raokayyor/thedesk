import { LAYOUTS, render } from './_dbg.mjs';
import { makeCv } from '../bank/generate.mjs';
import { templateCheck } from '../../lib/cv-template-check.mjs';
const diff = {};
for (let seed = 1; seed <= 60; seed++) {
  const cv = makeCv(seed, { quality: ['weak', 'mid', 'strong'][seed % 3] });
  const res = LAYOUTS.map(L => { try { const t = templateCheck(render(cv, L), { route: cv.route }); return [L.id, new Set(t.slots.filter(s => s.have).map(s => s.slot + (s.key.includes(':') ? '' : ''))), t.slots.map(s=>s.key)] } catch (e) { return [L.id, null] } });
  const base = res[0];
  for (const [id, have, keys] of res) { if (!have) continue; for (const k of ['email','phone','linkedin','eduDates','degree','grade','modules','school','extra','tech','languages','certs','interests','roleDates','roleTitle']) { const a = base[1].has(k), b = have.has(k); if (a !== b) { diff[k] = diff[k] || []; if (diff[k].length < 3) diff[k].push(`seed ${seed} ${base[0]}=${a} ${id}=${b}`); } }
    if (keys.length !== base[2].length) { diff.count = diff.count || []; if (diff.count.length < 4) diff.count.push(`seed ${seed} ${base[0]}:${base[2].filter(k=>k.includes(':')).join('|')}  ${id}:${keys.filter(k=>k.includes(':')).join('|')}`); } }
}
console.log(JSON.stringify(diff, null, 1));
