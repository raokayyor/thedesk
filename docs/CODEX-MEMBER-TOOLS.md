# Codex: make the £89 member tools work (interview, assessment centre, CV deep review, beta)

Rules (same as always):
- Copy every file under `lib/` from branch `claude/assessment-test` exactly. Do not edit the engine. If something doesn't fit, tell me; don't change the lib.
- After copying, `node test/run-all.mjs` must say **All 5 checks passed**.
- Members only means a paid account. Use the same paid check that `api/assessment-centre.js` already uses (`paid`), and return 402 with `upgrade: true` for non-members.
- Free users keep exactly what they have today: the one HireVue teamwork question, the 3-minute group taster and the free CV assessment.

New / changed lib files to copy: `lib/member-interview.mjs` (new), `lib/competency-rubric.mjs` (now six matrices), `lib/deep-review.mjs` (new), `lib/cv-rewrite.mjs` (new).

---

## 0. Fix member routing first

Right now a paid member who taps Interview lands on `/interview-start.html` (the free taster), and Case study, Inbox and CV land on generic "Trial / Your practice" shells.

- My Desk tiles and the AC hub: if `member`, link to the member pages below; if not, keep the free tasters.
  - Interview → `/interview.html?mode=member`
  - Group exercise → `/group-exercise.html`
  - Case study → `/case-study.html`
  - Inbox → `/inbox-exercise.html`
  - CV → `/cv.html?mode=deep`
- Remove the generic trial shell (`free-try.js` "Your practice" / "Trial") from `case-study.html`, `inbox-exercise.html` and `cv.html` for members. Non-members see a one-line lock: "Part of membership. See membership" → `/signup.html?plan=member`.

---

## 1. Interview (members)

Engine: `memberInterview(cvText, route)` from `lib/member-interview.mjs`. Server-side only; needs the member's saved CV text and route from their free assessment. If they have no CV, call it with `''` and you get plans only (nothing invented).

It returns:
```
{ competencies: [ x6, weakest first ] , whyRoute, cvQuestion, technical: { source: 'interview-bank.js', route }, note }
competency = { competency, label, question, status: 'missing'|'weak'|'shown', why,
               answer: { builtFromCv: true, text, complete, proofLine, toAdd: [..] } | { builtFromCv: false, plan: [4 steps] },
               matrix: [ { label, max } x6 ] }   // always sums to 10
```

Screen (phone first, lean: one question per screen):
- **List screen:** "Your interview set". Rows: the 6 competencies in the order given, with a small status dot (red = missing, amber = weak, green = shown), then "Why {route}?", then "The question they'll ask about your CV", then "Technical". Nothing else on the screen.
- **Question screen:**
  - The question (big).
  - The `why` line in amber.
  - Record button: same HireVue recorder as the free tool, 30s prep and 2 min answer, with camera.
  - Below that, a collapsed **"Your answer, built from your CV"**.
    - If `builtFromCv`: show `text`, then **"To make it a 10, add:"** with the `toAdd` items as bullets. Never show a score on our built answer; it's a starting draft.
    - Otherwise: show the 4-step `plan`.
- **After they answer:**
  - Mark the transcript with `markMemberAnswer(transcript, competency)`. It returns `{ score, outOf: 10, rows: [{label, score, max, evidence, fix}], note }`.
  - Show the same matrix screen as the free tool: score, then one row per matrix line. A tick shows the sentence that earned it (`evidence`); a cross shows the `fix`.
  - Put `note` in small grey text.
  - Buttons: "Try again" and "Next question".
- **Why {route}:** show `whyRoute.question`; collapsed answer = `whyRoute.answer`. Same recorder. For marking, use the existing why-route grader you already have.
- **CV question:** show `cvQuestion.question`, then `followUp` as the follow-up, then `points` as "Have ready:" chips.
- **Technical:** use the existing `interview-bank.js` questions for their route, unchanged.

Keep the existing per-day limits (`PAID_PER_DAY`).

---

## 2. Assessment centre (members)

The real tools already exist in this repo and are wired to `api/assessment-centre.js`. They were replaced on the live site by trial shells. Restore them:
- `group-exercise.html`: all 3 scenarios (Harbour & Co, Mendip Foods, Kestrel Bank), any role, full length, voice if configured, full behaviour feedback.
- `case-study.html`: Fenwick Tools and Atlas Gyms. Read the pack, write up, present on camera, 2 panel questions, marked against `CASE_RUBRIC` with the model answer.
- `inbox-exercise.html`: 15 emails, sort into Now / Today / This week / Pass on / No action, spot the error in the P&L, write two replies, then marked (`scoreInbox` plus replies).
- Crib sheet (`ac-crib.html`) and firm briefs: unchanged.

Take these four pages and `api/assessment-centre.js` from branch `claude/assessment-test` as they are. Only change the nav/header to match the current site.

Free users: the 3-minute group taster stays as it is (CODEX-FREE-GROUP). On the AC hub, the other three show the one-line lock.

---

## 3. CV deep review (members): BETA

What it is: we re-run their assessment, ask targeted questions on each weak line, rewrite the line **only from their words**, and keep a rewrite only if the engine marks it better. The score can never go down. Then they download a clean CV.

Engine (`lib/deep-review.mjs`), server-side:
1. `deepReview(cvText, { route })` returns `{ beta: true, score, parts, lines: [ { id, text, tier, section, role, why, faults, questions: [ { key: 'did'|'who'|'changed', ask, because, fault } ] } ] }`. There are 1–3 questions per line, and each one comes from a fault on that line.
2. `applyAnswers(cvText, answers, { route })`, where `answers = { [lineId]: { did, who, changed } }` (blank = skipped). Returns `{ cv, results: [ { id, before, after, display, kept, tierBefore, tierAfter, gaps, reason } ], scoreBefore, scoreAfter, partsBefore, partsAfter }`. `after` is the clean line that goes into the CV. `display` is the same line with any missing part in [brackets], for the screen only.
3. `exportCv(cv)` returns `{ name, contact: { phone: '[Your phone]', location: '[Your town]' }, sections: [ { title, items: [ { heading, lines } ] } ], note }`.

Flow (phone first, one line per screen):
1. **Start:**
   - Show their current score (from `deepReview.score`).
   - Add a **BETA** badge: small, grey outline, top right.
   - One line: "We'll ask a few questions about each line, then rewrite it using only your answers."
   - Button: "Start".
2. **Per line:**
   - Their line in a grey box, plus the `why` line.
   - Then each question: `ask` in bold and `because` in small grey under it (that's what makes the questions defensible).
   - One short text box per question, with a "Skip" link and a "Next line" button.
   - Lines go in the order given (worst first). Show progress as "Line 3 of 8".
3. **Results:** call `applyAnswers` once with all the answers.
   - At the top: **{scoreBefore} → {scoreAfter}**, big.
   - Then one card per line:
     - `kept`: Before (`before`, struck through, grey) → After (`display`, black, with any [bracket] in amber), plus a tier chip ("hurting → ready"). The download uses `after`, which has no brackets.
     - Not kept: "We kept your original. {reason}" and a "Try again" link back to that line's questions.
   - On every card, a small **"This isn't right"** link. It opens one text box and saves `{ lineId, before, after, comment, userId, ts }` to a `deep_review_feedback` table (beta feedback). No other storage.
4. **Download:** buttons "Download Word (.docx)" and "Download PDF".
   - Build from `exportCv(result.cv)`: one page, ATS-friendly, single column, no tables, no icons, no photos.
   - Name at the top, then contact with the placeholders `[Your phone]` and `[Your town]` exactly as given. We never store or fill a phone number or address.
   - Sections in the order given. Show the `note` under the buttons.

Rules:
- Never call an AI to rewrite lines here. The engine does the rewrite, and the validator rejects any new word or number the student didn't give us. If you add AI polish later, it must go through `validateRewrite` and the "kept only if better" check, or not at all.
- Don't store the CV text unless they opted in (the opt-in is still parked). The answers live in the session only, apart from the beta feedback above.
- Beta wording, under the results: "This is in beta. If a line looks wrong, tap 'This isn't right' and we'll fix it."

---

## Done when

- A paid account sees the member Interview, Group, Case, Inbox and CV deep review; a free account sees the tasters plus one-line locks.
- `node test/run-all.mjs` → All 5 checks passed.
- Paste one phone screenshot each of: the interview list, an interview result matrix, the inbox result, and the deep review results (before → after).
