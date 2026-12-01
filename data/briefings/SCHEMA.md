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
