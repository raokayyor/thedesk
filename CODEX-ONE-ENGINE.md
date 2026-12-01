## ONE ENGINE: the free result shows only what lib/cv-fault-framework.mjs decides

Why: the live result mixes three engines (AI prompt in api/analyse-mot.js, assessAtsReadiness, and the framework), so the same CV gets different, contradictory verdicts. From now on the framework is the single source of truth for every judgement shown to a student. Pull the latest lib/cv-fault-framework.mjs, lib/why-firm-answer.mjs and the whole test/ folder (including test/bank/) from branch claude/assessment-test. Do not edit framework logic; if something needs changing, flag it back.

### 1. What comes from the framework (and nothing else)
- Lines story: runFramework(cv, {route, firms}) → markedCount, hurtingCount, sharpenCount, lineGroups (label, count, worst), teaserLine (text, why, label, tier). Use these exactly for the "{n} of your lines…" screen. Never send `_all` or any flagged line text except teaserLine to the client.
- Competencies story: competencyCheck(cv) → rows (status shown / weak / missing, evidence, where). Show "missing" only when status is missing. Do NOT use the AI prompt's competency scores for anything the student sees.
- ATS story: atsCheck(cv, {route}) → level (WEAK / OK / STRONG), checks, missingTerms. Display WEAK as "LOW", OK as "MEDIUM", STRONG as "HIGH". Remove assessAtsReadiness from the free result.
- Why {Firm} proof line: buildWhyFirm / pickProof from lib/why-firm-answer.mjs.
- Score headline: must use the framework's mode (weak / strong) so the verdict and the line counts can't contradict.

### 2. What the AI prompt (api/analyse-mot.js) may still do
- Write prose only (e.g. deskSummary) from the framework's findings, passed in as fixed facts. It must not decide or change which lines are weak, tiers, counts, competency status or ATS level. Remove its competency scores from the free result payload.

### 3. Teaser fix questions
- Build from the teaser's role label, not a verb from the line: "What did you personally do as {role} at {employer}?", "Who relied on it?", "What changed because you did it?".

### 4. Checks that must pass before every deploy (add to CI)
- node test/cv-fault-framework.test.mjs → all pass.
- node test/bank/run-bank.mjs --ci → exits 0 (50 labelled CVs, 400 CVs × 4 layouts, 535 "better CV must score better" checks, ordering weak < mid < strong).
- node test/bank/run-heldout.mjs → 100% on lines and competencies.
- On the live site, submit the same CV twice → identical counts, tiers, competencies and ATS.
- Live must match these fixture results:
  - pdf-james (IB): hurting 6 / sharpen 2 · ATS LOW · competencies 0/6
  - cv-priya-markets (Markets): hurting 3 / sharpen 5 · ATS MEDIUM · competencies 4/6
  - cv-tom-consulting (Consulting): hurting 1 / sharpen 1 · ATS MEDIUM · competencies 6/6
  - pdf-sophie (Big Four): strong mode · hurting 0 · ATS HIGH · competencies 6/6
