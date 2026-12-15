// 15 Dec 2026: Practitioner insights — real practitioners' own words (transcribed from Kayyor's recordings, trimmed,
// approved by Kayyor 15 Dec). NEVER add a note a person didn't say. Each note: one question, one answer, who said it.
// Shown (a) in context — next to the matching line fault / interview question — and (b) on the browsable insights page.
// stage: cv | applications | tests | interview | career. faults: line-fault ids it sits next to. Max one note per screen.
const KR = { by: 'Kayyor Rao', role: 'Managing Director · 20 years in financial markets' };
export const PRACTITIONER_INSIGHTS = [
  { id: 'kr-responsible-for', ...KR, stage: 'cv', faults: ['duty_not_achievement'], q: 'When you read "Responsible for…" on a CV, what goes through your head?',
    note: '"Responsible for" usually means you copied and pasted your job description. It tells me what you were supposed to do, not whether you did it. I\'d rather see built, analysed, pitched, negotiated.' },
  { id: 'kr-spring-weeks', ...KR, stage: 'cv', faults: ['exposure_not_contribution'], q: 'Spring weeks and insight days: what do students get wrong when they write them up?',
    note: 'Students treat spring weeks like a trophy for showing up. I know how they work: lectures, a couple of hours shadowing a desk, group case studies. Don\'t pretend you structured a live M&A deal. Tell me what you produced: you won the case, you pitched a bolt-on acquisition, you defended your assumptions.' },
  { id: 'kr-outcomes', ...KR, stage: 'cv', faults: ['no_outcome', 'step_not_result', 'no_so_what'], q: 'Why does "what happened because of it" matter more than the task itself?',
    note: 'In finance you\'re paid for outcomes, not effort. If you spent 15 hours building a model, I don\'t care unless it helped someone make a decision, do a trade, save money or win a pitch.' },
  { id: 'kr-no-numbers', ...KR, stage: 'cv', faults: ['no_number', 'no_scale'], q: 'A student says "I don\'t have any numbers." What do you tell them?',
    note: 'You\'re not thinking hard enough. Everything can be quantified: how many people in the society, how much ticket sales grew, hours a week worked whilst studying, covers per shift. It gives scale, and it tells us whether you can handle pressure.' },
  { id: 'kr-excel', ...KR, stage: 'cv', faults: ['skill_claim_no_evidence'], q: 'Everyone writes "Advanced Excel". How do you tell who actually has it?',
    note: 'VLOOKUPs and pivot tables: everybody knows those. INDEX MATCH, XLOOKUP, Monte Carlo, macros, and you can talk me through them on a real project? Then I\'m more likely to believe you. Interviewers are sometimes there to catch you out.' },
  { id: 'kr-we', ...KR, stage: 'interview', faults: ['team_not_you'], competencies: ['teamwork'], q: 'In an interview, when a candidate keeps saying "we", what do you do?',
    note: 'I interrupt them: "Sounds like a great team effort, but what did you specifically do?" If you can\'t separate your work from the group\'s, we come away thinking you were carried.' },
  { id: 'kr-helped-with', ...KR, stage: 'cv', faults: ['weak_verb'], q: '"Helped with…" or "Assisted…": what does that tell you about a student?',
    note: '"Assisted" tells me you watched someone else do the work, or you\'re too passive to own your part. Even as an intern, you owned a piece of the puzzle. Not "assisted senior analysts with earnings previews", but "built the historical revenue consensus tabs for 12 FTSE 100 earnings previews".' },
  { id: 'kr-retail', ...KR, stage: 'cv', faults: [], lineMatch: /\b(retail|hospitality|bar|waiter|waitress|waiting staff|barista|cashier|till|shop|supermarket|restaurant|customer assistant|sales assistant)\b/i,
    q: 'A student\'s only job is retail or hospitality. Is that a weakness?',
    note: 'Not a weakness. I often prefer it. A bar shift or hitting retail targets shows grit, resilience and emotional intelligence. Frame it: the pace, handling difficult people, and the commercial awareness of what you were doing.' },
  { id: 'kr-founded', ...KR, stage: 'cv', faults: [], lineMatch: /^\W*(founded|co-founded|set up|launched|started)\b/i, q: 'Founded a society or a small business: what makes that line stand out, and what makes it look padded?',
    note: 'It stands out when there\'s real skin in the game: revenue, paying users, sponsors, events with real attendance. It looks padded when it\'s a landing page with zero users, or a society founded to make yourself president. We look for the chink in the armour.' },
  { id: 'kr-why-this-bank', ...KR, stage: 'applications', faults: [], q: '"Why this bank?": what answer makes you stop reading?',
    note: '"Your collaborative culture, global footprint and market-leading deal flow." That\'s waffle. Swap in any of the five main competitors and the sentence doesn\'t change. It screams lazy.' },
  { id: 'kr-research', ...KR, stage: 'applications', faults: [], q: 'What\'s the difference between a student who has researched a firm and one who\'s read its website?',
    note: 'A student who\'s read the website quotes your values and a headline deal. A student who\'s done the research knows why you won that deal: the balance sheet strategy, why you\'re pushing into Asia or private credit. They\'ve looked under the hood.' },
  { id: 'kr-online-tests', ...KR, stage: 'tests', faults: [], q: 'Why do online tests knock out so many good candidates?',
    note: 'Smart students treat them like university exams, which reward slow, perfect answers. These tests reward speed, pattern recognition and knowing when to guess and move on. Five or six minutes on one hard question ruins your whole score.' },
  { id: 'kr-test-week', ...KR, stage: 'tests', faults: [], q: 'How should a student practise for numerical tests in the last week?',
    note: 'Full, strictly timed mocks in real conditions: no phone, quiet room, same time of day. Review every wrong answer. Drill percentages, ratios and currency conversions until they\'re muscle memory. Take the day before off.' },
  { id: 'kr-walk-me-through', ...KR, stage: 'interview', faults: [], competencies: ['walk_cv'], q: '"Walk me through your CV": what does a good answer sound like, and how long should it be?',
    note: '90 seconds to two minutes. It\'s a pitch, not your life story. Start with where you are now, hit the two or three deliberate pivots that sparked your interest in markets or deals, and end on why you\'re sat in front of me today.' },
  { id: 'kr-failure', ...KR, stage: 'interview', faults: [], competencies: ['failure', 'setback'], q: '"Tell me about a time you failed": what are you really listening for?',
    note: 'We\'re listening for accountability and self-awareness. "I work too hard" fails the question. Blaming teammates fails it too. Give me a real mistake, own it completely, and tell me the system you put in place so it doesn\'t happen again.' },
  { id: 'kr-questions-end', ...KR, stage: 'interview', faults: [], competencies: ['questions'], q: 'What question should a candidate ask at the end, and what should they never ask?',
    note: 'Ask something anchored to the interviewer\'s seat and the market: "With rates higher for longer, has that changed the deals you\'re looking at?" Never ask what a typical day looks like. It\'s padding.' },
  { id: 'kr-first-year', ...KR, stage: 'career', faults: [], q: 'Spring week, internship or graduate role: what actually matters most in that first year?',
    note: 'Reliability and attitude. Nobody expects first-years to be rainmakers; it\'s not like the films. Arrive early, check your work twice, take notes, don\'t ask the same question twice, answer emails and stay calm.' },
];
const PUB = ({ id, by, role, stage, q, note }) => ({ id, by, role, stage, q, note });
// The one note for a flagged line: its first fault with a note, else a line-content match (retail, founded). null = show nothing.
export function insightForLine(line) {
  if (!line) return null;
  for (const f of line.faults || []) { const n = PRACTITIONER_INSIGHTS.find(i => i.faults.includes(f)); if (n) return PUB(n); }
  const m = PRACTITIONER_INSIGHTS.find(i => i.lineMatch && i.lineMatch.test(line.text || '')); return m ? PUB(m) : null;
}
export const insightsFor = ({ stage, competency } = {}) => PRACTITIONER_INSIGHTS
  .filter(i => (!stage || i.stage === stage) && (!competency || (i.competencies || []).includes(competency))).map(PUB);
export const insightById = id => { const n = PRACTITIONER_INSIGHTS.find(i => i.id === id); return n ? PUB(n) : null; };
// A list of lines → the same list of notes, each note used ONCE (against the first line it fits); later lines get null.
// Same rule as everywhere: never show the same explanation twice on one screen.
export function insightsForLines(lines = []) {
  const used = new Set();
  return lines.map(l => { const n = insightForLine(l); if (!n || used.has(n.id)) return null; used.add(n.id); return n; });
}

// 15 Dec: Home truths (free result) carry up to 2 practitioner notes picked for THIS student, never the note already
// shown under their teaser line. Order: something about their own CV (retail / founded), then tests if they did badly
// or skipped them, then "walk me through your CV" (everyone faces it).
export function homeTruthInsights({ cvLines = [], teaserLine = null, testsCorrect = null } = {}) {
  const skip = insightForLine(teaserLine)?.id; const out = [];
  const add = id => { if (out.length < 2 && id !== skip && !out.some(n => n.id === id)) { const n = insightById(id); if (n) out.push(n); } };
  for (const i of PRACTITIONER_INSIGHTS.filter(i => i.lineMatch)) if (cvLines.some(l => i.lineMatch.test(typeof l === 'string' ? l : l.text || ''))) add(i.id);
  if (testsCorrect == null || testsCorrect < 8) add('kr-online-tests');
  add('kr-walk-me-through');
  return out;
}
