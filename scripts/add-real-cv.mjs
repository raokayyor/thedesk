// Turn a CV that tripped us up (a "hold", "unreadable" or "used_second_reader" in the review queue) into a permanent test.
//   node scripts/add-real-cv.mjs path/to/cv.txt "short note on what broke"
// Strips the name line, emails, phones, LinkedIn/URLs and postcodes, then writes test/real/cv-NN-<slug>.txt and a case
// file with what the model produces NOW, marked confirmed:false. Claude (or a person) must check the roles/scores are
// RIGHT, fix the parser if not, then set confirmed:true. Check the text for people's names and tiny firms before committing.
import fs from 'node:fs';
import { parseCv, overallScore, runFramework } from '../lib/cv-fault-framework.mjs';
const [, , file, note = ''] = process.argv;
if (!file) { console.log('usage: node scripts/add-real-cv.mjs cv.txt "what broke"'); process.exit(1); }
let t = fs.readFileSync(file, 'utf8');
const lines = t.split('\n'); const first = lines.findIndex(l => l.trim()); if (first > -1) lines[first] = 'CANDIDATE';
t = lines.join('\n')
  .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, 'candidate@example.ac.uk')
  .replace(/(https?:\/\/)?(www\.)?linkedin\.com\/\S*/gi, 'LinkedIn')
  .replace(/https?:\/\/\S+/g, '[link]')
  .replace(/\+?\d[\d\s()-]{8,}\d/g, '[phone]')
  .replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/g, '[postcode]');
const dir = new URL('../test/real/', import.meta.url);
const n = String(fs.readdirSync(dir).filter(f => /^cv-\d+/.test(f) && f.endsWith('.txt')).length + 1).padStart(2, '0');
const slug = (note || 'case').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'case';
const name = `cv-${n}-${slug}`;
fs.writeFileSync(new URL(name + '.txt', dir), t);
const roles = [...new Set(parseCv(t).lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section)).map(l => l.role))];
const scores = Object.fromEntries(['markets', 'am', 'ib'].map(r => [r, overallScore(t, { route: r }).score]));
const flagged = runFramework(t, { route: 'markets' })._all.map(f => f.text.slice(0, 40));
fs.writeFileSync(new URL(name + '.json', dir), JSON.stringify({ file: name + '.txt', note, confirmed: false, roles, scores, flagged }, null, 1));
console.log(`wrote test/real/${name}.txt + .json (confirmed:false). NOW CHECK: are these the right roles and scores?\n`, JSON.stringify({ roles, scores, flagged }, null, 1));
