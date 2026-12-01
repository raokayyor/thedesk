# Codex: everything for 1 December (one paste)

All referenced files are on branch **`claude/assessment-test`**. The daily briefing data is on branch **`daily-briefing`** (don't merge it; the site reads it live).
Do the parts in order, and screenshot each at 390×844 when done.

---
# PART 1: fixes to the free result stories (from the 30 Nov 16:00 run)

1. **FINAL SCREEN.**
   - Pin "Get it all fixed · £89" and "For the year. One payment, no auto-renewal." to the bottom of the screen, always visible; the fix list scrolls behind them.
   - Under the list, put back the £249 "Membership + 2 sessions" block and "Not ready yet? Try the tools free →".
2. **INTERVIEW STORY: one consistent question and generic answer.**
   - Question (always): "At {employer}, what did you personally do, and what changed as a result?" ({employer} = the teaserLine's role; fall back to the first experience role)
   - Typical answer (always this shape): "At {employer} I helped the team with {task} and learned a lot about how the business works." ({task} = a 2–5 word noun phrase from the teaserLine)
   - Mark "helped the team" in red. Pen note: "Says what the team did, not what you did."
   - Under the video: "The answer most students give: 3/10". Strong box: "What we help you build: 8+/10" + the 3 green chips + blurred placeholder.
   - Line: "Most students start around 3/10. A strong answer scores 8+. That's what we build with you."
   - Remove "Guided and graded by The Desk 3 → 8/10".
3. **COMPETENCIES** (use `competencyFixes()`):
   - Headline: a row of 6 dots (green ● strong, amber ◐ weak, red ✗ missing) + "{strong} strong · {weak} weak · {missing} missing", then "You have more than your CV shows." (if weak > 0).
   - Order: missing first, then a "Hidden in your CV" heading with the weak rows (amber, "Weak evidence", blurred line, "🔒 Your fix"), then strong rows.
   - Missing rows: "Not on your CV yet · 🔒 Your fix · built from {uses}".
   - **Strong rows show the evidence line IN FULL, never blurred.**
   - End with "The question this will trigger:" + `question`. No empty half-screen.
4. **APPLICATIONS for firms with no approved script** (PwC, Deloitte, KPMG…): never leave the story near-empty. Show the 4-part structure (see Part 2) with ① "🔒 {Firm}'s angle in your full review" and ②③④ explained.
5. **ATS:** ✗ for failed, ◐ for partial, never ✓ under "Missing evidence". List failed or partial checks only. Delete "keyword and file-layout scoring are not enabled".
6. **FOCUS MODE:**
   - Hide the bottom nav (My Desk · Practise · CV · Community · More) on assessment.html (all steps), the loading screen, the reveal and the result stories.
   - Keep "Save & exit" and the step indicator.
   - Show the nav again only on the final screen (below the pinned £89) and after the stories are closed with ✕.
   - Primary buttons get `padding-bottom: env(safe-area-inset-bottom)`.

Checks:
- James and Sophie: £89 visible without scrolling on the final screen
- no "3 → 8"
- Sophie's competencies show her real lines
- Sophie's PwC story shows the structure
- no bottom nav during the assessment

---
# PART 2: "Why {Firm}?": one template, one rubric, hard rules

### Why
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

### Endpoint
Replace the model call in `api/why-firm-rewrite.js`:
- `buildWhyFirm(cvText, firmKey)` → `{ answer, parts:{angle,link,proof,bring}, words, grade }`
- if the student typed an answer: also `gradeWhyFirm(theirAnswer, firmKey, cvText)` → `{ score, checks[] }`
- no Anthropic call needed. Keep the quota and the owner check.
- if the firm has no `WHY_FIRM_SCRIPT` entry: return `{ unavailable:true }` and show the structure only (① locked "in your full review", ②③④ explained). Never fall back to a model.

### Applications story (2 of 6)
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

### Rao to approve (all marked [RAO] in the file)
- `WHY_FIRM_SCRIPT` lines for Barclays and J.P. Morgan (written)
- `WHY_FIRM_SCRIPT` lines for Goldman Sachs, Morgan Stanley, HSBC, Citi, Rothschild, Lazard, Evercore, BlackRock, EY, PwC, Deloitte, KPMG (to write)
- `SKILL_FROM_LINE` phrases

### Checks
- James, Barclays, typing "Barclays is a great British bank with global reach and I've always wanted to work in banking.":
  - Yours 1/10, Rewritten 10/10
  - the rewrite contains "Patel & Co" and none of "helped with" / "great British" / "global reach"
- Amelia, J.P. Morgan: the rewrite keeps "4 companies".
- A firm with no script: no answer generated, the structure only.

### Hard rules + validator (supersedes anything above that conflicts)
#### What changed (your review was right)
- **Barclays ① and ②** now use your wording: "Barclays combines corporate and investment banking within a UK-headquartered bank." / "That appeals to me because I want to work with UK businesses as their financing needs grow."
- **④ no longer says "a practical starting point"** (that phrase is banned). It's "I would bring {approved skill} to the team." or, if no skill matches, "I would like to build on that at {Firm}."
- **The skill map is narrowed** (`SKILL_FROM_LINE`). Every pattern is word-bounded and tied to a specific activity:
  - no "£" → "managing money"
  - no "table" → "customers"
  - no "model" alone → "valuation"
  - no match = no skill claim
- **Proof selection:** only lines that start with an action verb, ≤ 26 words, excluding shadowing/membership. "Helped organise X" stays "helped organise" (honest). Generic employers get an article ("At a local charity").
- **The score is computed, never fixed.** Proof gets 2/2 only with a number or a result; an activity-only proof gets 1/2. So James scores 9/10, not 10/10. A 10 means the CV line has a result.

#### Hard rules (`validateWhyFirm`), enforced before anything is shown
- **R1:** exactly 4 sentences in order ①②③④; each ≤ 30 words; total ≤ 90
- **R2:** ① and ② are exactly the approved `WHY_FIRM_SCRIPT` lines
- **R3:** every number and every name in ③④ appears in the CV (or the approved firm lines)
- **R4:** ≥ 60% of ③'s content words come from the CV
- **R5:** ④ is exactly an approved line
- **R6:** no 3-word phrase repeated across sentences (firm name excluded)
- **R7:** no banned phrase (BANNED + firm `avoid` + GENERIC_AVOID)
- **R8:** if a firm has no script, or any rule fails, return `{unavailable:true, errors}`
- **R9:** ③ reads "I <past-tense action>…"; broken joins are rejected

`buildWhyFirm()` runs the validator itself and **never returns a failing answer**.

#### Wire it
- `api/why-firm-rewrite.js`: no model call.
  - `buildWhyFirm(cvText, firmKey)` → `{answer, parts, words, grade, proofLine}` or `{unavailable, errors}`
  - if the student typed an answer: `gradeWhyFirm(theirAnswer, firmKey, cvText)`
- **Unavailable:** show the 4-part structure with ① "🔒 {Firm}'s angle in your full review", and ②③④ explained. Log `errors` server-side; never show them.
- **The story UI** is as in CODEX-WHY-FIRM-STRUCTURED.md: Yours x/10 struck through; Rewritten x/10 with ①②③④ colour-tinted; the parts table.
- **Show the real computed scores.** If the rewrite is 9/10, show 9/10 and, under it, the missing part in grey: "③ would score 2/2 with a number or result. We find it with you in your full review."

#### Checks (all in the test file)
- every test CV × Barclays and J.P. Morgan passes the validator; PwC is unavailable (no script yet)
- an invented employer, an invented number, or an extra sentence with "great reputation" are all rejected
- James 9/10 · Amelia 10/10 · Sophie 10/10 · Hannah 10/10 · Tom 9/10

#### Rao to approve
`WHY_FIRM_SCRIPT` for each firm (① `say`, ② `why`, ④ `bring` / `bringPlain`), and the `SKILL_FROM_LINE` phrases. Barclays and J.P. Morgan are done; 12 firms to go.

---
# PART 3: daily morning briefing on the site + the free-result tile

### Where the content comes from
A scheduled task writes a new briefing every weekday at ~08:17 London to the branch **`daily-briefing`**:
- `data/briefings/YYYY-MM-DD.json`
- `data/briefings/latest.json`

The schema and hard rules are in `data/briefings/SCHEMA.md` on that branch. Today's real file is already there (2026-12-01).
- Don't merge `daily-briefing` into main. The site reads it live.

### 1. API: `api/briefing.js`
- `GET /api/briefing?date=YYYY-MM-DD` (optional; default = latest).
- Fetch the file from GitHub: `https://api.github.com/repos/raokayyor/thedesk/contents/data/briefings/{date|latest}.json?ref=daily-briefing`
  - header `Accept: application/vnd.github.raw`
  - `Authorization: Bearer ${GITHUB_BRIEFING_TOKEN}` (a read-only fine-grained token, env var)
- Cache: `Cache-Control: s-maxage=900, stale-while-revalidate=3600`.
- **Validate before serving** (refuse to serve a file that breaks these, and fall back to the previous day):
  - the JSON parses and has all schema keys
  - `date` ≤ today
  - roundup is 5 items and ≤ 250 words
  - the pitch is 120–160 words
  - `deal.status` is one of announced/reported/speculation
  - `sources` is non-empty
- If today's file is missing (weekend or failed run), serve `latest` and add `stale: true`.

### 2. The one-page briefing: `briefing.html?date=…&route=…` (mock: `design/briefing-tile-mock.html`)
Phone first, one scrollable page, max about 1.3 screens:
- **Header:** "Morning briefing · {Tue 1 Dec}" + ✕. H1 = `headline` (EB Garamond 26px).
- **5 roundup rows:** a tag column (uppercase, 10px, grey, 74px wide) + text with `**bold**` rendered as <b>.
- **Dark box: "What this means for you · {route name}"** = `routeAngles[route]`. Route comes from the result (ib/markets/am/big4/consulting); if unknown, use ib.
- **White box: "The angle interviewers test"** = `takeaway.nuance` + division chips from `takeaway.divisions[].division` (tapping a chip shows its `why`).
- **White box: "Say this in your interview · 60 seconds":**
  - `pitch`, faded after 3 lines, with "Read the full answer + the follow-up question →" to expand
  - expanded: the full pitch + `followUp.q` in bold + `followUp.a`
- `takeaway.everyday` as one grey line under the H1 (optional if space is tight).
- **Sources:** a small grey line listing `sources[].title` as links.
- If `deal.status !== 'announced'`, the Deal row gets a small grey label "Reported" or "Speculation".
- If `stale`: "Latest briefing · {date}" instead of today.

### 3. A tile on the free result (final "Everything we found, fixed" screen)
Under the £89 button (and above the £249 block):
```
[ 1 DEC ]  Today's market story, for your interview
           {headline} →
Free today. Members get it every weekday morning.
```
- The date badge is coral `#e8775f` with dark text; the tile bg `#24211a`, border `#3a352c`, radius 14.
- It opens `briefing.html?route={result route}&from=result&id={resultId}`.
- On the briefing page opened from a result, add the return bar at the top: "Your result: {score}/100 · Get it all fixed · £89 →".
- Free users get **today's** briefing only. Older dates → "Members get the full archive" (lock).

### 4. Members
- **My Desk:** a "Morning briefing" card with today's headline → briefing.html.
- **Replace the current newsflow feed** (Rao: "the stuff coming in is dogg poo") with this briefing as the main item. Keep the old feed only below it, under "More headlines", or remove it.
- **Archive:** `briefing.html?date=…`, with a date list from the GitHub contents API (members only).

### 5. Tracking
Track opens of the tile from the result, the expand of "Read the full answer", and the £89 taps from the return bar on the briefing page.

### Checks
- `/api/briefing` returns the 2026-12-01 file and validates it.
- A broken file (delete `pitch`) → the API serves the previous valid day.
- `briefing.html?route=big4` shows the Big Four angle ("Cash-and-share deals need careful due diligence…").
- The tile is on the final screen under £89; tapping it opens the page with the return bar.

### UPDATE: the FREE view (from the result tile). Mock: `design/briefing-free-view.html`
Free users get a one-screen version that gives real value and locks the interview part:
- **Header:** "Today · {Tue 1 Dec} · 2-minute read", then H1 `headline`.
- **Three green tick chips:** "✓ Saves you an hour of news", "✓ What it means", "✓ For your interview".
- **"In 30 seconds":** 3 bullets, one short line each. Add `summary3: [..3 strings..]` to the schema; the task writes them.
- **"The angle · what most people miss":** `takeaway.nuance` IN FULL. This is the free gift.
- **"For you · {route}":** `routeAngles[route]` IN FULL.
- **"Your 60-second interview answer":** the first sentence of `pitch`, then 2 blurred placeholder lines (never the real text in the HTML), then "🔒 Full answer + the follow-up they'll ask · Members".
- **Pinned CTA:** "Get it every weekday · in your £89" → checkout. Leave 70px bottom padding so it never covers the lock row.
- Fits 390×844 with the CTA pinned.
- Members see the full page (roundup, divisions, full pitch + follow-up, sources).

The schema now also has `summary3` (3 one-line bullets) for the free view. See `data/briefings/SCHEMA.md` on `daily-briefing`.

---
# FINAL CHECK (all parts)
Run James (IB, Barclays + J.P. Morgan) and Sophie (Big Four, PwC) through the live flow on a 390×844 phone, and send screenshots of:
- every story
- the final screen
- the briefing tile and its free view

---
# AMENDMENT (Rao): the briefing is also STORY 7, the last story
- Stories become 7: `Lines · {Firm1} · Interview · Competencies · Tests · ATS · Today`. Progress bar = 7 segments; "x OF 7".
- **Story 7 "Today" = the free briefing view (Part 3), inside the story frame:**
  - kicker "TODAY · {Tue 1 Dec} · 7 OF 7"
  - `headline`
  - the 3 tick chips
  - "In 30 seconds" (`summary3`)
  - "The angle · what most people miss" (`takeaway.nuance`, in full)
  - "For you · {route}" (`routeAngles[route]`, in full)
  - "Your 60-second interview answer": the first sentence, 2 blurred placeholder lines, "🔒 Full answer + the follow-up they'll ask · Members"
- No £89 button inside the story. Next → goes to the final "Everything we found, fixed" screen as before.
- Must fit 390×844 with no inner scroll. If tight, cut `summary3` to 2 bullets first.
- If no valid briefing is available (API error or older than 3 days), skip story 7 and show 6 stories.
- The final screen keeps a small tile "Today's market story →" that reopens story 7, and adds a fix-screen row: "Today's market story → every weekday morning, with your interview answer".

---
# AMENDMENT 2 (Rao): rename the angle + add a macro box
- Rename "The angle · what most people miss" to **"What this actually means"** everywhere (story 7, free view, member page). It still uses `takeaway.nuance`.
- New box **"The big picture · macro"** = the new field `macro` (≤ 45 words, already in today's file and in SCHEMA.md).
  - Story 7 / free view order: headline → ticks → In 30 seconds → **The big picture · macro** → **What this actually means** → For you · {route} → locked interview answer.
  - To fit one screen in story 7, cut `summary3` to its 2nd and 3rd bullets (the macro box covers rates).
  - Member page: put the macro box right after the roundup.

---
# AMENDMENT 3 (Rao): make the briefing PERSONAL
Use `lib/briefing-personal.mjs` (on `claude/assessment-test`, tested):
`personaliseBriefing(briefing, { firstName, route, firms, cvText, missedTopics })` → `{ greeting, firm, concept, cv, route, matched[] }`. Each part is null unless it genuinely matches.
- `firms` = the firms picked in the assessment
- `cvText` = the saved CV text
- `missedTopics` = the topic names from the test results ("Where you lost marks")

The briefing file has three new daily fields for this (`firmMentions`, `concepts`, `sectors`); see SCHEMA.md on `daily-briefing`.

**Show it at the top of story 7 and the member page, before the generic boxes, as up to 3 personal cards** (only the ones that matched):
- **Greeting** replaces the kicker: "James, your 2 minutes for Tuesday".
- **Firm card** (coral left border): `firm.label` in bold, e.g. "J.P. Morgan, one of your firms, is in today's news", then `firm.line`.
- **Concept card** (amber left border): `concept.label`, e.g. "You lost a mark on EV / EBITDA valuation. Here it is in a real deal", then `concept.line`. Members get a "Practise this topic →" link into the test bank, filtered to that topic.
- **CV card** (green left border): `cv.label`, e.g. "Your link: retail, like your work at Patel & Co Accountants", then `cv.line`.
- "For you · {route}" stays as now (`route`).

Rules:
- Max 3 personal cards. Priority: firm, then concept, then CV.
- To fit one screen in story 7, the personal cards push `summary3` out first, then the macro box (macro moves to the member page).
- On the result tile, the subline becomes the strongest personal hook when one exists: "J.P. Morgan, one of your firms, advised on today's biggest deal →". Otherwise use the headline.

Check:
- James (Barclays + J.P. Morgan, missed EV/EBITDA, Patel & Co CV) sees all three cards on 1 Dec.
- Sophie (PwC, missed Accruals) sees no firm or concept card, only the CV/route ones that match. Nothing forced.

---
# AMENDMENT 4 (Rao): the daily briefing EMAIL is for MEMBERS ONLY
- **Free users:** no briefing emails. They only see today's briefing on the site (story 7 and the result tile). No opt-in for free users.
- **Members:** one email each weekday, about 08:45 London, sent by a Vercel cron (`api/cron-briefing-email.js`, schedule `45 8 * * 1-5`, Europe/London) after the scheduled task has written `latest.json` (~08:17).
  - Only send if `latest.json.date` is today and it passes the API validation. Otherwise send nothing that day.
  - Content per member: `personaliseBriefing(briefing, member)` (greeting, firm, concept and CV cards when matched), then "What this actually means", "The big picture", "For you · {route}", the full 60-second pitch + follow-up, and a "Read on The Desk →" link.
  - Subject = the strongest personal hook if one matched (e.g. "J.P. Morgan is in today's news"); otherwise the `headline`.
  - Use `sendBatch()` from `lib/email.mjs` (Resend, 100 per request), with idempotency key `briefing-{date}-{batchNo}` so a retry never double-sends.
  - Include a "Stop these emails" link (member preference `briefingEmail: false`, on by default) and a `List-Unsubscribe` header.
  - Members who turn it off still see the briefing on My Desk.
- Cost note for Rao: Resend Pro ($20/month, 50,000 emails) covers about 2,000 members at 22 emails a month each.
