# Codex: remove Rao's quote on AI screening, and tidy What's next

UI only. No engine change. Mock: `design/whats-next-mock.png`.

## 1. AI screening
- Remove the Kayyor Rao quote card ("This stuff is a lay-up…").
- Don't add anything in its place. Everything else on the page stays as it is, including the tests MEMBER row.

## 2. What's next: one screen, no scrolling
In this order:
1. **Title:** "What's next."
2. **"OPEN NOW FOR YOU":** at most 3 deadline rows.
   - Each row: programme name (bold), "Firm · route" (small, grey) and "Closes {date}" (amber, right-aligned).
   - Take them from the tracker only. Never invent or guess dates.
   - If none of their target firms are open, show up to 3 programmes open now on their route (trust fixes 6.5). Never show an empty "No deadlines right now".
   - Under the rows, a single link: "See all deadlines →". No other text.
3. **"TALK TO PEOPLE WHO DID THE JOB": the weekly Ask Me Anything,** as one light card.
   - **Data:** set up the AMA as one recurring event in the seminars data, not a one-off: `{ title: 'Ask me anything', day, time, frequency: 'weekly' | 'fortnightly', hosts: [{ date, practitionerKey, topic }] }`. Rao fills in the day, time, frequency and the host for each date. Don't pick these yourself.
   - **Card:**
     - "ASK ME ANYTHING · FREE"
     - "Every {day}, {time}" in serif. If fortnightly: "Every other {day}, {time}".
     - "This week: {host name} · {topic}", with the host's real photo (initials if there's no photo yet). Take the name from `PEOPLE` in `lib/practitioners.mjs`.
     - A dark "Save my place →" button.
   - **If no host is set for the next date,** hide the "This week" line and show the day and time only.
   - Never show attendee numbers.
   - **Recordings:** if a session is recorded, put it in the members' area as "Past sessions". Not on this screen.
   - **Check the host names are right.** There was a "Peter Green" on live: it should be Peter Cheley unless that's a real, different person.
4. **Under the card, one line:** the team face row (`TEAM_ROW` from `lib/practitioners.mjs`: Rao's real photo, initials for the others), then "Can't make it? **Ask the team a question →**".
   - The link goes to `/one-to-one.html?from=whats-next&route=<route>&score=<score>`.
5. **Buttons:** "← Back" and "See everything we found →", as now.

## Remove from What's next
- Anything else currently on it: other seminar cards, explanations, "members only" seminar cards.
- The AMA card and one line to the team is all it holds.

## Funnel report
- Log `ama_save_whats_next` and `ask_team_whats_next` as separate clicks.

## Check before deploy
Screenshot at 375px and 1920px with:
- Aarav (no target deadlines open, so the route fallback shows).
- Megan (Big Four).

Both must fit on one phone screen.
