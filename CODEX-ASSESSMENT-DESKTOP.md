## Free assessment flow — desktop layout (≥1024px) — /assessment-start.html → assessment.html

Problem: on desktop the flow is the phone layout — a 760px column (`.wrap`, `max-width:760px`), small 16px text, everything top-left, and half the screen empty. Fix the layout and use the spare width for a context panel. **Phone (<1024px) stays exactly as it is now.** All rules go inside `@media (min-width:1024px)`. Don't change any form logic, step order, IDs, validation, consent, analytics or submit behaviour.

### 1. Page frame
- Header and content in a 1180px container (padding 0 40px). Logo left, "Save & exit" right.
- **Step rail** under the header replacing the thin progress line on desktop: 4 equal segments — `Step 1 Your aim` · `Step 2 Your CV` · `Step 3 10 quick questions` · `Step 4 Your review`. Each segment: 3px top bar + uppercase step label (11px) + name (13px). Done = green bar + "✓", current = ink bar + bold, upcoming = line colour. Tests sub-steps (s3–s7) all count as Step 3.
- Content grid: `grid-template-columns:1.1fr .9fr; gap:56px; align-items:start; padding:34px 40px 60px`. **Left** = the existing step section (`section.step`). **Right** = a new `aside.step-panel` (sticky, top:24px).

### 2. Left column sizing (desktop only)
- Step H1 46px / line-height 1.05; lede 18px.
- Field labels 15px bold; route + firm chips 15px with padding 11px 16px, radius 10px; selected chip = ink background, white text.
- Primary button: max-width 460px, min-height 58px, 17px. Small reassurance line under it, 13px muted.
- CV step: the upload area becomes a large drop zone (dashed 2px border, radius 16px, ~230px tall, "Drop your CV here · PDF or Word" + "Choose a file" button). Support drag-and-drop onto it on desktop (same handler as the file input). "Paste your CV text instead" link and the consent checkbox stay below it — unchanged wording, consent must still be a real click.
- Tests intro: show the "5 numerical / 5 commercial" as two side-by-side cards.

### 3. Right panel content per step (`aside.step-panel`)
Card: `background:var(--card); border:1px solid var(--line); border-radius:18px; padding:26px; box-shadow:0 18px 40px rgba(31,42,46,.06)`. Kicker (11px uppercase accent) + serif H3 26px + body.

**s1 — "What you'll get, free"**
- H3 updates live from the picks: `Your result, built for {route}` + ` at {firm1} and {firm2}` when firms are picked (no firms → just the route; "Not sure yet" → "Your result, built around your CV").
- Then the 7 stories as a numbered list (number tile + bold title + one muted line):
  1. Your lines — The CV line most likely to get you rejected, and why
  2. Why {firm1}? — A stronger answer, built from your own CV *(no firm picked → title "Why this firm?" and line "Pick a firm and we'll build the answer from your CV")*
  3. Interview — The answer most students give, and what scores higher
  4. Competencies — Which of six you've proven, hidden or are missing
  5. Tests — Where your numerical and commercial sit
  6. CV screening — How your CV reads to an automated screen: weak, OK or strong
  7. Today — This morning's markets story, explained for your route *(only show if the Today story is live in the result; otherwise list 6)*
- Footer note: "Your route and firms change what we check. Nothing is shared with employers."
- Story list must match what the free result actually shows — if the result order changes, change this list.

**s2 — "What we look for"**
- H3: "Every line gets marked, like a reviewer's pen"
- A small static CV sketch (white card, name, section headers, grey placeholder bars) with three highlighted lines and a left colour bar:
  - red / hurting: "Helped the finance team with month-end tasks"
  - amber / sharpen: "Worked on a research project comparing three retailers"
  - green / ready: "Treasurer: cut society costs 18% by renegotiating two suppliers"
- Legend: Hurting you · Sharpen · Ready (use the same colours as the result page tiers).
- Italic 11.5px note: "Illustrative lines, not a real student's CV."
- Footer: "Then we tell you why, line by line, and what an interviewer will ask about it."
- Once a CV is uploaded and read (`✓ Read` state), swap the sketch for: "✓ Read · {n} lines found" (use the parser's line count if available; otherwise just "✓ Read") — do not show any scoring before the result.

**s3/s4 intros — "Why these matter"**
- H3: "Many firms set online tests early in the process"
- Two rows (Numerical, Commercial), each with a 5-segment band meter showing an example band (3/5 and 2/5) and one line: "You'll see where you sit, and which question types cost you" / "Plus the concepts behind any you miss".
- Italic note: "Example bands. Yours come from your answers."

**s5/s7 (during a test)** — panel shows only: question x of 5 progress dots, guide time, and "Calculator allowed · no pass or fail". Keep it quiet so it doesn't distract.

**s8 review** — H3 "Your result is ready to build", then the same 7-story list as s1 with ticks, compact.

### 4. Check
- 1440×900 and 1280×800: no step has the right half empty; s1 and s2 fit above the fold without scrolling; buttons line up with the left column.
- 1024: grid still fits (drop gap to 40px ≤1180).
- 390×844: zero visual change from today.
- Upload, paste, consent, skip-tests, back/forward, Save & exit, restart and analytics events all still work.
- Bump `?v=` on changed CSS/JS.
