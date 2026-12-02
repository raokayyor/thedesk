# Codex: "Why {sector}?" page + framework overall score (2 Dec)

Pull branch `claude/assessment-test`.

**Mockup:** `design/why-route-cv-question-mock.html` (screenshot `design/why-route-cv-question.png`). Match it: dark question card, ③ as the big bold yellow block, amber gap rows, yellow highlight on anything taken from the CV. Do NOT edit `lib/cv-fault-framework.mjs` or `lib/why-firm-answer.mjs` logic. If anything looks wrong, flag it back.

## 1. Overall score: keep the number, from the framework only

The answer to your question: **keep the overall /100**, but take it from the new framework function, not the AI.

- `import { overallScore } from './lib/cv-fault-framework.mjs'`
- `overallScore(cvText, { route })` returns `{ score, outOf: 100, verdict: { band, headline }, parts: { lines, competencies, ats }, partsMax }`.
- Show `score` on the score screen, with `verdict.band` and `verdict.headline` under it.
- Delete the AI-generated overall score completely: don't read it, show it or blend it.
- The AI may still write prose only.
- Optional, under the score: three thin bars, "Your lines {parts.lines}/40 · Competencies {parts.competencies}/30 · ATS {parts.ats}/30".
- We mark hard on purpose. The scale is capped at 88, and only strong CVs reach 75+. Don't round up or add any floor.

Expected live:

| CV | Route | Score |
|---|---|---|
| James | Big Four | 20 |
| Priya | Markets | 53 |
| Tom | Consulting | 76 |
| Sophie | IB | 85 |
| Hannah | AM | 38 |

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
