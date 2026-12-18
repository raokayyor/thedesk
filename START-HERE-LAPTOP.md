# Current release — 18 December 2026

Continue on **codex/member-desk-redesign-dec18** for current My Desk refinements. Read the newest HANDOVER.md entries. Member redesign is LIVE at https://www.thedeskfinance.co.uk/my.html : production dpl_HKc7oW3kV8iJUZeTm3xZPqJDsxi1, source d0195179615f92087623cf4798cd451da31efa6b, runtime implementation 487b376. Eight checks passed. Account-backed live dials/tabs and served assets verified. The 14 December notes below describe older flow work/recovery snapshots; keep their preservation rules, but their production SHA and starting branch are superseded by this entry.

---
# Current production — Go to my CV

Implementation 4c113c4 is LIVE and READY (larger CV pill, tighter tile spacing). Homepage Go to my CV links to /desk-section.html?view=cv; full breakdown is displayed on that CV overview beside progress/downloads and tool destinations. The earlier expandable-home design is superseded. Branch codex/free-practise-phone-dec11; engine pin unchanged. Read newest HANDOVER.md first.

# Current production — member CV homepage and overview

Implementation 977b7cd is LIVE and READY at https://www.thedeskfinance.co.uk/ . CV sidebar overview: /desk-section.html?view=cv . Branch codex/free-practise-phone-dec11; engines/data remain the approved d618e32 overlay. Homepage has one visible compact CV tile with expandable detail. Overview includes progress/downloads and the two existing tool destinations. Read newest HANDOVER.md for release verification, tests and remaining signed-in phone visual check. This supersedes older Preview-only status below.

# Current Preview — Firm guides label

Latest implementation3cbed2df is pushed and READY at https://thedesk-3dk29b75t-raokayyor.vercel.app/desk-section.html?view=practise . It includes the existing d618e32 practitioner-insights work. The non-member tile now always says Firm guides. Production unchanged. Read newest HANDOVER.md for verification/status.

# Current practitioner-insights Preview — READY

Implementation a8281b61 is pushed on codex/free-practise-phone-dec11; d618e32 engines/data. Review https://thedesk-axrgcvwlu-raokayyor.vercel.app/insights.html . API verified17total/2free notes. All8checks and full build pass. Production unchanged; browser visual/member E2E not yet verified because runner fails startup. Read newest HANDOVER.md first.

# Latest Preview batch — practitioner insights

Use codex/free-practise-phone-dec11 and d618e32 assessment-engine/data pin. Read newest HANDOVER entries for the17 approved notes, member gating, exact checks and deployment status. Preview only; keep all existing sections. Older e5106dd pins below are superseded. Browser automation currently fails to start; visual/member E2E remains unverified.

# 15 December update — Preview only

Continue codex/free-practise-phone-dec11. Read the newest HANDOVER.md status before the historical14Dec notes below. Implementation cd8fe4f is pushed and READY on Preview https://thedesk-osa5k490x-raokayyor.vercel.app/assessment.html ; production remains ce8cee9. Protected-browser real save test is still outstanding.

Latest explicit engine pin supersedes the older pins below: claude/assessment-test e5106dd, exact assessment engine/data overlay preserving current site/account/payment infrastructure as Kayyor approved. Free first fix, read-only keep lines, confirmed motivations and empty approved founder-note slots are implemented. All8checks pass. Keep all result sections. Review remaining student-tool conversion findings with Kayyor; no production promotion is authorised for this Preview batch.
# Laptop start — current handover, 14 December 2026

Continue https://github.com/raokayyor/thedesk on branch **codex/free-practise-phone-dec11**. Do not start from main or codex/sidebar-consistency.

Fresh checkout:
```powershell
git clone --branch codex/free-practise-phone-dec11 https://github.com/raokayyor/thedesk.git thedesk
cd thedesk
```
For an existing checkout, inspect local changes before switching; never overwrite them. Read AGENTS.md, this file, and the newest HANDOVER.md entries. Local servers, desktop paths and credentials do not transfer with Git.

## Live and unfinished flow

Production https://www.thedeskfinance.co.uk/ runs **ce8cee9b38084513d135a9fd35a445fa4b72e7ba**, deployment **dpl_2mDCmEPavDhKrkJa3uRQD73C8fQv**, verified READY with aliases and served assets matching. Later handover commits are documentation only.

Kayyor's latest decision: **bring back the original sections for now, then he will edit the flow**. Phone AND desktop now use the multi-page result: score → breakdown → lines → application → interview → optional CV question → competencies → ATS/tests → Home truths → optional deadlines → Unlock. Page numbers use the actual count, not a fixed three. Optional single-page report remains `?view=report`; it is not the desktop default. The desktop redesign prototype was canceled, never promoted.

Page-two freeze is fixed: score breakdown scrolls, with reachable Back/Continue and safe-area padding. Owned live phone test advanced 2/10 → 3/10; fictional full journey reached ATS, Home truths and Unlock. **There is still substantial flow/layout work to review with Kayyor. Do not redesign or compress again without his direction.**

Permanent rule: **keep every existing section unless a paste explicitly names it for removal**. Do not restore old "Your three priorities": engine "Your next three steps" replaces it. The Desk's read contains gaps and route alternatives, without duplicated strengths/next steps. Keep current pricing/scoring rules and owner-only CV access.

Relevant UI: result-free.js, result-journey.js, score-pages.js/css, result-preserved.js/css, home-truths-story.js, lines-story.js, framework-story-cards.js, route-answer-story.js, interview-story.js. Evidence: docs/verification/result-restoration-2026-12-14/ (current phone restoration screenshots; older three-screen/desktop prototypes are historical).

## Checks and exact pins

Last runtime checks: **All 8 checks passed**, bank 1346 numerical answers recalculated, 28 site checks passed. Run `node test/run-all.mjs` before runtime releases; use scripts/check-free-framework.mjs for the full gate. Do not commit regenerated test/bank/REPORT.md.

Exact upstream pins: cv-fault-framework 26da437; cv-template, line-rebuild and cv-fault-framework test d223694; data/reference-lines and remaining test/ 05617ca; internal reference-targets 089fdd1; other approved garble engines d9c461b. Never use broken 3d2478c or edit pinned engines for UI work. Preserve public/private calibration separation.

## Outstanding implementation work

- Unified "Your CV" landing, remaining student-facing Deep assessment renames, layout rebuild preview, and canonical server-side CV shared by guided fixer/list/download/member tools. Legacy sessions can be stale; handle revisions, Undo and owner test personas carefully.
- Kayyor's result videos/captions are still awaited; do not fabricate assets or show empty video cards.
- Physical iPhone Safari/Android Chrome camera/mic/recording checks remain outstanding. Kayyor approved publishing and will check phones; browser emulation is not physical-device testing.
- Membership pricing card and logo checks are live. Free Practise has uniform tiles, DCF lesson, Learning hub, free tests/crib sheet, BlackRock/UBS/EY free packs and phone bottom navigation.

## Recovery snapshots — not deployable releases

See docs/laptop-handover-2026-12-14/README.md and manifest.json. All **404** saved source/design files verified against hashes; no source drift since backup. Selectively recover into their relevant base; never overlay the whole drafts folder.

- Member calls draft: MEMBER_CALLS_ENABLED OFF; Stripe/calendar/refund/email E2E unfinished.
- Interview/transcription refinement draft: unvalidated; compare with live before applying.
- Gemini reader branch: separate divergent history; production cross-check OFF. Five-real-CV Preview validation and 71-answer review/export unfinished. Google paid tier confirmed, privacy names Google, key stays in Vercel only.
- Sidebar remote tip cb2dd40fbd2ad3c971a41d722444db8ef379d778 diverges from this release. Previous push was safely rejected; no force push. Check actual remote refs, not stale tracking refs.

No passwords, secrets, real student CVs or recordings belong in Git or handover notes. A push alone is not a deployment; verify READY, SHA, aliases and assets for runtime releases. This handover update needs no production deploy.
