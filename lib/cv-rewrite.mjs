// The Desk · member CV rewrite (3 Dec, Rao: "CV checked" must work for £89).
// "Every line graded and rewritten WITH you": we ask three questions per line, the student answers, and we compose the new
// line ONLY from their CV line and their own answers. Deterministic, no AI, nothing invented. If an AI polish step is ever
// added on top, its output must pass validateRewrite() or it is thrown away.
import { runFramework, parseCv, roleLabel, PROOF_RX, LINE_FAULTS } from './cv-fault-framework.mjs';
import { lineFacts } from './line-probes.mjs';
const WHY_ORDER = ['exposure_not_contribution', 'duty_not_achievement', 'soft_claim', 'skill_claim_no_evidence', 'membership_only', 'self_undermining', 'no_outcome', 'no_number', 'weak_verb', 'too_short'];

const PAST = { write: 'wrote', run: 'ran', lead: 'led', build: 'built', manage: 'managed', tutor: 'tutored', teach: 'taught', organise: 'organised', organize: 'organised',
  make: 'made', take: 'took', sell: 'sold', win: 'won', grow: 'grew', cut: 'cut', set: 'set', keep: 'kept', meet: 'met', give: 'gave', hold: 'held', find: 'found',
  help: 'helped', handle: 'handled', train: 'trained', check: 'checked', serve: 'served', plan: 'planned', create: 'created', deliver: 'delivered', prepare: 'prepared',
  answer: 'answered', support: 'supported', coordinate: 'coordinated', research: 'researched', analyse: 'analysed', analyze: 'analysed', present: 'presented',
  design: 'designed', review: 'reviewed', process: 'processed', reconcile: 'reconciled', raise: 'raised', collect: 'collected', recruit: 'recruited', mentor: 'mentored',
  coach: 'coached', edit: 'edited', host: 'hosted', track: 'tracked', test: 'tested', model: 'modelled', price: 'priced', pitch: 'pitched', draft: 'drafted',
  introduce: 'introduced', launch: 'launched', reduce: 'reduced', increase: 'increased', save: 'saved', fix: 'fixed', resolve: 'resolved', negotiate: 'negotiated',
  open: 'opened', close: 'closed', count: 'counted', stock: 'stocked', restock: 'restocked', file: 'filed', schedule: 'scheduled', calculate: 'calculated', compare: 'compared', volunteer: 'volunteered', assist: 'assisted', work: 'worked', serve: 'served', pick: 'picked', pack: 'packed', enter: 'entered', attend: 'attended', join: 'joined', represent: 'represented', captain: 'captained', compete: 'competed' };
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

// 4 Dec (Codex found it): a site that asks a follow-up when the first answer is vague sends BOTH answers
// ("Helped with the work; Built Excel models…"). Never glue them. Split, score each part, keep the strongest.
// Arrays, ";" and new lines all count as separate answers.
const splitParts = v => (Array.isArray(v) ? v : [v]).flatMap(x => String(x || '').split(/\s*(?:;|\n|\s\|\s)\s*/)).map(x => x.trim().replace(/\.$/, '')).filter(Boolean);
const VAGUE_DID = /^(i\s+)?(helped|assisted|supported|worked|did|was involved|contributed|got involved|was part of)(\s+(out|with|on|in|at))?(\s+(the|some|a bit of|various|general|lots of|a lot of|day-to-day))?(\s+(work|stuff|things|tasks|team|project|it|jobs|duties|bits))?$/i;
const VAGUE_RESULT = /^(which\s+|it\s+|this\s+|that\s+)?(improved|helped|went well|was good|was successful|got better|made a difference|worked|was useful|was great|helped a lot|improved things|improved it|made it better)$/i;
const WORD_NUM = /\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|hundred|thousand|million|half|double|doubled|tripled)\b/i;
const CONTENT = w => w.length > 3 && !/^(with|that|this|from|into|which|them|they|their|were|have|some|work|stuff|things|helped|really|very)$/.test(w);
function partScore(p, kind) {
  const ws = words(p);
  let n = (/\d/.test(p) ? 4 : 0) + (WORD_NUM.test(p) ? 2 : 0) + Math.min(ws.filter(CONTENT).length, 10) * 0.5;
  if (kind === 'did' && VAGUE_DID.test(p)) n -= 8;
  if (kind === 'changed' && VAGUE_RESULT.test(p)) n -= 8;
  if (ws.length < 3 && !/\d/.test(p)) n -= 2;
  return n;
}
// The strongest single answer; the others are reported (never silently merged into the line).
export function bestAnswer(v, kind, fallback = null) {
  const ps = splitParts(v); const cands = ps.map(p => ({ p, n: partScore(p, kind) }));
  // 7 Dec: the original only wins when every answer is vague; a real answer from the student always beats the line it fixes
  if (fallback) { const real = cands.some(c => !(kind === 'did' ? VAGUE_DID.test(c.p) : false) && words(c.p).length >= 3);
    cands.push({ p: fallback, n: real ? -99 : partScore(fallback, kind) - 1, original: true }); }
  if (!cands.length) return { text: '', dropped: [] };
  const best = cands.reduce((a, b) => b.n > a.n ? b : a);
  const vague = kind === 'did' ? VAGUE_DID.test(best.p) : kind === 'changed' ? VAGUE_RESULT.test(best.p) : false;
  return { text: vague && kind === 'changed' ? '' : best.p, original: !!best.original, dropped: ps.filter(p => p !== best.p) };
}

// Writing quality is checked SEPARATELY from the score. A higher score never makes a badly written line acceptable.
export function writingCheck(after, answers = {}) {
  const issues = []; const t = String(after || '');
  const VERB_AFTER = /[;,]\s+([A-Z][a-z]+)\b/g; let m;
  while ((m = VERB_AFTER.exec(t))) { const w = m[1].toLowerCase(); if (PAST[w] || Object.values(PAST).includes(w) || /ed$/.test(w)) { issues.push({ key: 'join', text: `Two answers glued together ("…${m[0].trim()}…").` }); break; } }
  if (/;\s+(with|without|which|and|so|while)\b/i.test(t)) issues.push({ key: 'join', text: 'A broken join ("; with…").' });
  if (/\b(which|and|so)\s+(improved|helped|went well|was good|worked|got better)\s*[;,.]/i.test(t)) issues.push({ key: 'vague', text: 'A vague result ("which improved") with nothing after it.' });
  if (/\bthe (work|stuff|things)\b/i.test(t)) issues.push({ key: 'vague', text: '"The work" says nothing. Say what the work was.' });
  if (/\b(\w+) \1\b/i.test(t)) issues.push({ key: 'repeat', text: 'A word is repeated.' });
  const ws = t.toLowerCase().match(/[a-z0-9%£]+/g) || []; const tri = new Set();
  for (let i = 0; i + 2 < ws.length; i++) { const k = ws.slice(i, i + 3).join(' '); if (tri.has(k)) { issues.push({ key: 'repeat', text: `"${k}" appears twice.` }); break; } tri.add(k); }
  if (/[.!?]\s+[A-Z]/.test(t.replace(/\.$/, ''))) issues.push({ key: 'sentences', text: 'More than one sentence. A CV line is one.' });
  if ((t.match(/\bfor\b/gi) || []).length > 2) issues.push({ key: 'clunky', text: 'Too many "for"s: say it more simply.' });
  if (ws.length > 30) issues.push({ key: 'length', text: 'Over 30 words: cut it to the action and the result.' });
  // lost facts: a number the student gave in the answer we USED must survive
  for (const k of ['did', 'who', 'changed']) for (const n of String(answers[k] || '').match(/\d[\d,.]*%?/g) || []) if (!t.includes(n.replace(/[.,]+$/, ''))) { issues.push({ key: 'lost', text: `Your number ${n} went missing.` }); break; }
  return { ok: !issues.length, issues };
}

// Compose the new line from the CV line + the student's answers. Gaps are shown in brackets, never filled in by us.
// Shape: ACTION (what you did) → SCALE (who / how many) → RESULT (what changed).
export function rewriteLine(lineText, answers0 = {}) {
  const D = bestAnswer(answers0.did, 'did', lineText), W = bestAnswer(answers0.who, 'who'), C = bestAnswer(answers0.changed, 'changed');
  const answers = { did: D.original ? '' : D.text, who: W.text, changed: C.text };
  const rawC = String(answers.changed || '').trim(); const iDid = /^I\s+([a-z]+ed|wrote|built|ran|led|made|won|took|gave|got|did|sold|taught)\b/.test(rawC);   // "I wrote a memo" is another action, not a result
  const did = answers.did, changed = rawC.replace(/^(it|this|that)\s+/i, '').replace(/^I\s+/, iDid ? '' : 'I ').replace(/\b(my|our)\b/gi, 'the').replace(/^the\b/, 'the').replace(/\.$/, '');   // a result says "the till", not "my till"
  // 7 Dec: a long scale answer ("4 modules: audit, consulting…") keeps its count ("4 modules")
  let who = answers.who; if (who && who.split(/\s+/).length > 8 && /\d/.test(who)) { const m = who.match(/(?:about |around |over )?\d[\d,.]*%?\s+[A-Za-z’'-]+(?:\s+(?:a|per|each)\s+[A-Za-z]+)?/i); if (m) { who = m[0]; answers.who = who; } }
  // 9 Dec (member walkthrough): a bare number ("3") answered "How many models?" read as "… in Excel (3)". Give it its noun: "(3 models)".
  if (who && /^(about |around |over |roughly )?\d[\d,.]*\+?$/i.test(who.trim())) { const f = lineFacts(lineText); const noun = f.helped || f.obj; if (noun) { who = who.trim() + ' ' + (/^1$/.test(who.trim()) ? noun.replace(/s$/, '') : noun); answers.who = who; } }
  const dropped = [...D.dropped, ...W.dropped, ...C.dropped];
  const gaps = [];
  let action = did ? toPast(did) : toPast(lineText);
  action = action.replace(/\.$/, '');
  // Scale: a count always goes in brackets ("(150 customers a day)"), so it never attaches to the wrong verb; a person gets "for X"; never a third "for".
  if (who && who.split(/\s+/).length <= 8 && !action.toLowerCase().includes(who.toLowerCase())) {
    const w = lc(who.replace(/^for\s+/i, ''));
    const fors = (action.match(/\bfor\b/gi) || []).length;
    if (/\d/.test(who)) action += ' (' + w + ')'; else if (fors < 2) action += ' for ' + w; else dropped.push(who);
  }
  // 7 Dec (Kayyor: "the whole point is to improve it, not debate"): a rewrite never LOSES evidence the original line had.
  // Tools and finance terms from the original that the new action dropped go back in ("… in Excel"), so the line can only gain.
  { const TOOLS = ['Excel', 'Python', 'SQL', 'VBA', 'PowerPoint', 'Bloomberg', 'Stata', 'Tableau', 'Power BI', 'Capital IQ', 'FactSet'];
    const lost = TOOLS.filter(t => new RegExp('\\b' + t + '\\b', 'i').test(lineText) && !new RegExp('\\b' + t + '\\b', 'i').test(action + ' ' + (answers.changed || '')));
    if (lost.length) { const add = ' in ' + (lost.length === 1 ? lost[0] : lost.slice(0, -1).join(', ') + ' and ' + lost.slice(-1)); const pi = action.indexOf(' ('); action = pi > 0 ? action.slice(0, pi) + add + action.slice(pi) : action + add; }
    const FAMILY = [[/\b(valuations?|valu(ed|ing))\b/i, /\b(valuations?|valu(ed|ing)|DCF|comps|comparable|multiples?|EV\/EBITDA|EBITDA)\b/i, 'valuation'],
      [/\bfinancial models?\b/i, /\b(financial )?models?\b|\bmodell?ing\b/i, 'financial model'], [/\bdue diligence\b/i, /\bdue diligence\b/i, 'due diligence']];
    for (const [had, covered, word] of FAMILY) if (had.test(lineText) && !covered.test(action)) { const pi = action.indexOf(' ('); const add = ' for the ' + word; action = pi > 0 ? action.slice(0, pi) + add + action.slice(pi) : action + add; } }
  let rewrite = cap(action);
  // "cut missing stock by 20%" reads as ", which cut…"; "our pitch came 2nd" reads as "; our pitch came 2nd"
  const verbFirst = c => { const w = (c.match(/^([A-Za-z]+)/) || [])[1]?.toLowerCase() || ''; return !!PAST[w] || Object.values(PAST).includes(w) || /(ed)$/.test(w) || /^(helped|got|made|won|led|beat|hit|came|rose|fell|grew|brought|kept|became|took)$/.test(w); };
  if (changed) rewrite += iDid ? ', and ' + lc(changed) : /^(which|so|and|with|without|while|including|despite|before|after|within)\b/i.test(changed) ? ', ' + changed : verbFirst(changed) ? ', which ' + lc(toPast(changed)) : '; ' + lc(changed);
  else gaps.push({ key: 'changed', text: '[Add what changed because of you: a number if you can.]' });
  if (!PROOF_RX.test(rewrite) && !/\d/.test(rewrite) && !gaps.length) gaps.push({ key: 'number', text: '[Add a number: how many, how much, or how often.]' });
  rewrite = rewrite.replace(/\s+/g, ' ').trim() + '.';
  // 7 Dec: over 30 words → keep the action and the clause of the result that carries the number or the outcome, drop the scale aside
  const wc = t => (t.toLowerCase().match(/[a-z0-9%£]+/g) || []).length;
  if (wc(rewrite) > 30 && changed) {
    const cl = changed.split(/;\s+|,\s+(?:and\s+)?|\s+and\s+(?=the|it|we|they|I\b)/i).map(x => x.trim()).filter(Boolean);
    const key = cl.find(x => /\d|%|£/.test(x)) || cl.find(x => /\b(voted|won|chose|agreed|approved|added|hired|offered|raised|cut|saved|grew|increased|reduced)\b/i.test(x)) || cl.find(x => /\bused\b/i.test(x)) || cl[cl.length - 1];
    let base = cap(action.replace(/\s*\([^)]*\)/, '').length > 12 ? action : action);
    const join = c => iDid ? ', and ' + lc(c) : verbFirst(c) ? ', which ' + lc(toPast(c)) : '; ' + lc(c);
    let short = (cap(action) + join(key)).replace(/\s+/g, ' ').trim() + '.';
    if (wc(short) > 30) short = (cap(action.replace(/\s*\([^)]*\)/, '')) + join(key)).replace(/\s+/g, ' ').trim() + '.';
    if (wc(short) <= 30) rewrite = short;
  }
  const n = rewrite.split(/\s+/).length;
  if (n > 32) gaps.push({ key: 'length', text: 'Over 30 words: cut it to the action and the result.' });
  const check = validateRewrite(rewrite, lineText, answers);
  const quality = writingCheck(rewrite, answers);
  return { before: lineText, after: rewrite, gaps, display: gaps.length ? rewrite.replace(/\.$/, '') + ' ' + gaps.map(g => g.text).filter(t => t.startsWith('[')).join(' ') : rewrite,
    valid: check.valid, added: check.added, words: n, quality, used: answers, dropped };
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
