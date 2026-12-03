# Codex: AI screening screen. Replace Rao's quote with "Want to talk to the team?"

UI only. No engine change.

- **Remove** the Kayyor Rao quote card on the AI screening screen ("This stuff is a lay-up…"). Leave every other Rao quote where it is.
- **Put a small team card in the same spot:**
  - The same overlapping face row as score page 2 (`TEAM_ROW` from `lib/practitioners.mjs`): Rao's real photo, initials for the others until their photos arrive.
  - Title: **"Want to talk to the team?"**
  - One line: "People who did the job. Ask us anything about your applications."
  - Link: **"Talk to us →"** goes to `/one-to-one.html?from=screening&route=<route>&score=<score>`.
- **Style:** a quiet card (dark, thin border), not a big yellow button. The page's member lock row stays as it is.
- **Funnel report:** log clicks as `talk_to_team_screening`.
- **Check:** screenshot at 375px with Aarav's CV before deploying.
