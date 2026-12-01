# Daily briefing files (written by the weekday scheduled task)

`data/briefings/YYYY-MM-DD.json` and `data/briefings/latest.json` (same content). UK date, written ~08:20 London, Mon–Fri.

```json
{
  "date": "2026-12-01",
  "generatedAt": "ISO timestamp",
  "headline": "One-line story of the day (≤ 12 words)",
  "summary3": ["3 one-line bullets (≤ 14 words each) for the free 30-second read: rates/macro, markets, deal"],
  "roundup": [ { "tag": "UK rates|UK prices|FTSE|US overnight|Deal", "text": "≤ 2 short sentences, key numbers in **bold**", "sources": ["url"] } ],
  "macro": "The big picture (≤ 45 words): what today's rates/inflation/growth data means for the economy and markets, in plain English, no new numbers beyond the roundup",
  "takeaway": { "everyday": "why it matters to UK consumers/businesses", "nuance": "WHAT THIS ACTUALLY MEANS: the interpretation of the day's key story (≤ 70 words), the incentive or contradiction behind it", "divisions": [ { "division": "M&A|ECM|DCM|Restructuring|Sales & Trading|FIG M&A", "why": "one line" } ] },
  "deal": { "name": "Buyer / Target", "status": "announced|reported|speculation", "value": "£… / €…", "advisers": ["only advisers named in the announcement"], "source": "url" },
  "pitch": "130–150 word spoken answer to: What is a recent market story you've been following?",
  "followUp": { "q": "…", "a": "2 sentences" },
  "firmMentions": [ { "firm": "canonical name from the FIRM LIST below", "line": "≤ 25 words: what the firm did in today's news", "source": "url" } ],
  "concepts": [ { "topic": "e.g. EV/EBITDA", "keys": ["lower-case aliases used to match a student's missed test topics"], "line": "≤ 30 words: the concept shown in today's real numbers", "source": "url" } ],
  "sectors": [ { "sector": "e.g. retail", "keys": ["lower-case words that would appear on a student's CV, e.g. retail, shop, supermarket"], "line": "≤ 25 words: how today's news hits businesses in this sector" } ],
  "routeAngles": { "ib": "1–2 sentences", "markets": "…", "am": "…", "big4": "…", "consulting": "…" },
  "sources": [ { "title": "…", "url": "…" } ]
}
```

## Hard rules (the task must follow; the site must refuse a file that breaks them)
1. Every number and company name appears in at least one listed source from the last 36 hours.
2. `deal.status` is "announced" only if the companies announced it (RNS/press release). Rumours = "reported"; broker scenarios = "speculation" and are never used in `pitch`.
3. Advisers: only those named in the announcement. If none are public, `advisers: []`.
4. Word limits: roundup ≤ 250 words total; pitch 130–150; followUp.a ≤ 2 sentences.
5. British English. No "world-class", "prestigious", "passionate".
6. If research fails or sources are thin, write nothing and keep yesterday's `latest.json`.

## Personalisation fields (written every day)
- `firmMentions`: every firm from the FIRM LIST that appears in today's sourced news (advising, reporting results, being bought, hiring, fined…). Empty array if none. Never stretch: the firm must actually be in a source.
- `concepts`: 2–4 finance concepts that today's news shows with real numbers (e.g. EV/EBITDA, takeover premium, merger arbitrage spread, inflation vs rates, bond yields, dividend yield). Keys must include the common names students see in tests: e.g. EV/EBITDA → ["ev/ebitda","ev / ebitda","ebitda multiple","enterprise value"].
- `sectors`: 2–5 sectors hit by today's news, with CV-style keywords (retail, hospitality, restaurant, housebuilding, property, mining, energy, pharma, banking, insurance, manufacturing, tech, consulting, audit, charity…).

FIRM LIST (canonical names): Goldman Sachs, J.P. Morgan, Morgan Stanley, Bank of America, Citi, Barclays, HSBC, UBS, Deutsche Bank, BNP Paribas, Lloyds, NatWest, Santander, Investec, Rothschild & Co, Lazard, Evercore, Jefferies, Perella Weinberg, Centerview, PJT Partners, Moelis, Houlihan Lokey, BlackRock, Schroders, Fidelity, M&G, Legal & General, Deloitte, PwC, EY, KPMG, McKinsey, BCG, Bain.
Count a bank's division as the bank (J.P. Morgan Cazenove → J.P. Morgan; Rothschild & Co → Rothschild & Co).
