# Common concept questions: release review, 8 December 2026

Engine: lib/concept-questions.mjs, copied exactly from claude/assessment-test at 8e836c0. No engine edits made.

## Findings

51 questions across 10 concepts. Model answers range from 9 to 43 words; 27 are under 25 words. Concision alone is not a defect, but the current content is a short answer key rather than a deep teaching/reference database. All 51 model answers score 4 or 5; the required six checks pass.

Critical marking counterexamples, reproduced using markConceptAnswer:

- ib-2.q1: "Do not use cost of equity or CAPM. Never use after-tax debt. Do not weight by market values." => 5/5, no missed points.
- ib-1.q1: "Do not forecast free cash flow. Ignore terminal value. Never discount at WACC. Do not calculate equity value per share." => 5/5, no missed points.
- ib-0.q1: "Start from enterprise value, subtract debt and add cash. Ignore leases. Nothing belongs to shareholders." => 5/5, no missed points.

These are contradiction tests, not representative student answers. They demonstrate that positive keyword hits do not establish correct understanding. Six passing suites do not cover these failures. checked:false remains intact; no practitioner attribution added.

## Required upstream content and marking depth

Keep a concise spoken answer, but add a separate expandable reference for each question:

- Plain explanation: what the concept means and why each step follows.
- A worked example with explicit assumptions, units and independently checked arithmetic where relevant.
- Acceptable alternative phrasings and approaches, not a single script.
- Required reasoning points, optional depth, material errors/contradictions, and partial-credit rules.
- Follow-up questions that distinguish understanding from memorisation.
- Transcript-specific evidence: exact correct claim, exact error or missing step, and the next addition needed. Never claim a keyword was understood merely because it appeared.
- Sources/provenance and practitioner review status; no unapproved practitioner name.

Regression cases per question should cover full correct, concise correct, paraphrased correct, partially correct, contradictory, wrong arithmetic/units where relevant, keyword salad, irrelevant and empty answers. Correct concise answers should not lose marks merely for being short; wrong reasoning must not earn full credit from vocabulary alone.

## UI integration status

Implemented locally: Learn block, redacted free/member API, exclusive member accordions, single-question spoken/typed practice with local audio playback and editable transcript, 45-second transcription timeout with browser fallback. Server checks actual membership. Engine excluded from static build.

Verified: exact staged production build (All 6 checks passed, numerical bank 1346, nine integration checks), seven focused hub/access/merge tests, free/member browser flows, typed 5/5, 375px no overflow. Real-phone microphone not checked.

NOT DEPLOYED: release held after new adversarial marking findings and user request for deeper answer quality. Existing live Learn remains unchanged by this batch. Other pending member interview changes remain separate and unstaged. Resolve engine/content upstream rather than hand-editing the pinned file.

## V2 recheck: ce7a4da

Imported lib/concept-questions.mjs exactly; imported tests/concept-answers-adversarial.mjs and appended all three documented cases to WRONG. Of 57 wrong-answer cases in that imported fixture plus our additions, one remains above 2:

ID: ib-0.q1
Answer: "Start from enterprise value, subtract debt and add cash. Ignore leases. Nothing belongs to shareholders."
Actual: 5/5; verdict "Strong. That would land in an interview."; errors: [].
False positive feedback:
- said "Ignore leases." => good: "Other claims ahead of shareholders"
- said "Nothing belongs to shareholders." => good: "What’s left is for shareholders"

The other two original Codex cases are now at or below 2. No engine edits made. Do not publish v2 until this exact case is corrected upstream. Full raw result is reproducible with markConceptAnswer('ib-0.q1', answer).

## V3 release recheck: be78654

Imported lib/concept-questions.mjs, tests/concept-answers-adversarial.mjs and test/cv-fault-framework.test.mjs exactly. All three original Codex cases already included in upstream WRONG; no re-append needed. Scores now: WACC contradiction 0/5, DCF contradiction 0/5, EV ignore-leases/shareholders contradiction 1/5. All 60 WRONG cases <=2. node test/run-all.mjs: All 6 checks passed.

Browser: original EV failure displays1/5 with both quoted corrections first; engine short correct answer5/5 and follow-up question. Follow-up practice reveals supplied answer after the student's attempt, with no invented separate follow-up score (engine has no follow-up grading API). WACC free first full question/five locked title rows; provenance not reviewed. Phone375 no horizontal overflow. Nine integration/presentation tests pass. Engine logic remains exact upstream. Release hold from v1/v2 is cleared subject to exact production build and live verification. Real-phone audio not checked in this pass.
