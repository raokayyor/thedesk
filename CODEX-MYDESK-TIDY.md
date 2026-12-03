# Codex: retire Explore, tidy the top of My Desk, fix the briefing tile (phone first)

UI only. Phone first (375px). Don't redesign desktop now, but make sure nothing breaks there.

## 1. Retire the Explore page
- The home page (`/`) is the only public landing page.
- **Move** the "Try the tools" strip from `my.html?explore=1` onto the home page, directly below "Check my CV free →":
  - Heading "Try the tools free", small note "on a sample CV".
  - Same tool cards and trial links. Keep the horizontal swipe.
- **My Desk when logged out** (bottom tab bar): go to `/#tools`.
- **My Desk when logged in, or after the free assessment:** their own dashboard, as now.
- **Redirect** `my.html?explore=1` to `/#tools`, and update every link that points to it.
- **Seminar mentions:** use the same seminars data as the What's next Ask Me Anything card. Remove the hard-coded "every fortnight" and "Fri 4 Dec" text.
- **Deadline empty states:** never show "No confirmed upcoming deadlines right now". Use the What's next fallback, or hide the block.

## 2. Top of My Desk
- Change the small kicker above "Morning, {name}." from **"YOUR CV CHECK"** to **"FREE TRIAL"**.
  - Show it only for free users. Members see no kicker, or "MEMBER".
- **Remove** the "Explore membership →" button under the greeting. The "Unlock full membership · £89 for the year" bar at the bottom stays.
- **The first card depends on whether they've done the assessment:**
  - **Done:** as now. "YOUR FREE ASSESSMENT", the score (e.g. 41/100), "View my result →".
  - **Not done:** the same card, but:
    - Kicker "FREE ASSESSMENT · 10 MINS".
    - Headline "Find out why you'd be rejected."
    - A dark button "Start my free assessment →", which goes to `/assessment-start.html`.
    - Show no score, no "0/100" and no empty state.
    - **Directly under it,** move the "What a strong answer looks like" card here from the Explore page, unchanged: the sample question, the weak "40/100" answer, and "See it fixed ↓".
    - Label it small: "Example · from a sample CV".
    - **Hide this card as soon as they've done the assessment.** From then on they see their own answers, not a sample.

## 3. Morning briefing tile (mock: `design/briefing-tile-mock.png`)
Make it a normal light card, the same style as every other My Desk card. Remove the dark box and the coral date chip.
- **Kicker row:** "MORNING BRIEFING" (same kicker style as the other cards) on the left, the date (e.g. "3 Dec") small and grey on the right.
- **Headline:** today's story, in serif, about 22px.
- **One line:** "What happened, and how to use it in your interview."
- **Button:** dark, "Read today's briefing →". It goes to the same briefing link as now.
- If there's no briefing today, show yesterday's with its date, or hide the card. Never show an empty tile.

## Check at 375×812
- Logged out: My Desk goes to the home page's tools strip.
- Logged in as a free user:
  - The kicker says "FREE TRIAL".
  - There's no "Explore membership" button.
  - The briefing tile matches the mock.
- Logged in, but no assessment done: the first card says "Start my free assessment →", with the "What a strong answer looks like" example under it.
- Logged in, assessment done: no example card.
