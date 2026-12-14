# CV output guard — permanent, 14 December

Pinned engines: CV framework exact 6b9a936; full test/ and reference source/calibration exact 089fdd1; remaining garble engines exact d9c461b; line-rebuild exact 1d2a1f6. Never modify pinned engines/tests. Calibration and full source metadata stay private; public teaching uses a consent-filtered projection, also enforced in browser bundles.

The production build runs scripts/check-free-framework.mjs and refuses to continue unless node test/run-all.mjs reports All 8 checks passed. OUTPUT SWEEP is now mandatory. Additional tests/output-guard-integration.test.mjs covers application wiring, not a replacement for the sweep.

Use displayRole({org,title}).label / employer / title for role displays; never take a comma fragment as an employer. cv-role-display.mjs obtains the matching exported CV entry and delegates to displayRole. No local role-cleaning engine or hand-built employer/title/location/date concatenation.

Generated CV strings go through safe() before rendering. Browser wrapper cv-output-guard.mjs logs fallback metadata to /api/output-checks and deduplicates within the page. server/cv-output-guard.mjs protects generated member tool, application draft, free-result, CV-fix/tailor, deep-line and line-fix responses. It preserves verbatim source CVs and editable student inputs, so safety display fallbacks cannot silently rewrite their account data. Never use a fallback as a saved CV change or replace a student's original answer with it.

Logging: desk_output_checks stores page, check_name, cv_id and timestamp only. POST is same-origin, owner/session-scoped, rate-limited; supplied CV IDs must belong to the viewer. GET is restricted to Kayyor's account using isDeskOwner. /output-checks.html is linked from the owner toolbar. Never store rejected text or CV contents in logs.

Member interview/application sets are assembled on each uncached API request, not served from a persisted generated set. Application overview rebuilds draftFor from the current CV on each request and preserves explicitly editedText. The release refreshes frontend asset/query versions (d9c461b); do not bulk-delete student drafts or recreate their account. On laptop reload the tool pages to rebuild current sets. Persisted older/generated draft displays are guarded as well.

Checks: verify BC&A · Summer Analyst – M&A Advisory for Keshav; no UK, dates or place in the example chip. Roles in CV fixing, tailoring, deep-review choices, paid coach evidence and free-result role captions use the same display helper. Practitioner job titles and full CV document dates are distinct from generated CV guidance; do not remove real source facts or alter practitioner biographies.
