# Codex: free result = 3 screens (fear → proof → fix) + new CV framework

This replaces the current long result page (result-final-design.html + result-free.js) and the earlier CODEX-FREE-RESULT-CONVERT.md.
Phone first (390px). Mocks: `design/journey-3-screens.html` (screens 1 and 3) and `design/holding-back-swipe.html` (screen 2) on branch `claude/assessment-test`.

## 0. Pull these from branch `claude/assessment-test` first
- `lib/cv-fault-framework.mjs`: replace yours with this one. Use its output for EVERYTHING on the result page. No other code may pick lines, reasons or firms.
- `test/cv-fault-framework.test.mjs` + `test/fixtures/pdf-*.txt`: add them to the repo and run them with `node test/cv-fault-framework.test.mjs`. They must pass.

What changed in the framework (so you know what to wire):
- `runFramework(cvText, { route, firms })` where `firms` is an array (max 3), in the order the student picked them. **Do not pass a default firm.** If none were picked, pass `[]`.
- `parseCv` now cleans PDF/Word text itself (wrapped bullets, glued dates, contact lines, page numbers, "References", "Languages"). Pass it the raw text from `/api/extract-cv` as it is. Don't pre-clean.
- New return fields:
  - `mode`: `'weak'` or `'strong'`
  - `headings.line` and `headings.reasons`: the screen 2 headings, which differ by mode
  - `teaserLine.label`: e.g. "Summer Intern · Patel & Co Accountants"
  - `teaserLine.why`: the pen note
  - `flaggedLines[].tier`: `hurting` / `sharpen` / `ready`
  - `reasons[0].shown === true`; the other two are hidden
- Reasons and pen notes are now route-aware (banks / Big Four / consultancies / asset managers), and every fallback reason has a real check behind it.

## 1. Firm bug (P0)
I picked Barclays + J.P. Morgan and the result said Goldman Sachs. Find where Goldman Sachs is coming from (a default, the first item of a list, or a stale saved value) and delete it.
- The firms shown = the firms picked, in order.
- Add a test: pick Barclays + J.P. Morgan, then assert "Goldman" appears nowhere in the result HTML.
- The cache key must include firms and route (it already does; keep it).

## 2. Screen 1: the reveal (dark, full screen; keep what's live)
- Kicker: `{ROUTE} · {firms joined by ", "}`. If no firms, the route only.
- Score `{score}/100`, then the verdict headline (from `verdictFor`).
- One new sentence under it, built from real counts:
  - weak: "We read your CV the way a screener does. We marked {L} lines and found 3 reasons you wouldn't be shortlisted."
  - strong: "We read your CV the way a screener does. You're close. We marked {L} lines that could do more for you."
  - {L} = number of flagged lines where tier ≠ 'ready' (i.e. `flaggedLines` + `moreFlagged`, excluding ready).
- One button: **Show me why** (scrolls to screen 2).
- No £89 on this screen.

## 3. Screen 2: "{N} things holding you back" (swipe cards, light)
- Kicker: `{first name} · {route}`. H2: "{N} things holding you back", where N = number of red cards. Strong CVs can be 2 or 3.
- A horizontal swipe of 4 cards. Use CSS scroll-snap, no library. Each card is about 85% of the width, so **the next card always peeks in from the right**. Dots underneath, and "1 of 4" on each card.
- **Order: Lines, Applications, Tests, ATS.** The two strongest go first, because fewer people reach cards 3 and 4.
- **Under the swiper, a one-line summary of all 4 so nothing is fully hidden:** `9 weak lines · 'Why Barclays?' not ready · Tests 5/10 · ATS low` (each item tappable; tapping jumps to its card).
- First visit only: the swiper nudges left about 40px and back once after 1s, so students see it moves.
- Cards. Each has a label, a big status (red = problem, green = ready) and one line of evidence. Nothing else.
  1. **Your CV lines.** Status: `{L} weak` (strong mode: `{L} to sharpen`).
     - Show `teaserLine.text` underlined in red, with `teaserLine.why` in Caveat.
     - Then 2 blurred placeholder lines.
     - Then "{L−1} more lines like this →".
  2. **Applications.** One row per picked firm, max 3.
     - If the firm is NOT on the CV (the `firm_fit` check): red "Not ready", with `"Why {Firm}?" Nothing on your CV gives you an answer yet.`
     - If the firm IS on the CV: green "Ready", with `Your CV gives you something to say about {Firm}.`
     - The first firm is shown in full; the others are blurred.
     - If no firms were picked: "Pick your firms to check this", linking back to the firm step.
  3. **Online tests.** Status `{n+c}/10` (amber if 5–7, red if ≤4, green if ≥8). Line: "Numbers {n}/5 · Commercial {c}/5. Most {screener} test both in the first round."
  4. **ATS screening.** Status from the real ATS checks only (never a fixed "Low"). Evidence line = the check that failed, e.g. "Your skills say 'team player' and 'hard working'. Screening software looks for the skills {screener} list, and finds few." **Until Rao signs off the key-term lists, base this card only on the skills_as_claims check;** if that passes, show green "OK".
- Button under the swiper: **Fix all {N}** (scrolls to screen 3). No price on this screen.
- Track: the furthest card each student reaches, and taps on "Fix all". We'll compare against a scroll version later.

## 3b. Applications card: one free "Why {Firm}?" answer, rewritten (mock: `design/why-firm-card.html`)
This is the one thing we give away in full. It shows the quality of the £89.
- On the Applications card, for the **first picked firm that has data in `data/why-firm.mjs`** (barclays, rothschild, gs, jpm, ms, lazard, evercore, hsbc, citi, blackrock, ey):
  - "Not ready" + `"Why {Firm}?"` + "Write what you'd say now, in a sentence or two. We'll rewrite it using your CV and what {Firm} actually listens for."
  - A textarea (8–600 chars) and the button **Fix my answer**.
  - A link under it, "No idea what to say? Build it from my CV", sends an empty answer and drafts from the CV only.
- The result replaces the card's content:
  - **Yours**: their words, struck through in red. Skip this if they used "Build it from my CV".
  - **Rewritten**: in full, not blurred, max 90 words.
  - Then the firm's `tip` in a dark box headed "What they're really asking:".
  - The "Fix all" button under the swiper becomes "Fix all {N} · {other firms} answer included" when other firms were picked.
- If no picked firm has data: no rewrite on the card. Show the "Not ready" line only, with "Your answer for {Firm} is in your full review." Never write firm facts we don't have.
- **New endpoint `api/why-firm-rewrite.js`**, a copy of `api/result-rewrite.js` (same owner check, sameOrigin, `useQuota('whyfirm:'+id, 3)`, Haiku, temperature 0.2, tool schema `{answer, why}`). Prompt inputs:
  - the firm's `angle`, `listen`, `hooks[].fact` and `hooks[].link`, `avoid` + `GENERIC_AVOID` and `WHY_FIRM_STRUCTURE`
  - the student's CV text (the internship/experience/positions lines from `parseCv`)
  - their answer
  - Rules:
    - Firm facts only from `hooks[].fact`. Skip any hook that says "Know a recent result" (it needs a current fact we don't hold).
    - Student facts only from the CV lines or their answer.
    - Follow the 4-part structure, British English, first person, no phrase from the avoid lists.
- **Validator, run before returning** (on failure retry once, then show "That didn't work. Try again."):
  - no phrase from `avoid`/`GENERIC_AVOID`
  - every number in the output appears in the CV or the answer
  - every capitalised name in the output (other than the firm, I, and UK/US) appears in the CV, the answer or the hooks
  - ≤ 90 words
- Save the result on the record (`whyFirm: {firm, yours, rewritten}`), so a reload shows it and the email includes it.
- **Check:** James, IB, Barclays. Type "Barclays is a great British bank with global reach and I've always wanted to work in banking." The rewrite must mention Patel & Co, use only Barclays hook facts, and contain none of "great British bank" / "global reach" / "always wanted".

## 4. Screen 3: the ask (black)
- Kicker "Your CV, fixed". H2 "Everything we found, fixed for you."
- A tally mirroring the red cards from screen 2 (same order, red cards only), one row each: a big number or status, a bold label, then a green "→ fix" line:
  - {L} weak lines → rewritten with your own facts
  - 'Why {Firm}?' not ready → your answers drafted for {firms}
  - {W} test questions wrong → 2,000+ questions on those topics (W = 10 − numerical − commercial)
  - ATS low → every ATS issue fixed
- Then one extra row, always: "3 reasons you'd be screened out → each one fixed" (strong mode: "3 things holding you back"). Reason 1's text is shown under it in small grey.
- Button **Get it all fixed · £89**, then "For the year. One payment, no auto-renewal."
- Link "See a sample fixed report first" (Amelia's sample, as now).
- Cydney's quote: small, under the link, exact signed-off wording. Don't change it.
- Bottom, small: "Not ready? Email me the free list of my {L} lines". It opens the email sheet. **Hide this row while email sending is off** (one `EMAIL_ENABLED` flag).

## 5. Remove from the free page
The pinned email bar, every other "Email me…" link, the weakest-lines list, the applications/interview card, the sections card, the tests block, ATS, the plan, the old £89 card, all chips/emoji/badges. Their content moves into the email and the paid area. Don't delete the code; move it behind the paid area.

## 6. Design rules
- Fonts: EB Garamond (headings, numbers), Figtree (body), Caveat (pen note only).
- Colours: cream `#f6f2ea`, ink `#16140f`, red `#c2412d` (pen and underline), tally numbers `#e8775f`, fix lines `#9fd3a8`.
- On a 390×844 phone each screen fits in one viewport (min-height 100svh). Buttons are 52px tall, full width.
- Desktop: the same three screens, centred, max-width 560px.

## 7. Checks before you say it's done
Run these through the live flow and screenshot each screen at 390px:
1. **James** (`test/fixtures/pdf-james.txt` uploaded as PDF), IB, Barclays + J.P. Morgan:
   - no "Goldman" anywhere
   - teaser "Helped with bookkeeping…" labelled "Summer Intern · Patel & Co Accountants"
   - reason 1 "Your internship reads like a list of chores…"
2. **Sophie**, Big Four, PwC: strong mode, fewer than 4 red cards, the ATS and tests cards follow her real results, no "stops halfway".
   **Priya**, IB, Goldman Sachs: the Applications card shows green "Ready" for Goldman Sachs.
3. **Hannah**, Consulting, Deloitte: no "banks", no "markets or deals", no "want finance".
4. Same CV, answers and firms twice: same result id, same screens.
5. No firms picked: no firm name anywhere.
6. The real text of blurred lines or reasons must not appear anywhere in the page source.
