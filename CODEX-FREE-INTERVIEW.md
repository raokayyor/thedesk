# Codex: the free interview, live on camera and marked (interview-taster)

Mock: `design/interview-live-mock.png` and `design/interview-live-mock.html`. Phone first.
Keep what already works:
- The live transcription (`interview-teaser-transcript.js`, `/api/interview-transcribe`).
- The marking (`scoreTeamworkAnswer` in `lib/interview-taster-rubric.mjs`): rule-based, out of 10, six rows. **No AI marking.**

Pull `claude/assessment-test` and copy `lib/cv-questions.mjs` exactly. Don't edit the framework.

## The question
- **If `/api/interview-context` returns their CV:** use `cvQuestion(cv, route).ask` (the same question as their free assessment) and show "Question 1 of 1 · from your CV".
- **If there's no CV:** use the current `FREE_INTERVIEW_QUESTION` ("Tell me about a time you worked in a team.").
- **Marking:** use `scoreTeamworkAnswer` for both. Its six rows are general (role, situation, action, result, reflection, concise).

## Four screens, all dark (same style as the free result)
1. **Ready**
   - Kicker "FREE INTERVIEW". Headline "One question. On camera. Marked."
   - "30 seconds to think, then up to 2 minutes to answer. Just like a bank's video interview."
   - Small: "Your video stays on your phone. Only your words are used to mark it."
   - Button: "Start my interview →".
   - Ask for **camera and mic** permission here.
2. **Think**
   - The question in serif, with a 30-second ring countdown.
   - Under it, a **locked card**: "🔒 Your answer, built from your CV · MEMBER".
     - The card contains the real `cvQuestion(...).plan` text, **blurred** (CSS blur, plus `aria-hidden` and `user-select: none`). It's never readable, but it's genuinely there.
     - No CV: blur the generic plan steps (scene, what you did, result, link to the job) instead.
     - Tapping it opens the membership page in a new tab, so the interview isn't lost.
   - Button: "Start answering now" (skips the countdown). It starts recording automatically at 0:00.
3. **Answer on camera**
   - Front camera full screen (mirrored), the question across the top, "● 1:12 / 2:00", live captions at the bottom.
   - A small locked pill above the captions: "🔒 Your answer from your CV · MEMBER". It does nothing on tap while recording.
   - Button: "I'm done". It stops automatically at 2:00.
   - Record the video **locally only**: a MediaRecorder blob kept in memory for playback. **Never upload the video.** Only the transcript goes to the server, as now.
4. **Your mark**
   - The big score "N/10" (amber under 7, green 7+), then the six rows from the rubric: ✓ or ✗.
   - Under each ✗, one amber fix line:
     - Role: "Say what you were responsible for."
     - Situation: "Name where and when it happened."
     - Action: "Say what you did yourself, with 'I'."
     - Result: "Say what changed because of you."
     - Reflection: "One line on what you'd do next time."
     - Concise: "Cut the filler words."
   - "▶ Watch yourself back" plays the local recording.
   - The member row: "🔒 Every question for your firms, on camera · MEMBER".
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
- With Ibrahim's CV: the question is "Talk me through the £4,000…" and the blurred plan is his.
- With no CV: the teamwork question.
