# Codex: the paid interview, end to end (4 Dec)

This **replaces** all of today's separate interview pastes.

- Branch `claude/assessment-test`, commit 57e10cf or later. Copy `lib/`, `data/` and `api/interview-transcribe.js` exactly.
- `node test/run-all.mjs` must say "All 5 checks passed". Don't edit the engine; if something doesn't fit, tell me.
- **Mocks (build to these):** design/paid-interview-0-loading.html, paid-interview-p1-start.html, paid-interview-practice-mock.html, paid-interview-framework-phone.html, paid-interview-start-mock.html, paid-interview-live-mock.html.
- **Style:** the dark interview style (bg #151412, cream #efe7da, gold #c9a14a, EB Garamond headings, Figtree body). Phone first, then the laptop layouts in the mocks.

## 0. Routing and name

- `/interview.html?mode=member` is the paid interview. It never shows the free taster or its copy ("One question. On camera…").
  - Paid → the member start page.
  - Signed in, not paid → the start page with "Part of membership. See membership" and "Or try the free interview".
  - Not signed in → "Sign in to open your interview" (next = this URL). No silent redirect.
- Member links (My Desk, nav, emails) go to `?mode=member`; public links go to `/interview-taster.html`.
- **First name:** from the account only (`first_name`, collected at sign-up for free and paid; ask existing users once on My Desk with "What should we call you?"). `/api/value-account?view=me` returns `firstName`. It's used for "Welcome, {firstName}" on My Desk and in the interview. Never take a name from the assessment form or the CV.

## 1. "Better on a laptop" sheet (phones only, once per device)

- Show it on opening `?mode=member` on a phone (viewport under 768px) as a bottom sheet:
  - Title: "Better on a laptop"
  - Text: "You'll see your CV side by side with each question. Real mode works well on your phone too."
  - Buttons: [Email me the link] (sends this URL to their account email, then "Sent. Open it on your laptop.") and "Carry on here".
- localStorage key: `desk-laptop-hint:interview`. Track events `laptop_hint_email` and `laptop_hint_continue`.

## 2. Start page (mock: paid-interview-p1-start)

- **Copy:**
  - Kicker: "INTERVIEW · MEMBER"
  - H1: "Practise the interview they'll give you."
  - Sub: "Every question comes from your CV and your route. Marked out of 10, the way people who've done the job would mark it."
- **Firm picker** for ALL modes. The list comes from `firmList()` in `lib/firm-interview.mjs`. Default to their first target firm; "No specific firm" is allowed.
- **Three formats, all unlocked:**
  - **HireVue:** "The video round. One take per question, no follow-ups." Under it: "{n} questions · {answer} seconds each", from `hirevueSession().format`.
  - **Competency:** "Like a live interview. They follow up on your weakest point." Under it: "6 competencies · weakest first".
  - **Technical:** "Valuation, markets and accounting for {route}." The existing interview-bank.js questions.
- **Mode toggle** for Competency and Technical: **Practice** (help on screen) or **Real** (no help). HireVue is always Real.
- Button: "Start →". Footnote: "Your video stays on your device. Only your words are marked."

## 3. Loading page (mock: paid-interview-0-loading), 3 seconds or less

Four steps, each ticking after about 0.7s:

1. "Reading your CV": "{firstName} · {degree}, {uni} · {route}"
2. "Finding the lines they'll pick on": the quoted line from `cvQuestion`
3. "Putting your weakest areas first": "{label} is missing from your CV". HireVue version: "Loading {firm}'s format": "{n} questions · {s}s each".
4. "Writing your first drafts": "From your own lines, nothing made up"

At the bottom: "FROM THE TEAM" plus `tipFor('fault:no_number')`. If there's no CV on file, skip this page.

## 4. The question set and tabs

- **Competency:** `firmInterview(cvText, route, { firm, name: firstName })` returns `firm`, `firmQuestions` (Why {firm} plus up to 2 firm questions), `firmNote`, and `competencies` (6, weakest first). It also returns `whyRoute` and `cvQuestion`.
- **HireVue:** `hirevueSession(cvText, { route, firm })`.
- **Question tabs** along the top (a scrollable pill row): one per question, ✓ when answered, current one filled. Tapping a tab jumps to that question.
- Show `firm.tests` once, as "What {firm}'s interviews test" (three short lines), and `firmNote` in small grey.

## 5. Practice: getting ready (mock: practice-mock and really-phone)

In this order:

1. The question.
2. **"What this question is really asking"**: open, never collapsed. It shows `q.really.text`, with `q.really.person` (name, role, photo `/img/team/rao-240.jpg`) when present; otherwise "From the team".
3. **"Talk about this"**: their CV line (`answer.proofLine`, with where it's from).
4. Chips **S · T · A · R · + Link**. On the first question only, add the key: "STAR+: Situation, Task, Action, Result, + why it matters in this job".
5. **"Show my framework ▾"** opens the sheet (mock: framework-phone):
   - `answer.label` and `answer.frame` (S·T / A / R / + rows; [brackets] in amber), then `answer.note`.
   - Each part is tap-to-edit. "Check my framework" calls `editFramework(frame, edits, competency, { cvLine })` and shows:
     - the score out of 10
     - "Still to fill: …"
     - `toAdd` bullets
     - `cvWarning` in amber, with "Fix it in your CV review" → `/cv.html?mode=deep`
   - "Use a different example ▾" lists `exampleOptions(cvText, competency, { exclude })` (each with its fit tag) and "+ My own example (not on my CV)". Picking one calls `frameworkFor(cvText, route, competency, { line | own })`.
   - No CV line: label "How to answer this (STAR+)", show the 4-step plan.
6. Button: "Start answering".

**Laptop:** two columns. Left: question, really-asking box, camera, chips. Right: their CV with the line highlighted, plus the framework.

## 6. The interviewer asks (ElevenLabs)

- POST `q.spoken` to `/api/interview-voice` and play it. The words light up as they're spoken (mock: start-mock screen 1).
- Show "Recording starts when the question ends" and a "Skip to my answer" link.
- HireVue reads `q.question` (never a name). Real mode: voice only.

## 7. Recording

- **Practice (mock: live-mock):**
  - Small camera self-view in the corner, and a timer showing elapsed / total.
  - Chips from `liveChips(liveText, competency)`.
  - **"Your answer, as you say it"**: `tagLive(liveText, competency)` segments, each with its letter tag. `liveText` comes from the browser's live speech recognition (interim results).
  - **Prompts** when `showPrompts({ mode, attempt, toggle })` is true: `promptsFor(frame)` as 4 short lines under "YOUR PROMPTS", with a "Hide" link. They're on by default for the first attempt and off on retries.
  - **Laptop:** the framework stays visible on the right, faded.
- **Real:** big camera, timer and question only. No chips, transcript, prompts or framework.
- "Finish answer" stops the recording.

## 8. Transcription (ElevenLabs)

- POST the MediaRecorder blob (audio/webm, or audio/mp4 on iOS) to `/api/interview-transcribe`, with Content-Type set to the blob's type. The response's `text` is what we mark.
- Errors 413/415/422/429/503: show the message plus "Type your answer instead". Never block.

## 9. Finish: choose (mock: live-mock screen 2)

- "Answer done." with "A real interviewer would push on one part of that. Want to try?"
- [Take a follow-up question] (gold border) / [See my grade]. At the bottom: "Next question → {next label}".
- HireVue: no follow-up offer; go straight to the grade.

## 10. Follow-up (its own page, mock screen 3)

- Kicker "FOLLOW-UP". `f = followUp(transcript, competency)`. Show `f.question` large, and `f.because` underneath.
- Read `spokenFollowUp(f.question, firstName, i)` aloud, record and transcribe as in steps 6–8.
- Then `r = markWithFollowUp(transcript, followTranscript, competency)` and go to the grade.

## 11. Grade (basic for now; the full grade page comes next)

- With a follow-up: "First answer: {r.before}/10" and "With your follow-up: {r.after}/10", then `r.line`, then the rows from `r.rows` (✓ with the evidence quote, ✗ with the fix).
- Without: `markMemberAnswer(transcript, competency)`, same rows.
- If they used their own example and scored 7 or more: `suggestAddToCv(own, transcript, competency)` → "Add this to your CV?". On yes, `addCvLine(cvText, s.line)` (from `lib/cv-template-check.mjs`), then link to the CV review.
- Buttons: "Try again" (attempt + 1, prompts off) and "Next question".

## 12. Setup (Kayyor)

- In Vercel, set `ELEVENLABS_API_KEY` with Text to Speech AND Speech to Text permission.
- `GET /api/interview-voice` and `GET /api/interview-transcribe` should both return `{ enabled: true }`.

## Done when

- A paid test account can do Barclays Competency practice on a phone: start → loading → tabs → framework (edit it) → voice question → live tags → finish → follow-up → grade.
- The same account can do UBS HireVue: 5 questions, real mode, no follow-ups.
- Paste a phone screenshot of each step.
