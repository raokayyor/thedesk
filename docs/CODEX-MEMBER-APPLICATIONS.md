# Codex: member applications (4 Dec)

Copy lib/ + data/ from claude/assessment-test exactly; `node test/run-all.mjs` → All 5 checks passed.

Engine: `applicationSet(cvText, { route, firm })` from `lib/member-applications.mjs` (server-side, members only, same paid check).

It returns `{ firm, route, questions: [...], note, consistency }`. Each question is:

```
{ theme, question, wordLimit, source:{ confidence:'reported'|'standard', url, note },
  draft:{ text, builtFromCv, gaps:[...], note?, toAdd? } | null, plan:[4 steps] | null,
  fit:{ over, note } | null, mark:{ score, checks } | null, tip }
```

Page (phone first, one question per screen):

1. **Pick.** A firm search, using the tracker's firm list. The route comes from their assessment and can be changed.
2. **List.** The questions in the order given.
   - Questions with confidence `reported` get a small grey tag: "Reported by past applicants. Check the live form."
   - `source.note` shows in small grey under the question.
3. **Question screen.**
   - The question, and the word limit if there is one.
   - **"Your draft, built from your CV"**: `draft.text`, with any [brackets] in amber. Show `draft.note` and `toAdd` ("To make it stronger, add:") if present.
   - With no draft, show the 4-step `plan`.
   - A text box, pre-filled with the draft and editable, with a live word count against `wordLimit`.
   - "Check my answer" calls `markApplicationAnswer(text, theme, { firm, cvText })`. Show the score and its rows or checks, the same as the interview matrix.
   - Show `tip` as "From the team" (small, grey).
4. **Copy.** One button copies the final text, ready to paste into the firm's form. We never submit anything to the firm.

Rules:

- Why-firm drafts for firms without checked facts start with a bracket: "[One specific thing about {firm} you've looked into…]". Keep it as a bracket. Never fill it in with AI.
- Never present a `reported` question as the firm's exact wording.
- The answers are not stored unless the student saves them (same parked opt-in as CVs).
