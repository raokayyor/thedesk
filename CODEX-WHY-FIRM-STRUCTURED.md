# Codex: "Why {Firm}?" on the free result: one template, one rubric

Use `lib/why-firm-answer.mjs` (branch `claude/assessment-test`, with tests). Mock: `design/why-firm-structured.html`.

## Why
The answer is now **assembled, not written**. No model writes prose, so there's no waffle and nothing invented. There are 4 parts, the same 4 the rubric scores:
- ① Something true of this firm only: an approved firm line (`WHY_FIRM_SCRIPT[firm].say`)
- ② Why that matters to you: an approved line (`.why`)
- ③ Proof from your CV: their best experience line, with weak openers swapped ("Helped with" → "worked on")
- ④ What you'd bring: an approved line + a skill phrase matched from that CV line (`SKILL_FROM_LINE`)

`gradeWhyFirm(answer, firm, cvText)` scores ANY answer out of 10 on the same parts:
- ① 2 points
- answers the firm's angle: 2
- ② 2
- ③ 2
- ④ 1
- no generic phrases and ≤ 90 words: 1

## Endpoint
Replace the model call in `api/why-firm-rewrite.js`:
- `buildWhyFirm(cvText, firmKey)` → `{ answer, parts:{angle,link,proof,bring}, words, grade }`
- if the student typed an answer: also `gradeWhyFirm(theirAnswer, firmKey, cvText)` → `{ score, checks[] }`
- no Anthropic call needed. Keep the quota and the owner check.
- if the firm has no `WHY_FIRM_SCRIPT` entry: return `{ unavailable:true }` and show the structure only (① locked "in your full review", ②③④ explained). Never fall back to a model.

## Applications story (2 of 6)
**Before they type:**
- `"Why {Firm}?"` + "Write what you'd say now. We'll score it and rewrite it."
- a textarea + **Score and fix my answer** + "No idea what to say? Build it from my CV"
- a box: "A strong answer has 4 parts", with ①②③④ as numbered coloured dots (blue, amber, green, purple)

**After:**
- **Yours {score}/10**, their text struck through in red. (Skip this if they used "Build it from my CV".)
- **Rewritten {score}/10**: each sentence tinted in its part's colour with its number badge (① blue bg #e8eefb, ② amber #fbeee0, ③ green #e6f3e8, ④ purple #f3e8f6)
- **The 4 parts table:** rows ①②③④ + "No generic phrases"; columns Yours (✗ / ◐ / ✓ from `checks`) and Ours (✓)
- `Why {Firm2}? 🔒 in your full review`
- must fit 390×844. If it's tight, drop the table's "No generic phrases" row first.

## Rao to approve (all marked [RAO] in the file)
- `WHY_FIRM_SCRIPT` lines for Barclays and J.P. Morgan (written)
- `WHY_FIRM_SCRIPT` lines for Goldman Sachs, Morgan Stanley, HSBC, Citi, Rothschild, Lazard, Evercore, BlackRock, EY, PwC, Deloitte, KPMG (to write)
- `SKILL_FROM_LINE` phrases

## Checks
- James, Barclays, typing "Barclays is a great British bank with global reach and I've always wanted to work in banking.":
  - Yours 1/10, Rewritten 10/10
  - the rewrite contains "Patel & Co" and none of "helped with" / "great British" / "global reach"
- Amelia, J.P. Morgan: the rewrite keeps "4 companies".
- A firm with no script: no answer generated, the structure only.
