# CODEX: four trust fixes on the free result (2 Dec, 14:50). Do these now.

Pull `claude/assessment-test` at the latest commit (0ac13a1) and deploy the framework from it. Don't edit the logic in `lib/`.

Run all five checks (`node test/run-all.mjs`) first. All must pass:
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
- **Fixed in the engine** at the latest commit on `claude/assessment-test`. Deploy the framework from there with all five checks (`node test/run-all.mjs`) passing. Don't patch it in the UI.
- **Check after deploy:** rerun `test/stress/s30-aarav-stacked.txt` (Aarav, Big Four):
  - The lines example is a real bullet ("Completed modules on audit, consulting, and deals…"), never "Participant".
  - The competency draft starts "At Leeds University Trading & Investment Society (LUTIS), I worked as an equity research analyst."

## 6. From an outside review of Aarav's live run (2 Dec)
Sections 1 and 5 already cover "Participant", the LUTIS job title and "University of Leeds Sept". These are the UI items left:
1. **Desktop width.** On a 1920px screen the whole result sits in a ~380px phone strip.
   - From 768px wide, make the result container 680px and centred, with body text one step larger (about 16px) and wider side padding (40px). Make the sticky £89 bar the same width.
   - Make the page background behind it the same dark as the cards, so it doesn't float in a beige sea.
   - Mock: `design/competency-desktop-680.png`.
   - Use the real class names, scoped to the result page only (not `main` or the homepage), with no `!important`.
   - Mobile stays exactly as it is.
   - Screenshot at 375px, 1024px and 1920px.
2. **Last screen, sticky button.** The bottom of the final testimonial card ("…J.P. Morgan.") is hidden behind the sticky "Get it all fixed · £89" bar. Add bottom padding to the scroll area at least as tall as the bar plus 24px. Check at 375px and 1920px.
3. **Step 1 preview copy.** It promises "Why Barclays?", but the free card gives "Why investment banking?" (the firm version is for members). Change the preview to "Why {route}? Built from your own CV" so nothing reads as bait-and-switch.
4. **Homepage free list.** If it says "One interview question with feedback" or "One CV line fixed", it has to match what the free result actually gives. Right now the interview card is locked, and the lines card shows a flagged line plus three questions, not a rewrite. Change those homepage lines to match exactly, for example "Your interview question, built from your CV" and "Your weakest line, flagged, with what's missing". Don't add features to make old copy true.
5. **Empty deadlines.** When none of the student's target firms have open deadlines, show up to 3 programmes for their route that are open now. Take them only from the tracker data, with real dates. If the tracker has none, keep the current message. Never invent or guess dates.
6. **Check these names and quotes before deploy:**
   - The seminar card says "Asset Management Q&A · Peter **Green**". Our practitioner is Peter **Cheley**. Fix it unless Peter Green is a real, separate person.
   - The "I'm now at J.P. Morgan." quote may only appear if it is a real student's approved words.
