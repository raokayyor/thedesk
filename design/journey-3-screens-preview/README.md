# Three-screen phone design preview — 30 November

Local design only; not wired to the live assessment or published as production behavior.
Open index.html to choose James, Sophie or Hannah. Buttons scroll through reveal / proof / ask.
Screenshots captured at 390 × 844. phone-mockups.jpg puts James's three screens alongside Sophie's strong-CV proof screen.

Findings/headings/counts come from the authoritative framework fetched at cae62ae7ddeeaa122376d82739da17d71bb4f7d6 (claude/assessment-test), using its three pdf fixtures and explicit route/firm arrays. No scores have been fabricated: the design shows a dash until live scoring is connected. No test results have been simulated for these mockups, so their tests tally is omitted. Production must insert the real wrong-answer count when available. Checkout button is a disconnected preview control.

Blurred content is generic placeholder text. Actual hidden CV lines and reasons are not present in the generated HTML. Email row is absent while email sending is unavailable. Approved Cydney quote wording unchanged.

Implementation and required live-flow PDF/identity/source-privacy verification remain outstanding. Existing app remains ba9293a; previous uncommitted first-fix experiment is preserved and must be superseded safely by the latest three-screen brief. Do not deploy all working-tree changes indiscriminately.

## Swipe revision and membership pitch

Latest preview: james-swipe.html / sophie-swipe.html / hannah-swipe.html; swipe-board.html and swipe-mockups.jpg. These supersede the initial proof layout. CSS scroll-snap, next-card peek, dots, summary jump buttons, first-visit nudge (reduced-motion aware). Max card reached and Fix all taps are saved in sessionStorage FOR THE LOCAL PROTOTYPE ONLY; production analytics are not connected.

James/Sophie test marks reuse earlier live QA test inputs (3/5 + 3/5), labelled on-card. They are not new live assessments of these updated PDF fixtures. Hannah has no test result. Amber tests are not included in the RED-card total, per the brief's red-only rule. James3 red areas; Sophie2; Hannah3. ATS solely skills_as_claims, not a claim of full ATS validation.

Heading updated to 'One of the lines that’s costing you.' Strong heading retained. Applications exposes first-answer textarea and Build it from my CV option only for the supplied sourced-firm allowlist. The preview uses the existing whyFirmDraft helper; the actual scored/validated rewrite endpoint is NOT connected. Do not present its static draft as the completed quality proof. No unsupported firm facts, fake motivation or made-up CV achievements added. Other chosen firms remain placeholders.

Latest user asks screen3 to sell the full product: CV fixes, application drafts, interview practice, 2,000+ questions, assessment-centre exercises, one-page crib sheets; says what opens immediately. Screen3 mock updated, 390×844 DOM fit. Full production integration/live QA remain pending. No email or live payment enabled. No production deployment claimed.

## Published review revision — five FULL-WIDTH cards

Latest steering adds Interview (between Applications and Tests). Full-width is now the default, with Previous / Next, five dots, keyboard arrows and summary jump links. layout=peek retains the earlier peek comparison. Five cards do not mean five red findings: James3, Sophie2, Hannah3 remain based on red statuses. Interview is a preparation prompt, not an invented failure.

James's selected Barclays draft is PREWRITTEN and fully visible; no first-answer form/build step. It uses the source CV's bookkeeping/retail/hospitality facts, an official Barclays business fact checked against the 2025 annual report, and an amber personal-motivation gap. No invented personal motivation/outcome. Other chosen firm's draft remains paid. User examples PwC/Deloitte have no whitelisted free firm pack and show the full-review fallback.

Interview example generated with assessmentInterview from teaser experience, with HireVue-style on-camera/timed/scored practice pitch and Get interview-ready link to the membership screen. Tests gets its own fourth swipe, with practice pitch.

Last screen merges assessment-centre practice and crib sheet to make space for a real Kayyor Rao photo and practitioner-help block: live seminars/Q&A plus a question to a practitioner. No claim a human personally checked this sample. No invented seminar date, extra headshots or included 1:1 session.

free-check-preview.html is the short public review path, identical to james-swipe.html. Clearly labelled preview. It is a fixture design review, NOT a replacement for result-final-design.html and NOT a connected assessment/checkout/email path. Numeric score remains a dash; test marks are labelled earlier live QA inputs. User can inspect the design on phone; production integration and required live PDF regression runs remain outstanding. Known email/Stripe sandbox limitations unchanged.

ATS copy now explains job-description skills/keyword search without claiming a universal ATS pass mark or a performed keyword check. Current Low/OK remains skills_as_claims only.

ATS example update: James shows exact framework skills quote and a factual Excel rewrite grounded in his data-entry bullet and employer. Missing outcomes not invented. Hannah has amber task gaps, Sophie passes and gets no invented fault. One-example/full-review copy leaves further value without inventing additional failed checks. Measured James ATS content fits500pxcard.

Tools-first membership revision: last page now leads with interviews, tests, applications, AC+cribsheet, then CV fixes. Main CTA Explore full membership opens /my.html?explore=1; report remains smaller secondary link. £89/year terms unchanged in substance. Review CTA is now a real browse link, not fake checkout.
