## BUILD: Story 7 "What's next" (deadlines + live seminar) + two new live sessions

Rao approved layout A (mock: design/whats-next-story-mock.html, left phone). Build it now. Data rules from CODEX-DEADLINES-STORY.md apply (tracker data only, CHECKED date shown, skip closed rows, no invented dates).

### Part 1 — Remove "Today"
- Free result: remove story 7 "Today" + the Today tile on the final screen + any /api/briefing call on free pages. briefing.html stays for members.

### Part 2 — Story 7 "What's next" (one 390×844 screen, no scroll)
- Story bar label "What's next"; kicker "What's next · 7 of 7".
- TOP: H2 "Where your firms are right now", sub "{Route} · from our deadline tracker". Up to 3 firm cards (one best programme per picked firm; status pill + detail per the deadlines rules). One message line by best status. Text link "Track all your firms' dates →" (tracker filtered to their firms). Source line "Checked {d MMM} · confirm on the firm's own site."
- If none of their firms has a usable row → fallback layout B (open-count card + sector line), same screen.
- Divider, then BOTTOM: kicker "● LIVE SEMINAR" + seminar card: host photo or initials (44px) · title · "{Day d MMM}, {time} · {audience}" · outlined button.
  - Session choice: next upcoming within 30 days, preferring `route` match to the student's route (see Part 3), else the soonest.
  - openToAll true → button "Save my place →" (events.html#id).
  - openToAll false (members) → button "Members only · see how to join →" (→ the £89 screen / signup). This is the seminar upsell.
  - No upcoming session → hide the bottom half.
- No tracker data AND no session → skip the story (6 stories).
- Button: "See everything we found →".
- £89 screen: add tick "Deadline tracker for your firms" (alerts wording pending Rao).
- Analytics: story_view whats_next (variant, seminar id), tracker_link_click, seminar_click (id, openToAll).

### Part 3 — Live sessions data (live-sessions.js → window.DeskLiveSessions)
Add a `route` field to every session (ib | markets | am | big4 | consulting | all) and add two sessions:

```js
{ "id": "peter-am-qa-dec", "title": "Asset Management Q&A", "host": "Peter Cheley", "initials": "PC",
  "credential": "30 years in banking and asset management", "route": "am",
  "startsAt": "2026-12-12T19:00:00Z", "capacity": 50, "audience": "Free for members", "openToAll": false },
{ "id": "darren-trader-dec", "title": "Ask me, I'm a trader", "host": "Darren Weston", "initials": "DW",
  "credential": "Trader · Nomura", "route": "markets",
  "startsAt": "2026-12-18T19:00:00Z", "capacity": 50, "audience": "Free for members", "openToAll": false }
```
- Existing: "banking-ama" → route "ib"; "peter-asset-management" → "am"; "assessment-centres-brigitte" → "all".
- Do NOT use /assets/illustrative/peter-placeholder.jpg for Peter in the story or anywhere new — it is not his photo. Initials until a real approved photo is added. Same for Darren (initials "DW").
- 19:00Z = 7pm UK in December. **[RAO to confirm both times, members-only vs open to all, and Darren's credential line (current or former Nomura).]**

### Check
- James (IB, Barclays + J.P. Morgan) on 1 Dec: Barclays "Open now · No deadline published", J.P. Morgan "Not confirmed", seminar = "Ask me anything on banking · Fri 4 Dec, 6pm · Free · open to everyone" → "Save my place →".
- A markets student after 4 Dec → Darren's session with the members button. An AM student → Peter 12 Dec.
- One screen at 390×844; button visible without scrolling.
- Homepage seminar strip and events.html show the two new sessions with correct UK times.
