// The Desk: which practitioner a student sees, by route (Dec 2026, Rao). Names/roles as already shown on the site.
// Quotes: ONLY existing approved quotes from that person. Never attribute words to someone who did not say them.
import { routeKind } from './cv-fault-framework.mjs';
export const PEOPLE = {
  rao: { name: 'Kayyor Rao', role: 'Banking · MD · 20 years’ experience' },
  neil: { name: 'Neil Robertson', role: 'Banking · MD · 30 years’ experience' },
  // [RAO 3 Dec] 20 years. Source: 1oakgroup.com/team/7 (Portfolio Manager, 1OAK Capital; Nomura structured credit trading from 2005).
  darren: { name: 'Darren Weston', role: 'Portfolio Manager, 1OAK Capital · ex-Nomura credit trading · 20 years’ experience', firms: ['Nomura', '1OAK Capital'] },
  peter: { name: 'Peter Cheley', role: 'Banking & Asset Management · MD · 30 years’ experience' },
  chris: { name: 'Chris Sharkey', role: 'Audit, Accounting & Insurance · MD · 20+ years’ experience' },
  // [RAO 3 Dec] Amy Dowden, The Desk's HR practitioner (not the Strictly dancer). Team row only: not in route rotation, no quote.
  // Years confirmed by Rao 3 Dec. Add firms only once confirmed.
  // [Kayyor 10 Dec] John Ream: 30 years, banking, asset management and hedge funds; Citi, Goldman Sachs, Stifel, BGC.
  // Photo: img/team/john-240.jpg (10 Dec). About page panel only for now: not in the score-page team row (6-person
  // layout) or route rotation, and no quote, until Kayyor says.
  john: { name: 'John Ream', role: 'Banking, Asset Management & Hedge Funds · 30 years’ experience', firms: ['Citi', 'Goldman Sachs', 'Stifel', 'BGC'], photo: '/img/team/john-240.jpg' },
  amy: { name: 'Amy Dowden', role: 'HR · 15 years’ experience' },
};
// Who appears in the "marked the way people who do the job, and recruit for it" team row on the score page.
export const TEAM_ROW = ['rao', 'neil', 'peter', 'chris', 'darren', 'amy'];
// [RAO] IB or markets: alternate Rao, Neil, Darren, Peter. Consulting and Big Four: Chris. AM: Peter. Not sure: Rao.
export const ROUTE_PEOPLE = { ib: ['rao', 'neil', 'darren', 'peter'], markets: ['rao', 'neil', 'darren', 'peter'], consulting: ['chris'], big4: ['chris'], am: ['peter'], unsure: ['rao'] };
const hash = s => { let h = 2166136261; for (const c of String(s || '')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// Same student always sees the same person (seed = assessment id), so it never flips on reload.
export function practitionerFor(route, seed = '') {
  const pool = ROUTE_PEOPLE[routeKind(route)] || ROUTE_PEOPLE.unsure;
  const key = pool[hash(seed) % pool.length];
  return { key, ...PEOPLE[key] };
}
// [RAO, 2 Dec] Only Rao has approved quote wording so far. Any card that shows a QUOTE must use a person in
// APPROVED_QUOTES; everyone else falls back to Rao until their wording is approved. Name-only uses (no quote) can still route.
export const APPROVED_QUOTES = new Set(['rao']);
export const hasApprovedQuote = key => APPROVED_QUOTES.has(key);
export function quotedPractitionerFor(route, seed = '') {
  const p = practitionerFor(route, seed);
  if (hasApprovedQuote(p.key)) return { ...p, fallback: false };
  return { key: 'rao', ...PEOPLE.rao, fallback: true, routedTo: p.key };
}
// Loading page: three different people, in turn, starting from a different person each time.
// Loading page shows quotes, so only approved people. With only Rao approved this returns [Rao] — show one card, not three repeats.
export function loadingPeople(seed = '') {
  const all = ['rao', 'neil', 'chris', 'peter', 'darren'].filter(hasApprovedQuote); const start = hash(seed) % all.length;
  const n = Math.min(3, all.length);
  return Array.from({ length: n }, (_, i) => ({ key: all[(start + i) % all.length], ...PEOPLE[all[(start + i) % all.length]] }));
}
