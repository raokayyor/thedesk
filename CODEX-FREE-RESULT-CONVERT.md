# Codex: free result page, conversion fixes (30 Nov)

Page: result-final-design.html + result-free.js. Phone first (390px), check desktop after.
Don't touch: score reveal, Cydney's quote card, "Get me job ready · £89 for the year" button, "See a sample full report and tools →" link.

## P0: must fix before anyone tests it

1. **Firm bug.** I picked Barclays + J.P. Morgan. The result said "Target firms: Goldman Sachs" and every firm reference on the page said Goldman Sachs.
   - The result must use exactly the firms the student picked, in the order they picked them.
   - Find where Goldman Sachs is coming from (a default, a stale saved value, or the first item of a list) and remove that fallback.
   - If no firm was picked: say "your target firms" / "banks" (use the route noun). Never put in a firm the student didn't choose.
   - Add a test: pick Barclays + J.P. Morgan and assert "Goldman" appears nowhere on the page.

2. **Email.** While sending is off, the pinned bar shows "Email unavailable", which tells the student the product is broken.
   - Until sending works: hide the pinned bar and all "Email me…" links.
   - When sending works: turn them all back on with one flag (`EMAIL_ENABLED`).

## P1: move the money closer to the pain

3. **Compact £89 strip straight after "Your weakest lines"** (one row, not a card):
   `Your {n} lines rewritten with your own facts · £89 for the year →`
   It links to the same place as the main £89 button. Keep the main "Fix all of this" card at the bottom. Remove any other £89 ask so the page has three at most: this strip, the tests block, the main card.

4. **Applications card with more than one firm.**
   - Show one chip per firm picked (max 3). Tapping a chip switches the "Why {firm}?" line and the question count.
   - Default to the first firm picked.
   - In the £89 card: "Applications drafted for {Firm A}, {Firm B}" (or "your 3 firms" when there are 3).

5. **"What happens when you pay" inside the £89 card**, above the button: three short steps.
   - 1. Your fixes, instantly: every flagged line rewritten with your facts.
   - 2. A 15-minute deep assessment: your experience, motivation and commercial awareness.
   - 3. Your full review, interview answers and test practice, all in one place.
   No timings or numbers beyond these. No new claims.

## P2: shorter page

6. Target height of 3,000px or less on phone (it's 3,800 now).
   - Merge ATS readiness and the step-by-step plan into one card: "ATS readiness: LOW" as one row + 3 blurred plan steps below it.
   - Sections card: show the interests row in full and degree and skills collapsed to one line each ("Degree: 1 fix", "Skills: 1 fix").
   - Tests block: score line, one sentence, one button. Remove the topic chips (they're in the £89 card already).

7. **After the email (unlocked state):** fix #1 must be the student's own worst line as before/after, side by side, full text, generated through the validator (similarity under 0.85, no invented facts). This is the moment that sells the other {n−1} rewrites. Under it: "{n−1} more rewrites in your full review · £89".

## Checks
- James CV, IB, Barclays + J.P. Morgan: no Goldman anywhere; strip after the weakest lines; at most 3 £89 asks; height ≤ 3,000px at 390px.
- Same CV with no firms: no firm names at all.
- Same CV, answers and firms twice: same id, same page.
