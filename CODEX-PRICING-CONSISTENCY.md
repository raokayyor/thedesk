# Codex: pricing and names, the same on every page

UI and copy only. No engine change.

## The three plans (exact names and prices)
| Plan | Price line | Under it |
|---|---|---|
| **Member** | **£89 for the year** | One payment · no auto-renewal · or 3 interest-free payments with Klarna · about £1.71 a week |
| **Member + 1:1** | **£349, paid once** | Everything in Member, plus 2 one-to-one sessions with a practitioner |
| **Full 1:1 support** | **£3,000 per season** | Someone who has worked in finance for 20+ years, with you from first application to offer |

- **Pricing tables:** remove the **Free / £0** column everywhere (signup.html and anywhere else). The free assessment stays as the "Check my CV free →" button. It isn't a plan.
- **The £99 single session:** keep it on the 1:1 page only, as a small link ("Just need one session? £99 →"). Not in any pricing table.
- **One name per plan:**
  - Replace every "Full Cycle" with "Member", including on fullcycle-plan.html.
  - Replace every "Member + Practitioner" and "Membership + 2 sessions" with "Member + 1:1".
  - Replace "1:1 support, application to offer" with "Full 1:1 support".
- **One per-period figure:** "about £1.71 a week". Remove every "about £7.40 a month".
- **Fix the typo** "£89 for the year a year" on fullcycle-plan.html.
- **"Less than one CV rewrite":** remove it from every page until Rao confirms the comparison.

## People
- **Remove Jim Staples** everywhere (fullcycle-plan.html and anywhere else).
- **Darren Weston:** "Portfolio Manager, 1OAK Capital · ex-Nomura credit trading · 20 years' experience". Firms: Nomura, 1OAK Capital.
  - Take this from `PEOPLE.darren` in `lib/practitioners.mjs` (pull `claude/assessment-test`). Don't type it by hand.
  - No quote from Darren until he approves his wording.
- **Peter Cheley: 30 years' experience**, everywhere. Some pages may still say 40. Neil Robertson is also 30 years.
- **Every practitioner's name, title and years** come from `PEOPLE` in `lib/practitioners.mjs`. Search the site for any hand-typed versions and replace them.

## Check before deploy
- Search the built site for "Full Cycle", "£7.40", "Member + Practitioner", "Membership + 2", "Jim Staples", "a year a year", "£0" and "CV rewrite". There should be zero matches in visible text.
- Screenshot the homepage price section, signup.html and one-to-one.html at 375px.
