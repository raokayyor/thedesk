# Why-firm answers: The Desk editorial rubric

Written applications first. This is our internal quality standard, not a bank's hiring rubric. A high structure score does not establish that an answer is convincing.

## Build the argument

1. **Hook:** answer why this firm and the selected division directly. Give a reason, not a compliment.
2. **Platform:** choose a sourced capability, client problem, team or relevant transaction. Explain what makes it interesting; do not paste a website description or league table.
3. **Personal connection and proof:** connect that reason to the strongest relevant activity in this student's CV or confirmed answers. Explain the connection rather than putting two unrelated facts beside each other.
4. **People, when real:** use a genuine conversation and its substantive insight if the student supplied one. Never invent a contact or infer culture from a brand. No networking is not an automatic failure.
5. **Contribution and direction:** say what the evidence equips this person to bring to junior work, and why this is a sensible next step. Do not repeat the proof sentence using different adjectives.

These are reasoning steps, not five compulsory paragraphs. The original four parts remain the explanation shown to the student: firm reason → personal link → proof → contribution. People / Platform / Proof strengthens those parts. It does not replace them with a different competing template.

Use the actual question and word limit. Remove the arbitrary four-sentence, 90-word restriction when migrating the old builder. A written answer needs enough depth to explain its reasoning, without padding a thin CV. Interview answers are a separate spoken adaptation: short thesis, two or three supported reasons, personal proof and a natural close, rehearsed around 60–90 seconds. Do not impose a spoken time limit on an application answer.

## Score the quality, out of 100

Each dimension is rated 0–4 using the full anchors in `lib/why-firm-quality-rubric.mjs`. Points equal rating / 4 × weight. Every positive rating needs an exact answer excerpt and an explanation; substantive dimensions also need evidence source IDs.

- **Firm and division relevance — 20:** a precise reason for choosing this seat, supported by firm research. A broad description of services alone is weak.
- **Personal reasoning — 20:** explain how the student's experience or confirmed preference leads to this choice. “That appeals to me” earns no automatic marks.
- **CV proof — 20:** select the strongest relevant personal action and explain its relevance. Use supported results or numbers where available; do not invent or demand a number for every kind of work.
- **Meaningful research — 15:** interpret a platform example, real transaction or genuine conversation. Naming one without explaining its significance is weak.
- **Contribution — 10:** a concrete, proportionate contribution to the work. “I would bring” earns no automatic marks; the closing must add meaning.
- **Distinctiveness — 5:** both the bank-name and candidate-name swap tests matter. The reasoning must change when either changes. Do not pretend a common capability is exclusive.
- **Writing — 5:** natural, precise prose; no repeated ideas, awkward joins, vague abstractions or inflated language.
- **Application fit — 5:** answer the exact question within its stated limit, in written prose with enough depth and no padding.

## Evidence and rejection rules

Every claim is mapped to its evidence: CV, student-confirmed answer, or official firm source. Candidate motivation cannot be verified from a CV action alone. Proposed motivation can be offered for confirmation, but cannot be graded as established personal insight.

For a deal, record the adviser, client, side, status, date and official source. A possible offer is not a completed acquisition. A live deal does not earn points just because it is recent. A sourced platform example is a valid alternative where no relevant deal is available.

Reject fabricated experience, outcomes or conversations; unconfirmed motivation presented as fact; unsupported firm claims; wrong firm/division; wrong transaction role/status; contradictions; broken grammar; or repeated meaning. Exact phrase matching alone cannot catch semantic repetition.

**Release standard: at least 85/100, every dimension at least 3/4, complete evidence audit and no hard failures.** If firm relevance, personal reasoning or CV proof is below 3/4, the score is capped at 59. Good grammar cannot compensate for a weak argument.

Draft → review against each anchor → identify specific failures → revise → re-review. An unresolved failure stays unresolved; never inflate the score to make the answer display. Ask the smallest useful follow-up when evidence is missing. Do not suppress an honest draft merely because a student has a weak CV, but do not label it excellent.

## What each source contributes

- [The user's IGotAnOffer article](https://igotanoffer.com/blogs/finance/why-goldman-why-morgan-stanley-why-jp-morgan-questions): research the particular firm and connect the choice to the candidate; avoid interchangeable praise.
- [The user's Offer Tutoring article](https://offertutoring.com/blogs/ourjournal/how-to-answer-why-jp-morgan-in-2027-with-example): specific attraction → personal connection → forward direction. Spoken rehearsal is distinct from application prose.
- [The user's FinancialCareers discussion](https://www.reddit.com/r/FinancialCareers/comments/p3qqmr/how_to_give_a_good_answer_for_why_this_bank/): practical perspectives on differentiation and real people; anecdotal comments are not evidence of current bank facts or culture.
- [The user's Wall Street Mastermind article](https://wallstmastermind.com/why-our-bank-investment-banking-interview-answer/): research real people, relevant deals, the intended work and development. Explain the insight instead of dropping names.
- **The user's People / Platform / Proof template:** direct hook, relevant platform/work, genuine people insight when available, personal proof and a concrete close. The rubric combines these principles; it does not copy an article's script or adopt its bank stereotypes as facts.

## Implementation status

The shared writing instructions include this complete rubric, so the local application-writer and full-review prompts consume the same criteria. The evaluator checks reviewer evidence, weights, caps and release eligibility. It requires a supplied semantic review: it is not an automatic truth checker and does not infer persuasive quality from keywords.

The deterministic assembler now supplies firm-source context only. The free result automatically requests the new server-side writer: draft → separate editorial review → one revision and re-review if needed. The same weighted gate controls release; a failed answer is withheld and the saved check remains usable. The old keyword score is not displayed as the quality of the new answer. Ownership, selected firms, quota and versioned saved-result cache apply. No claim is made that automated editorial review is a bank's grade or a human practitioner's personal review. Deployment verification and actual provider checks are recorded in HANDOVER.md.
