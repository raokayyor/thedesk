# Community integration — 30 October 2026

Local source: work/membership-oct28. Imported selected community files from the supplied archive, and only account/auth/style dependencies from the earlier integration. The current homepage, payment implementation and camera interview remain intact.

## Review
Run outputs/community-preview.mjs with the bundled Node runtime from the repository workspace. It serves http://127.0.0.1:4335/community.html, with a temporary PGlite database and clearly labelled fictional accounts. /__preview/signin signs into the fictional Alex account only on that local server. This helper must never be deployed.

Implemented: opt-in 18+ profiles, visibility choices, feed and kudos, societies and challenges, moderated interview reports, peer pairing with private call links, structured peer feedback, staff review, report/block/leave controls, and effort streak helpers. Original archive unit tests and added PostgreSQL tests pass. UI checks cover guest/join/member screens, tabs and responsive widths. Database preview checked separately from mocked browser tests.

## Production integration still required
Community is not published. Email sign-in requires configured sender credentials; production delivery has not been tested. Current camera interview scoring still uses the existing local heuristics, not human or model review. Community practice activity hooks from all current tools and approved-report insertion into the camera tool are not yet connected. Peer mocks generate guided questions without paid model calls. Do not claim HR or practitioner review of each session. Confirm moderation operations, contact/report handling, privacy retention and community terms before opening to students.

No production database migrations, messages, paid model calls or real student records were used during these tests.

## Interview release
Published separately as a6ba5e123b24ed00c15688aa6cdb95e457f34353. Vercel deployment dpl_EivGp5BFhdCEyvowj1YdHhdHcTDg is READY and aliased to thedesk.vercel.app. GitHub ref-update tool timed out; verify main before the next release. Live browser flow and DB official-news endpoint passed.

Interview creation screen release: 0da36b5e16a4a5c83312581bb363eb8fcfa0447a (tree da5aae2a2ac3314c204faa26a4bbbd6e38470de0), branch codex/interview-build-oct30, production deployment dpl_4oE3wNm46tvtDYNbkWhV4jSeA3iv. Based on the prior live release, not stale main. Next release must preserve this tree. Setup-to-recording browser check passed after adding the build screen.

Loading pace release: 5399f567f19325e9ae22de0c61305fc020bd8d26, branch codex/interview-loading-pace-oct30. Adds readable stages totalling seven seconds minimum; profile loading must also complete. Production deployment dpl_Ca9sTEhj74qvF3btyJjWt3h89g9n. Preserve this release in subsequent deployments.

STAR interview release, 5 November 2026: commit 46534912f9dea522e66dbf302c9db7fb8e395de8, branch codex/interview-star-nov5, deployment dpl_53j1ufjF1sL56oA8SFfDGYsyEgR9. Includes the earlier unpublished transcript review changes and caption removal; STAR feedback is a local text structure check, with quoted possible evidence and fill-in prompts. Technical/motivation questions use their own frameworks. Next-question control is adjacent to review. Session card has name, role, employer and round; stale setup no longer overrides a different requested assessment. Unit and mocked-profile browser checks passed. No paid models or user CVs used in tests. Preserve this release rather than stale main.

Natural voice wiring release: 433b84a01917c8074547d83598df0705e20c8961, branch codex/interview-natural-voice-nov5, deployment dpl_EXmjhn8hJm2daqLh5an1e8LNFZCb. Production ELEVENLABS_API_KEY was absent at implementation, so real ElevenLabs playback is pending secure configuration and redeployment. Includes initial-capital setup name, compact CV default panel and two-column interview identity card. Security/request and mocked-playback/cache tests passed; device speech-before-recording regression also passed. See docs/interview-voice-setup.md. Preserve this release rather than stale main.
