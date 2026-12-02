# How the collected research is used today

Audited 2 December 2026 against code commit `d554033d0c11098aedfa2fa81edaeec8dce87e84`. This branch exports documentation only. It does not change prompts, approval status, code, source retrieval or deployment. The later requested accounting/WSO imports are a separate operation and are not silently included in this historical snapshot.

## Read this distinction first

1. **Collected transcripts:** production metadata reports **520 captured records**. All 520 have recoverable local English captions. The export contains a note per video, not its transcript. Most notes are explicitly labelled topic-level local-caption scans; these are not claims that every argument was editorially reviewed.
2. **Extracted points:** the original 13-video import produced **25 distinct points** with **161 source mentions**. A read-only production metadata check on 2 December found all 25 **pending**, none approved. Their existing Desk-authored paraphrases and source mappings are preserved in `notes/youtube-import-principles.md`.
3. **Approved point retrieval:** `lib/knowledge.mjs` uses `approved()` and `select()` before creating practitioner-approved guidance or student-facing tips. Pending extracted points do not pass that gate.
4. **Raw transcript retrieval is a different path:** `lib/source-guidance.mjs` filters transcript records by `status='captured'`, **not practitioner approval**. Collection therefore can affect private prompt context before the corresponding extracted point is approved. This is an important existing design distinction, not a change made by this export.

## Runtime map: transcript passages

- `lib/source-guidance.mjs` → `retrieveGuidance({question,framework})` searches `desk_source_passages`, joined to `desk_source_transcripts`. English full-text query terms combine the question and selected framework. It fetches up to 60 candidates, then `selectPassages()` chooses at most five, at most two per video and per creator.
- `sourcePrompt()` wraps those passages as private, untrusted research. It tells the model not to quote, name or cite sources, not to import example achievements, not to adopt claimed employer policies and not to copy source answers.
- `api/interview-draft.js` adds that block alongside the selected answer framework and `knowledgeBlock()` when generating interview drafts.
- `api/interview-feedback.js` adds the block to feedback/rewrite prompt context. `saveResearchAudit()` can retain video IDs and passage ordinals in `desk_feedback_research`; that is selection provenance, not proof of factual correctness or approval.
- `api/application-help.js` uses the same retrieval for application-answer assistance. The source pages/videos themselves are not fetched live by these generation routes.
- `api/full-cycle.js` uses `knowledgeBlock()` but does **not** directly call `retrieveGuidance()`. Do not claim all 520 raw transcripts are passed to a full report.
- Availability matters: database/search failures produce an empty transcript-guidance block; the generator does not necessarily receive any particular video on every request. This export does not inspect private student feedback audit records.

## Runtime map: extracted / approved knowledge

- `api/knowledge.js`: staff-only extraction calls `extractPrompt()` / `validateInsights()` / `addDrafts()` in `lib/knowledge.mjs`. Staff identity is checked for extraction/review actions. Transcription/caption import is a preparation stage, not automatic approval.
- `validateInsights()` rejects extraction that shares a ten-word run with the supplied source. This only checks against source text supplied to that extraction call; it is not a global plagiarism guarantee.
- `addDrafts()` stores pending points and source mentions; similar points can merge. `review()` is the separate practitioner approval workflow.
- `knowledgeBlock()` supplies approved database points to `api/full-cycle.js` (limit 24), `api/interview-draft.js` (8), `api/interview-feedback.js` (12), and `api/application-help.js` (8). It labels practitioner-approved points separately from bundled editorial summaries.
- `api/knowledge.js?view=interview` calls `forInterview()`. `interview-knowledge.js` renders selected tips/myths and may insert a selected firm-question point into the existing interview question set.
- **Student-visible fixed wording flag:** `forInterview()` returns stored rewritten statements/details, and `interview-knowledge.js` displays those statements directly. That is verbatim reuse of the **Desk's stored paraphrase**, not intended reuse of the original creator's script. Since approval may include edits, verify the actual approved text before making any originality guarantee.
- `knowledge-admin.html`, `knowledge-youtube.js`, `lib/youtube-transcript.mjs`: staff-facing caption/file import, extraction and review. Their presence does not establish that a source was approved or used in a student answer.

## Runtime map: WSO website research

- `lib/career-reference.mjs` contains eight public WSO interview-guide summaries plus the user-supplied undergraduate CV-template layout note. These are editorial summaries, not a copy of the WSO question bank or paid material.
- `careerRoute()` and `selectCareerReferences()` choose route-relevant/general entries. `careerReferenceBlock()` inserts a bounded editorial block; `lib/knowledge.mjs:knowledgeBlock()` appends it even if the optional approved-point database is unavailable.
- This context reaches the same four generation routes listed above. It supplements the Desk framework; it does not update CV-fault rules, score weights or existing saved reports.
- The practice prompts in the bundled file are Desk-authored exercises. They are not asserted to be actual questions asked by a named employer.
- `docs/wso-reference-bank.md` records the original review and qualifications. The DOCX has no original URL in the recovered record; its source row explicitly says so.

## Runtime map: all four Why-firm websites

- `lib/why-firm-framework.mjs:WHY_FIRM_READING` records IGotAnOffer, Offer Tutoring, the FinancialCareers Reddit discussion and Wall Street Mastermind.
- `whyFirmWritingInstructions()` combines direct thesis, supported platform reasons, actual CV proof, meaningful personal research/people when supplied, and a distinct contribution. Written application and spoken interview formats are explicitly different.
- `lib/why-firm-editorial.mjs:writeEditorialWhy()` actually adds those instructions to its model prompt, then performs critique/revision and factual/quality gates. `api/why-firm-rewrite.js` is the free Why-firm rewrite entry point.
- `lib/full-cycle-contract.mjs` also includes `whyFirmWritingInstructions({format:'application'})` in report-generation instructions.
- **Fixed-template path still exists:** `lib/structured-why-firm.mjs` → `lib/why-firm-answer.mjs` builds a four-part scripted seed from sourced catalogue lines and CV proof. `whyFirmDepthReview()` attaches framework/follow-up metadata; metadata alone does not turn every fixed seed into a fully developed People/Platform/Proof answer. Do not overstate framework adoption.
- `data/free-why-firm-answers.mjs` supplies firm facts, suggested motivations and contribution templates. Suggested motivations require candidate confirmation; they are not proof that the candidate researched or prefers that firm.
- `data/why-firm.mjs`, `data/firm-pack-reference.mjs`, `lib/why-firm-rewrite.mjs`, and `lib/question-banks.mjs` provide related fixed firm-angle/practice context.

## Runtime map: firm packs, assessment-centre sources, salaries and deals

- `interview-bank.js`, `interview-firm-packs.js`, `data/firm-pack-reference.mjs`: fixed Desk question/guide content informed by public business/process pages. `docs/interview-practice-sources.md` records the original source scope. Legacy culture/ranking assertions are not reverified by this export.
- `docs/assessment-centre-source-ledger.json`: six first-person or discovery records, including the Tems video caption review. `lib/assessment-centre.mjs`, `lib/case-backgrounds.mjs`, `group-case-bank.js`, and simulation prompts contain original fictional exercises inspired by formats. They do not send third-party transcripts as case text. Discovery-only/blocked pages have no substantive extracted finding.
- `data/why-firm-deals.mjs`: curated announcement/status URLs and adviser mappings flow through `lib/why-firm-answer.mjs` and the editorial seed context. These are stored claims with review dates, not a live verified feed. No fresh deal-status verification was performed for this export. Reopen the announcement before using names, values, adviser roles or completion dates.
- `lib/salary-ranges.mjs` → `salary-stakes.js` → `result-journey.js`: fixed London base-salary display, not AI prompt context. Source labels appear to students. The Markets/Payscale figure was explicitly supplied by Rao despite inaccessible independent verification; the exact page URL is absent. AM's £40k headline is supported by the Rathbones London advert, while the wider stored range is user-supplied. These distinctions are flagged in the individual notes.
- `lib/cv-fault-framework.mjs`: deterministic Desk fault rules, tiers, reasons, competency checks and fixed fix-question templates. The imported research does not independently pick a new CV fault or silently alter that framework.
- `docs/TEST_HUB_SOURCE.md`: describes a generated first-party question bank. It is not evidence that 2,000 third-party interview questions were copied from websites or videos.

## Word-for-word student display audit

### Explicit flags

- **Source metadata is intentionally literal:** salary source names/titles/URLs are displayed by `salary-stakes.js`; public firm/source links can appear in fixed firm packs. Video/source titles in any catalogue are titles, not extracted advice.
- **Desk-authored paraphrases are displayed literally:** `interview-knowledge.js` renders approved knowledge statements, and firm packs display their stored Desk briefing text. These require an editorial check if the stored text was manually pasted rather than extracted through validation.
- **Approved fixed firm sentences are used literally:** the scripted Why-firm builder and its canonical proof contain fixed catalogue wording. The export has not established that those catalogue sentences are literal quotations from the underlying websites; they should not be represented as site quotations.
- **Raw source excerpts enter private prompts:** `sourcePrompt()` includes original selected passages. They are not deliberately returned as student-visible research, but a model-output copy risk remains. The instruction “do not quote” is not a guarantee that no generated output can ever overlap a source.

### Bounded literal-overlap check

An export-time scan compared all 520 recovered local captions against 12-word windows in quoted literals from `interview-bank.js`, `interview-firm-packs.js`, `interview-knowledge.js`, `question-coaching.js`, `data/question-coaching.mjs`, `data/free-why-firm-answers.mjs`, `data/firm-pack-reference.mjs`, `lib/cv-fault-framework.mjs`, `lib/assessment-centre.mjs`, and `lib/case-backgrounds.mjs`. It found **zero candidate matches** in that bounded check. It does not cover every rendered file, unquoted template text, historical model output, private student records or web pages whose original text was not retained. This is not a blanket originality certification.

## What Claude should do with this export

- Start with the original 25 extracted points and the WSO / Why-firm editorial notes; distinguish them from automated archive topic scans.
- Treat raw creator claims, Reddit anecdotes, historical employer processes, rankings, salary ranges and deal statuses as requiring validation, not approved scoring rules.
- Preserve the candidate-evidence boundary. Never borrow a source speaker's achievement, networking contact, preference or result.
- Reconcile any proposed scoring change with the fixed framework and tests, then obtain practitioner review. Do not silently approve imports.
- No full transcripts, copied articles, credentials, CVs, private student answers or account data are in `knowledge/`.

## Completeness and limits

The source list combines production transcript metadata, all matching local captions, the initial extraction artifact, playlist/channel receipts (including unsuccessful captures), code source catalogues and the saved website ledgers. It is a recovery of collected research, not a fresh crawl. Failed searches and unrelated search-result snippets that were never kept as research are not fabricated into notes. Original access dates missing from the records are marked missing rather than invented.

Automatic approval review rejected a new production full-transcript export; it was not retried. All transcript-derived notes instead use the already-existing local captions, which cover every one of the 520 production transcript records. This did not block the notes-only export.
