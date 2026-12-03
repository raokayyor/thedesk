# Codex: the free interview, live on camera and marked (interview-taster)

Mock: `design/interview-live-mock.png` and `design/interview-live-mock.html`. Phone first.
Keep what already works:
- The live transcription (`interview-teaser-transcript.js`, `/api/interview-transcribe`).
- Rule-based marking: **no AI marking**. It now uses `markAnswer` from the new `lib/competency-rubric.mjs`, which replaces `scoreTeamworkAnswer` for this page.

Pull `claude/assessment-test` and copy `lib/free-interview.mjs`, `lib/competency-rubric.mjs`, `lib/competency-answer.mjs` and `lib/cv-fault-framework.mjs` exactly. Don't edit the framework.

## The question: a HireVue competency question
- Call `freeInterviewQuestion(cvText, route)` from `lib/free-interview.mjs`. **With or without a CV, it's always a standard competency question,** exactly as banks ask it.
  - **One question for everyone: teamwork** ("Tell me about a time you worked in a team. What was your part?").
  - **With a CV:** it adds `why` when teamwork is weak or missing on their CV (e.g. "Teamwork is weak on your CV."), and `locked.answer` when we can build their answer from a teamwork line.
  - **No CV:** no `why`, and `locked.plan` (generic steps).
- **Marking:** `markAnswer(transcript, 'teamwork')`, out of 10.

## Four screens, all dark (same style as the free result)
1. **Ready**
   - Kicker "FREE INTERVIEW". Headline "One question. On camera. Marked."
   - "30 seconds to think, then up to 2 minutes to answer. Just like a bank's video interview."
   - Small: "Your video stays on your phone. Only your words are used to mark it."
   - Button: "Start my interview →".
   - **Under the text, three format chips:**
     - **HireVue** (selected, light): "Free".
     - **Competency** and **Technical**: greyed, "🔒 Member", **not clickable** (`aria-disabled`, no tap action, no link).
   - Ask for **camera and mic** permission here.
2. **Think**
   - Kicker "HIREVUE · QUESTION 1 OF 1". The question in serif.
   - If there's a `why`, show it as one amber line under the question.
   - A 30-second ring countdown.
   - Under it, a **locked card**, blurred (CSS blur, plus `aria-hidden` and `user-select: none`):
     - If `locked.builtFromCv`: "🔒 Your answer, built from your CV · MEMBER", containing `locked.answer`.
     - Otherwise: "🔒 How to answer it · MEMBER", containing the `locked.plan` steps.
     - The text is real but never readable.
     - Tapping it opens the membership page in a new tab.
   - Button: "Start answering now" (skips the countdown). It starts recording automatically at 0:00.
3. **Answer on camera**
   - Front camera full screen (mirrored), the question across the top, "● 1:12 / 2:00", live captions at the bottom.
   - A small locked pill above the captions, with the same wording as the locked card ("Your answer from your CV" or "How to answer it") and MEMBER. It does nothing on tap while recording.
   - Button: "I'm done". It stops automatically at 2:00.
   - Record the video **locally only**: a MediaRecorder blob kept in memory for playback. **Never upload the video.** Only the transcript goes to the server, as now.
4. **Your mark** (the matrix)
   - Kicker "TEAMWORK · YOUR MARK". The big "N/10" from `markAnswer(...).score`: amber under 7, green 7+.
   - **One row per entry in `rows`:**
     - ✓ or ✗, then the label.
     - The points on the right (`score/max`, e.g. "2/2" in white, "0/2" in red).
     - Under each ✗, its `fix` in amber.
   - Use the labels and fixes exactly as the engine returns them. Don't reword.
   - "▶ Watch yourself back" plays the local recording.
   - The member row: "🔒 Every question for your firms, on camera · MEMBER".
   - At the bottom, small and grey: `markAnswer(...).note` ("How we mark it: The Desk's practice framework… Not HireVue's or any employer's own scoring.").
   - Button: "Try again" goes back to screen 2 with the same question.

## Remove
- The illustrative "3/10 answer most students give" block, and "Type my answer". Spoken only now.
- If the camera is refused or unavailable, fall back to **audio only**: same screens, with a dark panel instead of the camera.

## Desktop (from 768px)
- One centred column, 680px wide, on dark.
- The camera view is 16:9 instead of full screen, with the question above it.
- Same four screens.

## Funnel report
Log `interview_ready`, `interview_think`, `interview_record`, `interview_marked`, `interview_retry`, `interview_lock_click`.

## Check before deploy
- A real phone (iOS Safari and Android Chrome): camera, mic, captions, a mark, and playback all work.
- Turn off wifi after recording: the video still plays back, which proves it never left the phone.
- Aarav (s30): the teamwork question, "Teamwork is weak on your CV.", and his own answer blurred.
- The generic ChatGPT teamwork answer ("I thrive in collaborative environments…") scores 3 or less.
- Ibrahim (s28): the teamwork question, "Teamwork is missing from your CV.", and "How to answer it" blurred.
- No CV: the teamwork question, no `why` line, and "How to answer it".
- The Competency and Technical chips can't be tapped.
