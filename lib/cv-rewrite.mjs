// The Desk · member CV rewrite (3 Dec, Rao: "CV checked" must work for £89).
// "Every line graded and rewritten WITH you": we ask three questions per line, the student answers, and we compose the new
// line ONLY from their CV line and their own answers. Deterministic, no AI, nothing invented. If an AI polish step is ever
// added on top, its output must pass validateRewrite() or it is thrown away.
import { runFramework, parseCv, roleLabel, PROOF_RX, LINE_FAULTS } from './cv-fault-framework.mjs';
const WHY_ORDER = ['exposure_not_contribution', 'duty_not_achievement', 'soft_claim', 'skill_claim_no_evidence', 'membership_only', 'self_undermining', 'no_outcome', 'no_number', 'weak_verb', 'too_short'];

const PAST = { write: 'wrote', run: 'ran', lead: 'led', build: 'built', manage: 'managed', tutor: 'tutored', teach: 'taught', organise: 'organised', organize: 'organised',
  make: 'made', take: 'took', sell: 'sold', win: 'won', grow: 'grew', cut: 'cut', set: 'set', keep: 'kept', meet: 'met', give: 'gave', hold: 'held', find: 'found',
  help: 'helped', handle: 'handled', train: 'trained', check: 'checked', serve: 'served', plan: 'planned', create: 'created', deliver: 'delivered', prepare: 'prepared',
  answer: 'answered', support: 'supported', coordinate: 'coordinated', research: 'researched', analyse: 'analysed', analyze: 'analysed', present: 'presented',
  design: 'designed', review: 'reviewed', process: 'processed', reconcile: 'reconciled', raise: 'raised', collect: 'collected', recruit: 'recruited', mentor: 'mentored',
  coach: 'coached', edit: 'edited', host: 'hosted', track: 'tracked', test: 'tested', model: 'modelled', price: 'priced', pitch: 'pitched', draft: 'drafted',
  introduce: 'introduced', launch: 'launched', reduce: 'reduced', increase: 'increased', save: 'saved', fix: 'fixed', resolve: 'resolved', negotiate: 'negotiated',
  open: 'opened', close: 'closed', count: 'counted', stock: 'stocked', restock: 'restocked', file: 'filed', schedule: 'scheduled', calculate: 'calculated', compare: 'compared' };
const OPENERS = [[/^responsible for\s+/i, 'handled '], [/^in charge of\s+/i, 'ran '], [/^involved in\s+/i, 'worked on '], [/^duties included\s+/i, 'handled '], [/^tasks included\s+/i, 'handled ']];
// connector words the composer may add; nothing else may appear that the student didn't write
export const CONNECTORS = new Set(['for', 'which', 'and', 'the', 'a', 'an', 'of', 'to', 'in', 'on', 'with', 'by', 'handled', 'ran', 'worked', 'so', 'that', 'i', 'my']);

const words = s => String(s || '').toLowerCase().replace(/[’']/g, "'").match(/[a-z0-9£%][a-z0-9£%'.,-]*/g)?.map(w => w.replace(/[.,]+$/, '')) || [];
const stemOk = (w, pool) => pool.has(w) || pool.has(w.replace(/(ed|ing|s|es|d)$/, '')) || [...pool].some(p => p.length > 3 && (w.startsWith(p) || p.startsWith(w)) && Math.abs(p.length - w.length) <= 3);

function toPast(phrase) {
  let t = String(phrase || '').trim().replace(/^i\s+/i, '').replace(/\.$/, '');
  for (const [rx, to] of OPENERS) if (rx.test(t)) return t.replace(rx, to);
  const m = t.match(/^([A-Za-z]+)\b/); if (!m) return t;
  const w = m[1].toLowerCase();
  if (/ing$/.test(w) && w.length > 5) { let base = w.slice(0, -3); if (/(nn|tt|mm|pp|gg)$/.test(base)) base = base.slice(0, -1);
    const past = PAST[base] || PAST[base + 'e'] || (/e$/.test(base) ? base + 'd' : base + 'ed'); return past + t.slice(m[0].length); }
  if (PAST[w]) return PAST[w] + t.slice(m[1].length);
  return t;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const lc = s => s && /^[A-Z][a-z]/.test(s) && !/^[A-Z][a-z]+ [A-Z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;

// Every line we'd mark down, with the three questions we ask about it.
export function linesForReview(cvText, { route = '' } = {}) {
  const fw = runFramework(cvText, { route });
  const parsed = parseCv(cvText).lines;
  return fw._all.map((f, i) => {
    const pl = parsed.find(l => l.text === f.text) || {};
    const role = pl.role ? roleLabel(pl.role) : '';
    const top = WHY_ORDER.find(id => f.faults.includes(id)) || f.faults[0];
    f = { ...f, section: pl.section, why: (LINE_FAULTS.find(x => x.id === top)?.why || '').replace('{Screener}', 'Screeners') };
    const asRole = role && !/^(other|other experience|skills|interests)$/i.test(role) && /^[A-Z]/.test(role) ? ` as ${role.replace(' · ', ' at ')}` : '';
    return { id: 'l' + i, text: f.text, tier: f.tier, why: f.why, role, section: f.section,
      questions: [
        { key: 'did', ask: `What did you do yourself${asRole}? Start with a verb.`, hint: 'e.g. "Checked stock levels for 3 departments every Saturday"' },
        { key: 'who', ask: 'Who relied on it, or how many people or things did it cover?', hint: 'e.g. "the store manager" or "40 members"' },
        { key: 'changed', ask: 'What changed because you did it? A number if you can.', hint: 'e.g. "cut missing stock by 20%"' },
      ] };
  });
}

// Compose the new line from the CV line + the student's answers. Gaps are shown in brackets, never filled in by us.
export function rewriteLine(lineText, answers = {}) {
  const did = String(answers.did || '').trim(), who = String(answers.who || '').trim(), changed = String(answers.changed || '').trim().replace(/^(it|this|that)\s+/i, '').replace(/\.$/, '');
  const gaps = [];
  let action = did ? toPast(did) : toPast(lineText);
  action = action.replace(/\.$/, '');
  if (who && who.split(/\s+/).length <= 8 && !action.toLowerCase().includes(who.toLowerCase())) action += ' for ' + lc(who.replace(/^for\s+/i, ''));
  let rewrite = cap(action);
  // "cut missing stock by 20%" reads as ", which cut…"; "our pitch came 2nd" reads as "; our pitch came 2nd"
  const verbFirst = c => { const w = (c.match(/^([A-Za-z]+)/) || [])[1]?.toLowerCase() || ''; return !!PAST[w] || Object.values(PAST).includes(w) || /(ed)$/.test(w) || /^(helped|got|made|won|led|beat|hit|came|rose|fell|grew|brought|kept|became|took)$/.test(w); };
  if (changed) rewrite += /^(which|so|and)\b/i.test(changed) ? ', ' + changed : verbFirst(changed) ? ', which ' + lc(toPast(changed)) : '; ' + lc(changed);
  else gaps.push({ key: 'changed', text: '[Add what changed because of you: a number if you can.]' });
  if (!PROOF_RX.test(rewrite) && !/\d/.test(rewrite) && !gaps.length) gaps.push({ key: 'number', text: '[Add a number: how many, how much, or how often.]' });
  rewrite = rewrite.replace(/\s+/g, ' ').trim() + '.';
  const n = rewrite.split(/\s+/).length;
  if (n > 32) gaps.push({ key: 'length', text: 'Over 30 words: cut it to the action and the result.' });
  const check = validateRewrite(rewrite, lineText, answers);
  return { before: lineText, after: rewrite, gaps, display: gaps.length ? rewrite.replace(/\.$/, '') + ' ' + gaps.map(g => g.text).filter(t => t.startsWith('[')).join(' ') : rewrite, valid: check.valid, added: check.added, words: n };
}

// Nothing in a rewrite may come from anywhere except the CV line, the student's answers and a few connector words.
export function validateRewrite(rewrite, lineText, answers = {}) {
  const pool = new Set([...words(lineText), ...words(answers.did), ...words(answers.who), ...words(answers.changed), ...CONNECTORS]);
  // past-tense forms of the student's own verbs are allowed
  for (const w of [...pool]) { if (PAST[w]) pool.add(PAST[w]); const ing = w.match(/^([a-z]+)ing$/); if (ing) { pool.add(ing[1] + 'ed'); pool.add(PAST[ing[1]] || ''); } }
  const added = words(rewrite).filter(w => !stemOk(w, pool));
  const nums = (rewrite.match(/\d[\d,.]*%?/g) || []).map(x => x.replace(/[.,]+$/, '')).filter(x => !(`${lineText} ${answers.did || ''} ${answers.who || ''} ${answers.changed || ''}`).includes(x));
  return { valid: !added.length && !nums.length, added: [...added, ...nums] };
}
