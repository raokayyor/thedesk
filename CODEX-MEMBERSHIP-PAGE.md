# Codex: rebuild the membership page (membership-start.html)

UI and copy only. No engine change. Mock: `design/membership-mock.png` and `design/membership-mock.html`.
Do this after the pricing-consistency paste, which sets the plan names and prices it uses.

## Keep the page lean: only what's in the mock
Use the site's light style (paper background, EB Garamond headings, Figtree body), not the dark result style. In order:

1. **Header:** The Desk logo and "Log in" (or "My Desk" if signed in).
2. **Headline:** "Get it fixed, with people who did the job."
3. **Team row:**
   - Overlapping round photos for `TEAM_ROW` from `lib/practitioners.mjs`: Rao's real photo, initials for the others until their photos arrive.
   - Next to them: "15 to 30 years each in banking, markets, asset management, audit and HR."
4. **Three plan cards,** stacked on phone and side by side from 768px wide:
   - **Member:** highlighted with a dark 2px border and a small "RECOMMENDED" tag.
     - "£89 for the year".
     - Bullets:
       - Every CV line graded and rewritten with you
       - Interview and test practice, built from your CV
       - Your deadlines and the weekly Ask me anything
     - A dark button: "Become a member · £89 →", which goes to the current £89 checkout.
     - Under it, small: "One payment · no auto-renewal · or 3 payments with Klarna · about £1.71 a week".
   - **Member + 1:1:**
     - "£349 paid once".
     - Bullets:
       - Everything in Member
       - 2 sessions with a practitioner: your CV and firms, then a mock interview
     - An outlined button: "Choose Member + 1:1 →", which goes to the existing £349 checkout.
   - **Full 1:1 support:**
     - "£3,000 per season".
     - One bullet: Someone with 20+ years in finance, with you from first application to offer
     - An outlined button: "Talk to us →", which goes to `/one-to-one.html?from=membership`.
5. **"Have a tester code?":** a small underlined link. It opens the existing tester-code form inline. Keep the tester flow exactly as it is; only hide it behind the link.

## Remove from this page
- "Saved checks. Full membership when you're ready." and the paragraph under it.
- "Keep using my Saved checks →".
- The free / £0 option.
- "Less than one CV rewrite".
- The always-visible tester-code box. It moves behind the link.

## Keep working as now
- The `return=` parameter: after checkout or sign-in, send them back to where they came from (for example the interview page).
- Sign-in or verification before payment, as now.

## Funnel report
- Log `membership_view`, then `plan_click_member`, `plan_click_member_1to1` and `plan_click_full_1to1`.

## Check before deploy
- Screenshot at 375px and 1440px.
- The whole page must fit on about two phone screens.
- Every plan name, price and practitioner detail must match the pricing paste and `PEOPLE`. None are typed by hand.
