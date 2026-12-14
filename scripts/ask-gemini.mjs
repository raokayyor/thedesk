// Claude ↔ Gemini via GitHub (10 Dec). Claude pushes a question to asks/pending/<name>.md; the "Ask Gemini" workflow runs
// this with the GEMINI_API_KEY GitHub secret and writes asks/answers/<name>.md; Claude pulls it and merges both views.
// Only our own content and questions go here: NEVER student CVs, answers or personal data.
import fs from 'node:fs';
import { geminiText } from '../lib/gemini.mjs';
const P = 'asks/pending', A = 'asks/answers';
fs.mkdirSync(A, { recursive: true });
const failed = f => fs.existsSync(`${A}/${f}`) && /^<!-- FAILED/.test(fs.readFileSync(`${A}/${f}`, 'utf8'));   // retried on the next run
const todo = fs.readdirSync(P).filter(f => f.endsWith('.md') && (!fs.existsSync(`${A}/${f}`) || failed(f)));
let bad = 0;
for (const f of todo) {
  const q = fs.readFileSync(`${P}/${f}`, 'utf8');
  // 14 Dec: an audio/image file with the same name (e.g. x.md + x.ogg) is attached, so Gemini can listen or look.
  const base = f.replace(/\.md$/, ''); const MIME = { ogg: 'audio/ogg', mp3: 'audio/mp3', wav: 'audio/wav', m4a: 'audio/aac', jpg: 'image/jpeg', png: 'image/png' };
  const files = Object.keys(MIME).filter(ext => fs.existsSync(`${P}/${base}.${ext}`)).map(ext => ({ mime: MIME[ext], base64: fs.readFileSync(`${P}/${base}.${ext}`).toString('base64') }));
  const r = await geminiText(q, { files });
  if (!r.ok) bad++;
  fs.writeFileSync(`${A}/${f}`, r.ok ? `<!-- model: ${r.model} · ${new Date().toISOString()} -->\n${r.text}\n` : `<!-- FAILED: ${r.error} · ${new Date().toISOString()} -->\n`);
  console.log(f, r.ok ? 'ok' : r.error);
}
console.log(`${todo.length} asked, ${bad} failed`);
