## Free result story 1 "Lines" → A "Reviewer's notes" + remove logos from Kayyor's quote

Replaces the earlier Lines-story paste. Mock: design/lines-story-variants.html (left phone, "A · Reviewer's notes").

### 1. Data (server → result payload)
Add `entry.markedLines` to the free result, from the framework's flagged lines, in CV order:
[
  { "where": "Finance Intern · Harrison & Co", "tier": "hurting", "shown": true },
  { "where": "Finance Intern · Harrison & Co", "tier": "hurting", "len": 44 },
  { "where": "Sales Assistant · Next Retail",  "tier": "sharpen", "len": 38 },
  { "where": "Positions of responsibility",    "tier": "sharpen", "len": 33 },
  { "where": "Interests",                      "tier": "sharpen", "len": 22 }
]
- where = the student's own role label (role · employer, employer shortened to ~20 chars) or the section heading if no role.
- len = character length (for the redaction bar width). NEVER send the text, reason or fix of any flagged line except the one teaser (shown: true uses the existing entry.teaser text + why).
- Length of the array = lineCount. Sort: the shown line first, then hurting, then sharpen, each in CV order.

### 2. Layout (one 390×844 screen)
- Kicker row: "{FirstName}, your CV" · "1 of 7".
- H2 (serif 27px): "<red>{lineCount} lines</red> a screener would mark down".
- Sub (13.5px muted): "One opened for you. The other {lineCount-1}, with reasons and rewrites, are in your full review."
- Table: header row "LINE" left / "VERDICT" right (10px caps, bold), 2px ink rule under it.
  - Row = where (10.5px muted) + content, verdict tag right-aligned (10.5px bold caps): HURTING #b3261e · SHARPEN #9a5b0c. 1px rule between rows, ~9px vertical padding.
  - Shown row (first): pale red background (#fbf3ef), the teaser text in full (13.5px semibold), then the teaser why in italic serif red ("Says what you were there for, not what you did.").
  - Other rows: a solid ink redaction bar (8px tall, #2a2723) with width = min(90%, len × 1.9%).
  - If more rows than fit (more than 8 total), show the first 7 + a final row "+{n} more" with a bar.
- No lock card, no emoji, no stickers, no handwriting font.
- Back / Next buttons unchanged.
- Remove: the old "8 weak lines" heading, the "7 more lines need work 🔒" block, the big black quote card.

### 3. Kayyor's quote
- Remove the firm-logo strip (UBS, Commerzbank, BGC, Knight, Stifel) and "20+ years · worked at" everywhere in the free result.
- On this story the quote is dropped (the table fills the screen). If it's used elsewhere in the result, show photo + name + the approved quote verbatim only.

### 4. Check
- James: 8 rows (1 open + 7 redacted), tags match tiers, count = lineCount.
- Network/DOM: no flagged line text other than the teaser.
- Strong CV: if lineCount is 0–1, use the existing strong-mode copy (no empty table).
- Fits 390×844 without scrolling.
