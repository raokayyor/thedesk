# Result/desk regression audit — 14 December 2026

Baseline: 5b455ecd8e23ac0dd96d23a11628c3f0b7aea0cb (10 December, 15:36 UTC). Compared the HTML entry points and their shared JS renderers, not just static headings.

| Block | Finding | Approved action |
| --- | --- | --- |
| Your home truths | Source and engine data retained; buried at the end of the swipe rail | Screen 3 immediately above Unlock; also once in the full report |
| Profile warnings | Report overview replacement hid warnings | Top of free screen 1 when present; after score/tone in full report |
| The Desk's read | Replacing S.overview hid the whole block | Restore gaps and existing route alternatives only |
| Read strengths / next step | Superseded by engine strengths and nextSteps | Do not restore duplicates |
| Your three priorities | Superseded by nextSteps | Do not restore |
| Target-firm tracker | Overview replacement hid the conditional tracker | Target firms and current deadline-data links on full report; Your deadlines on My Desk |
| Application answer | Still in swipe rail | Full report, original renderer |
| Interview preview/practice links | Still in swipe rail | Full report, original renderer |
| CV question | Still conditional on engine question | Full report when the engine supplies it; never invent a question |
| Competencies | Still in swipe rail | Full report, original renderer and locks |
| Screening/tests | Still in swipe rail | Full report, original renderer and locks |
| Original line review / salary context | Still in swipe rail | Preserved under Lines as an expandable original review |
| Beyond the score / human review | Added after baseline, still required | Retained with Screening, human treatment unchanged |
| Deadline/seminar next card | Async retained in old rail | Full report target/deadline area; no invented dates |
| My Desk tool/workshop/community/Q&A blocks | Retained; phone moves secondary blocks under More from The Desk | Keep; no duplicate restoration |
| Trading League/Society Cup Coming soon | Explicitly removed by approved 11 Dec paste | Do not restore |
| Old pricing/45-minute 1:1 copy | Explicitly superseded | Keep approved current pricing/products |
| Full paid report's other panes | All eleven panes remain | Preserve them and restore the missing overview details |

Full free report order: Score/tone, Profile warnings if present, Three strengths, Lines, Your next three steps, Desk read (gaps/route alternatives), Target firms, Application, Interview, CV questions if present, Competency, Screening, Home truths, Unlock. The former priorities block is not restored.

Screenshots are a fictional Zara fixture with current engine output, not a real student's private report. No account CV or answers were changed. Phone375×812, desktop1366×900, no horizontal overflow; one strengths block, one nextSteps block and one Home truths block in the single-page report. Three new tests cover order/deduplication, warning absence and prevention of paid-content leakage to free results. Required All8 checks passed;1346 numerical recalculations;28 build checks passed.
