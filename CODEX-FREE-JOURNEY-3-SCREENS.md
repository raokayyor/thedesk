# Codex: free result = 3 screens (fear → proof → fix) + new CV framework

This replaces the current long result page (result-final-design.html + result-free.js) and the earlier CODEX-FREE-RESULT-CONVERT.md.
Phone first (390px). Mock: `design/journey-3-screens.html` on branch `claude/assessment-test`.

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

## 3. Screen 2: the proof (light)
- Kicker: "Your CV, as a screener reads it"
- H2: `headings.line`
- A white "CV paper" card:
  - `teaserLine.label` in small grey
  - `teaserLine.text` underlined in red
  - `teaserLine.why` in the handwritten font (Caveat), red
  - then the next 2 flagged lines **blurred**: placeholder text of similar length, never the real text in the HTML
- "{L−1} more lines on your CV have a problem like this." (strong: "{L−1} more lines could do more for you.") Hide this line if L−1 = 0.
- Kicker `headings.reasons`, then reason 1 in full, reasons 2–3 blurred (placeholder text).
- One button: **How do I fix it?** (scrolls to screen 3).
- Nothing else on this screen: no chips, no emoji, no badges.

## 4. Screen 3: the ask (black)
- Kicker "Your CV, fixed". H2 "Everything we found, fixed for you."
- A tally, one row each: a big number, then a bold label, then a green "→ fix" line. Only show a row if its number > 0:
  - {L} lines that undersell you → rewritten with your own facts
  - 3 reasons you'd be screened out → each one fixed on your CV (strong mode: "3 things holding you back")
  - {W} test questions you got wrong → 2,000+ questions on those topics (W = 10 − numerical − commercial)
  - 1 interview question your CV will trigger → your answer built from {employer of teaserLine}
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
2. **Sophie**, Big Four, PwC: strong mode, "Your best line, and how to make it land harder.", no "stops halfway".
3. **Hannah**, Consulting, Deloitte: no "banks", no "markets or deals", no "want finance".
4. Same CV, answers and firms twice: same result id, same screens.
5. No firms picked: no firm name anywhere.
6. The real text of blurred lines or reasons must not appear anywhere in the page source.
