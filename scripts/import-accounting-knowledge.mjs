// One-off: load The Desk's accounting interview bank (data/interview-accounting.json) into the knowledge base as PENDING points.
// Each question becomes two points: how to answer it (answer_technique) and the common mistake (red_flag).
// Nothing is shown to students until a practitioner approves it at /knowledge-admin.html.
// Usage (with the production DATABASE_URL / Postgres env set):  node scripts/import-accounting-knowledge.mjs [--dry]
import fs from 'node:fs';
// lib/knowledge.mjs is imported only for a real run (it needs the database driver).

const DRY = process.argv.includes('--dry');
const bank = JSON.parse(fs.readFileSync(new URL('../data/interview-accounting.json', import.meta.url), 'utf8'));
const words = (s, n) => { const w = String(s).trim().split(/\s+/); return w.length <= n ? w.join(' ') : w.slice(0, n).join(' ').replace(/[,;:]$/, '') + '…'; };
// Detail is capped at 50 words: keep whole sentences that fit.
const sentences = (s, n) => { let out = ''; for (const x of String(s).match(/[^.!?]+[.!?]+/g) || [s]) { if ((out + x).trim().split(/\s+/).length > n) break; out += x; } return (out || words(s, n)).trim(); };
const lc = s => String(s).charAt(0).toLowerCase() + String(s).slice(1);
const division = d => d.length === 1 && d[0] === 'Big Four' ? 'Audit' : d.length === 1 ? d[0] : '';

const items = bank.flatMap(q => [
  { kind: 'answer_technique', statement: words(`Accounting interview: “${q.question}” They’re testing ${lc(q.testing).replace(/\.$/, '')}.`, 30),
    detail: sentences(q.answer, 50), firm: '', division: division(q.divisions), stage: 'First round', needsCheck: false },
  { kind: 'red_flag', statement: words(`On “${q.question.replace(/[.?]$/, '')}”, a common mistake is ${lc(q.commonMistake).replace(/\.$/, '')}.`, 30),
    detail: '', firm: '', division: division(q.divisions), stage: 'First round', needsCheck: false },
]);

if (DRY) { console.log(JSON.stringify(items.slice(0, 4), null, 1)); console.log(items.length, 'points (dry run, nothing written)'); process.exit(0); }
const { addDrafts } = await import('../lib/knowledge.mjs');
const r = await addDrafts(items, { type: 'Practitioner note', name: 'The Desk accounting interview bank', url: '', date: '2026-12-02' }, 'accounting-bank-2026-12-02');
console.log(`Added ${r.ids.length} new pending points, merged ${r.merged} into existing ones.`);
