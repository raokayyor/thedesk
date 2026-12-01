## Free result story 1 "Lines" → E2 (dark): the count, where they are, one line opened

Replaces all earlier Lines-story pastes. Mock: design/lines-story-e.html (right phone, "E2 · darker, more weight").

### 1. Data (server → result payload)
Add `entry.lineGroups` (only counts — no other line text):
[
  { "role": "Finance Intern", "org": "Harrison & Co", "count": 3, "worst": "hurting" },
  { "role": "Sales Assistant", "org": "Next Retail", "count": 2, "worst": "sharpen" },
  { "role": "Positions, interests, education", "org": null, "count": 3, "worst": "sharpen" }
]
- Group flagged lines by role (role + employer, employer shortened to ~20 chars). Sections without roles (positions, interests, education, skills) are merged into one row named from the sections present, e.g. "Positions, interests, education".
- Max 3 rows: the two roles with most flagged lines, then everything else merged into the third row.
- Sum of counts = lineCount. `worst` = hurting if any line in the group is hurting, else sharpen.
- Also add `entry.hurtingCount` and `entry.sharpenCount` (sum = lineCount).
- Never send the text, reason or fix of any flagged line except the existing teaser.
- Add `entry.teaser.questions`: 3 fix questions for the teaser line from the framework's fixed HOW_TO prompt set (template-filled with the teaser's own subject, e.g. "What did the filing and admin actually involve?", "Who relied on it?", "What changed because you did it?"). Fixed templates only — no free-generated questions. [RAO to approve the HOW_TO set.]

### 2. Layout (one 390×844 screen, dark)
- Background #141210, text #efe9de; story bar + labels in dark style (inactive #3a362f, active #efe9de; labels #7d766a, active #efe9de). Other stories stay light.
- Kicker row (#8f887b): "{FirstName}, your CV" · "1 of 7".
- Hero: `{lineCount}` in serif 110px #e0594b, beside serif 25px "of your lines would get you marked down".
- Sub (#a39b8d, 13.5px): "{hurtingCount} are actively hurting you. {sharpenCount} need sharpening." (omit a clause if its count is 0; singular forms "1 is" / "1 needs").
- Group table: 2px #efe9de rule on top, rows with 1px #2a2722 dividers. Left: role bold (14px) + org muted (11.5px). Right: "{count} lines" bold — #e0594b if worst = hurting, #d9a04a if sharpen.
- Teaser card (cream #efe9de background, ink text, no border radius): top row "HERE’S ONE · HURTING" (red caps) / role · org (muted, right). Teaser line 15px semibold with 2px red underline. Why in italic serif red 15px. Divider, then "TO FIX IT, WE’LL ASK YOU" (caps muted) + numbered 3 questions (12px).
- Footer line (#a39b8d, 12px): "The other {lineCount-1}, why each is marked, and its rewrite are in your full review."
- Buttons: Back (#2a2722, cream text) · Next (cream bg #efe9de, ink text).
- Remove: "8 weak lines" heading, "7 more lines need work 🔒" block, Kayyor quote card + logo strip (logos removed everywhere in the free result; if the quote is used elsewhere: photo + name + approved quote verbatim only).

### 3. Edge cases
- lineCount 0–1 → existing strong-mode copy (light), no table.
- Only one group → show one row.
- No teaser questions available → hide the "To fix it" block (keep the why).

### 4. Check
- James: 8 · "3 are actively hurting you. 5 need sharpening." · rows 3 / 2 / 3 · filing line + 3 questions · "The other 7…".
- DOM/network contain no flagged line text except the teaser.
- Fits 390×844 without scrolling; Next visible.
