# CODEX: four trust fixes on the free result (2 Dec, 14:50). Do these now.

Pull `claude/assessment-test` at the latest commit (0ac13a1) and deploy the framework from it. Don't edit the logic in `lib/`.

Run all four checks first. All must pass:
- `node test/cv-fault-framework.test.mjs`
- `node test/bank/run-bank.mjs --ci`
- `node test/stress/run-stress.mjs --ci`
- `node test/bank/run-heldout.mjs --ci`

## 1. Score page header: university only, never raw CV text
- **Now:** "Chloe Martin · EDUCATION | University of Nottingham | BA Accounting | 2024 - 2027 | Expected 2:1". Ibrahim's shows just "City".
- **Fix:** show "{full name} · {academicsCheck(cvText, { route }).university}". For example, "Chloe Martin · University of Nottingham" and "Ibrahim Yusuf · City, University of London".
- If `university` is empty, show the name only.
- Use the same value anywhere else the university appears, including the £89 page header.
- **One source only.** The "Sept" bug keeps coming back ("University of Leeds Sept is Russell Group…", Aarav). It means a second piece of code is still cutting the university name out of the CV itself. Search the site and API for any university or education parsing and delete it. Every place reads `academicsCheck(...).university`, which now strips every date format (unit test: 4 universities × 13 date tails). If you need just a name cleaned, call `cleanUniName(raw)` from the same file. Never write your own regex.

## 2. Lines screen: the example must match the count
- **Now:** Ibrahim sees "1 of your lines would get you marked down" under "Societies & positions", but the example shown is his HSBC line, which is a polish suggestion and not the counted line.
- **Fix:** already in the framework (commit 0ac13a1). `teaserLine` is now always one of the counted lines. Deploy the framework and render `teaserLine` as it comes. Don't pick the example line anywhere else.

## 3. "Your answer": remove the filler paragraph
- **Now:** after the student's four-sentence answer, the page adds "Your fuller answer connects this experience to the role, using your decisions, the evidence and what changed as a result. It continues with the detail behind your contribution…".
- **Fix:** delete that text completely. Show only `buildWhyRoute(...).answer` (the four sentences). The "🔒 Members get the full answer" row can stay on its own, with no fake text behind it.
- Never show generated placeholder text, blurred or not, that pretends to be part of the student's answer.

## 4. Practitioner by route
- **Now:** route selection already works. Only Rao has approved quote wording in the code.
- **Rule:** any card that shows a **quote** uses `quotedPractitionerFor(route, assessmentId)` from `lib/practitioners.mjs`. It returns Rao for everyone until Chris, Peter, Neil and Darren have approved wording (`APPROVED_QUOTES` in the same file; I add people there once Rao signs off their words).
  - Don't add a quote for anyone else, and don't take one from elsewhere on the site.
  - The result includes `fallback: true` and `routedTo` (e.g. `chris`), so you can log who still needs quotes.
- `practitionerFor` still routes by name, but use it only where no quote is shown.
- **Loading page:** `loadingPeople(assessmentId)` now returns only people with approved quotes, which means just Rao for now. Show one card, not three repeats.
- Rao's competencies note always stays attributed to Rao.

## Check after deploy
Rerun Chloe (Big Four) and Ibrahim (IB) through the live site:
- the header shows the university name only
- Ibrahim's lines example is "Member, City Investment Society"
- no filler text on "Your answer"
- Chloe's quote cards still show Rao (Chris has no approved wording yet); the loading page shows Rao only

## 5. Stacked headings (Aarav, 2 Dec): engine fix, nothing to build
- **Bug:** a CV that puts the employer and the job title on separate lines ("PwC Virtual Insight Programme" / "Participant") had "Participant" scored as a CV line. It became the teaser and produced "What did you personally do as PwC Virtual Insight Programme?". The same bug made the competency answer read "I worked as a leeds university trading & investment society".
- **Fixed in the engine** at the latest commit on `claude/assessment-test`. Deploy the framework from there with all four checks passing. Don't patch it in the UI.
- **Check after deploy:** rerun `test/stress/s30-aarav-stacked.txt` (Aarav, Big Four):
  - The lines example is a real bullet ("Completed modules on audit, consulting, and deals…"), never "Participant".
  - The competency draft starts "At Leeds University Trading & Investment Society (LUTIS), I worked as an equity research analyst."
