// Writes the 150 hard numerical (N1033–N1182) and 150 extra general commercial (70 computed + 80 written) into the banks.
import fs from 'fs';
import { num, com } from './gen-hard-numerical.mjs';
import { COMMERCIAL_EXTRA } from '../data/commercial-general-extra.mjs';
let seed = 77; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const written = COMMERCIAL_EXTRA.map(([topic, difficulty, question, correct, wrong, concept, trap]) => {
  const opts = [correct, ...wrong]; for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  return { route: 'commercial_general', section: 'technical', topic, difficulty, timeSec: difficulty === 3 ? 60 : 45, question, options: opts, answer: opts.indexOf(correct), working: [], concept, trap, source: 'concept', routeName: 'All routes' };
});
const numBank = JSON.parse(fs.readFileSync('data/numerical.json', 'utf8')).filter(q => +q.id.slice(1) < 1033);
fs.writeFileSync('data/numerical.json', JSON.stringify([...numBank, ...num]));
const tech = JSON.parse(fs.readFileSync('data/technical.json', 'utf8')).filter(q => +q.id.slice(1) < 1033);
const add = [...com, ...written].map((q, i) => ({ ...q, id: 'T' + String(1033 + i).padStart(4, '0') }));
fs.writeFileSync('data/technical.json', JSON.stringify([...tech, ...add]));
console.log('numerical', numBank.length, '+', num.length, '| technical', tech.length, '+', add.length, '(general now', [...tech, ...add].filter(q => q.route === 'commercial_general').length + ')');
