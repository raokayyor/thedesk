# Value pack integration — 5 November 2026

Local source: work/membership-oct28. Value-pack additions merged while preserving current interview layout, natural voice, native account schema and payment code. New api/value-account.js and lib/value-accounts.mjs adapt the pack to existing account sessions. Anonymous feedback uses a separate desk_value_items table and moves to the current account when My Desk is opened signed in.

YouTube import: staff-only caption fetch for a single video, transcript file fallback, bounded requests and segmented extraction. Playlist research retrieved all 12 English caption tracks; the separate Madeline Mann video was also processed. 25 knowledge records inserted in the configured database as pending review, with repeated source mentions. No practitioner identity or approval fabricated. See youtube-knowledge-import-nov5.json.

Verification: 27 selected interview/value-pack tests, temporary PostgreSQL account/quota/access tests, five-page mocked browser smoke test at mobile and desktop widths; 14 knowledge/value-pack/YouTube tests. Two public caption retrieval tests and all 13 requested source caption retrievals succeeded. No model or email calls made.

Not deployed. Final full browser flow with actual API/model configuration, email sign-in delivery and call configuration still require verification before release. Existing unpublished community work remains local.
