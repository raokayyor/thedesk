## Homepage desktop layout (≥1024px) — www.thedeskfinance.co.uk/

Problem: below the hero, every section is still the phone single column hugging the left, with the right half empty. Fix the layout only. **Phone (<1024px) must look exactly as it does now. No copy changes except the two noted.** All rules go inside `@media (min-width:1024px)`.

### 0. Container
- `.wrap`: max-width 1180px, padding 0 40px. Sections centred in it.
- `section.band`: padding 72px 0. `section.band h2`: 44px.
- Hide `.phone-score-bar` on desktop (it already is above 900px — check).

### 1. Hero — two columns
- `.hero`: `display:grid; grid-template-columns:1.05fr .95fr; gap:64px; align-items:center; padding:40px 0 64px`.
- **Left:** pill "Your finance application coach", H1, subline "For students applying to banks, asset managers and the Big Four.", "What are you aiming for?" chips, CTA (max-width 420px, min-height 58px), small line under it (left-aligned).
- **Right:** the "One line from a student's CV, fixed." card (radius 16px, soft shadow `0 18px 40px rgba(31,42,46,.07)`, "Now it says" text 22px), and **directly under it** the Live seminar strip as its own card (`background:var(--card); border:1px solid var(--line); border-radius:14px; padding:16px 18px; margin-top:16px`). The seminar must not sit as a full-width strip under the hero on desktop.
- **Copy change 1:** desktop H1 becomes the same as phone: **"Find out why you’d be rejected. Then fix it."** (replaces "Find out why you’d be rejected, and let’s fix it before you apply."). 60px, line-height 1.02.
- The desktop small line keeps "We score your CV, answers and tests, then show you what to fix first · 10 mins · no card" but **drop "or explore first →"** (the explore link lives above the footer now).

### 2. Decoder (ChatGPT) — side by side
- Wrap content in a 2-col grid: `grid-template-columns:.8fr 1.2fr; gap:64px; align-items:start`.
- **Left:** kicker, H2 "Ten offers or none? It’s knowing what’s being scored.", then the closing line "A polished answer can still miss the point. We show you what’s being scored…" (17px) moved up under the H2.
- **Right:** the decoder card (keep its existing desktop internal grid: question full width, ChatGPT answer | what's really scored).

### 3. Practitioners + Cydney — side by side
- 2-col grid `1fr 1fr; gap:64px; align-items:center`.
- **Left:** "Our practitioners have worked at" kicker, logo row (allow wrap to 2 lines, gap 10px 22px), H2 "Built and checked by people who’ve done the job." (40px), faces + "130+ years in finance / Meet the team →".
- **Right:** Cydney testimonial card (`margin:0`, quote 27px). Same approved words.

### 4. Pricing
- Kicker + H2 centred (`text-align:center`, H2 max-width 22ch, auto margins).
- Tiers: `grid-template-columns:1fr 1.15fr 1fr; gap:20px; margin-top:40px; align-items:stretch`. Each tier is a flex column with the button pinned to the bottom (`margin-top:auto`), so all three buttons line up.
- Member tier raised: `transform:translateY(-12px); box-shadow:0 22px 44px rgba(31,42,46,.18)`.
- **Copy change 2 (member tier on desktop):** use the same 5 ticks as phone (Every weak CV line fixed · Interview coach for your firm · Application answers for your firms · Tests and assessment centre practice · One question to a real practitioner) + the collapsed "See everything included", instead of the long 5-bullet full list. Keep "About £7.40 a month" off desktop too — one price line only: "for the year · one payment · no auto-renewal". Then "See what members get: a sample report →" and the white "Start my free assessment →" button.
- Free tier and "From £249" practitioner tier as they are now.

### 5. Below pricing
- "Or explore the tools on a sample CV →" centred, then footer. Unchanged.

### 6. Check
- At 1440×900: page height ≈ 2,450–2,600px; hero CTA and the CV-fix card both fully visible above the fold; no section has an empty right half.
- At 1024 and 1280 the two-column sections still fit without overlap (drop gap to 40px at ≤1180 if needed).
- At 390×844 nothing changes versus today.
- Bump `?v=` on changed CSS.
