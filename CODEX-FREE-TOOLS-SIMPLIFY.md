## Free tools: simplify the AI group exercise + the interview taster (phone first)

Goal: each free taster is 3 screens, no setup, no locked options, under ~5 minutes. Personalisation is what membership sells; the free assessment is the personal hook. Applies to trial/explore mode only (`?trial=1` / `?explore=1` / `taster=`). **Member versions do not change.** Desktop gets the same flow, centred, max-width 720px.

---

### PART 1 — Bugs first

**1a. Visible JS error on the group exercise.** `group-exercise.html?trial=1&explore=1&scenario=harbour` shows the raw text "Cannot read properties of null (reading 'closest')" at the top of the page. Find the null element (likely a selector that doesn't exist in taster mode), guard it, and never render raw error text to the page — log it to console and show nothing (or a friendly "Something went wrong — reload" only if the tool genuinely can't run).

**1b. `/api/desk-home` polling.** While browsing the free tools, the tab fired thousands of `GET /api/desk-home` requests (7,000+ in one session). Find what calls it repeatedly (interval, re-render loop, or several components each fetching). Fix: fetch once per page load, share the result, re-fetch only on explicit actions (login, purchase, save). Check `/api/home-summary` for the same pattern. Confirm in the network tab: ≤2 calls per page load.

---

### PART 2 — AI group exercise taster (Harbour & Co)

Keep the case content **exactly as written** (all numbers, options, research line, CEO/CFO tension, chair Priya). Only layout and order change.

**Screen 1 — The brief (one phone screen, no scrolling needed for the essentials)**
- Kicker: "Free group exercise · 3 minutes"
- H1: "Harbour & Co: where should a coffee chain invest?"
- Decision line (bold): "£40m to invest. Pick one. The CFO wants payback within 4 years."
- Three option cards, stacked, each compact (title + 3 short lines max):
  - **A · Buy Northern Bean** — £35m · £38m revenue at 6% (target 9% in 3 yrs) · Risk: weaker brand, 12 leases end within 2 yrs
  - **B · 25 drive-thrus** — £25m over 3 yrs · £1.4m revenue each at 14% when mature · Risk: planning uncertain for a third
  - **C · Supermarket range** — £15m · £20m revenue by yr 3 at 11% · Risk: can be dropped at 3 months' notice
- Collapsed "Keep in mind" (tap to open): the 41% research line, bean prices +30%, CEO wants growth / CFO wants payback.
- Collapsed "Company snapshot & context" (tap to open): the existing snapshot + market context text.
- One line: "Chair: Priya. Tip: in the first two minutes, suggest how the group should use the time."
- Primary button: **"I'm ready, start the discussion →"**. Small line under: "Uses your microphone · you can type instead".
- **No countdown on this screen.** Remove the 3:00 reading timer from the taster. (Members' timed mode unchanged.)
- Remove from the taster: "Choose another case", "Your assigned position" block (taster is always open discussion), the long "Are you ready? Have your notes ready…" paragraph (fold its 4 prompts into the collapsed "Keep in mind" as "Before you start: your pick, two facts, the main risk, one question for the group").

**Screen 2 — The discussion (3:00)**
- Timer starts here.
- Pinned strip at the top: three mini chips "A £35m · B £25m · C £15m" — tap any to see that option card in a sheet, without leaving the discussion.
- Rest of the screen: existing discussion UI (AI candidates + speak/type). Big mic button; "Type instead" link always visible.
- Ends automatically at 0:00 or on "End discussion".

**Screen 3 — Your assessor sheet**
- H1: "How an assessor would score you"
- The existing 4 behaviours on the 4-point scale. For each: score dots (●●○○), **one short quote of what the student actually said** (from the transcript; if they said nothing relevant, write "Nothing noted" — never invent a quote), and one line "What strong looks like".
- One overall line: "Your biggest gain: {lowest-scoring behaviour}". Plain, specific, no praise padding.
- Upsell card: "Members get the full 20-minute version, more cases, plus the case study, inbox exercise and your crib sheet · £89 for the year →" + secondary "Try the free interview question →".
- Scores must come from the existing assessor framework + transcript only. Footer line stays: "This is The Desk's practice framework, not an employer's internal scorecard."

---

### PART 3 — Interview taster

Current problem: entry screen asks "Which CV would you like to use?" and "Use my CV" drops the student into the full 4-step free assessment. The sample route then shows firm/role/round, 3 interview types (2 locked), 2 modes (1 locked), "+ Add a question" and camera warnings — ~8 decisions before one question.

**Entry rules (taster only)**
- **Remove the "Which CV would you like to use?" screen.**
- If the student has a completed free assessment / saved CV on this device or account → use it silently (answer feedback can reference their CV lines).
- Otherwise → generic mode (no CV). Never redirect to the assessment from here.
- Remove from the taster: firm/role/round selector + "Change", interview type chooser, mode chooser, "+ Add a commercial awareness or numerical question", all "Member" locked chips, "Sample · Amelia Chen's CV preloaded" banner, camera/laptop notes.

**Screen 1 — The question**
- Kicker: "Free interview question"
- The question, large serif: **"Tell me about a time you worked in a team."** (Same question as the homepage decoder and the result's Interview story — keep one consistent question across the site. Put it in one shared constant.)
- One line: "Answer as you would in a first-round interview. About 1–2 minutes."
- Two buttons: **"Type my answer →"** (primary on phone) and **"Say it out loud →"** (mic, transcribed). No camera in the taster.

**Screen 2 — Answer**
- Textarea (or live transcript), word count, soft guide "Aim for 120–200 words".
- "Get my feedback →" enabled at 40+ words.

**Screen 3 — Feedback**
- Big score: "{n}/10".
- Scored against a **fixed rubric** (same principle as the Why-firm rules: deterministic where possible, AI only to locate evidence, never to invent):
  - Your role is clear ("I", not just "we") — 2
  - A specific situation, not a general one — 2
  - What you actually did (actions) — 2
  - A result or what changed — 2 (2 only if a result/number is present)
  - Reflection / what you'd do again — 1
  - Concise, no filler — 1
- For each rubric line: ✓ / ✗ and a short quote from their answer as evidence (or "Not found").
- Then the comparison block (reuse the result-story component): "The answer most students give · 3/10" (the generic ChatGPT-style answer already on the homepage) vs "What scores 8+" — the structure, not a rewritten answer.
- If CV available: one line "A line from your CV that would make this stronger: '{CV line}'" — only a real line from their CV, chosen by the existing teamwork/competency evidence logic; otherwise omit.
- Upsell: "Members practise for your firm, on camera, with your CV beside every answer · £89 for the year →". Secondary: "Try the free group exercise →".

---

### PART 4 — Entry points
- Homepage, My Desk explore, result page and assessment-centre hub: every "free interview" link → interview taster Screen 1 directly. Every "free group exercise / Start Assessment Day / free trial" link → group exercise taster Screen 1 directly.
- Assessment-centre hub (`assessment-centre.html`) in explore mode: put a single card at the very top — "Try a free group exercise · 3 minutes →" — above the firm picker.

### PART 5 — Check
- Phone 390×844: each taster completes in 3 screens; no locked chips visible; no raw error text; no redirect into the assessment.
- Group exercise: no timer until "I'm ready"; option chips work during the discussion; assessor sheet quotes only come from the transcript.
- Interview: generic mode works with no CV; CV mode uses a real saved CV line only; rubric lines show evidence or "Not found".
- Network: ≤2 `/api/desk-home` calls per page load.
- Members' full tools unchanged.
- Track events (existing DeskTesting): taster_start, taster_answer, taster_feedback_view, taster_upsell_click — per tool.
