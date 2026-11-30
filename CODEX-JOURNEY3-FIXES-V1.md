# Codex: journey 3, fixes after the first live run (30 Nov, 12:10)

Build `result-free.js?v=20261130-live-journey3`. Tested on phone: James PDF text, IB, Barclays + J.P. Morgan.
Keep: the reveal, the framework wiring, the swipe, the summary line under it, and the ATS "one clearer version" idea.

## 1. Screen 3 must sell the fix, not the membership (biggest issue)
Right now the last screen is a feature brochure ("Every tool for your next stage") with "Explore full membership →". That breaks the fear → fix link right at the moment of paying.
- Top of the screen: "Everything we found, fixed for you." Then a tally from THIS result, one row per card that was red:
  - 8 weak lines → rewritten with your own facts
  - 'Why Barclays?' not ready → answers drafted for Barclays and J.P. Morgan
  - 1 interview question your CV will trigger → your answer built and practised
  - Tests 2/10 → 2,000+ questions on your weak topics
  - ATS needs work → every ATS issue fixed
- Button: **Get it all fixed · £89**. It goes straight to checkout (`/api/start-checkout`), not to a membership page. Under it: "For the year. One payment, no auto-renewal." Then "See a sample fixed report first".
- Then Cydney's quote (unchanged).
- Move the feature list ("Assessment centre + crib sheet", "People behind your preparation" and so on) under a small "What else is included ↓" toggle below the quote.

## 2. Applications card: build the rewrite from CODEX-FREE-JOURNEY-3-SCREENS.md §3b
Right now it shows a Barclays fact, then James's three weakest lines ("Helped with bookkeeping…", "Did data entry…", "Shadowed…") under "Answered from your CV", then "Add your personal link". Problems:
- Card 1 tells him those lines are costing him. Card 2 then offers them as his answer.
- "Add your personal link" is homework, not an answer.
- The bottom of the card (the "What they're really asking" box) is cut off.

Build §3b as written:
- a textarea for their own "Why Barclays?", the **Fix my answer** button and "No idea what to say? Build it from my CV"
- then theirs (struck through) above the rewritten answer, in full, ≤ 90 words
- `api/why-firm-rewrite.js` with the validator
- never list raw CV lines as the answer
- the card scrolls inside itself if it's taller than the screen; nothing gets clipped

## 3. Count matches the cards
The H2 says "4 things holding you back" but there are 5 cards ("1 OF 5"). Make N = the number of red cards, and "{i} OF {N}" match it. Interview counts as one of them.

## 4. Bring reason 1 back
The 3 reasons are no longer anywhere on the page. The reveal says "3 reasons to work on before you apply" and they never appear. Put reason 1 (`reasons[0].text`, e.g. "Your internship reads like a list of chores. Nothing shows you achieved anything.") at the top of card 1, above "8 weak lines", in the serif font. Show reasons 2 and 3 as one blurred line: "+2 more reasons in your full review".

## 5. One ask, not five
Remove the in-card links "Practise interviews with membership →", "Get test-ready with membership →" and the "Membership includes…" line. Every card's only action is Next; the only ask is on screen 3.

## 6. The Kayyor tip on card 1 must fit the line
"…how many you sold, how much you handled or how long you worked" doesn't fit a bookkeeping line. Either:
- use a tip keyed to the line's fault (`duty_not_achievement` → "Say what you did and what changed because of it. 'Helped with' tells a screener nothing."), or
- drop the tip on card 1. The pen note already says it.
Tips are Rao's words: use the approved ones from the knowledge file and match them to the fault id. Don't generate them.

## 7. Firms are still pre-selected from the last run
Opening `assessment.html` pre-ticked Barclays + J.P. Morgan from my previous run.
- A fresh assessment starts with no firms ticked.
- "Start again" clears `desk-assessment-targets-v1` and `desk-free-assessment-v2.targetFirm`.
- The result reads only the firms submitted with this run.

## 8. Tests card: name the topics
"Build speed and accuracy with figures…" is generic. Show the topics they got wrong, from their answers (e.g. "Percentage change · Enterprise value · Margins"). That's what makes "1/5" personal.

## 9. ATS card: a better "clearer version"
"Excel: data entry for client accounts" turns the chore into the skill. Pick the CV line that names the skill and has the strongest verb. If no line backs the skill, say "Add one thing you built in Excel" rather than rewriting a weak line.

## Checks (screenshot each at 390px)
- James, IB, Barclays + JPM:
  - card count matches the H2
  - reason 1 is on card 1
  - the applications card shows the textarea → before/after, nothing clipped
  - screen 3 shows the tally + "Get it all fixed · £89" going to checkout
- A fresh `assessment.html` after a previous run: no firms ticked.
- Sophie (Big Four, PwC): strong mode, fewer red cards, the screen 3 tally only lists her red cards.
