# CODEX: one free built competency answer on the Competencies page (2 Dec)

Pull `claude/assessment-test` (latest). Keep Rao's current competencies page design and add one card to it. Don't edit the logic in `lib/`. All four checks must pass before deploy (unit, bank, stress, held-out).

## The card: "Here's one, built from your CV"
Data: `buildCompetencyAnswer(cvText, route)` from `lib/competency-answer.mjs`. It returns `{ competency, label, question, answer, parts: { scene, action, gap, means, close }, proofLine, complete, note }`, or `{ unavailable: true }`.

- **Main case:** across 334 test CVs, 98% get a draft and 91% of those show a gap bracket. Design and test for the gap version first (mock: `design/competency-answer-mock.png`, phone A).
- Put it **after the missing / weak / evidenced counts and before the rows**.
- **Light card on the dark page:**
  - Kicker: "HERE'S ONE, BUILT FROM YOUR CV · {label}".
  - `question` in serif, in quotes ("They will ask: …").
  - The answer as one paragraph in serif: `parts.scene`, `parts.action`, `parts.gap`, `parts.means`, `parts.close`, in that order, skipping any that are null.
    - Highlight `parts.action` (their own line) in yellow.
    - If `parts.gap` is present, show it in an **amber box inside the paragraph**, e.g. "[Add what changed because of you.]". It shows exactly what their story is missing.
  - Under the answer, small: "Built from your line: {proofLine}", with proofLine highlighted.
  - **Status pill (amber, always a draft):** "Draft · not interview-ready", or "Draft · 1 gap to fill" when `parts.gap` is present. Never say "ready to use". The answer is deliberately thin.
  - Right of the pill: "5 more to build".
  - **Dark locked strip at the bottom of the card:** "🔒 Members: we expand this into a full answer you can defend, with the detail, the result and the follow-ups they'll ask."
    - Only ship this line if members really get it. If they don't, tell me and we'll change the wording.
  - The row for that competency keeps its colour, and its tag reads "Draft above".
  - Don't show `note`; the pill replaces it.
- **If `unavailable`:** hide the card.

## Two small fixes on the same page
1. Typo: "Competences on your CV" → **"Competencies on your CV"**.
2. Under the offer text, add a locked member row, styled the same as the other screens' member rows (e.g. "See every missing word… · MEMBER"): **"🔒 Build all six answers with you · MEMBER"**. No big yellow £89 button. The £89 ask belongs on the final screen only.

## Check after deploy
Rerun these through the live site:
- **Chloe (Big Four):** an analytical answer from her PwC expense-claims line, with "[Add what changed because of you.]" in amber.
- **Jack (Tesco):** an answer with the full "[Add the result…]" gap.

- **Ibrahim (IB), the less common case with no gap:** a communication draft (no gap), pill "Draft · not interview-ready", built from his HSBC fraud-cheque line.