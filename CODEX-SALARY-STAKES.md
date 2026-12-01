## Salary line on the score screen + "What's at stake" box on the £89 screen

Mock: design/salary-stakes-mock.html. One sourced graduate starting-salary range per route; wording changes by the student's programme (entry.programme). Base salary only. Never framed as a promise.

### 1. Data — lib/salary-ranges.mjs (single source of truth, Rao-approved, dated)
export const SALARY_RANGES = {
  ib:         { headline: '~£60k', range: '£60k–£65k', role: 'First-year analyst roles at London banks', source: 'Canary Wharfian IB salary guide (updated May 2026)' },
  markets:    { headline: '~£50k', range: '£49k–£71k', role: 'Trading analyst roles in London', source: 'Payscale, early-career trading analyst, London 2026' },
  am:         { headline: '~£40k', range: '£36k–£50k', role: 'Asset and wealth management graduate schemes in London', source: 'Advertised London graduate schemes 2026–27 (St. James’s Place, Rathbones, Schroders/Cazenove)' },
  big4:       { headline: '~£35k', range: '£30k–£36k', role: 'Big Four graduate roles in London', source: 'City AM, London graduate salaries 2026', headlineLabel: 'typical London starting salary' },
  consulting: { headline: '~£50k', range: '£49.5k–£52k', role: 'Graduate roles at London strategy consulting firms', source: 'Whali / PrepLounge, UK graduate salaries 2026 (MBB)', headlineLabel: 'at London strategy firms' },
};
export const SALARY_CHECKED = '2026-12-01';
- Route "Not sure yet" / unknown → no salary line anywhere.
- Keep the source string exactly; show it under every figure.

### 2. Score screen (the black reveal, under the sub "We marked N lines…")
- Thin divider (1px #34302a), then one line (13px, #a39b8d, figure in #f1ebe0 semibold), wording by programme:
  - Graduate / Off-cycle / unknown: "{role} start at **{range}** base salary."
  - Summer internship: "This internship is the usual route into {role-lowercase} starting at **{range}** base."
  - Spring week / insight: "Spring weeks are often the first step towards {role-lowercase} starting at **{range}** base."
  - Consulting adds ", strategy firms at the top" before the full stop.
- Under it (10.5px, #7d766a): "{source} · base only, before bonus".
- No label ("What's at stake" is NOT used on this screen).

### 2b. £89 box uses the single headline figure
- Box left column shows `{headline}` (e.g. "£60k+") with label "starting salary" (or `headlineLabel` if set), not the range. Score-screen line keeps the range. Every figure, role and label is London-only; do not show UK-wide or regional numbers.

### 3. £89 screen ("Everything we found, fixed for you")
- Directly under the H1, a box (1px #3a362f, radius 12px, padding 14px 16px), 3 columns `1fr auto 1fr`:
  - Left: label "WHAT’S AT STAKE" (10px caps #8f887b) · **{range}** (serif 28px) · "starting base, {short role}" (11.5px #a39b8d). Short roles: ib "IB analyst, London", markets "trading analyst, London", am "AM graduate", big4 "Big Four graduate, London", consulting "graduate consultant".
  - Middle: "vs" (12px #7d766a).
  - Right: label "YOUR MEMBERSHIP" · **£89** (serif 28px, #9fd3b1) · "the whole recruiting year".
- Under the box (10.5px #7d766a): "Salary: {source} · base only. Not a promise of an offer."
- Trim the included list to 4 rows (Deep review · Interviews · Your firms · Tests, assessment centre, tracker); the rest goes into the existing "What else is included ↓".
- Hide the app bottom nav (My Desk / Practise / CV / Community / More) on the free result for non-members.
- No route salary → no box; screen as today.

### 4. Check
- James (IB, Summer Internship): score line "This internship is the usual route into first-year analyst roles at London banks starting at £60k–£65k base." + source; £89 box "£60k–£65k vs £89".
- Sophie (Big Four, graduate): "Big Four graduate roles in London start at £30k–£36k base salary."
- Not sure yet: no line, no box.
- No salary text anywhere says or implies they will earn it.
