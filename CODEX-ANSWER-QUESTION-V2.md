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


## 0b. The journey: 8 screens (was 10)

1. **Score** (dark)
2. **Lines** (dark, the E2 lines story)
3. **Your answer** (dark)
4. **CV question** (dark). Add a button at the bottom: "Practise this question · 🔒 Members", which goes to the members' interview coach with `ask` and `followUps` loaded.
5. **Competencies** (dark)
6. **The AI screening** (dark): ATS and tests merged, see section 6.
7. **Your home truths** (dark), see section 10.
8. **What's next** (LIGHT): deadlines first, then the live seminar, then the £89.

Remove the separate "Interviews from your CV" video screen (section 9 is withdrawn), the separate ATS screen and the separate Tests screen. The progress bar has 8 steps.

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

## 5. Competencies page v4: "examples ready" (mockup `design/competencies-v4-mock.html`, screenshot `design/competencies-v4.png`)

The point of this page: **every application form, interview and assessment centre tests these six, and you need one strong example for each.** Data: `competencyStory(cvText)` → `{ rows, counts, open, locked, note }`. Replace the current page (the ✓/✗ list and the "Your competencies need to work harder…" line).

- **Dark page.** Red kicker "THE SIX THINGS EVERY FIRM TESTS YOU ON".
- **Big number:** `counts.green` in very large serif, a muted "of 6", then **"examples ready."** in serif.
- **Fear line** (fixed text): "Application forms ask for them. Interviewers ask for them. At an assessment centre, assessors score you on them while they watch. You need one strong example for each, ready to tell."
- **Three small yellow tags:** "Application form", "Interview", "Assessment centre".
- **Six rows,** red first, then yellow, then green. Each row has:
  - a coloured dot, `label` in bold, and on the right a status: NONE (red), WEAK (yellow) or READY (green)
  - underneath: "Your example: *{evidence}*" in italics, or, if there's no evidence, "No example on your CV" in red
- **The opened one** (`open`): a light card with a red kicker "{label} · THEY WILL ASK", the question in serif, `open.problem` in dark red, then "YOUR FIX, FREE" and `open.fix`. Highlight `open.highlight`.
- **Locked row:** "Turn all {6 − counts.green, or 6 if that's 0} into examples you can tell in 60 seconds · 🔒 Members".
- **Practitioner card:** Rao's note (his words, always attributed to Rao).
- **All six green:** keep the page, with "6 of 6 examples ready." Then the locked row "Practise telling all 6 in 60 seconds · 🔒 Members".

## 6. "The AI screening": ATS and tests on ONE screen (mockup `design/screening-merged-mock.html`, screenshot `design/screening-merged.png`)

Data: `screeningStory(atsStory(cv, { route }), testsStory(bank, answers))` from `lib/tests-story.mjs`. Pass the same answers to `overallScore`.

Order top to bottom, so the tests fit on the same phone screen without scrolling:

1. Kicker "BEFORE A PERSON READS YOUR APPLICATION", then title **"The AI screening."** (`title`) in large serif.
2. **"1 · SCREENING SOFTWARE":** `ats.line` in serif, with the "N of 10" in red. For example: "5 of 10 words the screening software searches for are missing."
3. **The upsell row straight under it:** "See every missing word, and where on your CV it belongs · 🔒 Members".
4. **Word pills, compact:** one green "✓ term" pill per word in `ats.found`, then ONE red pill "{ats.missingCount} missing 🔒". Don't list or grey out the missing words.
5. **"2 · ONLINE TESTS":**
   - Taken: two tiles, "NUMERICAL x/5" and "COMMERCIAL y/5", then `tests.sub` in red.
   - Skipped: one tile with a red **"0/10"** and "You skipped the tests.", and the main button becomes "Take the tests →".
6. **Upsell row:** "1,000+ practice questions, timed, with worked answers · 🔒 Members". Never claim more than members get.

No free fixes and no worked examples on this screen. In the top progress tabs, call this step "AI screening".

## 8. Bug: postcode line deletes the student's email (live)

In `lib/cv-data-minimisation.mjs`, a line containing a postcode is dropped entirely. That removes the email, and the ATS check then wrongly says "No readable email address at the top".

- **Fix:** remove only the postcode token, e.g. `line.replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi, '')`, instead of filtering the line out. Keep the phone, address and date-of-birth removal as they are.
- **Add a test:** `minimiseCv("Leeds, LS2 9JT | 07700 900123 | james.patel@student.leeds.ac.uk")` must still contain the email, and must not contain the postcode or the phone number.


## 9. (Withdrawn) The "Interviews from your CV" video screen is removed. Its practice button now sits on the CV question screen (see 0b).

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

## 11. What's next: deadlines must match the student

What's next was showing other firms' deadlines.
- Show deadlines only for the student's chosen route and programme (spring week, internship or graduate).
- Match their target firms by exact firm id, not partial name.
- Sort by soonest open or close date, and only show dates that haven't passed.
- If no deadline matches, show "No deadlines for your targets right now. See the full tracker →". Never show unrelated firms.


## 12. Rao's tweaks (2 Dec, 11:51): do all of these

**A. Practitioner by route.** Use `practitionerFor(route, assessmentId)` from `lib/practitioners.mjs` for every practitioner card in the free result. It returns `{ key, name, role }`.
- IB or Markets: alternates between Kayyor Rao, Neil Robertson, Darren Weston and Peter Cheley. It's stable per student, so it never flips on reload.
- Consulting: Chris Sharkey. Big Four: Chris Sharkey. Asset management: Peter Cheley. Not sure yet: Kayyor Rao.
- **Quotes:** use only the approved quotes we already have for that person. Never write new words or attribute a quote to someone who didn't say it.
  - The competencies note ("Of all the competencies, teamwork and leadership matter most…") is Rao's own words. Show it attributed to Rao, even when the route practitioner is someone else.
  - If a practitioner has no approved quote yet, use Rao for that card and tell me who needs quotes.

**B. Loading page.** Use `loadingPeople(assessmentId)`: 3 different people, shown one after another (e.g. Rao, then Neil, then Chris), each with one of their existing approved quotes. The start rotates per assessment.

**C. Score screen.** Remove the small text under the bars (academics line, experience line and so on). Keep only the tests line, and only when the tests were skipped: "You skipped the tests, so they score 0. Banks test you on these in the first round."

**D. Lines screen.**
- "{FIRSTNAME}, YOUR CV REVIEW" in **bold white**, larger, not small grey.
- Replace "The other N lines are graded and rewritten with your input in membership." with the standard locked row: "The other {N} lines, graded and rewritten with you · 🔒 Members" (the same yellow Members badge used everywhere).

**E. CV question screen.**
- Keep: the header, the CV excerpt with **only the ringed line**, the question and the two follow-ups.
- Remove: the other faded lines, the "Screener red flag" label, the whole "How to answer it" block (the missing-number and missing-result box and the answer plan) and the "N more lines they'll stop at" row.
- In their place, one locked row: "Get your lines flagged and your answer plan · 🔒 Members".
- **The answer plan must never show unblurred in the free result.** It's currently visible on live.

**F. Your answer screen.** Remove the extra filler text after the answer ("Your fuller answer connects this experience…"). Show only the four-sentence answer.

**G. Competencies are marked harder (framework change, no UI change).** Green now needs proof: the line shows what they did AND a number or a result, either in that line or in another bullet under the same role. A title alone ("President", "Captain") or an action with no number or result is yellow. The competencies screen, score and home truths already read `competencyCheck` and `competencyStory`, so just deploy the latest framework.


## 13. "Everything we found" (the £89 page) as a finance document (mockup `design/offer-doc-mock.html`, screenshot `design/offer-doc.png`)

Rao: the current page and the card version look too much like AI. Make it read like a statement from a bank: cream paper (`#faf7f0`), black serif type, hard ruled lines, square corners, **no cards, no icons, no shadows, no pill buttons**.

- **Masthead:** "The Desk" on the left in serif, "YOUR FULL REVIEW" on the right in small caps, over a thick black rule.
- **Title:** "Everything we found, fixed for you." in large serif, then a small grey line: "Prepared for {full name} · {academicsCheck(cv).university} · {route}". Use the university only, never the whole education line.
- **"WHAT'S AT STAKE"** (small caps, thin black rule under it). Two statement lines with dotted leaders:
  - "Typical starting salary" (sub-line: "{route}, London · base only") → "~£{salary}"
  - "Your membership" (sub-line: "The whole recruiting year") → "£89"
- **"WHAT WE FIX"**, one line each, with their own result on the right in red:
  - "Your CV lines, rewritten with your facts" → "{hurtingCount + sharpenCount} weak"
  - "Your six competency examples" → "{counts.green} of 6 ready"
  - "Interview questions from your CV" → "Not practised"
  - "Missing screening words" → "{missing} missing"
  - "Tests, assessment centre, deadlines" → "Included" (black, not red)
- **Total:** a double rule, then "ONE PAYMENT, THE WHOLE YEAR" with **£89** in large serif on the right. Under it, the fine print: no auto-renewal, the salary source, "Not a promise of an offer."
- **Button:** a square black block, "Get it all fixed · £89", with "For the year. One payment, no auto-renewal." underneath.
- **Testimonial:** italic serif quote with the name underneath. No box.
- Keep the 1:1 link, "Not ready yet? Try the tools free" and "What else is included" as plain underlined text links below.

**Also fix:**
- Deadlines: a Big Four student sees "No deadlines for your targets right now", and the tracker says "Checked 13 Oct". Refresh the data. For a route with no target firms, show that route's soonest open deadlines.

## Check after deploy

Run James, Priya, Tom and Sophie through the live site. Every screen must match the mockups, and the scores must equal `overallScore(...)` with the same test answers.
