## Homepage trim (phone first) — index page served at www.thedeskfinance.co.uk/

Goal: cut the phone homepage from ~4.7 screens to ~3.3. Two clear CTAs (hero + £89 box) plus the sticky bar and one quiet explore link. **Copy changes only where listed — do not reword anything else.** Desktop can follow the same cuts.

### 1. Hero (`section.hero`)
- In `.hero-review-note .phone-copy`, remove the `a.explore-first` ("or explore first →") and the trailing " · ". Phone line becomes: `Free · 10 mins`.
- Leave the desktop-copy span as is.
- Keep everything else (H1, barista fix card, Start my free assessment, live seminar strip) unchanged.

### 2. Remove these sections entirely
- `section.goldman-block` ("How do I submit an application that gets through?")
- `section.band.rounds` ("Membership · £89 for the year / One membership. Every round." swipe list). Its assets can stay in /assets/toolkit, just not on the homepage.
- `section.final` ("See inside before you start… Explore The Desk: it's free → / or start my free assessment →")

### 3. People section (`section.people-section`)
- Remove the "See all live sessions →" link.
- **Move** the testimonial slot (`aside#approvedProof`, `data-testimonial-slot="pricing"`) from `#homepagePricing` to the end of `.people-section`, after the "130+ years in finance / Meet the team →" row. Keep `testimonials.js` working — if it targets the slot by `data-testimonial-slot="pricing"`, rename the slot value to `"people"` and update the JS, or leave the value and just move the element. Approved-quote rules unchanged.

### 4. Pricing (`section#homepagePricing`)
- Kicker text: `Membership` → `Membership · £89 for the year`
- Keep the H2 "A whole recruiting year for less than one CV rewrite."
- Main tier on phone:
  - `.member-phone-list` becomes these 6 ticks (in this order):
    1. Every weak CV line fixed
    2. Interview coach for your firm
    3. Application answers for your firms
    4. Tests and assessment centre practice
    5. One question to a real practitioner
    6. Daily markets briefing, emailed every weekday — **only add this once the members-only briefing email is live**; until then show 5 ticks.
  - **Keep** `details.member-included` ("See everything included", collapsed by default) directly under the ticks. Make sure its list includes "Up to 12 rechecks over 12 months" and "Community" (already there) and, once live, the daily briefing.
  - Link text: "See a sample member report →" → "See what members get: a sample report →" (same href).
  - Button text: `Start with my free assessment →` → `Start my free assessment →` (same href `/assessment-start.html`).
  - Remove `p.small` "Everything works on phone and laptop. The deepest interview review is on laptop."
- Remove `.phone-pricing-links` entirely (the "Or start free: your score and the 3 lines…" and "Want a person? Sessions from £99 →" links).
- Desktop: keep the three tiers for now, BUT remove "Sessions from £99 / One session · £99" from the practitioner tier copy — show `Membership + 2 sessions · £249` and `1:1 support · £3,000` only, with the tier price line `From £249`. (Matches the £249 shown on the free result.)

### 5. Quiet explore link before the footer
Insert directly before `<footer>`:
```html
<p class="home-explore"><a href="/my.html?explore=1">Or explore the tools on a sample CV →</a></p>
```
```css
.home-explore{text-align:center;margin:8px 0 26px;font-size:14.5px}
.home-explore a{color:var(--mute);text-decoration:underline;text-underline-offset:3px}
```

### 6. Keep unchanged
- Sticky `.phone-score-bar` ("Free assessment · 10 mins · Start →").
- The ChatGPT decoder section, header, footer/disclaimer, analytics scripts.
- `#deadlineCount` (still hidden on phone).

### 7. Check
- At 390×844: page height ≈ 2,800–2,950px (was 3,963). Order: header → hero (+ live seminar) → decoder → practitioners + Cydney → £89 box → explore link → footer.
- Exactly two "Start my free assessment →" buttons on the page body (hero + £89 box) plus the sticky bar.
- No "£99", no "3 lines", no "explore first" anywhere on the homepage.
- All links still resolve; no console errors; testimonial renders in its new spot.
- Bump cache-busting `?v=` on any changed CSS/JS.
