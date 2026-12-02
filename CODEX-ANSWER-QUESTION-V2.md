# CODEX: "Your answer" + "CV question" redesign, and tests in the score (2 Dec)

Pull `claude/assessment-test` (latest). Match the mockup exactly: `design/answer-question-v2-mock.html` (screenshot `design/answer-question-v2.png`). Don't edit the logic in `lib/`; if anything looks wrong, flag it back. Before deploy, all three must pass:
- `node test/cv-fault-framework.test.mjs`
- `node test/bank/run-bank.mjs --ci`
- `node test/stress/run-stress.mjs --ci`

## 1. Score: tests now count for 20 marks

- Call `overallScore(cvText, { route, tests: { numerical, commercial } })`. `numerical` and `commercial` are the number of correct answers out of 5 each. If the student skipped the tests, pass `tests: { skipped: true }`.
- `parts` now has five parts, each out of 20: `experience`, `lines`, `competencies`, `ats`, `tests`. Show five bars, with "Tests {parts.tests}/20" added.
- Under the tests bar, show `tests.line`. When the tests were skipped, it says "You skipped the tests, so they score 0. Banks test you on these in the first round." Show that in amber.
- Remove any separate test scoring that isn't from `overallScore`.

## 2. "Your answer" page (mockup screens 1 and 3)

Data: `buildWhyRoute(cvText, route)`. Remove the four coloured boxes and the checklist.

- **Dark header:** kicker "THE QUESTION YOU WILL BE ASKED", then `{firstName}, why {route label}?` in large serif.
- **Fear:** "WHAT MOST STUDENTS SAY", then `generic`, struck through in grey with a red strike line. Under it, in red: "✕ Forgotten before you've finished. None of it is about you."
- **Wow:** "WHAT YOU CAN SAY", with "BUILT FROM YOUR CV" in green on the right.
  - Show `answer` as ONE paragraph in serif, about 18–19px.
  - Highlight `parts.proof` (the CV sentence) with a yellow marker and bold.
  - Under it, a pill: "↑ the line only you can say: your {proofSource} internship/job". Use "↑ your proof: your {proofSource} job" when `verdictTone` is 'warn'.
- **Verdict:** one box, "{grade.score}/10." in bold, then `verdictLine`. Green when `verdictTone` is 'good', red when 'warn'. No checklist.
- **Locked rows:**
  - When `verdictTone` is 'good': "Why {target firm}? · built from CV · 🔒 Members", one row per target firm.
  - When 'warn': "Fix the line, then this answer goes to 10/10 · 🔒 Members".

## 3. "CV question" page (mockup screens 2 and 4)

Data: `cvQuestion(cvText, route)`. New fields: `ask`, `context`, `chips`, `gaps`.

- **Dark header:** kicker "THE INTERVIEWER HAS YOUR CV IN FRONT OF THEM", then "They'll stop at this line." in large serif.
- **CV excerpt:** a white "paper" card.
  - Show `context.role` in bold, then each of `context.lines`.
  - The line with `hit: true` is ringed in red (slightly rotated, rounded), with a red "THEY'LL ASK" tag. The other lines are faded.
- **The question:** "WHAT THEY'LL SAY", then `ask` in quotes, large serif. Underline "you". Then `followUp` in italics, prefixed "Then:".
- **If `chips` has items:** "HAVE THESE READY, FROM YOUR CV".
  - Show `chips` as yellow chips.
  - Add a dark chip "your part, not the team's".
  - If a `points[]` item has a label starting "Back it up", add a dark chip "backup: {text}".
- **If `gaps` has items:** "RIGHT NOW, YOU'D HAVE NOTHING TO POINT TO", then a red-bordered box with one row per gap. Bold the first two words in red.
- **Locked row:** "{locked.count} more lines they'll stop at · 🔒 Members". Blur the role names after it.

## 4. Also fix
- Score screen: "We marked 1 lines" → "We marked 1 line" (singular and plural).

## 5. Competencies page (mockup `design/competencies-v2-mock.html`, screenshot `design/competencies-v2.png`)

Data: `competencyStory(cvText)` from `lib/cv-fault-framework.mjs`. It returns `{ rows[6], counts: { green, amber, red }, headline, sub }`. The rows are already sorted red, then amber, then green. Remove the current "Make it work harder" rows and the blurred evidence.

- **Dark header:**
  - Kicker "THE SIX THINGS EVERY INTERVIEWER TESTS".
  - Then `{firstName}, {headline}` in large serif, lowercasing the headline's first letter after the name.
  - A 6-segment bar coloured by row light (red, amber or green), then `sub`, e.g. "4 of 6 proven on your CV".
- **One row per competency:** a coloured dot, `label` in bold, and `tag` on the right (MISSING / HINTED / PROVEN, coloured).
  - **Green:** `evidence` only, small, grey, italic. Nothing else.
  - **Amber:** `evidence` (small italic, if present), then `line` underneath.
  - **Red:** `line`. Split it at "Right now": the question part goes in serif, and "Right now you have no example to give." goes in small bold red.
- **One CTA box at the bottom:**
  - If `counts.green` < 6: "How to prove the other {6 - counts.green}, using what's already on your CV · 🔒 Members".
  - If `counts.green` is 0: "How to prove all 6…".
  - Don't show fixes in the free version.
