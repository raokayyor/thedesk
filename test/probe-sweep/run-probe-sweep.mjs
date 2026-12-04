// The Desk · PROBE SWEEP (4 Dec, Kayyor: "I can't go through this every time… needs to be consistent").
// Every probing question for every line must avoid every mistake we've ever been shown, and have the same shape.
// Corpus: LINE_BANK (all 3 question types) + every deep-review line of 400 generated CVs + the stress and held-out CVs.
// `--ci` exits 1 on any failure. Add each newly reported bad question to lines.mjs so it can never come back.
import fs from 'fs';
import { LINE_BANK } from './lines.mjs';
import { probeFor } from '../../lib/line-probes.mjs';
import { deepReview } from '../../lib/deep-review.mjs';
import { makeCv, render } from '../bank/generate.mjs';
const CI = process.argv.includes('--ci');
const PLACE = /How many (tills?|shifts?|weekends?|floors?|counters?|shops?|stores?|offices?|desks?|kitchens?|bars?|warehouses?|sites?|branches?|clubs?|societies|trusts?|teams?|receptions?|systems?|diar(y|ies)|programmes?|weeks?) did you/i;
const CHARITY = /\b(trust|charity|community|food ?bank|parcels?|families|residents|youth|care home|volunteer\w*)\b/i, RETAIL = /\b(tills?|shop|store|checkout|tesco|sainsbury|primark)\b/i, TUTOR = /\b(tutor\w*|pupils?|mentor\w*|taught)\b/i;
const RULES = [
  ['too long', (l, q) => q.ask.split(/\s+/).length > 32],
  ['doubled word', (l, q) => /\b(\w+) \1\b/i.test(q.ask)],
  ['counts a place or time', (l, q) => PLACE.test(q.ask)],
  ['repeats too much of the line', (l, q) => { const m = q.ask.match(/because you ([^?]+)\?/); return !!m && m[1].split(/\s+/).length > 8; }],
  ['wrong kind of example (charity)', (l, q) => CHARITY.test(l) && !/fundrais|raised/i.test(l) && /missing stock|queues|grades/i.test(q.ask)],
  ['wrong kind of example (shop)', (l, q) => RETAIL.test(l) && !CHARITY.test(l) && /grades|families|raised/i.test(q.ask)],
  ['wrong kind of example (tutoring)', (l, q) => TUTOR.test(l) && /queues|missing stock/i.test(q.ask)],
  ['lower-cased acronym', (l, q) => (l.match(/\b[A-Z]{2,}\b/g) || []).some(a => new RegExp('\\b' + a.toLowerCase() + '\\b').test(q.ask))],
  ['counts with a helper verb', (l, q) => /^(helped|assisted)\s+(to\s+)?(run|organise|organize|plan|prepare|set|manage|deliver|build|create)\b/i.test(l) && /did you (help|assist)\b/i.test(q.ask)],
  ['bare verb, no object', (l, q) => /^You (helped|assisted|supported|worked|volunteered)\./.test(q.ask)],
  ['broken text', (l, q) => /undefined|null|\{|\}|\s[?.,]|\.\./.test(q.ask + ' ' + q.because)],
  ['no question mark', (l, q) => !/\?/.test(q.ask)],
  ['reason too long or unfinished', (l, q) => q.because.split(/\s+/).length > 14 || !/[.]$/.test(q.because)],
  ['starts lower-case', (l, q) => !/^[A-Z“]/.test(q.ask)],
  ['counts helping as a thing', (l, q) => /How many (?!customers|people|students|staff|colleagues|families|members|pupils|children|residents|clients)\w+ did you (help|assist|support)\b/i.test(q.ask)],
  ['asks a food bank about money', (l, q) => /food ?bank|donations|parcels/i.test(l) && !/fundrais|raised|£/i.test(l) && /raised/i.test(q.ask)],
  ['"start with a verb" when it already does', (l, q) => /^(attend|sort|complete|help|work|serve|answer|check|update|prepare|run|manage|organise|deliver|handle|process|train|tutor|write|create|plan|[a-z]+ed)\b/i.test(l) && /Start with a verb/.test(q.ask)],
  ['events question on a non-event line', (l, q) => !/\battend(ed|ing|s)?\b|careers|events?|webinar|networking/i.test(l) && /what you learned/i.test(q.ask)],
  ['finance line treated as a shop', (l, q) => /research|pitch|valuation|stocks? pitch|committee|model|memorandum|analysis|investment/i.test(l) && /tills|cash up|transactions/i.test(q.ask)],
  ['adverb read as the thing you did', (l, q) => /\byou (worked|helped|did) (well|closely|hard|effectively)\b/i.test(q.ask)],
  ['noun read as a verb ("responsible for stock")', (l, q) => /^responsible\b/i.test(l) && /(did you|because you) (?!actually)\w+/i.test(q.ask) && !/your work on/i.test(q.ask)],
  ['phrase cut short', (l, q) => { const m = q.ask.match(/because you (.+?)\?/); if (!m) return false; const last = m[1].split(/\s+/).pop().toLowerCase(); const w = l.toLowerCase().replace(/[,;]/g, ' ').split(/\s+/); const i = w.lastIndexOf(last); return i >= 0 && w[i + 1] && /^[a-z]{4,}$/.test(w[i + 1]) && !/^(and|with|for|from|into|during|while|across|when|that|which|before|after|including|against|using|through|under|over|then|whilst|alongside|\w+ing)$/.test(w[i + 1]) && /^(the|of|a|an)$/.test(w[i - 1] || '') ; }],
  ['society member asked about money', (l, q) => /^member of/i.test(l) && /raised/i.test(q.ask)],
  ['programme asked about a pitch or report', (l, q) => /virtual|forage|modules|completed tasks|spring|insight/i.test(l) && /pitch or report/i.test(q.ask)],
  ['asks a skills line for a result', (l, q, sec) => /skills|interests/.test(sec || '') && q.key === 'changed'],
];
const fails = {}; let n = 0, specific = 0; const examples = {};
const check = (line, q, sec) => { n++;
  for (const [name, bad] of RULES) if (bad(line, q, sec)) { fails[name] = (fails[name] || 0) + 1; (examples[name] ||= []).length < 3 && examples[name].push(`${line}  →  ${q.ask}`); }
  const words = line.toLowerCase().match(/[a-z]{4,}/g) || []; if (words.some(w => q.ask.toLowerCase().includes(w)) || /customers|students|members|items|files|companies|players|posts|families|raised|orders/.test(q.ask)) specific++; };
// 1) the line bank: all three question types, plus determinism
for (const line of LINE_BANK) for (const [key, fault] of [['did', 'duty_not_achievement'], ['did', 'weak_verb'], ['who', 'no_number'], ['changed', 'no_outcome']]) {
  const a = probeFor(key, fault, line), b = probeFor(key, fault, line);
  if (a.ask !== b.ask) { fails['not consistent (same line, different question)'] = (fails['not consistent (same line, different question)'] || 0) + 1; }
  check(line, a); }
// 2) real deep-review output on generated + stress + held-out CVs
const cvs = []; for (let s = 1; s <= 400; s++) { const c = makeCv(s, { quality: ['weak', 'mid', 'strong'][s % 3] }); cvs.push({ text: render(c), route: c.route }); }
const sd = new URL('../stress/', import.meta.url); for (const f of fs.readdirSync(sd).filter(x => x.endsWith('.txt'))) cvs.push({ text: fs.readFileSync(new URL(f, sd), 'utf8'), route: 'ib' });
for (const cv of cvs) for (const l of deepReview(cv.text, { route: cv.route }).lines) for (const q of l.questions) check(l.text, q, l.section);
const ratio = specific / n; const total = Object.values(fails).reduce((a, b) => a + b, 0);
console.log(`Probe sweep: ${n} questions, ${(ratio * 100).toFixed(0)}% about the line itself, ${total} rule failures.`);
for (const [k, v] of Object.entries(fails)) console.log(`  ✗ ${k}: ${v}${examples[k] ? '\n      e.g. ' + examples[k].join('\n      e.g. ') : ''}`);
if (CI && (total > 0 || ratio < 0.7)) { console.log(ratio < 0.7 ? 'Too many generic questions (<70% about the line).' : ''); process.exit(1); }
