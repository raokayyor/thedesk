# Codex: "Why {Firm}?": hard rules + validator (replaces the builder you reviewed)

On branch `claude/assessment-test`: `lib/why-firm-answer.mjs`, with tests in `test/cv-fault-framework.test.mjs` (all pass).

## What changed (your review was right)
- **Barclays ① and ②** now use your wording: "Barclays combines corporate and investment banking within a UK-headquartered bank." / "That appeals to me because I want to work with UK businesses as their financing needs grow."
- **④ no longer says "a practical starting point"** (that phrase is banned). It's "I would bring {approved skill} to the team." or, if no skill matches, "I would like to build on that at {Firm}."
- **The skill map is narrowed** (`SKILL_FROM_LINE`). Every pattern is word-bounded and tied to a specific activity:
  - no "£" → "managing money"
  - no "table" → "customers"
  - no "model" alone → "valuation"
  - no match = no skill claim
- **Proof selection:** only lines that start with an action verb, ≤ 26 words, excluding shadowing/membership. "Helped organise X" stays "helped organise" (honest). Generic employers get an article ("At a local charity").
- **The score is computed, never fixed.** Proof gets 2/2 only with a number or a result; an activity-only proof gets 1/2. So James scores 9/10, not 10/10. A 10 means the CV line has a result.

## Hard rules (`validateWhyFirm`), enforced before anything is shown
- **R1:** exactly 4 sentences in order ①②③④; each ≤ 30 words; total ≤ 90
- **R2:** ① and ② are exactly the approved `WHY_FIRM_SCRIPT` lines
- **R3:** every number and every name in ③④ appears in the CV (or the approved firm lines)
- **R4:** ≥ 60% of ③'s content words come from the CV
- **R5:** ④ is exactly an approved line
- **R6:** no 3-word phrase repeated across sentences (firm name excluded)
- **R7:** no banned phrase (BANNED + firm `avoid` + GENERIC_AVOID)
- **R8:** if a firm has no script, or any rule fails, return `{unavailable:true, errors}`
- **R9:** ③ reads "I <past-tense action>…"; broken joins are rejected

`buildWhyFirm()` runs the validator itself and **never returns a failing answer**.

## Wire it
- `api/why-firm-rewrite.js`: no model call.
  - `buildWhyFirm(cvText, firmKey)` → `{answer, parts, words, grade, proofLine}` or `{unavailable, errors}`
  - if the student typed an answer: `gradeWhyFirm(theirAnswer, firmKey, cvText)`
- **Unavailable:** show the 4-part structure with ① "🔒 {Firm}'s angle in your full review", and ②③④ explained. Log `errors` server-side; never show them.
- **The story UI** is as in CODEX-WHY-FIRM-STRUCTURED.md: Yours x/10 struck through; Rewritten x/10 with ①②③④ colour-tinted; the parts table.
- **Show the real computed scores.** If the rewrite is 9/10, show 9/10 and, under it, the missing part in grey: "③ would score 2/2 with a number or result. We find it with you in your full review."

## Checks (all in the test file)
- every test CV × Barclays and J.P. Morgan passes the validator; PwC is unavailable (no script yet)
- an invented employer, an invented number, or an extra sentence with "great reputation" are all rejected
- James 9/10 · Amelia 10/10 · Sophie 10/10 · Hannah 10/10 · Tom 9/10

## Rao to approve
`WHY_FIRM_SCRIPT` for each firm (① `say`, ② `why`, ④ `bring` / `bringPlain`), and the `SKILL_FROM_LINE` phrases. Barclays and J.P. Morgan are done; 12 firms to go.
