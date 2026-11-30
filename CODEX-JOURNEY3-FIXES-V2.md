# Codex: journey 3, fixes after run 2 (30 Nov, 12:50)

Build `result-free.js?v=20261130-six-cards3`. Tested on phone: James PDF text, IB, Barclays + J.P. Morgan.

**Fixed, keep:**
- a fresh form has no firms pre-ticked
- reason 1 is on card 1
- screen 3 is the tally + "Get it all fixed · £89"
- in-card membership links are gone
- the tests card names the topics
- the ATS card gives an instruction instead of a fake rewrite

## 1. "Why Barclays?" answer: it's still not good enough to sell £89
Current output (both the default and the rewrite of my typed answer):
> "Barclays appeals to me because it is uK-headquartered, with UK corporate banking… At Patel & Co Accountants, I helped with bookkeeping for small business clients across a range of different sectors… using Barclays' uniquely integrated domestic and investment banking platform."

Problems:
- **"uK-headquartered".** A capitalisation bug when the hook fact is spliced into the template. Don't lower-case the first letter of hook facts.
- **"uniquely integrated … platform" is an invented claim.** It isn't in `hooks`. The validator must reject words that add claims about the firm: uniquely, leading, best, unrivalled, world-class, premier, integrated platform. Firm facts must be reworded only from `hooks[].fact`.
- **It pastes his weakest line verbatim** ("I helped with bookkeeping…"), the line card 1 says is costing him. Use the CV *fact* (small business clients across retail and hospitality, at Patel & Co), never the weak wording. Ban "helped with", "responsible for" and "did" in the answer.
- **It ignores the firm's angle.** Barclays' `tip` is "why a UK bank with international reach, not a US bank". The answer must address `angle` in its first sentence.
- **It reads as a template** ("X appeals to me because it is…"). Ban that opener.
- **Their typed answer isn't struck through.** Show it under "Yours" in red with a line through it, then "Rewritten" in green (as in `design/why-firm-card.html`).
- The default (before they type) should be the "No idea? Build it from my CV" version, labelled "Built from your CV", with the textarea offered under it as "Write your own and we'll fix it".

Target quality (James, Barclays). The bracketed text marks where each fact comes from; it is not part of the output:
> "I want to work with UK businesses as they grow, and Barclays is one of the few banks headquartered here that does corporate banking, private banking and investment banking under one roof [hook 1]. At Patel & Co I worked on the books of small businesses in retail and hospitality [CV], so I've seen what those companies need from a bank early on. I'd like to work with companies like that as they grow."

Under 90 words. Only hook facts and CV facts. Answers the angle.

## 2. Competencies card: use the framework, not your own mapping
Current card: "6 of 7 have CV evidence" next to "22/100". That contradicts itself, and the evidence is wrong:
- Teamwork ← "Helped customers and worked on the till" (that's not teamwork)
- Communication ← "Shadowed the partner in client meetings" (shadowing is never evidence)
- Resilience ← "Next plc – Sales Assistant (part-time)Sep 2023 – Present" (a raw role line with the glued date)
- raw "•" bullets showing
- 7 rows is too many for a phone card

Use `competencyCheck(cvText)` from `lib/cv-fault-framework.mjs` (pushed to `claude/assessment-test`, with tests):
- returns `{ rows:[{label, status:'shown'|'weak'|'missing', evidence, where}], shown, total, headline, question, gap }`
- 6 competencies: Leadership, Teamwork, Communication, Commercial awareness, Analytical ability, Drive
- it is never generous: job titles, module lists, "team member" and shadowing are at most `weak`

Card layout:
- Headline: `headline` (James: "0 of 6 clearly shown on your CV")
- Each row: ● shown (green) / ◐ weak (amber, the evidence in grey + "weak evidence") / ✗ missing (red, "Nothing on your CV yet")
- Evidence is the cleaned line from the framework, max 60 chars, ending in "…" if cut
- Under the rows: "The question this will trigger:" + `question` in the serif font (James: "Tell me about a time you led something. What did you do, and what changed?")
- Drop the "/100 CV evidence score". The count is clearer and can't contradict itself.
- The summary line and the screen 3 tally use "Competencies {shown}/6".

## 3. Interview card: no fake grade
"Sample feedback 7.3/10 · Answer graded" looks like *his* grade. Remove the number. If you keep the video preview, label it "What practice looks like", with no score.

Also, the competency card now owns the gap question. Make the interview card's question the line-based one ("What were you responsible for at Patel & Co…"), or merge the interview card into competencies so it's 5 cards. **Rao's call; default to merging.**

## 4. "Next" stops working after using the answer box
After typing in "Try your own answer" and pressing "Fix my answer", the main Next → button no longer moved to card 3. I had to swipe. Next must always advance one card, whatever has focus.

## 5. Card 1 leftovers
Remove the orphan line "Further evidence and preparation notes" and keep "+2 more reasons in your full review". Card 1 = reason 1, "8 weak lines", the marked line, the pen note, "7 more lines need work →".

## Checks (screenshots at 390px)
- James:
  - the Why Barclays answer contains no "helped with", no "uniquely", no "uK", and addresses UK-vs-US in sentence 1
  - competencies "0 of 6 clearly shown", Leadership ✗, question about leading
  - Next works after using the answer box
- Sophie, Big Four, PwC: competencies "5 of 6", only Drive missing.
- Tom (no finance experience): competencies "0 of 6", Commercial awareness ✗.

---
# Update (12:58): card layouts Rao signed off

## A. Applications card: one full example, clearly labelled, second firm locked
```
APPLICATIONS · 2 OF N
Why Barclays?                         Free example · 1 of 2

[the full answer, ≤ 90 words, quality rules in §1 above]

What makes it work
① Barclays' angle   UK bank, corporate + investment banking under one roof
② Your link         small UK businesses at Patel & Co
③ What you'd bring  working with companies like that as they grow

Why J.P. Morgan?                      🔒 in your full review
[2 blurred placeholder lines]

Write your own Why Barclays? and we'll fix it →   (secondary link; opens the textarea → before/after)
```
- "What makes it work": 3 short lines. ① comes from the hook used; ② and ③ are the CV fact and the forward line, returned by the endpoint as `{answer, parts:{angle, link, bring}}`.
- If only one firm was picked, the locked line is "Your answer to 'Why investment banking?' 🔒 in your full review".
- The full answer is shown, not blurred. The blur is only on the second firm.

## B. Competencies card: proven / hidden / missing (from `competencyFixes(cvText)`)
Rao's framing: "things I'm missing, or I have but don't know where they are in my CV".
```
COMPETENCIES · 3 OF N
You have more than your CV shows.
0 proven · 5 hidden · 1 missing

✗ Leadership            Not on your CV yet
                         🔒 Your fix · built from Leeds Finance Society
◐ Drive                 It's in your CV, but a screener won't see it
                         🔒 [blurred: where it is]  ·  🔒 Your fix
◐ Teamwork              It's in your CV, but a screener won't see it
                         🔒 [blurred]  ·  🔒 Your fix
… (one row each, missing first, then hidden, then proven)
✓ (proven rows)          "<their line>" shown in full, green, nothing locked

The question this will trigger:
"Tell me about a time you led something."

6 fixes in your full review →   (scrolls to screen 3)
```
- `competencyFixes()` returns `rows[]` with `display: 'proven'|'hidden'|'missing'`, `evidence`, `howTo`, `uses`, and `counts`, `intro`, `question`, `fixes`.
- **Proven:** show `evidence` in full. That's credit, so they trust the rest.
- **Hidden:** show the label + "It's in your CV, but a screener won't see it". The evidence line is **blurred placeholder text of the same length** (the curiosity: "what is it?"). Then "🔒 Your fix".
- **Missing:** "Not on your CV yet" + "🔒 Your fix · built from {uses}" (`uses` is e.g. "Leeds Finance Society" or "your deep-assessment answers").
- **Don't show `howTo` on the free page.** It goes in the email and the paid review. Never put the real `evidence` (hidden rows) or `howTo` text into the free page HTML.
- If all 6 are proven (Sophie): `intro` ("All 6 are proven on your CV. Now make sure you can talk about each one."), all green, and the card's red count drops out of N.
- Merge the interview card into this one (the question lives here now), so the swipe is 5 cards: Lines, Applications, Competencies, Tests, ATS.
- Screen 3 tally row: "{hidden + missing} competencies your CV doesn't prove → each one evidenced, from your own experience".

Checks:
- James: "0 proven · 5 hidden · 1 missing", Leadership first, no real hidden lines in the page source.
- Hannah (consulting): "0 proven · 3 hidden · 3 missing".
- Sophie: all 6 proven, with her half-marathon as Drive and her newsletter as Communication.

## C. ATS card: one big verdict word (from `atsCheck(cvText, {route})`)
```
ATS SCREENING · 5 OF 5
ATS readiness
WEAK                      ← huge, serif, red (WEAK) / amber (OK) / green (STRONG)
Software may rank you below applicants with weaker experience.

✗ Key terms        3 of 10 matched
✗ Numbers          None of your experience lines has a number
◐ Hard skills      Adjectives software ignores
✓ Section headings ✓ Email ✓ Dates

🔒 Your 7 missing key terms and where to add them
```
- `atsCheck()` returns `{ level:'WEAK'|'OK'|'STRONG', score, line, checks[{label,status,detail}], topIssue, missingTerms, matched, termsTotal }`.
- **Never "PASS" or "FAIL".** We can't know a firm's ATS settings. The word is readiness, from our 6 checks.
- Failed or partial checks: one row each with `detail`. Passed checks go on one line of ticks.
- `missingTerms` are **locked** (the count is shown, never the words, on the free page).
- Remove the current "ONE CLEARER VERSION" block from this card. The line fixes live on card 1.
- Summary line and screen 3 tally: "ATS: WEAK" (or OK / STRONG; skip the tally row if STRONG).
- Rao still has to approve `ATS_TERMS` (10 per route) before launch. They're marked [RAO] in the file.

Checks: James WEAK (35), Tom WEAK, Hannah (consulting) WEAK, Amelia OK, Sophie (Big Four) OK.

## D. Make the ATS fix a named item on screen 3 ("Everything we found, fixed for you")
Rao wants the ATS fix pushed hard on the screen that sells. On screen 3, the ATS row becomes the second row (straight after the lines) and is built from `atsCheck()`, not generic text:
```
ATS readiness   WEAK  →  fixed            ← "WEAK" in the red pill, "fixed" in green
→ your {termsTotal − matched} missing key terms placed where your experience supports them
→ numbers added to {expLines − numbered} experience lines        (only if the numbers check failed)
→ skills rewritten as hard skills, adjectives cut                (only if the hard_skills check failed)
→ headings, dates and contact laid out so software reads them   (only if any of those failed)
```
- Only list sub-lines for checks that actually failed or were partial. James gets the first three.
- Never promise "STRONG" or "pass". The promise is that each listed issue gets fixed. Don't add "guaranteed".
- Keep "where your experience supports them": we don't stuff keywords the student can't back up.
- Rows on screen 3, in order: lines → ATS → applications → competencies → tests.
- On the ATS card itself (card 5), under the checks, one small link: "How we fix this →", which scrolls to screen 3 and opens on the ATS row. It isn't a new £89 ask.
- If ATS is STRONG: no ATS row on screen 3.

## E. 1:1, one secondary line on screen 3 (no new ask anywhere else)
The free result currently sells nothing 1:1. Add it to screen 3 only, **under** the £89 button and sample link, above Cydney's quote. It must look secondary (outlined, smaller), so £89 stays the main action:
```
Want a practitioner to go through it with you?
Membership + 2 sessions with a practitioner · £249 paid once
Session 1: your CV and which firms to apply to. Session 2: a mock interview for your firm.
[ Add 2 sessions · £249 ]   → /one-to-one.html?from=result&firm={firm1}&score={score}&plan=plus
```
- **Strong mode** (`mode === 'strong'`, e.g. Sophie): reword the heading to "You're close. A mock interview for {firm1} with someone who's done the job is the next step." Same £249 button. Strong students need practice more than fixes.
- Never show the £99 single session or the £3,000 coaching on the free result. £99 sits too close to £89 and splits the decision; £3,000 is a conversation, linked from /one-to-one.html only.
- Track taps on this button separately from the £89 button.
- After payment (member area), the deep assessment results page gets the 1:1 offer again, as "Book your first session". That's where most 1:1 sales should come from. Not part of this build; noted for the next brief.
