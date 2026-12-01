# Codex: daily morning briefing on the site + a tile on the free result

## Where the content comes from
A scheduled task writes a new briefing every weekday at ~08:17 London to the branch **`daily-briefing`**:
- `data/briefings/YYYY-MM-DD.json`
- `data/briefings/latest.json`

The schema and hard rules are in `data/briefings/SCHEMA.md` on that branch. Today's real file is already there (2026-12-01).
- Don't merge `daily-briefing` into main. The site reads it live.

## 1. API: `api/briefing.js`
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

## 2. The one-page briefing: `briefing.html?date=…&route=…` (mock: `design/briefing-tile-mock.html`)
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

## 3. A tile on the free result (final "Everything we found, fixed" screen)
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

## 4. Members
- **My Desk:** a "Morning briefing" card with today's headline → briefing.html.
- **Replace the current newsflow feed** (Rao: "the stuff coming in is dogg poo") with this briefing as the main item. Keep the old feed only below it, under "More headlines", or remove it.
- **Archive:** `briefing.html?date=…`, with a date list from the GitHub contents API (members only).

## 5. Tracking
Track opens of the tile from the result, the expand of "Read the full answer", and the £89 taps from the return bar on the briefing page.

## Checks
- `/api/briefing` returns the 2026-12-01 file and validates it.
- A broken file (delete `pitch`) → the API serves the previous valid day.
- `briefing.html?route=big4` shows the Big Four angle ("Cash-and-share deals need careful due diligence…").
- The tile is on the final screen under £89; tapping it opens the page with the return bar.

## UPDATE: the FREE view (from the result tile). Mock: `design/briefing-free-view.html`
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
