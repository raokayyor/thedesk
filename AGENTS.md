# Working on The Desk

Read `HANDOVER.md` before starting work. Fetch `origin/codex/sidebar-consistency`, inspect the working tree and compare local/remote history before updating the checkout. Preserve uncommitted work; resolve divergence safely. Never force-push or commit secrets.

User standing instruction (1 Dec): deploy completed website batches automatically after checks; do not wait for another "push it live" request. Verify production READY, intended SHA and served assets before telling the user it is live. Fix failing checks before promotion and report the specific delay.

Read the relevant `CODEX-*.md` guidance, particularly `CODEX-ALL-24NOV.md`. Preserve the existing sidebar unless the user explicitly requests changes. Run this user's work on their local computer, not a cloud workspace.

After each completed batch:
1. Run relevant checks and review the diff.
2. Update root `HANDOVER.md` with changes and reasons, branch/latest implementation commit, checks/results, pushed versus deployed status and URLs, outstanding work/issues/next step, and new user decisions.
3. Commit the batch and handover, then push to `origin/codex/sidebar-consistency` without force.
4. Verify the push and report the final commit SHA. If deployment is requested, verify the intended deployment is READY and serves the intended revision before calling it live. A successful push is not deployment confirmation.

The handover's latest implementation commit may precede its documentation commit. Do not try to put a commit's own SHA inside itself; report the final batch SHA after pushing and use Git history to identify the handover revision.

CV fault findings must come from lib/cv-fault-framework.mjs (CODEX-CV-FRAMEWORK.md), across free summary, full free assessment and member report. AI writes fixes, not independent fault lists. Use the fixed framework reason sentences, including strong-CV fallbacks; never add preparation-question labels and run test/cv-fault-framework.test.mjs plus integration checks after changes.

## Permanent CV output rules (Kayyor, 14 Dec)

Before any deployment run `node test/run-all.mjs`; require the literal `All 8 checks passed`, including OUTPUT SWEEP. No deployment on failure; send the output, never edit pinned engines to make it pass. Roles/employers must use `displayRole({org,title})` from `lib/garble-guard.mjs`. Every generated student-facing CV string goes through `safe(text, fallback)` before rendering. Use shared `cv-output-guard.mjs` / `server/cv-output-guard.mjs`; plain fallbacks only. Log fallback metadata `{page, check, cvId}` to the admin-only output checks table, never rejected text, CV content or secrets. Read `CODEX-GARBLE-GUARD.md`. Engines remain exact pinned upstream copies; fix UI/server adapters, not engines. New generated drafts/interview sets must be built from the current engine after deploy; preserve student edits.

## Section preservation (Kayyor, 14 Dec)

Keep every existing section unless a user paste explicitly names it for removal. Before result/desk/report restructuring, compare the existing section inventory and preserve every retained block. nextSteps replaces Your three priorities; never render both. Home truths belongs on free result screen 3 above Unlock. Full report order: score/tone, profile warnings, three strengths, lines, nextSteps, Desk read (gaps and route alternatives only), target firms, application, interview, CV questions, competency, screening, home truths, Unlock. Do not duplicate strengths or next steps inside Desk read.
