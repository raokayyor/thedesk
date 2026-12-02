// The Desk: which practitioner a student sees, by route (Dec 2026, Rao). Names/roles as already shown on the site.
// Quotes: ONLY existing approved quotes from that person. Never attribute words to someone who did not say them.
import { routeKind } from './cv-fault-framework.mjs';
export const PEOPLE = {
  rao: { name: 'Kayyor Rao', role: 'Banking · MD · 20 years’ experience' },
  neil: { name: 'Neil Robertson', role: 'Banking · MD · 30 years’ experience' },
  darren: { name: 'Darren Weston', role: 'Markets · Nomura' },
  peter: { name: 'Peter Cheley', role: 'Banking & Asset Management · MD · 40 years’ experience' },
  chris: { name: 'Chris Sharkey', role: 'Audit, Accounting & Insurance · MD · 20+ years’ experience' },
};
// [RAO] IB or markets: alternate Rao, Neil, Darren, Peter. Consulting and Big Four: Chris. AM: Peter. Not sure: Rao.
export const ROUTE_PEOPLE = { ib: ['rao', 'neil', 'darren', 'peter'], markets: ['rao', 'neil', 'darren', 'peter'], consulting: ['chris'], big4: ['chris'], am: ['peter'], unsure: ['rao'] };
const hash = s => { let h = 2166136261; for (const c of String(s || '')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// Same student always sees the same person (seed = assessment id), so it never flips on reload.
export function practitionerFor(route, seed = '') {
  const pool = ROUTE_PEOPLE[routeKind(route)] || ROUTE_PEOPLE.unsure;
  const key = pool[hash(seed) % pool.length];
  return { key, ...PEOPLE[key] };
}
// Loading page: three different people, in turn, starting from a different person each time.
export function loadingPeople(seed = '') {
  const all = ['rao', 'neil', 'chris', 'peter', 'darren']; const start = hash(seed) % all.length;
  return [0, 1, 2].map(i => ({ key: all[(start + i) % all.length], ...PEOPLE[all[(start + i) % all.length]] }));
}
