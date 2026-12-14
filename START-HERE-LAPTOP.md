# 14 Dec — corrected 05617ca + treatment-specific free video (final release candidate)

User superseded the in-flight engine update. Deployment dpl_CZgRsZEDqw618R3QUFWWSzdCKkNj (5afedc39ecadfcb4ca88508c00e97106ed3f86e4) was explicitly canceled while BUILDING, before promotion. No re-score writes were made from it. Production verification follows in the next entry.

Final pins: lib/cv-fault-framework.mjs, data/reference-lines.mjs and complete test/ EXACT 05617ca, never 3d2478c. lib/reference-targets.mjs stays exact 089fdd1 and internal. Other garble engines stay d9c461b and line-rebuild 1d2a1f6. All 8 checks passed on 05617ca; 1346 numerical answers; public projection and browser compilation tests passed.

Free result video is prepared but intentionally invisible until Kayyor provides the real files/captions. Config data/kayyor-result-video.mjs selects video_fix.mp4 or video_sharpen.mp4 only from engine treatment. Shared title: “Rejected with no feedback? Here's what they're looking for · 45 sec”; fix caption “A job title tells them where you were.”; sharpen “Nobody rewards what you attended.”. Under score/headline, same card on free My Desk. Tap only, no autoplay; VTT captions default on or verified burned-in. Set src/captions only after checking actual assets and duration. Tracking uses existing result-event storage: result_video_shown / played / completed, video fix|sharpen, shown deduped and actual viewport visibility. Do Not Track respected. No empty video placeholder, fabricated video or silent final clip.

Removed unnecessary scoring-engine imports from the shared display module to keep My Desk loading light. Role labels entering it have already passed the server displayRole/safe adapter. All previously documented Your lines, score/tone, one-time human and private-calibration behavior remains.


## Latest 14 Dec work

The Your lines / engine-tone release is on this same release branch. Read the newest HANDOVER.md entry; deployment verification and re-score counts follow there. The older production SHA below is historical.

# Laptop handover — 14 December 2026

Start from branch **codex/free-practise-phone-dec11**, not main or codex/sidebar-consistency.

## Pick up on the laptop

For a fresh checkout:

~~~powershell
git clone --branch codex/free-practise-phone-dec11 https://github.com/raokayyor/thedesk.git thedesk
cd thedesk
~~~

For an existing checkout, inspect its dirty files first, then fetch and switch to the release branch without overwriting local work.

Read AGENTS.md, HANDOVER.md and this file before editing. The app's local worktree paths and running servers do not transfer between computers; start a new local server on the laptop. GitHub/Vercel credentials remain in their providers, not this backup.

## Current live release

- Production: https://www.thedeskfinance.co.uk/
- Runtime source: **6cbab350816d8d64a920efb0f6e5aa1517d148a6**.
- Vercel: **dpl_GbwBZXcZ5wHz83bRyUgmgaEGarGy**, READY and all five public aliases rechecked on 14 December.
- Latest prior handover: **10a03885f909784913c78c6420ccf604e659100b**. This documentation backup commit comes after it; no runtime changes in this batch.
- Free Practise: nine uniform tiles; Technical questions / Walk me through a DCF; separate Learning hub; free numerical/commercial trials and crib sheet; BlackRock, UBS and EY free packs; bottom phone navigation restored.
- DCF: full narrated video, exact Learning Hub lesson, four answer steps, worked example, common mistakes/follow-ups, voice and camera practice, editable transcript, engine marking. Full DCF video free by Kayyor's explicit request; other DCF questions remain member-gated.
- Jim Staples: member account created and live-tested; on panel without photo; Barclays lead. No passwords are in these notes.
- Earlier live work includes My Desk refresh recovery, application/competency answer improvement, paid line-based CV review, approved About/privacy changes.

## Verification and outstanding checks

All 7 required engine checks passed; 1,346 numerical answers recalculated; 9 build regressions and 12 targeted DCF/Practise tests passed. Browser: 375px and desktop checked, nine tiles 132px at normal text size; live DCF video metadata 64.923 seconds, no media error. Live question voice returned HTTP200 audio/mpeg.

**Still outstanding:** actual iPhone Safari and Android Chrome camera/mic/recording checks. Kayyor explicitly approved publishing and will check phones. Do not claim these physical-device tests have been done.

## Unfinished work — backed up, not deployed

1. **Member calls**, local branch codex/member-calls-dec11: recovery source under docs/laptop-handover-2026-12-14/drafts/member-calls-dec11/. Base 5b455ecd8e23ac0dd96d23a11628c3f0b7aea0cb. MEMBERS ONLY: 30-min desk review £99, Kayyor assigns practitioner after three preferred slots; 60-min session £199. Draft includes booking/payment/webhook/admin/shared-desk/calendar/refund policy work. MEMBER_CALLS_ENABLED stays OFF. Stripe booking/calendar/refund/email flow has not passed end-to-end checks. Do not enable or deploy this draft wholesale.
2. **Interview/transcription refinements**, local branch codex/assessment-stall-hotfix: drafts/assessment-stall-hotfix/. Base cb2dd40fbd2ad3c971a41d722444db8ef379d778. Four modified member interview files plus interview-transcription.js, reference and regression test are preserved. They are unvalidated; compare against the current release before applying.
3. **Gemini CV reading/cross-check**: remote codex/sidebar-consistency is cb2dd40fbd2ad3c971a41d722444db8ef379d778, a separate pending reader branch. Sensitive GEMINI_API_KEY is in Vercel Production + Preview; Google paid tier confirmed and privacy names Google. Five-real-CV Preview validation and 71-answer review/export are unfinished; production cross-check stays OFF. Pinned engines must be copied exactly from the agreed Claude commit, never edited locally. Do not merge this branch into live just to sync notes.
4. Other historical worktree edits are preserved as **recovery snapshots**, not current product instructions. Many were superseded by later release commits. Consult manifest.json for base SHA, original branch/path, file hashes and exclusions. Restore selected files only into a clean checkout of the relevant base, then review/test; never overlay all drafts onto the live branch.

## Backup contents and exclusions

404 changed/new source or design files across the local worktrees are saved under docs/laptop-handover-2026-12-14/drafts/. No working files were reset or stashed. The manifest records deletions and SHA256 checksums. Local logs, generated bank reports, environment configuration, private/synthetic upload samples, verification exports and large media were excluded. Existing committed assets remain in Git history; excluded local files remain on the desktop. Do not upload real student CVs, credentials, account passwords or recordings to GitHub.

## Continuing safely

- Current release and pending reader branch diverge. On 11 December the sidebar push was rejected; it was not force-pushed. Also its local remote-tracking ref was stale at b02ea83 while FETCH_HEAD/ls-remote correctly showed cb2dd40. Inspect actual remote refs before merging.
- Required gate before engine-related deploy: node test/run-all.mjs → All 7 checks passed. Production build: node scripts/build-free-site.mjs.
- Never stage test/bank/REPORT.md just because checks regenerate it.
- Keep engines exact; preserve live account/payment/database infrastructure. Do not publish draft model answer changes without the user's review process.
- Standing authorization: publish completed, checked website batches, then verify Vercel READY, intended SHA, aliases and served assets. A push alone is not a deployment. This handover is a backup/docs task and does not require a new production deployment.

Suggested first laptop message: “Continue The Desk from codex/free-practise-phone-dec11. Read START-HERE-LAPTOP.md and HANDOVER.md. The 14 Dec recovery manifest holds unfinished local work; don't deploy the pending Gemini or member-call drafts.”
