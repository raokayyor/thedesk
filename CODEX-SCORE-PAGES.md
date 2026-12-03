# Codex: split the score screen into two pages

Pull `claude/assessment-test` first. Everything comes from the new `lib/score-story.mjs`. Do **not** work out any score, "up to" number or biggest win yourself, and don't edit the framework. If something looks wrong, flag it back.

Mocks: `design/score-two-pages-mock.png` (both pages) and `design/score-two-pages-mock.html`.

Call `scoreStory(cvText, { route, tests, name })`. It returns `page1` and `page2`. Use the same `tests` object you already pass to `overallScore`, so the number matches what students see today.

## Page 1: the hit (current score screen, simplified)
- **Keep:** the route kicker, "Name · University" (from `academicsCheck`, per the trust fixes), the **big score** in the band colour, and `page1.headline` as the statement.
- **Remove** the six-part breakdown from this page. It moves to page 2.
- **Add a small card under the statement:**
  - Rao's photo: `/assets/kayyor-rao.jpg`, round, about 46px.
  - "Kayyor Rao · 20 years in banking".
  - `page1.rao.text` in quote marks.
- All three lines are approved, so the card shows for every score. Still check `page1.rao.approved`: if it's ever false, hide the card.
- **Button:** "Show me why →" goes to page 2.

## Page 2: the breakdown and the way up (new screen, before Lines)
Everything must fit on one phone screen with no scrolling. In order:
1. **Kicker:** `page2.kicker` ("Where your 50 comes from").
2. **The six bars:** from `page2.parts` (label, score/max), styled the same as today's bars.
3. **"Up to" card** (mock: `design/score-reach-mock.png`):
   - "{now} now" at the top.
   - **One bar:**
     - The current score in amber.
     - A bright striped green section from `now` to `upTo`.
     - If `upToWithExperience` is set, a darker striped green section from `upTo` to `upToWithExperience`.
     - A dashed white marker at `shortlistAt` (75), labelled "SHORTLISTED · 75".
   - **Under the bar, two rows:**
     - "With what you can fix in weeks": `upTo`.
     - "With a spring week or internship": `upToWithExperience`. Only if it isn't null; that happens when weeks alone don't reach 75.
   - **No other text.** Don't say "guaranteed", don't mention offers.
4. **Team row:**
   - Overlapping round photos for `page2.team.people` in that order. Rao's photo is real. Use initials for the others until their photos arrive.
   - Next to them: `page2.team.line`.
5. **Firm logos:**
   - One row of small logos in one colour (white or grey at about 50%), never in brand colours.
   - Same set as the homepage practitioner logos: UBS, Barclays, J.P. Morgan, Société Générale, Commerzbank, Stifel, BGC, EY.
   - **Hold this row back** until Rao confirms the list and his BGC paperwork. Build it behind a flag that's off by default.
6. **Biggest win:**
   - A green left border.
   - Kicker "YOUR BIGGEST WIN".
   - `page2.win.text` in serif, then `page2.win.after` small and grey.
   - Hide it if `page2.win` is null.
7. **Buttons:** "← Back" and `page2.button` ("Let's go →"), which goes to Lines.

## Other changes
- **Tab bar:** page 2 counts as part of "Score". Don't add a new tab.
- **Funnel report:** log page 2 as its own step (`score_2`), so we can see if anyone drops off there.
- **Desktop:** same rules as trust fixes section 6.1: 680px wide, centred, dark background.

## Check before deploy (375px and 1920px)
| CV | Score | Up to | Biggest win | Rao card |
|---|---|---|---|---|
| Ibrahim (`test/stress/s28-b5-d.txt`, IB, with his live test answers) | same as page 1 after deploy | 70 | the part with most to gain | shown |
| Zara (`test/stress/s31-zara-coventry-retail.txt`, IB, tests skipped) | 21 | 65 | Competencies: 0 → 15 | shown: "Most of what's holding you back is fixable. That's the good news." |

- Every number on both pages comes from `scoreStory`. None are typed into the page.
- All five checks (`node test/run-all.mjs`) pass.
