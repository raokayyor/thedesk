## Free result: replace story 7 "Today" with "Deadlines" (+ tracker upsell)

Remove the daily briefing story (see previous paste) and add a new last story, **Deadlines**, before the black "Everything we found, fixed" £89 screen. Order: Lines · {Firm} · Interview · Competencies · Tests · ATS · **Deadlines**. Mock: design/deadlines-story-mock.html.

### Data — tracker only, never invented
- Source: the same programme data the tracker uses (`lib/programmes.mjs` → `loadProgrammes()`; fields firm, name, area, type, status, opens, closes, rolling, entry, url) plus the tracker's `CHECKED` date. Serve it via a small endpoint (e.g. `GET /api/deadlines?firms=Barclays,J.P. Morgan&route=ib`) — no client-side scraping of tracker.html.
- Match: student's picked firms (from the assessment targets) + route → programme `area` (ib → Investment Banking, markets → Markets/Sales & Trading, am → Asset/Wealth Management, big4 → Audit/Tax/Advisory/Consulting areas, consulting → Consulting). Type: if the student's target stage/type is stored, use it; otherwise prefer Summer internship, then Graduate, then Spring week.
- Per firm show ONE best row. Priority: open (with closes date) → open (no deadline) → opens {date} → not confirmed. Skip closed rows. Max 3 rows.

### Variant A — at least one picked firm has a row
- Kicker "Deadlines · 7 of 7". H2 "Where your firms are right now". Sub "{Route} · from our deadline tracker".
- One card per firm: firm (small caps) · programme name · status pill + detail:
  - open + closes → green "Open now" + "Closes {d MMM} · {n} weeks left" (if ≤21 days, amber pill "Closes in {n} days")
  - open, no closes → green "Open now" + "No deadline published · apply early"
  - opens date → amber "Opens {d MMM}"
  - not confirmed → grey "Not confirmed" + the tracker's own short note (e.g. "dates not published yet")
- Message (pick by best status):
  - any closes ≤21 days → "That's {n} days. **Fix your lines before you apply**, not after."
  - open, no deadline → "No deadline published, so the tracker says apply early. **Fix your lines before you apply**, not after."
  - opens later → "You have until {date}. That's time to fix every line we found."
  - only not-confirmed → "Dates aren't out yet. That's time to fix every line we found."

### Variant B — none of their firms have a usable row (or no firms picked)
- H2 "Applications are open now". Big number = tracker's real "open now in London" count for their route/sector, plus the tracker's own supporting line (e.g. "4 of them are only for the bank's own summer interns."). "Your firms: {firms} · Dates not published yet" card if firms were picked.
- Message: reuse the tracker page's own copy for that sector (bulge bracket: "At the big banks, the graduate job is usually won a year earlier, in the summer internship.") + bold "The CV you send then is the one that counts."
- If the route has no tracker data at all → skip the story entirely (6 stories).

### Always
- Source line: "Checked {CHECKED as d MMM} · always confirm on the firm's own site."
- Tracker upsell card (outlined, not black — the black block is the £89 screen next): **"Track every programme for your firms"** / "See what's open, what's closing and what's next in one place, in your Desk. Members get an alert when a firm you follow opens or closes." Tap → tracker.html filtered to their firms. **[RAO: confirm alerts are member-only before shipping this line; if alerts are free, change to "Get an alert when a firm you follow opens or closes."]**
- Button: "See everything we found →" (to the £89 screen).
- £89 screen: add one tick "Deadline tracker with alerts for your firms" (same confirmation as above).
- Analytics: story_view deadlines (variant A/B), tracker_upsell_click.

### Check
- James (IB, Barclays + J.P. Morgan): Variant A — Barclays "Open now · No deadline published", J.P. Morgan "Not confirmed".
- IB with no firms: Variant B with the real open count.
- Route with no tracker data: story skipped, progress shows 6.
- No dates, counts or notes that aren't in the tracker data. Checked date shown.
