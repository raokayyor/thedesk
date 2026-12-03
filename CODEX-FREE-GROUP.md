# Codex: free group exercise, super simple, one scenario, timed

Mock: `design/group-live-mock.png` and `design/group-live-mock.html`. Phone first: students flick through it fast, so keep every screen short.
**One scenario only:** Harbour & Co. Keep the existing group engine:
- the AI members Dominic, Sam and Priya (chair);
- `group-roles.js`;
- live transcription;
- the existing assessor feedback from `/api/assessment-centre`.

Same dark style and four-screen shape as the free interview.

## 1. The case
- Kicker "FREE GROUP EXERCISE". The title in serif.
- One line: "£40m. Pick one. Payback within 4 years."
- Three short option cards, one line each:
  - A · Buy Northern Bean: £35m · weaker brand, leases ending
  - B · 25 drive-thrus: £25m · planning uncertain for a third
  - C · Supermarket range: £15m · can be dropped at 3 months' notice
- Small: "You, Dominic, Sam and Priya (chair). 1 minute to read, 3 minutes to discuss."
- Button: "Start the clock →". Ask for **mic** permission here.
- **Remove** "Keep in mind", "Company snapshot & context" and the chair tip from this screen. Only the full version keeps them.

## 2. Read: a 1-minute timer
- "YOUR ROLE": "You're arguing for {option}." Use the role from `group-roles.js`.
- A 60-second ring countdown.
- **Locked card:** "🔒 Your opening line for this case · MEMBER", with real text **blurred** (CSS blur, `aria-hidden`, `user-select: none`). Use one fixed opening line per role for Harbour & Co, written once and checked against the case numbers.
- Button: "Start the discussion now". It starts automatically at 0:00.

## 3. Discuss: a 3-minute timer
- **At the top:** a red dot, "1:48 left", and a thin amber progress bar.
- **The chat:** AI turns and the student's live captions as bubbles: name · option, then the line. The student's bubbles are green.
- **The mic strip:** "🎙 Speaking" with a waveform while they talk.
- **A small locked row:** "🔒 When to speak, and what to say · MEMBER". It does nothing on tap during the discussion.
- **Button:** "End discussion". It ends automatically at 0:00.
- **Typing fallback:** if the mic is refused, keep the existing "type instead" input in place of the mic strip.

## 4. Assessor's mark
- Kicker "HOW AN ASSESSOR WOULD MARK YOU", then a big **N/10**.
  - Take the existing behaviour scores (0–4 each) from the current feedback.
  - N = round(total ÷ max × 10).
- **One row per existing behaviour:**
  - ✓ if it scored 3–4, ✗ if 0–2.
  - Under each ✗, one amber fix line from the existing feedback. Keep it to one short sentence.
- Member row: "🔒 Every case and role, marked · MEMBER".
- Button: "Try again" restarts at screen 2 with the same role.
- Keep the small line "The Desk's practice framework, not an employer's scorecard." at the bottom in grey.

## Desktop (from 768px)
One centred 680px dark column, same four screens.

## Funnel report
Log `group_case`, `group_read`, `group_discuss`, `group_marked`, `group_retry`, `group_lock_click`.

## Check before deploy
- A real phone (iOS Safari and Android Chrome): both timers, the AI turns, captions and the mark all work.
- Every screen fits without scrolling at 375×812, except the chat, which scrolls inside itself.
