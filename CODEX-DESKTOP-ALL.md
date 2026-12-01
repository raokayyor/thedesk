# DESKTOP UPDATES — ALL (1 Dec)

Two parts. Both are desktop-only (≥1024px). Phone layouts must not change at all. Do Part A, then Part B, then run both checks.

---

## PART A — Homepage desktop layout (≥1024px) — www.thedeskfinance.co.uk/

Problem: below the hero, every section is still the phone single column hugging the left, with the right half empty. Fix the layout only. **Phone (<1024px) must look exactly as it does now. No copy changes except the two noted.** All rules go inside `@media (min-width:1024px)`.

### 0. Container
- `.wrap`: max-width 1180px, padding 0 40px. Sections centred in it.
- `section.band`: padding 72px 0. `section.band h2`: 44px.
- Hide `.phone-score-bar` on desktop (it already is above 900px — check).

### 1. Hero — two columns
- `.hero`: `display:grid; grid-template-columns:1.05fr .95fr; gap:64px; align-items:center; padding:40px 0 64px`.
- **Left:** pill "Your finance application coach", H1, subline "For students applying to banks, asset managers and the Big Four.", "What are you aiming for?" chips, CTA (max-width 420px, min-height 58px), small line under it (left-aligned).
- **Right:** the "One line from a student's CV, fixed." card (radius 16px, soft shadow `0 18px 40px rgba(31,42,46,.07)`, "Now it says" text 22px), and **directly under it** the Live seminar strip as its own card (`background:var(--card); border:1px solid var(--line); border-radius:14px; padding:16px 18px; margin-top:16px`). The seminar must not sit as a full-width strip under the hero on desktop.
- **Copy change 1:** desktop H1 becomes the same as phone: **"Find out why you’d be rejected. Then fix it."** (replaces "Find out why you’d be rejected, and let’s fix it before you apply."). 60px, line-height 1.02.
- The desktop small line keeps "We score your CV, answers and tests, then show you what to fix first · 10 mins · no card" but **drop "or explore first →"** (the explore link lives above the footer now).

### 2. Decoder (ChatGPT) — side by side
- Wrap content in a 2-col grid: `grid-template-columns:.8fr 1.2fr; gap:64px; align-items:start`.
- **Left:** kicker, H2 "Ten offers or none? It’s knowing what’s being scored.", then the closing line "A polished answer can still miss the point. We show you what’s being scored…" (17px) moved up under the H2.
- **Right:** the decoder card (keep its existing desktop internal grid: question full width, ChatGPT answer | what's really scored).

### 3. Practitioners + Cydney — side by side
- 2-col grid `1fr 1fr; gap:64px; align-items:center`.
- **Left:** "Our practitioners have worked at" kicker, logo row (allow wrap to 2 lines, gap 10px 22px), H2 "Built and checked by people who’ve done the job." (40px), faces + "130+ years in finance / Meet the team →".
- **Right:** Cydney testimonial card (`margin:0`, quote 27px). Same approved words.

### 4. Pricing
- Kicker + H2 centred (`text-align:center`, H2 max-width 22ch, auto margins).
- Tiers: `grid-template-columns:1fr 1.15fr 1fr; gap:20px; margin-top:40px; align-items:stretch`. Each tier is a flex column with the button pinned to the bottom (`margin-top:auto`), so all three buttons line up.
- Member tier raised: `transform:translateY(-12px); box-shadow:0 22px 44px rgba(31,42,46,.18)`.
- **Copy change 2 (member tier on desktop):** use the same 5 ticks as phone (Every weak CV line fixed · Interview coach for your firm · Application answers for your firms · Tests and assessment centre practice · One question to a real practitioner) + the collapsed "See everything included", instead of the long 5-bullet full list. Keep "About £7.40 a month" off desktop too — one price line only: "for the year · one payment · no auto-renewal". Then "See what members get: a sample report →" and the white "Start my free assessment →" button.
- Free tier and "From £249" practitioner tier as they are now.

### 5. Below pricing
- "Or explore the tools on a sample CV →" centred, then footer. Unchanged.

### 6. Check
- At 1440×900: page height ≈ 2,450–2,600px; hero CTA and the CV-fix card both fully visible above the fold; no section has an empty right half.
- At 1024 and 1280 the two-column sections still fit without overlap (drop gap to 40px at ≤1180 if needed).
- At 390×844 nothing changes versus today.
- Bump `?v=` on changed CSS.

---

## PART B — Free assessment flow — desktop layout (≥1024px) — /assessment-start.html → assessment.html

Problem: on desktop the flow is the phone layout — a 760px column (`.wrap`, `max-width:760px`), small 16px text, everything top-left, and half the screen empty. Fix the layout and use the spare width for a context panel. **Phone (<1024px) stays exactly as it is now.** All rules go inside `@media (min-width:1024px)`. Don't change any form logic, step order, IDs, validation, consent, analytics or submit behaviour.

### 1. Page frame
- Override `.wrap { max-width:760px }` on desktop → header and content in a 1180px container (padding 0 40px). Logo left, "Save & exit" right.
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

---

## PART C — Spacing system for every assessment screen (desktop ≥1024px)

Applies to every screen in the flow: s1–s8, the test question screens (#numericalQuiz / #commercialQuiz), the review, and the loading screen (.assessment-loading). Today they are all cramped at the top with ~60% of the screen empty below. Use ONE spacing scale and stop each screen looking like a stretched phone. Phone stays as-is.

### 1. Scale (use only these)
4 · 8 · 12 · 16 · 24 · 32 · 48 · 64px. Expose as CSS vars: --s1:4px … --s8:64px. No one-off margins.

### 2. Vertical rhythm on every step
- Header → step rail: 24px. Step rail → content: 40px.
- Eyebrow/kicker → H1: 12px. H1 → lede: 12px. Lede → first field group: 32px.
- Between field groups (e.g. route chips → firm chips; dropzone → paste link → consent): 32px. Label → its chips/inputs: 12px. Chip gap: 10px.
- Last field → action row: 40px. Action row → reassurance line: 12px.
- Remove the thin `<hr>`-style divider above the action row on desktop; the 40px gap replaces it.
- Content block min-height: `calc(100vh - 220px)` with the action row at the natural end (not pinned to the bottom of the viewport). Vertically, the content sits in the top ~70% of the screen — never squashed into the top 25% like now.

### 3. Action row (all steps)
- `display:flex; gap:12px; align-items:center`. Primary button on the left at max-width 460px, min-height 58px. "← Back" becomes a quiet text button (no box) to the right of / under the primary, 15px muted. On test screens keep "← Back" left and "Continue →" right but within the left column width, not stretched across 1180px.

### 4. Test question screens (numerical + commercial)
- Left column: question number ("Question 2 of 5", 13px uppercase muted) → 12px → question text (serif 28px/1.25, max-width 34ch) → 24px → any data table/chart (full left-column width, 15px, row padding 10px 14px) → 32px → answer options.
- Answer options: 2×2 grid when 4 options (gap 12px), else a single column; each option min-height 64px, padding 16px 18px, radius 12px, 16px text, clear selected state (ink border 2px + tick). Keyboard: 1–4 / A–D select, Enter continues.
- Right panel (per Part B, s5/s7): progress dots (5), guide time, "Calculator allowed · no pass or fail". Panel aligned to the top of the question.

### 5. Review (s8)
- Left: H1 → lede → "What are you preparing for next?" options as a 3-up row of option cards (min-height 72px) → 40px → email field (if shown) → actions. Right: the story checklist panel per Part B.

### 6. Loading screen (.assessment-loading)
- Same 1180px container and step rail (Step 4 current).
- Two columns `1.1fr .9fr; gap 56px`: LEFT = .loading-kicker, .loading-title (46px), .loading-intro (18px), .loading-progress bar (full left width, 8px tall, radius 4px), .loading-checks list (each row 44px tall, 16px text, 12px between symbol and text). RIGHT = the insight card (.desk-loading-insight) and .loading-person as one stacked panel card with the Part B panel styling.
- Remove any max-width that keeps .loading-layout in a narrow column on desktop.

### 7. Copy fix (tiny)
- The progress label currently says "Step 4 of 4 · Commercial test" on the test screens. With the new rail, tests are Step 3. Make the text label (if kept anywhere) match: "Step 3 of 4 · Commercial test", and "Step 3 of 4 · Numerical test".

### 8. Check (add to Part B check)
- At 1440×900 and 1280×800, screenshot every screen (s1, s2, s3 intro, a numerical question, a commercial question, s8, loading) and confirm: no screen has its content in the top quarter only; gaps match the scale above; buttons never stretch wider than 460px; right panel present on every screen.
- At 390×844, every one of those screens is pixel-identical to today.
