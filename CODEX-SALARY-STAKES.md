## Salary line on the score screen + "What's at stake" box on the £89 screen (London only)

Mock: design/salary-stakes-mock.html. One sourced London graduate starting-salary figure per route. Wording changes by the student's programme (entry.programme). Base salary only. Never framed as a promise. London only — never show UK-wide or regional numbers.

### 1. Data — new file lib/salary-ranges.mjs (single source of truth)
export const SALARY_RANGES = {
  ib:         { headline: '~£60k', range: '£60k–£65k',   role: 'first-year analyst roles at London banks',               box: 'starting salary, IB analyst, London',      source: 'Canary Wharfian IB salary guide, May 2026' },
  markets:    { headline: '~£50k', range: '£49k–£71k',   role: 'trading analyst roles in London',                        box: 'starting salary, trading analyst, London', source: 'Payscale, early-career trading analyst, London 2026' },
  am:         { headline: '~£40k', range: '£36k–£50k',   role: 'asset and wealth management graduate schemes in London', box: 'starting salary, asset management, London', source: 'Advertised London graduate schemes 2026–27 (St. James’s Place, Rathbones, Schroders/Cazenove)' },
  big4:       { headline: '~£35k', range: '£30k–£36k',   role: 'Big Four graduate roles in London',                      box: 'typical starting salary, Big Four, London', source: 'City AM, London graduate salaries 2026' },
  consulting: { headline: '~£50k', range: '£49.5k–£52k', role: 'graduate roles at London strategy consulting firms',     box: 'starting salary, London strategy firms',    source: 'PrepLounge / Whali, strategy consulting graduate salaries 2026' },
};
export const SALARY_CHECKED = '2026-12-01';
- Map the student's route to a key. "Not sure yet" / unknown → no salary anywhere (no line, no box).

### 2. Score screen (the black reveal, under "We read your CV… We marked N lines…")
- Thin divider (1px #34302a, margin-top 26px, padding-top 14px), then one line (13px, #a39b8d; the range in #f1ebe0 semibold). Wording by programme:
  - Graduate / off-cycle / unknown: "{Role, capitalised} start at {range} base salary."
  - Summer internship: "This internship is the usual route into {role}, starting at {range} base."
  - Spring week / insight: "Spring weeks are often the first step towards {role}, starting at {range} base."
- Under it (10.5px, #7d766a): "{source} · base only, before bonus".
- No "What's at stake" label on this screen.

### 3. £89 screen ("Everything we found, fixed for you")
- Directly under the H1, a box (1px #3a362f, radius 12px, padding 14px 16px), grid `1fr auto 1fr`, align centre:
  - Left: "WHAT’S AT STAKE" (10px caps, #8f887b, bold) · {headline} (serif 28px, #f1ebe0) · {box} (11.5px #a39b8d).
  - Middle: "vs" (12px #7d766a).
  - Right: "YOUR MEMBERSHIP" · £89 (serif 28px, #9fd3b1) · "the whole recruiting year".
- Under the box (10.5px #7d766a): "Salary: {source} · base only. Not a promise of an offer."
- Trim the visible included list to 4 rows: Deep review · Interviews, prepared · Your firms, prepared · Tests, assessment centre, tracker. Everything else stays in the existing "What else is included ↓".
- Hide the app bottom nav (My Desk / Practise / CV / Community / More) on the free result for non-members.
- No salary for the route → no box; screen as today.
- "Get it all fixed · £89" button and "For the year. One payment, no auto-renewal." unchanged.

### 4. Check
- James (IB, Summer Internship): score line "This internship is the usual route into first-year analyst roles at London banks, starting at £60k–£65k base." + "Canary Wharfian IB salary guide, May 2026 · base only, before bonus". £89 box: "~£60k · starting salary, IB analyst, London" vs "£89".
- Sophie (Big Four, graduate): "Big Four graduate roles in London start at £30k–£36k base salary." £89 box "~£35k · typical starting salary, Big Four, London".
- Not sure yet: no line, no box.
- No text anywhere says or implies they will earn it. Sources visible under every figure.
- Bottom nav hidden on the free result; fits 390×844 with the £89 button visible.
