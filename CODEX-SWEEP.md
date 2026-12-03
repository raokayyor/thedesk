# Codex: the sweep is now required check #5. Run everything with one command.

Pull `claude/assessment-test` (latest 71e950d) and copy these exactly, with no edits:
- `lib/cv-fault-framework.mjs`
- `lib/why-firm-answer.mjs`
- `lib/competency-answer.mjs`
- `lib/score-story.mjs`
- `lib/free-interview.mjs`
- `lib/competency-rubric.mjs`
- `lib/practitioners.mjs`
- the whole `test/` folder, including the new `test/sweep/` and `test/run-all.mjs`

**Before every deploy that touches the engine:** run `node test/run-all.mjs`. It runs all five checks:
1. Unit tests
2. 400-CV bank
3. Stress
4. Held-out
5. The sweep

If it prints anything other than "All 5 checks passed", **do not deploy**. Send me the output. Don't fix the engine yourself.

What the sweep checks: the same CVs written in 54 real-world layouts (stacked employer/title, tabs, pipes, CAPS, no bullet glyphs, dates first, etc.), held to this bar:
- No heading, job title, employer, date or section name is ever scored as a CV line.
- No real bullet is dropped, and every bullet sits under the right job.
- The university name is exact.
- The "Why" proof and the competency draft come from a real line on the CV.
- **The same CV gets the same score in every layout.** Before this fix, it could differ by up to 13 points.

After deploy, rerun Aarav (s30), Megan (s33), Zara (s31) and Oliver (s32) on live.
