## Free result story 1 "Lines" → "your CV, marked up" + remove logos from Kayyor's quote

Mock: design/lines-story-mock.html (right phone). Goal: the first story should hit hard — the student sees their own CV with every weak line marked in red, one line shown in full with the red-pen note, the rest visible as marks but locked.

### 1. Data (server → result payload)
Add `entry.markedCv` to the free result, built from the framework's flagged lines + the parsed CV structure:
```json
{ "name": "James Patel",
  "sections": [
    { "heading": "Experience", "roles": [
      { "label": "Finance Intern · Harrison & Co Accountants",
        "lines": [ {"tier":"hurting","len":44}, {"tier":"hurting","len":30}, {"tier":"shown"} ] },
      { "label": "Sales Assistant · Next Retail", "lines": [ {"tier":"sharpen","len":38}, {"tier":"sharpen","len":20} ] } ] },
    { "heading": "Positions of responsibility", "roles": [ { "label": null, "lines": [ {"tier":"sharpen","len":33}, {"tier":"ok","len":48} ] } ] },
    { "heading": "Interests", "roles": [ { "label": null, "lines": [ {"tier":"sharpen","len":22} ] } ] } ] }
```
- `len` = character length of the line (for the bar width). **Never send the text, reason or fix of any flagged line except the one teaser** (the `shown` line uses the existing `entry.teaser`). Unflagged lines = `ok` bars. Cap to ~12 lines total so it fits; if more, keep all flagged and drop `ok` lines first.
- Section headings and role labels are the student's own CV structure (already parsed). Name from `fullName`.
- Count shown must equal `lineCount`.

### 2. Layout (one 390×844 screen)
- Kicker row: "{FirstName}, your CV" · "1 of 7".
- Hero: big red serif number `{lineCount}` (86px, #c2412d) + serif H "lines a screener would mark down" (25px).
- Sub: "We read your CV line by line, like a reviewer with a red pen."
- **Paper card**: white, radius 6px, soft shadow, rotate -0.6deg, left gutter 30px for marks. Name centred (serif). Section headings small caps with rule. Role labels 10.5px bold. Lines as bars:
  - flagged (`hurting`/`sharpen`) → pale red bar (#f3c9bf, slight blur), red handwritten "✕" (Caveat) in the gutter.
  - `ok` → grey bar (#ece6da), no mark.
  - `shown` → the teaser text in full (12.5px) with a red highlighter underline, "✕" in the gutter, and the teaser `why` underneath in Caveat red ("says what you were there for, not what you did").
  - Red sticker top-right of the paper: "{lineCount} marked".
- "Why it hurts:" (red bold) + `entry.reason`.
- Dark lock card: 🔒 "See all {lineCount}, and how each should read" / "Every marked line rewritten from your own facts, in your full review."
- Kayyor quote, small, no card: 30px avatar (his real photo) + the approved quote verbatim — "Don’t let your CV become a generic list. Quantify and qualify what you did, so screeners can benchmark your skills and performance." · Kayyor Rao.
- Back / Next buttons unchanged.
- Remove: "8 weak lines" heading, "7 more lines need work 🔒" block, the big black quote card.

### 3. Remove logos
- Remove the firm-logo strip (UBS, Commerzbank, BGC, Knight, Stifel) and "20+ years · worked at" from Kayyor's quote **everywhere in the free result** (this story and any other card that reuses that component). Name + photo + quote only.

### 4. Check
- James: 8 marks total (1 shown + 7 bars), counts match `lineCount`, no flagged text other than the teaser appears in the DOM or network payload.
- Sophie (strong CV): story still works in strong mode — fewer marks; if `lineCount` is 0–1 use the existing strong-mode copy, no empty paper.
- Fits 390×844 without scroll; quote has no logos.
