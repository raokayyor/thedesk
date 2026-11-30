# Codex: free result as 6 Stories (replaces CODEX-JOURNEY3-STORIES.md)

Keep: the reveal screen, the framework wiring, the final "Everything we found, fixed for you" screen, the £89 and £249 buttons, Cydney's quote, analytics.
Mocks on branch `claude/assessment-test`: `design/interview-story-animated.html` (interview card).

## 1. Stories format
- Tapping "Show me why" on the reveal opens the stories FULL SCREEN (100svh × 100vw), starting on story 1. No peek.
- **6 stories:** `Lines · {Firm1} · Interview · Competencies · Tests · ATS` (if no firm was picked, the second label is "Applications").
- **Progress bars at the top:** 6 thin segments, filled for seen ones and the current one, with those labels under them. Tapping a label jumps to that story.
- **Navigation:**
  - tap the right third = next, left third = back
  - horizontal swipe works too
  - "Next →" stays pinned at the bottom of every story
  - the keyboard ←/→ keys work on desktop
- **No auto-advance.**
- **Every story fits 390×844 with NO inner scroll.** Cut whatever doesn't fit.
- After story 6, Next goes to the black "Everything we found, fixed for you" screen (the final story; it may scroll).
- Remove the old summary line under the swiper.
- A small ✕ top-right returns to the reveal.
- Desktop: the same stories in a centred 430px phone frame.
- Track the furthest story reached, and taps on £89, £249 and "Try the tools free".

## 2. Story 1: Lines (as now)
Reason 1 in serif, then "8 weak lines", the marked line, the pen note, and "7 more lines need work →". Nothing else.

## 3. Story 2: Why {Firm1}
- Keep "Free example · 1 of 2", the full answer, the "What makes it work" ①②③, "Why {Firm2}? 🔒" and "Write your own and we'll fix it →".
- **Fix the ending:** the last sentence names a concrete thing the student brings, from their CV. James: "I've seen the books of small retail and hospitality businesses first-hand, so I know what they need from a bank early on." ③ What you'd bring = that same thing, in under 12 words.
- Ban: "a starting point", "understand how", "as their needs change", "contributed to".

## 4. Story 3: Interview (one story: the question + the graded answer)
- Top: "From your CV:" + their weakest line in quotes (small, grey), then the question it triggers, in the serif font (as now, e.g. "In this role, what did you personally do?").
- **The video player:** the existing photo `/assets/interview-practice-person.webp` at 16:9, rounded.
  - Overlay top-left: a red recording dot + "Answering" + a timer.
  - Top-right: a small white waveform.
  - Bottom: a dark gradient with the **answer typing out as live subtitles**, word by word (~170ms per word, ~4s total).
- **The typical answer** = a first-person version of their weak line(s), built from the CV wording, e.g. "I helped the finance team with month-end and supported them with reports." It must reuse the weak line's wording (that's the point) and add nothing new.
- **When typing ends:**
  - the label changes to "Answer marked", the dot disappears and the waveform flattens
  - the faulty phrase ("helped", "responsible for"…) gets underlined red in the subtitle
- **Then fade in below the player:**
  - the pen note in Caveat (the fault's `why` from the framework)
  - "This is the answer most students give."
  - a white box, "A STRONG ANSWER DOES 3 THINGS · 🔒 yours, from your CV", with three green chips (✓ What you did · ✓ What changed · ✓ A number) and **3 blurred placeholder lines**. Never a real answer in the HTML.
  - a "↻ Replay" link
- **Tapping the player skips to the end state.** It plays once on entering the story.
- **No sound button** until there's a real recording (Rao to provide). No score or grade anywhere.
- Caption the photo nowhere as a real student. It's an illustration of practice.

## 5. Story 4: Competencies (as now, grouped)
- Order: Missing (red) first, then the heading **"Hidden in your CV"** (with the line "It's in your CV, but a screener won't see it" once, under it) and the hidden rows, then Proven (green).
- Each hidden row: the label, a short blurred bar, then "🔒 Your fix".
- Each missing row: "Not on your CV yet" + "🔒 Your fix · built from {uses}".
- End with "The question this will trigger:" + the gap question.

## 6. Story 5: Tests (numerical + commercial). Mock: `design/tests-story-mock.html`
- Kicker "TESTS · 5 OF 6".
- Heading:
  - if both tests ≥4 and total ≥9: "You'd likely get through the online tests"
  - otherwise: "Online tests: the first filter"
- Subline: "Most firms set these before anyone reads your CV." [RAO to confirm]
- **Two full-width tiles** (Numerical "Figures, percentages, data", Commercial "Business sense, valuation"). Each has:
  - the score at 44px in the band colour, "/5" in grey
  - a 5-segment meter (12px), the band label
  - "WHERE YOU LOST MARKS" + topic chips (max 2 + "+N more", or a green "None missed")
- **Bands:**
  - 0–1 red "Not there yet"
  - 2 red "Below the line"
  - 3 amber "Borderline"
  - 4 amber "Close"
  - 5 green "Strong"
- **One message** under the tiles, chosen by the lower score [RAO to approve]:
  - 0–1 "At this level the online test would likely end your application. It's very fixable with practice."
  - 2 "You'd likely fall short of the pass mark. A few weeks of regular practice moves this a long way."
  - 3 "Right on the edge. Real tests are timed, and one slip drops you below the line. Practice is what tips it."
  - 4 "Nearly there. Under time pressure, scores drop. Practise until this is safe, not lucky."
  - 5 "Strong. Real tests are longer and timed, so keep practising to hold this under pressure."
- **Dark upsell box** (not a link): "2,000+ questions, every concept explained" / "Timed tests on your weak topics, with worked answers. In your full review."
- Remove "Practice needed", "Build speed and accuracy…", "Not good enough yet." and any membership link.

## 6b. Story 6: ATS (on its own)
- Keep the gauge + big LOW/OK/STRONG.
- **Delete "Skills-evidence check only; keyword and file-layout scoring are not enabled."**
- Under the gauge: failed or partial checks only (max 3), from `atsCheck()`; if all pass, "✓ All checks passed".
- Keep "How we fix this →".

## 7. Final screen additions
- Under the £249 block, before Cydney's quote, one small link: **"Not ready yet? Try the tools free →"** → `/explore.html?from=result&id={id}`.
- Fix-screen rows stay separate: "ATS: LOW → fixed" (with its failed-check sub-lines) and "Tests 2/10 → 2,000+ questions on your weak topics".

## 8. A return bar on every free tool
On every free tool page (free interview question, 5 free test questions, sample crib sheet…), when the browser has a saved result (`desk-pending-result`), show a slim bar at the top:
`Your result: 32/100 · Get it all fixed · £89 →` → back to `/result-final-design.html?id={id}#ask`.
Dismissable. On phone, it sits above the bottom nav and never covers the content.

## Checks (screenshots at 390×844 for each story)
- James, IB, Barclays + J.P. Morgan:
  - 6 stories, none scrolls inside
  - the interview video types and marks in ~4s, tap skips
  - no grade anywhere
  - Tests: both tiles red "Not there yet", chips, the 0–1 message, the upsell box
  - ATS is story 6 with no "not enabled" text
  - the Barclays answer ends on the concrete line
- Sophie, Big Four, PwC: competencies all green; Tests and ATS show her real results.
- A free tool page opened after a result shows the return bar.
