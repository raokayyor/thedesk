# CODEX: one free built competency answer on the Competencies page (2 Dec)

Pull `claude/assessment-test` (latest). Keep Rao's current competencies page design and add one card to it. Don't edit the logic in `lib/`. All four checks must pass before deploy (unit, bank, stress, held-out).

## The card: "Here's one, built from your CV"
Data: `buildCompetencyAnswer(cvText, route)` from `lib/competency-answer.mjs`. It returns `{ competency, label, question, answer, parts: { scene, action, gap, means, close }, proofLine, complete, note }`, or `{ unavailable: true }`.

- Put it **after the missing / weak / evidenced counts and before the rows**.
- **Light card on the dark page:**
  - Kicker: "HERE'S ONE, BUILT FROM YOUR CV · {label}".
  - `question` in serif, in quotes ("They will ask: …").
  - The answer as one paragraph in serif: `parts.scene`, `parts.action`, `parts.gap`, `parts.means`, `parts.close`, in that order, skipping any that are null.
    - Highlight `parts.action` (their own line) in yellow.
    - If `parts.gap` is present, show it in an **amber box inside the paragraph**, e.g. "[Add what changed because of you.]". It shows exactly what their story is missing.
  - `note` underneath, small.
- **If `unavailable`:** hide the card.

## Two small fixes on the same page
1. Typo: "Competences on your CV" → **"Competencies on your CV"**.
2. Add a yellow button under the offer text: **"Build my six answers · £89"**, which goes to checkout.

## Check after deploy
Rerun these through the live site:
- **Ibrahim (IB):** a complete communication answer built from his HSBC fraud-cheque line.
- **Chloe (Big Four):** an analytical answer from her PwC expense-claims line, with "[Add what changed because of you.]" in amber.
- **Jack (Tesco):** an answer with the full "[Add the result…]" gap.
