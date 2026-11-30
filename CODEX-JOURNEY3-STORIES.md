# Codex: free result = Stories format + 4 fixes (30 Nov, 13:40)

Build `result-free.js?v=20261130-v2-final`. Keep the reveal, the card content, the final "Everything we found, fixed" screen, the £89 and £249 buttons, and Cydney's quote.

## 1. Stories format (replaces the peek swiper)
Like Instagram Stories, not Reels.
- After "Show me why", the cards open full screen (100svh, 100vw). No peek of the next card.
- **Progress bars at the top:** one thin segment per card (6), filled for seen ones and the current one. Under them, small labels: `Lines · Barclays · Interview · Competencies · Tests · ATS` (the firm name = first picked firm). Tapping a label jumps to that card.
- **Navigation:**
  - tap the right third = next, left third = back
  - horizontal swipe works too
  - keep the **Next →** button pinned at the bottom of every card
  - the keyboard ←/→ keys work on desktop
- **No auto-advance.** It waits for a tap.
- **Every card must fit one phone screen (390×844) with no inner scroll.** If something doesn't fit, cut it (that's the point).
- After card 6, Next goes to the black "Everything we found, fixed for you" screen as the final story. That screen may scroll.
- Remove the summary line under the swiper ("8 weak lines · Why Barclays? · …"); the labelled progress bar replaces it.
- A small ✕ top-right closes the stories and returns to the reveal.
- Desktop: the same stories in a centred 430px-wide phone-shaped frame.
- Keep tracking the furthest card reached and taps on £89 and £249.

## 2. ATS card: remove the "not enabled" line
- Delete "Skills-evidence check only; keyword and file-layout scoring are not enabled." It tells the student the verdict is half-built.
- When Rao approves `ATS_TERMS`, switch on all 6 checks from `atsCheck()` and list each failed check under the gauge.
- Until then, show the checks you do run, with no disclaimer.

## 3. Why-firm answer: end on something concrete
The current ending is too weak:
- "I'd like to understand how banking advice and finance support companies like these as their needs change."
- "③ What you'd bring: A starting point in working with business accounts."

Rules:
- The last sentence names a concrete thing the student brings, from their CV. James: "I've seen the books of small retail and hospitality businesses first-hand, so I know what they need from a bank early on."
- "③ What you'd bring" = that same concrete thing, in under 12 words.
- Ban: "a starting point", "understand how", "as their needs change", "contributed to".

## 4. Keep the Interview card (6 cards); Rao wants it
- Cards: Lines · {Firm1} · Interview · Competencies · Tests · ATS. Progress bar = 6 segments with those labels.
- No duplicate questions:
  - the Interview card keeps the question about their CV line ("What were you responsible for at Patel & Co…")
  - the Competencies card keeps the gap question ("Tell me about a time you led something…")
- The Interview card must fit one screen too: the question, the "What practice looks like" preview (no score) and one line. Nothing else.

## 5. Competencies: say "hidden" once
- Group the rows: **Missing** (red) first, then a heading **Hidden in your CV** with the hidden rows under it, then **Proven** (green).
- Remove the repeated "It's in your CV, but a screener won't see it" from each row. Put it once, under the "Hidden in your CV" heading.
- Each hidden row: the label, a short blurred bar, then "🔒 Your fix".

## Checks (screenshots at 390×844)
- James:
  - 6 stories, each fitting the screen with no inner scroll
  - tap right advances, tap left goes back, the labels jump to cards
  - no "not enabled" text
  - the Barclays answer ends on the concrete line
  - competencies grouped, no repeated sentence
  - after card 6 comes the black fix screen
- Sophie: the competencies story is all green; the ATS story shows her real level.
