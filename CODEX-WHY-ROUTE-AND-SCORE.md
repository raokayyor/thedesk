# Codex: "Why {sector}?" page + framework overall score (2 Dec)

Pull branch `claude/assessment-test`.

**Mockup:** `design/why-route-cv-question-mock.html` (screenshot `design/why-route-cv-question.png`). Match it: dark question card, ③ as the big bold yellow block, amber gap rows, yellow highlight on anything taken from the CV. Do NOT edit `lib/cv-fault-framework.mjs` or `lib/why-firm-answer.mjs` logic. If anything looks wrong, flag it back.

## 1. Overall score: keep the number, from the framework only

Keep the overall /100, but take it from the framework, not the AI.

- `import { overallScore } from './lib/cv-fault-framework.mjs'`
- `overallScore(cvText, { route })` returns `{ score, outOf: 100, verdict: { band, headline }, parts: { experience, lines, competencies, ats }, partsMax: { experience: 25, lines: 25, competencies: 25, ats: 25 }, experience }`.
- Show `score` big on the score screen, with `verdict.band` and `verdict.headline` under it.
- Delete the AI-generated overall score completely: don't read it, show it or blend it. The AI may still write prose only.
- Under the score, four thin bars:
  - "Industry experience {parts.experience}/25"
  - "Your lines {parts.lines}/25"
  - "Competencies {parts.competencies}/25"
  - "ATS {parts.ats}/25"
- Under the experience bar, show `experience.line`, e.g. "You have relevant experience. Make every line on it count."
- Industry experience rewards WHERE the experience came from AND whether it fits the route:
  - A top-firm internship is worth 25 for its own route, about 15 for a neighbouring route and about 10 for an unrelated one. For example, a KPMG audit internship applying to IB scores 10, and Goldman applying to KPMG scores 10.
  - A Big Four M&A, deals or transaction internship counts as advisory, so it scores in full for IB.
  - When `experience.offRoute` is true, show `experience.line` in amber: "Good experience, but it isn't what investment banking screeners look for first. Your answers need to explain the switch."
- We mark hard on purpose. The scale is capped at 88. Don't round up or add a floor.

Expected live:

| CV | Route | Score |
|---|---|---|
| James | Big Four | 25 |
| Priya | Markets | 46 |
| Tom | Consulting | 58 |
| Sophie | Big Four | 76 |
| Sophie | IB | 69 |

The same CV with only the employer changed: applying to IB, Goldman 77 vs KPMG audit 63. Applying to the Big Four, KPMG 76 vs Goldman 64.

## 2. "Why {sector}?" step: reframe the page

Header block, above the answer (big, serious, dark card like the lines story):

- Kicker (small caps, muted): `THE QUESTION YOU WILL BE ASKED`
- Headline (large): `Why {route label}?`, e.g. "Why investment banking?"
- Sub (one line): `Almost every finance interview asks it, and a generic answer is one of the fastest ways to be rejected.`
- Then: `Here's yours, built from your CV ↓`

Then the answer, using `buildWhyRoute(cvText, route)` (unchanged API). It now also returns `theme`.

- Render `parts.angle`, `parts.link`, `parts.proof`, `parts.bring` as 4 numbered blocks:
  - ① What the work really is
  - ② Why it matters to you
  - ③ **Proof from your CV**
  - ④ What you'd bring
- ③ stays the big, bold block: a "FROM YOUR CV" label and the sentence large, then "Your CV line: {proofLine}" small underneath.
- Under the answer: "Scored {grade.score}/10" and the check list. The score now hinges on the CV proof (a number AND a result = full marks), so a weak line shows e.g. 6/10 with the proof row unticked. That is intended.
- Then the locked rows: "Why {Firm}? · built from your CV · Members" (as before).
- "Not sure yet" route: `unavailable`. Show the 4-part structure only, plus the "pick a route" prompt.

## 3. New tile: "The question they'll ask about your CV"

Place it straight after "Why {sector}?". Same model: it drills into the SAME CV line the Why answer uses as proof.

- `import { cvQuestion } from './lib/cv-questions.mjs'`
- `cvQuestion(cvText, route)` returns `{ question, followUp, line, proofLine, employer, theme, points[], locked: { count, label } }`.
- Kicker: `THE QUESTION THEY'LL ASK ABOUT YOUR CV`
- `question`: large, in quote style. `followUp`: small, underneath ("And how does that help you in markets?").
- "What to bring into your answer", one row per `points[]` item:
  - `from: 'cv'`: show `label`, then `text` **bold, highlighted** (a yellow marker style), then `tip` muted.
  - `from: 'gap'`: amber row, show `label` and `tip` only ("This line has no number…"). This is the upsell nudge.
  - `from: 'approved'`: show as the closing line.
- Skip the "Say I, not we" row's `text` on phone (the line is already in the question); show its tip only.
- Locked row: "🔒 {locked.label} · Members", e.g. "5 more questions from your CV". The count is the real number of other lines; never inflate it.
- `unavailable`: hide the tile.

## 4. No other changes

The new ① and ② lines are already in `lib/why-firm-answer.mjs`; nothing to copy. Run `node test/cv-fault-framework.test.mjs`, `node test/bank/run-bank.mjs --ci` and `node test/stress/run-stress.mjs --ci`. Both must pass before deploy.
