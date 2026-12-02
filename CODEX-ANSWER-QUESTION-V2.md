# CODEX: "Your answer" + "CV question" redesign, and tests in the score (2 Dec)

Pull `claude/assessment-test` (latest). Match the mockup exactly: `design/answer-question-v2-mock.html` (screenshot `design/answer-question-v2.png`). Don't edit the logic in `lib/`; if anything looks wrong, flag it back. Before deploy, all three must pass:
- `node test/cv-fault-framework.test.mjs`
- `node test/bank/run-bank.mjs --ci`
- `node test/stress/run-stress.mjs --ci`


## 0. ONE visual rule for the whole free result (do this first)

- **Every result screen is a dark page** (`#141311`, cream text): score, lines, your answer, CV question, competencies, ATS, tests.
  - The one thing we open up on each screen sits on a **light card** (`#f6f2ea`): their answer, the CV excerpt, the free fix, the worked answer.
  - Buttons: Back is dark (`#2a2723`); Next is cream with dark text. Locked rows: yellow "🔒 Members" tag.
- **What's next and the £89 screen are the only fully light pages.** They're the relief at the end of the journey.
- The mockups for Your answer and CV question are now dark too: `design/answer-question-v2.png`. Remove all the old light-page styles from those screens.

## 1. Score: six parts, now including academics and tests

- Call `overallScore(cvText, { route, tests: { numerical, commercial } })`. `numerical` and `commercial` are the number correct out of 5. Pass `{ skipped: true }` if the tests were skipped.
- `parts` has six parts, with maxima in `partsMax`:

  | Part | Out of |
  |---|---|
  | `academics` | 20 |
  | `experience` | 20 |
  | `lines` | 15 |
  | `competencies` | 15 |
  | `ats` | 15 |
  | `tests` | 15 |

  Show six bars in that order, each labelled with its own maximum, e.g. "Academics {parts.academics}/20".
- Under the academics bar, show `academics.line`. Show it in amber when `academics.grade` is '22', 'third' or 'none', or `academics.tier` is 'C'.
- Under the experience bar, show `experience.line`. Under the tests bar, show `tests.line` (amber when skipped).
- Remove any other scoring that isn't from `overallScore`.
- The university and degree come only from the CV text. Never use the profile dropdown to change the score.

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
- **The question:** "WHAT THEY'LL ASK, THEN THE FOLLOW-UPS", then `ask` in quotes, large serif, with "you" underlined.
- **Two follow-ups:** the 2 items in `followUps`, each on its own line in quotes, prefixed "↳".
- **"HOW TO ANSWER IT, FROM YOUR CV":**
  - If `chips` has items: "✓ Your line already gives them:", then `chips` in bold yellow, separated by " · ". Each number chip already includes what it counts.
  - If `gaps` has items: "✗ Your line is missing:", then the red-bordered box, one row per gap (each starts "A number." / "A result."). Bold the first two words in red. Keep it visible.
  - Then the answer plan: render `plan` (4 steps) **blurred**, with a yellow overlay button "🔒 Your answer plan · Members". The plan is real and built from their line; members see it unblurred.
- **Locked row:** "{locked.count} more lines they'll stop at · 🔒 Members". Blur the role names after it.

## 4. Also fix
- Score screen: "We marked 1 lines" → "We marked 1 line" (singular and plural).

## 5. Competencies page (mockup `design/competencies-v3-mock.html`, screenshot `design/competencies-v3.png`)

Same layout as the E2 lines story: the count, one opened up, the rest locked. Data: `competencyStory(cvText)` → `{ big, rows, open, locked, counts }`. Remove the current "Make it work harder" rows and the blurred evidence.

- **Dark page.** Kicker "THE SIX THINGS EVERY INTERVIEWER TESTS".
- **Big number:** `big.n` in very large serif with a muted "of 6" after it. Then `big.text` in large serif.
- **All six as dots:** a 2-column grid of `rows`, each with a dot coloured by `light` (red, amber or green) and the `label`. Red labels in bold white; others muted. No detail text here.
- **The opened one** (if `open`): a light card containing:
  - red kicker "{open.label} · THEY WILL ASK"
  - `open.question` in serif, in quotes
  - `open.problem` in small dark red
  - a dashed divider, then a green kicker "YOUR FIX, FREE" and `open.fix`
  - highlight every string in `open.highlight` (names from their CV) with a yellow marker
- **Locked row** (if `locked`): "{locked}" with the number or name in yellow, plus "🔒 Members".
- **Rao's note** (`note`), under the locked row: a dark card with Rao's photo (the same as on the ATS page), "Rao · 20 years in banking" in bold, then `note.text` in quotes. Show it on every competencies page.
- **All six proven** (`open` is null): show `big` and the dots only, plus "Members: practise telling each one out loud →".

## 6. ATS page (mockup `design/ats-tests-v3-mock.html`, screen 1; screenshot `design/ats-tests-v3.png`)

Same dark layout as competencies. Data: `atsStory(cvText, { route })` → `{ big, words, open, locked }`. Remove the gauge and the blurred keyword table.

- **Header:** kicker "BEFORE A PERSON READS IT, SOFTWARE DOES". Then `big.n` very large, "of {big.of}" muted, and `big.text` in serif.
- **Word pills from `words`:**
  - `hit: true` → green outline, "✓ {term}".
  - `open: true` → red outline, bold, clear.
  - Other missing words → blurred.
- **Light card (if `open`):**
  - red kicker "MISSING · {open.term}", then `open.problem` in serif
  - divider, then green "YOUR FIX, FREE"
  - if `open.line`: "Your line already shows this work:", `open.line` in an italic quote with a yellow left rule, then "Say it in their words: use **{term}** in that line." Highlight the term.
  - if `open.line` is null: show `open.fix` as it is. It warns them not to add the word without the experience.
- **Locked:** `locked` + "🔒 Members".

## 7. Tests page (mockup screens 2 and 3)

Data: `testsStory(bank, answers)` from `lib/tests-story.mjs`.
- `bank` = `questionsForRoute(route)`.
- `answers` = `{ numerical: [5 chosen option indexes], commercial: [5] }`, or `{ skipped: true }`.

The mark shown must equal `overallScore(...).parts.tests`, so pass the same answers to both.

- **Header:** kicker "ONLINE TESTS: THE FIRST FILTER". Then `big.n` very large, "of 20" muted, `big.text` in serif, and `sub` underneath.
- **Taken:** a light card.
  - Red kicker `open.label`, then `open.question` in serif.
  - Two option rows: their answer (`open.options[open.yours]`, red, "your answer") and the right one (`open.options[open.answer]`, green, ✓).
  - Then green "THE WORKING, FREE", `open.working` lines in a monospace box, and "The trap: {open.trap}" in red.
- **Skipped:** the same card.
  - Kicker `open.label` ("Try one · 60 seconds") and all 4 options.
  - Tapping one reveals the right answer, the working and the trap in place.
  - The main button becomes "Take the tests →", which goes to the test step.
- **Locked:** `locked` + "🔒 Members".

## 8. Bug: postcode line deletes the student's email (live)

In `lib/cv-data-minimisation.mjs`, a line containing a postcode is dropped entirely. That removes the email, and the ATS check then wrongly says "No readable email address at the top".

- **Fix:** remove only the postcode token, e.g. `line.replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi, '')`, instead of filtering the line out. Keep the phone, address and date-of-birth removal as they are.
- **Add a test:** `minimiseCv("Leeds, LS2 9JT | 07700 900123 | james.patel@student.leeds.ac.uk")` must still contain the email, and must not contain the postcode or the phone number.


## 9. "Interviews from your CV" (the video screen): simplify to an advert (mockup `design/interview-ad-mock.html`, screenshot `design/interview-ad.png`)

Remove everything on this screen except the demo video. That means removing the CV quote, the question, the live transcript text, "The generic answer 3/10", the locked "A strong answer does 3 things" box, "3 → 8+/10", the quote and the members line.

- **Dark page.** Kicker "INTERVIEW PRACTICE", then "They'll grill you on your CV. Practise before they do." in large serif.
- **The existing demo video,** unchanged.
- **Three ticked lines:**
  - "Questions built from your own CV"
  - "Answer out loud, on camera, against the clock"
  - "Get scored, and told exactly what to fix"
- **One yellow button:** "Practise your interview · 🔒 Members". It goes to the members' interview coach.
- **Only keep a ticked line if the members' interview coach really does it** (CV-based questions, camera, timer, scoring). Remove any line it doesn't do, and tell me.
- Nothing on this screen is specific to their CV. The CV question screen before it does the personal part.


## 10. NEW screen: "Your home truths" (the last dark screen, just before What's next)

Mockup `design/home-truths-mock.html` (screenshot `design/home-truths.png`). Data: `homeTruths(cvText, { route, tests })` from `lib/cv-fault-framework.mjs`, with the same `tests` you pass to `overallScore`. It returns `{ kicker, title, items[6], close }`.

- **Dark page.** Kicker `kicker`, then "{firstName}, your home truths." in large serif.
- **Six items,** separated by thin rules. For each:
  - `q` in serif, with `a` (the straight answer) on the right in red serif.
  - `truth` in muted text.
  - "**You:** {you}" in yellow.
  - "→ {help}" in green, semi-bold.
- **Closing light card:** `close` ("We're here to help.") centred in serif, then a dark button "See what's next →" that goes to the light What's next page.
- **Every `help` line must describe something members really get:**
  - the deadlines tracker
  - line rewrites
  - live seminars with practitioners
  - timed practice tests and the missing ATS words

  If any isn't true today, tell me rather than shipping it.
- The progress bar becomes 9 steps.

## Check after deploy

Run James, Priya, Tom and Sophie through the live site. Every screen must match the mockups, and the scores must equal `overallScore(...)` with the same test answers.
