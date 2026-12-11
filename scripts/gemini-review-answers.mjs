// Reviews model answers, application drafts built for 20 sample CVs, and every line on the site
// (--only=concept|technical|worked|draft|copy to run one part).
// Run server-side where GEMINI_API_KEY exists: `node scripts/gemini-review-answers.mjs [--only=concept] [--limit=5]`.
// Writes data/reviews/gemini-answers.json (no key, no student data in it). Commit that file so Claude can merge.
import fs from 'node:fs';
import { answersToReview, reviewAnswer, draftsToReview, reviewDraft, copyBatches, reviewCopyBatch, stockContent } from '../lib/answer-review.mjs';
import { makeCv, render } from '../test/bank/generate.mjs';
const only = process.argv.find(a => a.startsWith('--only='))?.slice(7);
const limit = Number(process.argv.find(a => a.startsWith('--limit='))?.slice(8) || 1e9);
const items = [...answersToReview({ bankSrc: fs.readFileSync('interview-bank.js', 'utf8') }), ...draftsToReview({ makeCv, render }), ...copyBatches(JSON.parse(fs.readFileSync('data/reviews/site-lines.json', 'utf8')).lines),
  ...copyBatches(await stockContent()).map(b => ({ ...b, id: b.id.replace('copy:', 'stock:'), kind: 'copy', stock: true }))].filter(x => !only || x.kind === only).slice(0, limit);
const out = []; let bad = 0;
for (const it of items) { const r = it.kind === 'draft' ? await reviewDraft(it) : it.kind === 'copy' ? await reviewCopyBatch(it) : await reviewAnswer(it); if (!r.ok) bad++; out.push(it.kind === 'copy' ? { ...r, current: it.lines } : { ...r, question: it.question, current: it.answer }); process.stdout.write(r.ok ? '.' : 'x'); }
fs.mkdirSync('data/reviews', { recursive: true });
const outFile = `data/reviews/gemini-answers${only ? '-' + only : ''}.json`;
fs.writeFileSync(outFile, JSON.stringify({ at: new Date().toISOString(), count: out.length, failed: bad, items: out }, null, 1));
console.log(`\n${out.length} reviewed, ${bad} failed → ${outFile}`);
process.exit(bad === out.length && out.length ? 1 : 0);
