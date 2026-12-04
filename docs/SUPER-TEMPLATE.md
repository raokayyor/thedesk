# The Desk super template (the CV framework)

One frame drives everything:

1. **Free assessment.** It shows what's weak (the line engine) and what's missing (template boxes and layout).
2. **Deep review (members).** It asks about every weak line and every empty box.
3. **Export.** It fills the template with the student's own answers.

Rules below are either **taken** (with where they're enforced) or **rejected** (with why). New sources get added here first, then built.

## Sources so far

| # | Source | Used for |
|---|---|---|
| S1 | The Desk line engine (Kayyor + practitioners) | Line faults, scoring, competencies |
| S2 | Trackr CV template (.docx, Kayyor, 4 Dec) | Layout conventions only. Never redistribute their file |
| S3 | Generic experienced-hire template (PDF, 4 Dec) | Bullet formula, most-important-first, bullets per role |
| S4 | Calibre CV Big Four guide (web, 4 Dec) | Accountability over membership, typos, CV ↔ form consistency, Big Four volunteering |
| S5 | AI overview: Big Four audit CV (4 Dec) | Relevant modules, bullet formula. Its firm cut-off claims are unsourced and unused |
| S6 | Investment banker's CV video transcript (4 Dec) | Two filters (software, then a person), 10–15s first read, all-black text, one point per bullet, defensible numbers, no profile for students |
| S7 | Student spring-week video transcript (4 Dec) | Send a PDF and keep the Word file, show selectivity ("1 of 40"), compare with the team, applications reviewed as they arrive, test practice, use firm values in judgement tests. "Use ChatGPT to find a template": rejected, we give them the template |

## Layout: `lib/cv-template.mjs` (`exportCv`, `renderCvHtml`)

| Rule | Source | Status |
|---|---|---|
| One page, one column, A4, 1.5cm margins | S2, S6 | taken |
| Times New Roman 11pt, name 24pt centred, contact centred | S2 | taken |
| Contact: email \| phone \| LinkedIn as a hyperlinked word, no town | S2, S6 | taken |
| Section heads bold underlined CAPS. Order: Education → Work experience → Extracurricular activities → Skills & interests | S2, S6 (students: education first) | taken |
| Entry header: Employer \| location (bold), then Title \| dates (italic), on a right tab | S2 | taken |
| Bullets: no full stops, strongest first (a line with a number leads) | S2, S3 | taken |
| Skills as italic "Label:" plus items (Technical Skills, Languages, Certifications, Interests) | S2, S6 | taken |
| All-black text, no photo, icons, text boxes or columns | S6 | taken |
| Professional qualifications (CFA, ACCA) listed under Education | S6 | later |
| Hidden tables for alignment | S2 | rejected: a tab stop gives the same look and screening software reads it more reliably |
| A town in the contact line | S5, S6 | rejected for now: we follow S2, and we never store an address |
| Personal profile, 3–4 lines | S3, S5 | rejected for students (S6 agrees). If kept: one line of facts |
| "Core strengths" list | S5 | rejected: adjectives, which the engine marks down |
| Photo, two pages, 5–8 bullets per job | S3 | rejected for UK students |

## Boxes: `lib/cv-template-check.mjs` (`templateCheck`, `SLOTS`)

The boxes are: email, phone (detected only, never stored or filled), LinkedIn, graduation dates, degree, grade, relevant modules (route examples), A-levels, dates and title for every job, extracurricular (the Big Four version asks about volunteering, from S4), technical skills (route examples), languages, certifications, and specific interests.

- Each box has a weight, a question, a reason shown with the question, and a tip.
- `missingTruth()` is the free home truth "Is anything missing from my CV?". It shows the top three missing boxes and "{n} of {m} boxes filled".
- `fillSlots()` writes the student's answers into their CV. Each answer is checked first: a LinkedIn answer must be a linkedin.com/in/ address, dates need a year, a grade must look like a grade, and answers are capped at 30 words.
- A filled box never changes the 0–100 score. Template completeness is shown as its own number.

## Layout notes: `layoutCheck(raw, file?)`

**From the text:** mixed date styles, mixed bullet symbols, full stops on some bullets only, length over 750 or under 220 words, LinkedIn mentioned with no address, generic profile, non-standard headings, more than 5 bullets in a job, bullets over 26 words, and typos from a fixed list.

**From a Word file:** page count, photo, text boxes, columns, more than 2 fonts, text under 10pt, blank-line spacing, dates not on the right, LinkedIn not linked, and coloured text.

**From a PDF:** page count, made in a design tool (Canva and similar), and LinkedIn not linked.

## Lines: `lib/cv-rewrite.mjs` (the engine)

| Rule | Source | Status |
|---|---|---|
| Strong verb → what → scale (count in brackets) → result | S1, S3, S5, S6 | taken |
| "Supported / assisted / responsible for" marked down | S1, S4, S6 | taken |
| Numbers must be defensible: only numbers the student gave | S1, S6 | taken |
| A separate writing-quality gate (no glued answers, vague endings, repeats, over 30 words) | Codex finding, 4 Dec | taken |
| "Stretch the truth" or add keywords for work you didn't do | S6 | **rejected**: students get caught at interview, and it breaks "only your words" |
| Tailor to the job description's keywords | S6 | later: paste a job description, see which of its words you've genuinely earned |

## Tips: `lib/cv-tips.mjs`

There are 23 short tips, each tied to a box, layout note or line fault, so a tip always explains something on this student's CV.

- A tip shows **no name** ("From the team") until a practitioner has approved its wording. Then set `by: 'rao'` and it shows Kayyor Rao.
- No tip is ever attributed to someone who hasn't approved it.
