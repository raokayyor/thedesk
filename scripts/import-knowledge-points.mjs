// Load a file of The Desk's own-words knowledge points into the knowledge base as PENDING.
// Usage: node scripts/import-knowledge-points.mjs data/knowledge/<file>.json [--dry]
import fs from 'node:fs';
const file = process.argv[2], DRY = process.argv.includes('--dry');
const f = JSON.parse(fs.readFileSync(file, 'utf8'));
const items = f.points.map(p => ({ kind: p.kind, statement: p.statement, detail: p.detail || '', firm: p.firm || '', division: p.division || '', stage: p.stage || '', needsCheck: !!p.needsCheck }));
const long = items.filter(i => i.statement.split(/\s+/).length > 32 || i.detail.split(/\s+/).filter(Boolean).length > 50);
if (long.length) { console.error('Too long (statement ≤ 30 words, detail ≤ 50):', long.map(i => i.statement.slice(0, 60))); process.exit(1); }
if (DRY) { console.log(items.length, 'points OK (dry run)'); process.exit(0); }
const { addDrafts } = await import('../lib/knowledge.mjs');
const r = await addDrafts(items, f.source, f.batch);
console.log(`Added ${r.ids.length} pending points, merged ${r.merged}.`);
