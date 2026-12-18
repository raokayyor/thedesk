import { referenceFor, resemblesStrong, STRONG_TRAITS } from '../data/reference-lines.mjs';
// The Desk: CV fault framework (v1)
// One fixed rulebook so every free summary is built the same way.
// Deterministic: same CV text in -> same faults, same order out. No AI needed to find faults;
// AI is only used later to WRITE fixes, and those are validated separately.
// Wording marked [RAO] needs Rao's sign-off before launch.

// ---------- 1. Verdict bands ----------
import { templateCheck } from './cv-template-check.mjs';
export const VERDICTS = [
  { min: 0,  max: 44,  band: 'Developing',  headline: "Right now, you'd likely be screened out." },
  { min: 45, max: 64,  band: 'Developing',  headline: "You'd get read, but not shortlisted." },
  { min: 65, max: 74,  band: 'Borderline',  headline: "You're close, but something would stop you." },
  { min: 75, max: 100, band: 'Competitive', headline: "This is a strong CV. Now sharpen it and practise." },   // 14 Dec, Kayyor: 75+ is good; say so
]; // [RAO] headlines
// 14 Dec (Kayyor): 75 is the target. At or above it, or with no line actually hurting, the student has a GOOD CV that needs
// sharpening, not changing. One function so the result page, report, desk and CV tab all say the same thing.
export const TARGET_SCORE = 75;
// 14 Dec (Kayyor): "below 75 it's fixes, maybe testing and competency; over it's sharpening, awareness, maybe testing and
// interviews". The next three steps come from where THIS student's points are missing, so the feature list is advice, not
// a pitch. Each step names the tool; free users see it locked. parts/partsMax = overallScore(...).parts/.partsMax.
export function nextSteps({ parts = {}, partsMax = {}, score = 0, hurtingCount = 0, testsTaken = false } = {}) {
  const gap = k => Math.max(0, (partsMax[k] || 0) - (parts[k] || 0));
  const sharpen = score >= TARGET_SCORE || hurtingCount === 0;
  const S = {
    fix:      { key: 'fix', tool: 'CV fixer', title: 'Fix the lines working against you', why: 'The lines a screener reads first. Each one should say what you did and what happened.' },
    sharpen:  { key: 'sharpen', tool: 'CV fixer', title: 'Sharpen your five best lines', why: 'Add the result or number each one is missing.' },
    tests:    { key: 'tests', tool: 'Tests', title: testsTaken ? 'Retake your tests' : 'Take the tests', why: testsTaken ? 'Your best attempt counts. Another go usually lifts it.' : 'Most banks send online tests before a person reads your application.' },
    stories:  { key: 'stories', tool: 'Competency builder', title: 'Build the stories your CV is missing', why: 'Interviews ask for teamwork, leadership and a setback: you need one true story for each.' },
    ats:      { key: 'ats', tool: 'CV fixer', title: 'Tidy what the software reads', why: `${gap('ats') + gap('complete')} points in headings, dates and your LinkedIn.` },
    interview:{ key: 'interview', tool: 'Interview practice', title: 'Practise your interview', why: 'Your CV gets you the interview. Offers are won in it.' },
    aware:    { key: 'aware', tool: 'Firm packs', title: 'Know your firm cold', why: 'Their latest results and what they ask, so you can talk about them in the interview.' },
    human:    { key: 'human', tool: 'Desk review', title: 'A 30-minute review with Kayyor', why: 'A second pair of eyes from someone who has done the job.' },
  };
  const order = sharpen
    ? ['sharpen', gap('tests') >= 4 || !testsTaken ? 'tests' : null, 'aware', 'interview', 'human']
    : [hurtingCount ? 'fix' : 'sharpen', gap('tests') >= 4 || !testsTaken ? 'tests' : null, gap('competencies') >= 4 ? 'stories' : null, gap('ats') + gap('complete') >= 4 ? 'ats' : null, 'interview'];
  return { treatment: sharpen ? 'sharpen' : 'fix', steps: order.filter(Boolean).slice(0, 3).map(k => S[k]) };
}
export function resultTone(score, hurtingCount = 0) {
  const sharpen = score >= TARGET_SCORE || hurtingCount === 0;
  if (sharpen) return { treatment: 'sharpen', target: TARGET_SCORE,
    headline: score >= TARGET_SCORE ? 'This is a strong CV. Now sharpen it and practise.' : 'A good CV with nothing holding it back. Sharpen it to pass 75.',
    sub: score >= TARGET_SCORE ? `You're past our target of ${TARGET_SCORE}. The last points come from sharpening a few lines; offers are won in interviews.`
      : `Our target is ${TARGET_SCORE}. Nothing on your CV is working against you, so sharpening is what gets you there.`,
    linesLabel: 'Lines to sharpen',
    // 14 Dec (Kayyor): strong CVs gain most from a person now. Said once, plainly, as advice, never as a hard sell.
    human: { line: 'At this level, a second pair of eyes from someone who has done the job is worth more than another tool.',
      member: { cta: 'Book a 30-minute desk review · £99', note: 'With Kayyor or a practitioner he picks for you. They read your desk before the call.' },
      free: { note: 'Members can book a 30-minute desk review with Kayyor (£99).' } } };
  return { treatment: 'fix', target: TARGET_SCORE, headline: verdictFor(score).headline,
    sub: `Our target is ${TARGET_SCORE}. ${hurtingCount === 1 ? 'One line is' : `${hurtingCount} lines are`} working against you: fix ${hurtingCount === 1 ? 'it' : 'those'} first.`,
    linesLabel: 'Lines to fix first' };
}

export function verdictFor(score) {
  return VERDICTS.find(v => score >= v.min && score <= v.max) || VERDICTS[0];
}

// ---------- 2. Line-level faults (each flagged CV line) ----------
// weight = how much it hurts a screener's read; why = the one-line reason shown to the student.
const RX = {
  // "Helped prepare 15 tax returns" is a soft verb on real work (weak_verb), not a duty; without a number it reads as a duty.
  dutyStart: /^(?:helped|assisted|supported)\b(?![^\n]*\d)|^(responsible for|did|involved in|duties included|tasks included|in charge of|look(ing)? after|deal(ing)? with|tasked with|my role (was|involved))\b|^(?![^\n]*\d)(serving|cleaning|answering|stacking|working|helping|assisting|taking|making|doing)\b/i,
  // 14 Dec (Kayyor): the padding a human reader sees through: "engaged in workshops", "networked with", "gained insight into".
  exposure: /^(shadowed|observed|attended|sat in on|watched|learnt about|learned about|listened to|heard from|was exposed to|gained (an? )?(insight|exposure|understanding|appreciation)|networked|participated in (\w+ )?(workshops?|sessions?|talks?|seminars?|panels?|events?)|took part in (\w+ )?(workshops?|sessions?|talks?|seminars?|panels?)|engaged (monthly |weekly )?in (\w+,? )*(\w+ )?(workshops?|sessions?|talks?|seminars?|masterclass\w*))\b/i,
  number: /\d/,
  outcome: /\b(winning|winner|award(ed)?|prize|finalist|so that|save[sd]?|saving|could save|showing that|showed|freeing|freed|adopted by|now has|hit \d|which (led|meant|helped|allowed|cut|saved|increased|reduced)|resulting|result(ed)? in|increas|reduc|sav(ed|ing)|cut|grew|growth|won|delivered|improv|raised|launched|achiev|led to|meaning|so the|used (by|in|to)|adopted|selected|approved|recommend|because|flagged|identified|matched|chosen|went to|ranked|placed|top \d|first of|won|awarded|adjusted|corrected|fixed|resolved)/i,
  weakVerb: /^(?:(helped|assisted|supported|did|was|got|went|made)\b|worked\b(?!\s+(?:in|with|alongside)\s+(?:a\s+team\s+of\s+)?\d))/i,
  softClaim: /\b(team player|hard[- ]working|good communication|communication skills|excellent communicat|people person|self[- ]motivated|detail[- ]oriented|passionate|motivated|enthusiastic|fast learner|quick learner)\b/i,
  // "Member, Finance Society" / "Finance Society — Member (2024)" / "Member at the netball team": membership, however it's written
  memberOnly: /^(member|attendee|participant)\b|[|–—,(]\s*(member|attendee|participant)\b|\bmember (of|at)\b/i,
  undermine: /\b(family friend'?s?|my (dad|mum|father|mother|uncle|aunt)'?s|basic|some|a bit|helped out|just|minor)\b/i,
};

// Which faults apply in which section (skills/positions lines aren't judged on "results").
const SECTION_FAULTS = {
  internship: 'notSkills', experience: 'notSkills', // every fault except the skills-only one
  positions: ['membership_only','soft_claim','self_undermining','no_outcome','too_short'],
  skills: ['soft_claim','skill_claim_no_evidence'],
};
// When a line has several faults, show the most specific reason first.
const WHY_PRIORITY = ['exposure_not_contribution','duty_not_achievement','soft_claim','skill_claim_no_evidence','membership_only','self_undermining','no_outcome','no_number','weak_verb','too_short'];
export const LINE_FAULTS = [
  { id: 'duty_not_achievement', weight: 5, test: l => RX.dutyStart.test(l),
    why: 'Says what you were there for, not what you did.' },
  // a line that ALSO says what you produced ("…workshops, alongside producing a comps analysis") is mixed: a sharpen, not padding
  { id: 'exposure_not_contribution', weight: 5, test: l => RX.exposure.test(l) && !/\b(producing|produced|built|building|prepared|preparing|pitched|pitching|presented my|wrote|writing|created|creating|modelled|valued)\b/i.test(l),
    why: 'Reads as "I was in the room". Everyone on the programme was. An interviewer will ask "so what did you do?" Lead with that.' },
  { id: 'no_outcome', weight: 4, test: l => !RX.outcome.test(l),
    why: 'No result: a screener can\'t tell if it mattered.' },
  { id: 'no_number', weight: 3, test: l => !RX.number.test(l),
    why: 'No number, so there\'s no sense of scale.' },
  { id: 'weak_verb', weight: 2, test: l => RX.weakVerb.test(l) && !RX.dutyStart.test(l),
    why: 'Weak opening verb hides your part in it.' },
  { id: 'soft_claim', weight: 4, test: l => RX.softClaim.test(l),
    why: 'A claim anyone can write. {Screener} want the evidence, not the adjective.' },
  { id: 'skill_claim_no_evidence', weight: 3, test: l => /\bexcel\b/i.test(l) && !/(model|pivot|vlookup|xlookup|macro|vba|dcf|lbo|comps|build|built)/i.test(l),
    why: '"Excel" with nothing built: every applicant writes this.' },
  { id: 'membership_only', weight: 4, test: l => RX.memberOnly.test(l),
    why: 'Membership alone shows interest, not action.' },
  { id: 'too_short', weight: 2, test: l => l.split(/\s+/).length < 6,
    why: 'Too thin to judge: one short phrase.' },
  { id: 'self_undermining', weight: 3, test: l => RX.undermine.test(l),
    why: 'A word here undersells you or invites the wrong question.' }, // [RAO]
];

// "Could be sharper" faults: only used to top up to 3 lines when a CV has fewer than 3 real problems.
// They're true of the line, but lighter, and labelled as such.
// Written like a reviewer's pen note: short, specific, no "Could be sharper:" template prefix.
export const POLISH_FAULTS = [
  { id: 'team_not_you', test: l => /\b(team of|in a team|as a team|our team|team'?s|team pitch|team project|group project|we)\b/i.test(l) && !/\b(i |i led|led|my )/i.test(l),
    why: "Good result, but it was the team's. What was your part?" },
  { id: 'buried_point', test: l => l.split(/\s+/).length > 26, why: 'Too long. Your result is at the end, where a skim never gets.' },
  { id: 'no_so_what', test: l => !/\b(meant|showed|so that|which (led|meant|allowed|helped)|leading to|used (by|in|to)|adopted|went to|ranked|won|adjusted|corrected|selected|chosen|top|grew|increased|raised|cut|saved|reduced)\b/i.test(l), why: 'Good work. Now say what it led to.' },
  { id: 'no_scale', test: l => !/\d/.test(l), why: 'How many? How much? Add the number.' },
];
// Not a fault: a strong line shown so the list is never padded with invented problems.
export const READY_NOTE = 'Strong line. An interviewer will dig into this, so know every detail behind it.';

// Section weights: a weak line hurts more in the sections a screener reads first.
const SECTION_WEIGHT = { internship: 1.5, experience: 1.3, education: 1.0, positions: 1.1, skills: 0.9, interests: 0.7, other: 1.0 };

// ---------- 3. CV-level gaps -> "Why you wouldn't be shortlisted" reasons ----------
// Each has a check (true = gap present), points at stake, and a blunt one-line reason.
// The pool is ordered so every CV gets 3 reasons; FALLBACKS guarantee the third.
const has = (cv, rx) => rx.test(cv.text);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
// Route kinds: ib | markets | am | big4 | consulting | unsure. Each gap can word itself (and check) per route.
const FIELD = { ib: 'banking', markets: 'markets', am: 'asset management', big4: 'audit or advisory', consulting: 'consulting', unsure: 'this career' };
const COMMERCIAL_RX = {
  consulting: /\b(client|strategy|case (study|competition)|consult|business problem|recommend|market (research|sizing|entry)|pricing|growth|cost|revenue|operations|insurance)\b/i,
  big4: /\b(audit|tax|accounts|revenue|profit|balance sheet|reconcil|controls|compliance|client|business)\b/i,
  default: /\b(deal|M&A|merger|acquisition|valuation|DCF|comps|market|portfolio|stock pitch|equity research|trading|fund|investment banking|IPO|bond|rates|FX)\b/i,
};
const COMMERCIAL_REASON = {
  consulting: "Nothing shows you've worked on a business problem. Consultancies hire for exactly that.",
  big4: "Nothing shows you understand how a business makes its money. That's the job.",
  default: "Nothing shows you follow markets or deals. You look like you're applying blind.",
};
const MOTIVATION_RX = {
  consulting: /\b(consult|case competition|strategy (club|society)|180 degrees|client project|insight (day|week)|spring week|virtual (internship|experience)|forage)\b/i,
  big4: /\b(audit|tax|ACA|ICAEW|ACCA|assurance|accountan|insight (day|week)|spring week|virtual (internship|experience)|forage)\b/i,
  default: /\b(valuation|DCF|spring week|insight (day|week)|investment (club|society)|trading (competition|challenge)|stock pitch|finance society.*(committee|analyst|pitch|led|organis)|case competition|virtual (internship|experience)|bright network|forage)\b/i,
};
const pick = (map, kind) => map[kind] || map.default;
const firmList = f => f.length === 1 ? f[0] : f.slice(0, -1).join(', ') + ' or ' + f[f.length - 1];

export const CV_GAPS = [
  { id: 'internship_tasks_only', points: 12,
    check: cv => cv.internshipLines.length > 0 && cv.internshipLines.every(l => !RX.outcome.test(l)),
    reason: () => 'Your internship reads like a list of chores. Nothing shows you achieved anything.', headline: true },
  { id: 'no_relevant_experience', points: 12,
    check: (cv, x) => cv.internshipLines.length === 0 && !has(cv, x.kind === 'consulting'
      ? /\b(consult|client|strategy|project|research|analys)\b/i
      : /\b(bank|investment|finance|financial|accountan|audit|asset|fund|capital|trading|valuation|equity|M&A|deal)\b/i),
    reason: () => 'Nothing on your CV shows you could do this job. A screener would move on.', headline: true },
  { id: 'no_quantified_lines', points: 10,
    check: cv => cv.bullets.filter(l => RX.number.test(l)).length === 0,
    reason: () => 'There isn\'t a single number on your CV. To a screener, that reads as no impact.', headline: true },
  { id: 'no_leadership', points: 9,
    check: cv => !has(cv, /\b(led|lead|leader|captain|president|chair|founded|co-founded|organis|organiz|managed|trained|mentored|coordinat|head of|vice[- ]president|treasurer|secretary|committee)\b/i),
    reason: x => `Nothing shows you've ever led or owned anything. ${cap(x.screener)} hire people who take charge.`, headline: true },
  { id: 'no_commercial_awareness', points: 8,
    check: (cv, x) => !has(cv, pick(COMMERCIAL_RX, x.kind)),
    reason: x => pick(COMMERCIAL_REASON, x.kind), headline: true },
  { id: 'why_finance_missing', points: 7,
    check: (cv, x) => !has(cv, pick(MOTIVATION_RX, x.kind))
      && !(x.kind !== 'consulting' && x.kind !== 'big4' && cv.internshipLines.some(l => /\b(finance|valuation|acquisition|deal|investment|EBITDA|model|M&A)\b/i.test(l))),
    reason: x => `Nothing proves you actually want ${FIELD[x.kind]}. It reads like one application of many.`, headline: true },
  { id: 'skills_as_claims', points: 6,
    check: cv => cv.skillsLines.some(l => RX.softClaim.test(l)) || cv.skillsLines.some(l => /\bexcel\b/i.test(l) && !/(model|pivot|vlookup|xlookup|macro|vba|dcf|lbo|build|built)/i.test(l)),
    reason: () => 'Your skills section is filler: claims anyone can make, with nothing to back them up.', headline: false },
  { id: 'interests_generic', points: 4,
    check: cv => cv.interestLines.length > 0 && cv.interestLines.every(l => !/\d|(compet|captain|marathon|grade|award|club|team.*(won|league)|published|founded|blog|newsletter)/i.test(l)),
    reason: () => 'Your interests say nothing about you, and could start an interview question you can\'t answer.', headline: false },
];
// Used when fewer than 3 gaps fire. Every one has a REAL check: nothing is said about a CV unless it's true of that CV.
const expBullets = cv => cv.lines.filter(l => ['internship', 'experience'].includes(l.section));
const strongTxt = l => RX.number.test(l) && RX.outcome.test(l);
export const FALLBACK_GAPS = [
  { id: 'so_what_layer', points: 5, headline: true,
    check: cv => { const b = expBullets(cv); return b.length > 0 && b.some(l => !RX.outcome.test(l.text)) && b.some(l => RX.outcome.test(l.text)); },
    reason: () => 'Some of your best work stops halfway: you say what you did, not what it led to.' },
  { id: 'team_credit', points: 5, headline: true,
    check: cv => expBullets(cv).some(l => strongTxt(l.text) && /\b(team of|our team|team'?s|team pitch|we)\b/i.test(l.text) && !/\b(i |i led|led|my )/i.test(l.text)),
    reason: () => "Your best result reads as a team win. Your CV never says what part was yours." },
  { id: 'firm_fit', points: 4, headline: true,
    check: (cv, x) => x.firms.length > 0 && !x.firms.some(f => new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*'), 'i').test(cv.text)),
    reason: x => `Nothing ties you to ${firmList(x.firms)}. It reads like the same CV you sent everywhere.` },
  { id: 'long_lines', points: 3, headline: false,
    check: cv => cv.bullets.some(l => l.split(/\s+/).length > 26),
    reason: () => 'Your strongest lines are too long. In a 30-second skim, the result never gets read.' },
  { id: 'ordering', points: 3, headline: false,
    check: cv => { const roles = [...new Set(expBullets(cv).map(l => l.role))]; if (roles.length < 2) return false;
      const firstStrong = roles.findIndex(r => expBullets(cv).some(l => l.role === r && strongTxt(l.text))); return firstStrong > 0; },
    reason: () => 'Your strongest evidence is buried where a screener won\'t look.' },
  { id: 'no_view', points: 3, headline: true,
    check: cv => expBullets(cv).length > 0 && !cv.bullets.some(l => /\b(recommend|pitch|buy|sell|thesis|my view|argued|proposed|suggested)/i.test(l)),
    reason: () => "You show the work, but never your own view: what you'd recommend, and why." },
  { id: 'no_interests', points: 2, headline: false,
    check: cv => cv.interestLines.length === 0,
    reason: () => "There's nothing personal on your CV. Interviewers use interests to see who you are, and you've given them nothing." },
  { id: 'interview_depth', points: 2, headline: false, check: () => true, // last resort, true of every CV
    reason: () => 'Every line on your CV will be probed in interview, and most students can\'t go deeper than what\'s written.' },
];

// ---------- 4. University & course (factual, approved wording only) ----------
// [RAO] Must approve every string. Never say a university is "not good enough". No public target lists.
export const COURSE_NOTES = {
  finance:   'Your course is directly relevant. Screeners will expect you to know the basics in interview.',
  economics: 'Your course is relevant. Screeners will look for where you\'ve applied it to real companies or markets.',
  maths:     'A quantitative course is valued. Show you can turn the numbers into a commercial view.',
  other:     'Banks hire from many courses. What matters is showing commercial interest outside your degree.',
};
export function courseType(text) {
  if (/accounting|finance|banking/i.test(text)) return 'finance';
  if (/economic/i.test(text)) return 'economics';
  if (/math|physics|engineering|computer|statistic|data/i.test(text)) return 'maths';
  return 'other';
}
export function gradeNote(text) {
  if (/\b(first|1st)\b/i.test(text)) return 'Predicted First: above the usual minimum for most graduate programmes.';
  if (/\b2[:.]1|upper second/i.test(text)) return 'Predicted 2:1: meets the usual minimum for most graduate programmes.';
  if (/\b2[:.]2|lower second/i.test(text)) return 'Predicted 2:2: some programmes ask for a 2:1, so check each firm\'s requirements.';
  return 'No predicted grade on your CV. Screeners usually look for one.';
} // [RAO]

// ---------- 5. Parse ----------
// Text from PDF/Word extraction is messy: wrapped bullets, dates glued to titles ("Summer InternJuly 2024"),
// odd bullet glyphs, contact lines, page numbers. Normalise first so nothing random gets judged.
const MONTH = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?';
const DATE_RX = new RegExp(`(\\b${MONTH}\\s*(?:19|20)\\d\\d\\b|\\b(?:19|20)\\d\\d\\s*[–—-]\\s*(?:(?:19|20)\\d\\d|present|current|now)\\b|\\b(?:summer|spring|autumn|winter)\\s+(?:19|20)\\d\\d\\b|\\b(?:19|20)\\d\\d\\b\\s*$|\\bpresent\\b)`, 'i');
const BULLET_RX = /^\s*(?:\d{1,2}[.)](?=\s)|[—–](?=\s)|[-•*·▪▫◦●○■□►▸‣∙➢➤✓✔→]||||o(?=\s))\s*/;
const NOISE_RX = /^(page \d+( of \d+)?|\d+|curriculum vitae|cv|references( available)?( on request| upon request)?\.?|referees? available.*)$/i;
const CONTACT_RX = /(@[a-z0-9-]+\.[a-z]|linkedin\.com|github\.com|\+?\d[\d\s]{8,}\d|\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b)/i;
// Section headers, matched on the whole line (letters only). Order matters.
const HEADERS = [
  [/^(education|academic|qualifications|education and qualifications|education qualifications|academic background|academic qualifications)$/, 'education'],
  [/^((relevant |professional |work |employment |industry |internship |career )?(experience|history)|employment|work|internships?|experience and employment|professional experience|part time jobs?|part-time jobs?|part time work|jobs|work history and jobs)$/, 'experience'],
  [/^(positions( of responsibility)?|leadership|leadership (and|&)? ?(activities|experience|positions)|extra ?curricular( activities)?|extracurriculars|activities|societies|volunteering|volunteering and societies|societies and volunteering|volunteering and community|community|clubs and societies|achievements|awards|achievements and awards|projects|other experience|leadership and extracurricular activities|sport|sports|athletics|sporting achievements|sport and achievements)$/, 'positions'],
  [/^(skills|technical skills|key skills|skills (and|&)? ?(interests|languages|other)|skills languages and interests|additional (information|skills)|other (information|skills)|languages and skills|it skills|certifications|skills and certifications)$/, 'skills'],
  [/^(interests|hobbies|interests (and|&)? ?(hobbies|activities))$/, 'interests'],
  [/^(profile|personal (statement|profile)|summary|about me|objective|career objective)$/, 'profile'],
  [/^(languages|referees|references)$/, 'info'],
];
export function normaliseCvText(raw) {
  let t = String(raw || '')
    .replace(/[\u200b-\u200d\ufeff\u2060]/g, '')   // 14 Dec: zero-width characters from Word → PDF exports
    .replace(/ﬀ/g, 'ff').replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/ﬃ/g, 'ffi').replace(/ﬄ/g, 'ffl')
    .replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/ /g, ' ').replace(/\t/g, '   ')
    .replace(/\r/g, '');
  const rawLines = t.split('\n');
  const out = [];
  for (let i = 0; i < rawLines.length; i++) {
    let l = rawLines[i].replace(/^\s+/, '');
    // "LEADERSHIP: President, X (2024): grew…" → heading line + the rest
    const ih = l.match(/^([A-Za-z][A-Za-z &]{2,40}):\s+(.{3,})$/);
    if (ih && lineHeader(ih[1].trim())) { out.push(ih[1].trim()); l = ih[2]; }
    // "Intern, Bloomberg, London (Jun–Sep 2025): built a tool…" → role line + bullet
    const ir = l.match(/^(.{6,90}?\((?:[^)]*\d{4}[^)]*)\))\s*:\s+(.{12,})$/);
    if (ir) { out.push(ir[1].trim()); out.push('- ' + ir[2].trim()); continue; }
    // dates glued onto the previous word ("Summer InternJuly 2024", "SchoolSep 2023")
    l = l.replace(new RegExp(`([a-z\\)])(${MONTH}\\s*(?:19|20)\\d\\d)`, 'gi'), '$1 | $2')
         .replace(/([a-z\)])((?:19|20)\d\d\s*[–—-]\s*(?:(?:19|20)\d\d|present))/gi, '$1 | $2');
    // column gaps (3+ spaces) become a separator
    l = l.replace(/\s{3,}(?=\S)/g, ' | ').replace(/\s+$/, m => m ? ' ' : '');
    const trimmed = l.trim();
    if (!trimmed) { out.push(''); continue; }
    if (NOISE_RX.test(trimmed)) continue;
    const prev = out.length ? out[out.length - 1] : null;
    const isBullet = BULLET_RX.test(trimmed);
    const startsLower = /^[a-z(]/.test(trimmed);
    const prevIsBullet = prev && BULLET_RX.test(prev.trim());
    const prevOpen = prev && /[ ,;:&–-]$/.test(prev) || (prev && !/[.!?)]$/.test(prev.trim()));
    // a wrapped bullet continues on the next line: join it back
    if (prev && prevIsBullet && !isBullet && !DATE_RX.test(trimmed) && !lineHeader(trimmed) && (startsLower || (prevOpen && /\s$/.test(rawLines[i - 1] || '')))) {
      out[out.length - 1] = prev.trimEnd() + ' ' + trimmed; continue;
    }
    if (!isBullet && /^(I|We)\s/.test(trimmed) && trimmed.length > 40) {
      for (const sen of trimmed.split(/(?<=[.!?])\s+(?=I\s|We\s|My\s|Our\s)/)) {
        const b = sen.replace(/^(I|We)\s+(also\s+)?/, '').trim(); out.push('- ' + b.charAt(0).toUpperCase() + b.slice(1));
      }
      continue;
    }
    out.push(isBullet ? '- ' + trimmed.replace(BULLET_RX, '').trim() : trimmed);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
function lineHeader(l) {
  if (l.length > 60 || BULLET_RX.test(l)) return null;
  if (/\s\|\s/.test(l) && DATE_RX.test(l)) return null;   // "Work Experience | 2023" is a role line with a date, not a section heading (4 Dec round-trip)
  const h = l.replace(/&/g, ' and ').replace(/[^a-z ]/gi, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  for (const [rx, sec] of HEADERS) if (rx.test(h)) return sec;
  // 9 Dec (Keshav, GS AWM): combined headings like "WORK & LEADERSHIP EXPERIENCE", "EXTRACURRICULARS AND POSITIONS OF
  // RESPONSIBILITY" or "ADDITIONAL SKILLS AND INTERESTS" were missed, so a CV with an M&A internship scored 0 for experience.
  // A short line in capitals (or a short heading-only line) is read by its keywords.
  const words = h.split(' ').filter(Boolean);
  // Only when every word is heading vocabulary (so "Deloitte Virtual Experience" is never a heading).
  const VOCAB = new Set('work leadership experience experiences professional relevant employment internships internship career industry and extracurriculars extracurricular extra curricular positions position of responsibility responsibilities societies society volunteering activities achievements additional skills interests technical certifications hobbies other languages awards projects sports sport community key'.split(' '));
  if (words.length >= 2 && words.length <= 7 && words.every(w => VOCAB.has(w)) && !DATE_RX.test(l)) {
    if (/\b(work|employment|professional|internships?|career|industry)\b.*\bexperience\b|\bexperience\b.*\b(work|employment)\b|^(work|professional|relevant) (and|&) /.test(h) || (/\bexperience\b/.test(h) && !/\b(extra|positions|volunteer)/.test(h))) return 'experience';
    if (/\b(extra ?curricular\w*|positions|responsibility|leadership|societies|volunteer\w*|activities|achievements)\b/.test(h)) return 'positions';
    if (/\b(skills|certifications|technical)\b/.test(h)) return 'skills';
    if (/\b(interests|hobbies)\b/.test(h)) return 'interests';
  }
  return null;
}
// A role line: not a bullet, carries a date, and reads like "Title, Company" / "Company – Title" / "Title | Company | Date".
function isRoleLine(l) {
  if (BULLET_RX.test(l) || l.length > 150 || /[.!?]$/.test(l)) return false;
  // an achievement line ("Built a business to £22,000 in sales…") is never a job title, whatever its punctuation
  if (/^(?:[A-Z][a-z]+ed|Built|Ran|Run|Led|Won|Sold|Made|Wrote|Grew|Cut|Set up|Took|Taught|Managed|Served)\b/.test(l) && !DATE_RX.test(l)) return false;
  return DATE_RX.test(l) || (/\s[|–—]\s|,(?!\d)/.test(l) && /\b(intern|internship|placement|insight|spring week|assistant|analyst|associate|trainee|volunteer|waiter|waitress|barista|cashier|tutor|officer|manager|executive|consultant|crew|staff|team member|sales|server|receptionist|ambassador|treasurer|president|secretary|captain|chair|officer|founder|co-founder|editor|head of)\b/i.test(l) && l.split(/\s+/).length <= 12);
}
// Stacked headings: "PwC Virtual Insight Programme" / "Participant" / "• Did X". Employer and title on their own short
// lines are headings, never claims to score (Aarav, 2 Dec, via Copilot).
// present tense too ("Write weekly market updates…", "Tutor GCSE students…"): students write current roles that way
const ACTION_START_RX = /^(?:Write|Run|Lead|Manage|Organise|Organize|Tutor|Help|Build|Coordinate|Create|Teach|Serve|Work|Handle|Support|Plan|Analyse|Analyze|Research|Present|Deliver|Train|Mentor|Coach|Edit|Design|Host|Review|Track|Prepare|Process|Answer|Assist|Advise|Sell|Run|Raise|Collect|Cover|Produce|Recruit|Develop|Monitor|Maintain|Oversee|Liaise|Respond|Resolve|Supervise|Draft|Model|Value|Pitch|Trade|Price|Test|Check|Reconcile|Audit|Market|Promote|Negotiate|Pick|Pack)\b|^(?:[A-Z][a-z]+(?:ed|ing)|Built|Ran|Run|Led|Lead|Won|Sold|Made|Wrote|Grew|Cut|Set up|Took|Taught|Managed|Served|Spent|Kept|Met|Found|Gave|Held|Hit|Sat|Did|Got|Helped|Worked|Handled|Organised|Organized|Created|Developed|Delivered|Supported)\b/;
// University name with every kind of date tail removed: "Sept 2025 – June 2028", "Sep. 2025", "09/2025", "(2025-2028)",
// "Autumn 2025", "2025 –", "Expected 2028". This kept recurring (Aarav, 2 Dec): cut at the FIRST date-ish token, not at the year.
const UNI_DATE_START = new RegExp(`\\s*(?:[(\\[]\\s*)?(?:\\b(?:${MONTH})\\.?\\s*(?:\\d{1,2}(?:st|nd|rd|th)?,?\\s*)?(?:'?\\d{2}\\b|(?:19|20)\\d\\d)|\\b(?:${MONTH})\\.?\\s*(?:[–—-]|$)|\\b\\d{1,2}\\s*[/.]\\s*(?:19|20)?\\d\\d\\b|\\b(?:summer|spring|autumn|winter|fall|michaelmas)\\s+(?:19|20)\\d\\d|\\b(?:expected|graduating|graduation|class of|since|from)\\b|\\b(?:19|20)\\d\\d\\b|\\bpresent\\b).*$`, 'i');
export function cleanUniName(raw) {
  if (!raw) return null;
  const t = raw.replace(/\s+/g, ' ').replace(UNI_DATE_START, '').replace(/[\s,;:|·•–—(\[-]+$/, '').trim();
  return t || null;
}
// whole month words only: "Marex" is not "Mar" (sweep 3 Dec)
const MONTH_WORD = '\\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?\\b';
const dateOnly = L => !!L && DATE_RX.test(L) && L.replace(new RegExp(DATE_RX.source, 'gi'), '').replace(new RegExp(MONTH_WORD + '|\\b(?:19|20)\\d\\d\\b', 'gi'), '').replace(/[–—\-\s|,()]|present|current|now|to/gi, '').length < 3;
// 4 Dec (Daniel's CV): "Tesco | Newcastle-under-Lyme" then "Customer Assistant | Sep 2024 – Present". An Employer | Place
// line (no date, two short capitalised parts) above a dated role line is the employer heading, not a CV line.
const orgPlace = L => { if (!L || BULLET_RX.test(L) || /^- /.test(L) || DATE_RX.test(L) || L.length > 80) return false;
  const p = L.trim().split(/\s+\|\s+/); return p.length === 2 && p.every(x => /^[A-Z0-9]/.test(x) && x.split(/\s+/).length <= 6 && !/[.!?]$/.test(x)) && !ACTION_START_RX.test(L.trim()); };
function headingish(l) {
  if (!l || BULLET_RX.test(l) || /^- /.test(l) || lineHeader(l)) return false;
  const c = l.trim();
  // "Trading Intern", "Spring Insight", "Trading Society" look like -ing verbs but are names: only lines over 3 words read as actions
  // short lines ("Audit Intern", "Trading Society", "Spring Insight") are names unless they open with a past-tense verb
  const PAST_RX = /^(?:[A-Z][a-z]+ed|Built|Ran|Led|Won|Sold|Made|Wrote|Grew|Cut|Took|Taught|Kept|Met|Found|Gave|Held|Hit|Sat|Did|Got|Set up)\b/;
  if (/[.!?:;]$/.test(c) || (c.split(/\s+/).length > 3 ? ACTION_START_RX.test(c) : PAST_RX.test(c))) return false;
  // "Member of the Finance Society", "Volunteer at local food bank": a claim written as a sentence, not a heading
  if (/^(member|volunteer|participant|attendee|part) (of|at|in|for)\b/i.test(c)) return false;
  if (/\d/.test(c.replace(DATE_RX, '').replace(/\b(19|20)\d\d\b/g, '').replace(/\b\d{1,2}(st|nd|rd|th)\b/gi, ''))) return false; // numbers other than dates = a claim ("2nd XI" is a name)
  // headings are Title Case ("Customer & Trading Assistant"); claims read as sentences ("Responsible for stock")
  if (/^(responsible|involved|duties|tasks|helped|assisted)\b/i.test(c)) return false;
  if (DATE_RX.test(c) || /\s\|\s/.test(c)) return false;   // a line with a date or a column gap is a role line, not a bare heading
  const words = c.replace(/\([^)]*\)/g, ' ').split(/\s+/).filter(w => /^[A-Za-z]/.test(w) && w.length > 3);
  const caps = words.filter(w => /^[A-Z]/.test(w)).length;
  // short names can be lower-case after the first word ("Local foodbank", "Family office"); longer lines must be Title Case
  // "Business section, student newspaper": a name before the comma, a description after; judge the name part
  const head0 = c.includes(', ') ? c.split(', ')[0] : c;
  const w0 = head0.replace(/\([^)]*\)/g, ' ').split(/\s+/).filter(w => /^[A-Za-z]/.test(w) && w.length > 3);
  const caps0 = w0.filter(w => /^[A-Z]/.test(w)).length;
  if (head0.split(/\s+/).length <= 3 ? !/^[A-Z0-9]/.test(head0) : (w0.length && caps0 / w0.length < 0.75)) return false;
  return c.split(/\s+/).length <= 8 && c.length <= 70;
}
const LABELLED = [
  [/^(skills|technical skills|key skills|it( skills)?|software|technical|computer skills|tools|strengths|core skills)\s*:/i, 'skills'],
  [/^(interests|hobbies|interests and hobbies|hobbies and interests)\s*:/i, 'interests'],
  [/^(languages?|certifications?|certificates|nationality|driving licen[cs]e|right to work|visa|references|referees|date of birth|dob|address|phone|email|linkedin)\s*:/i, 'info'],
  [/^(relevant )?(modules|coursework|dissertation|a[- ]levels?|gcses?|ib diploma|predicted)\b/i, 'education'],
];
// 10 Dec (Kayyor: "how can you miss his work experience"): headings are only a hint. A line in capitals that we don't
// recognise ("WHAT I'VE DONE", "BANKING EXPOSURE") starts a block, and the block's CONTENT decides the section:
// dated lines with bullets under them are experience (or positions for societies/clubs), degree words are education,
// "Excel / Languages:" are skills. A capitals employer name inside an experience block ("PEEL HUNT") is left alone.
const JOB_RX = /\b(intern|internship|analyst|associate|assistant|placement|trainee|ltd|limited|plc|llp|bank|capital|partners|advisory|consult\w*|accountants?|securities|asset management|summer|spring|insight|work experience|employer|retail|shift|customer)\b/gi;
const CLUB_RX = /\b(society|club|team captain|captain|president|treasurer|secretary|volunteer\w*|committee|charity|fund|jcr|union|ambassador|founder|chair|sport\w*|competition)\b/gi;
export function capsHeading(L, i = 9) {
  if (i < 2 || !L || /^- /.test(L) || BULLET_RX.test(L) || DATE_RX.test(L) || CONTACT_RX.test(L)) return false;
  const c = L.trim();
  return c.length >= 4 && c.length <= 60 && /^[A-Z][A-Z &/,'’+-]*[A-Z]$/.test(c) && c.split(/\s+/).length <= 7 && !lineHeader(c);
}
export function blockKind(block) {
  const t = block.join('\n');
  const dates = block.filter(l => DATE_RX.test(l)).length, bullets = block.filter(l => /^- /.test(l)).length;
  const acts = block.filter(l => ACTION_START_RX.test(l.replace(/^- /, '')) && l.split(/\s+/).length >= 5).length;
  if (dates >= 1 && (bullets + acts) >= 1) {
    if (/\b(university|bsc|ba \(hons\)|ba|msc|meng|beng|a-levels?|gcses?|degree|modules|predicted|ib diploma)\b/i.test(t) && !(t.match(JOB_RX) || []).length) return 'education';
    return (t.match(CLUB_RX) || []).length > (t.match(JOB_RX) || []).length ? 'positions' : 'experience';
  }
  if (/\b(university|bsc|msc|a-levels?|gcses?|degree|modules|predicted)\b/i.test(t) && dates >= 1) return 'education';
  if (/^(interests?|hobbies)\s*:/im.test(t)) return block.length <= 2 ? 'interests' : 'skills';
  if (/\b(excel|python|vba|bloomberg|capital iq|powerpoint|sql|languages?\s*:|skills?\s*:|certifications?|fluent|native)\b/i.test(t)) return 'skills';
  return null;
}
export function parseCv(raw) {
  const text = normaliseCvText(raw);
  const lines = text.split('\n').map(s => s.trim()).filter(Boolean);
  let section = 'other', currentRole = null, currentIsInternship = false, roleDated = false;
  const out = { text, lines: [], bullets: [], internshipLines: [], skillsLines: [], interestLines: [] };
  const newSection = s => { section = s; currentRole = null; currentIsInternship = false; };
  const skip = new Set();
  lines.forEach((l0, i) => {
    if (skip.has(i)) return;
    let standaloneText = null;
    let l = l0;
    const hdr = lineHeader(l);
    if (hdr) { newSection(hdr); return; }
    if (capsHeading(l, i)) {
      let e = i + 1; while (e < lines.length && !lineHeader(lines[e]) && !capsHeading(lines[e], e)) e++;
      const kind = blockKind(lines.slice(i + 1, e));
      // inside a roles section, a capitals line is an employer ("STARBUCKS", "PEEL HUNT") unless two or more dated roles
      // sit under it, or it heads an undated skills/interests block ("TOOLKIT")
      const inRoles = ['experience', 'positions', 'internship'].includes(section);
      const datedHeads = lines.slice(i + 1, e).filter(x => !/^- /.test(x) && DATE_RX.test(x)).length;
      // an employer has its role straight under it: a dated line, a "Town, UK" line or a role line ("HSBC" / "Bank Cashier | 2023")
      const n1 = lines[i + 1] || '';
      const employerish = DATE_RX.test(n1) || /^[A-Z][\w'’. -]+,\s*([A-Z]{2,3}|[A-Z][a-z]+( [A-Z][a-z]+)?)$/.test(n1) || isRoleLine(n1);
      const ok = !inRoles || (['skills', 'interests'].includes(kind) && datedHeads === 0) || (!employerish && datedHeads >= 2);
      if (kind && ok) { if (kind !== section) newSection(kind); else { currentRole = null; currentIsInternship = false; } return; }
    }
    if (section === 'other' && i < 4 && (CONTACT_RX.test(l) || i === 0)) return; // name + contact block
    if (CONTACT_RX.test(l) && /@|linkedin/i.test(l)) return;
    const isBullet = /^- /.test(l);
    const clean = l.replace(/^- /, '').trim();
    // "Skills: …" / "Interests: …" / "Languages: …" inside any section
    const lab = !isBullet && LABELLED.find(([rx]) => rx.test(clean));
    if (lab && lab[1] === 'info') return;
    let sec = lab ? lab[1] : section;
    // 9 Dec (Keshav): a positions entry stacked as org / place / title / dates on separate lines, then bullets, was read as
    // claims ("Personal Investment Portfolio, Billericay, UK" was flagged "no outcome"). Only that exact shape is changed:
    // 3–5 short non-bullet lines, including a date-only line AND a place line, ending in bullets. They become the role.
    // 10 Dec: the same stacked shape under experience lost the employer ("Goldman Sachs" / "London, UK" / "Summer Analyst" /
    // "Jun 2025 – Aug 2025" scored as an unnamed small firm). Experience gets the same rule.
    if (['positions', 'experience'].includes(sec) && !isBullet && !lab) {
      let j = i; const run = [];
      while (j < lines.length && j - i < 5 && !/^- /.test(lines[j]) && !lineHeader(lines[j])) { run.push(lines[j].trim()); j++; }
      const PLACE = /^[A-Z][\w'’. -]+,\s*(?:[A-Z]{2},\s*)?([A-Z]{2,3}|[A-Z][a-z]+( [A-Z][a-z]+)?)$/;   // 14 Dec: "Iselin, NJ, USA"
      // the run ends at the first bullet, or (bullets stripped) at the first sentence-like action line
      const isContent = L => /^- /.test(L) || (ACTION_START_RX.test(L) && L.split(/\s+/).length >= 5);
      let cut = run.findIndex(isContent); if (cut > -1) { j = i + cut; run.length = cut; }
      if (run.length >= 3 && j < lines.length && isContent(lines[j]) && run.some(dateOnly) && run.some(x => PLACE.test(x))
          && run.every(x => x.length <= 70 && !/[.!?]$/.test(x))) {
        const parts = run.filter(x => !dateOnly(x) && !PLACE.test(x));
        // "Sainsbury's Local, Headingley" is employer + place on one line: keep it as the employer when no other org line exists
        const org = parts.length > 1 ? parts[0] : (run.find(x => PLACE.test(x)) || run[0]), title = parts.length > 1 ? parts[parts.length - 1] : (parts[0] || null);
        currentRole = title ? `${title}, ${org}` : org; roleDated = true;
        currentIsInternship = sec === 'experience' && /\b(intern|internship|placement|insight|spring week|spring|summer analyst|work experience)\b/i.test(currentRole);
        for (let k = i + 1; k < j; k++) skip.add(k); return;
      }
    }
    if (sec === 'info' || sec === 'profile') return;
    // a date on its own line under a stacked heading belongs to that heading: keep the role
    // "University netball team" / "Member" / "2023 - 2024" with nothing under it: one claim, not two lines (sweep 3 Dec)
    if (!lab && section === 'positions' && !isBullet && headingish(clean)) {
      // "Finance Society | 2023 - 2024" / "Member" / (next group): the title of a role line with nothing under it
      const pv = lines[i - 1] || '';
      if (i > 0 && isRoleLine(pv) && currentRole === pv) {
        const nx = lines[i + 1] || '';
        if (!nx || lineHeader(nx) || isRoleLine(nx) || (headingish(nx) && !/^- /.test(nx))) {
          const org = pv.split(/,\s*|\s+\|\s+/).filter(p => p && !DATE_RX.test(p)).join(', ');
          const claim = clean + ', ' + org; out.lines.push({ text: claim, section, role: null }); out.bullets.push(claim); currentRole = null; return;
        }
      }
      let k = i + 1; while (k < lines.length && dateOnly(lines[k])) k++;
      const n = lines[k] || '';
      if (n && (headingish(n) || isRoleLine(n)) && !/^- /.test(n)) {
        let k2 = k + 1; while (k2 < lines.length && dateOnly(lines[k2])) k2++;
        const after = lines[k2] || '';
        const ends = !after || lineHeader(after) || isRoleLine(after) || (headingish(after) && !/^- /.test(after));
        if (ends) { for (let j = i + 1; j < k2; j++) skip.add(j); currentRole = null; const RW = /\b(member|volunteer|president|treasurer|secretary|captain|chair|editor|founder|head of|officer|ambassador|rep|representative|coordinator|lead)\b/i; const n2 = n.split(/,\s*|\s+\|\s+/).filter(p => !DATE_RX.test(p)).join(', '); const claim = RW.test(n2) && !RW.test(clean) ? n2 + ', ' + clean : clean + ', ' + n2;
          const item = { text: claim, section, role: null }; out.lines.push(item); out.bullets.push(claim); return; }
      }
    }
    if (!lab && ['experience', 'positions'].includes(section) && !isBullet && dateOnly(clean) && currentRole) { roleDated = true; return; }
    if (!lab && ['experience', 'positions'].includes(section) && !isBullet && orgPlace(clean)) {
      let k = i + 1; while (k < lines.length && !lines[k].trim()) k++;
      if (isRoleLine(lines[k] || '') || dateOnly(lines[k + 1] || '') || headingish(lines[k] || '')) { currentRole = clean; roleDated = false; currentIsInternship = false; return; }
    }
    if (!lab && ['experience', 'positions'].includes(section) && !isBullet && !isRoleLine(clean) && headingish(clean)) {
      const n1 = lines[i + 1] || '', n2 = lines[i + 2] || '';
      // look ahead past date-only lines and one more short heading line: a bullet there means this is a heading
      let bulletSoon = false;
      for (let k = i + 1, heads = 0; k < Math.min(lines.length, i + 6); k++) {
        const L = lines[k];
        if (/^- /.test(L)) { bulletSoon = true; break; }
        if (lineHeader(L)) break;
        if (dateOnly(L)) continue;
        if ((headingish(L) || isRoleLine(L)) && ++heads <= 2) continue;   // "PEEL HUNT" / "Summer Analyst, Jun 2025" / bullets
        // no bullet glyphs at all: the first sentence-like action line counts as content (sweep 3 Dec: stacked, no bullets)
        if ((ACTION_START_RX.test(L) || (!headingish(L) && !isRoleLine(L) && /^[A-Z]/.test(L) && / [a-z]/.test(L))) && L.split(/\s+/).length >= 3) { bulletSoon = true; break; }
        break;
      }
      const actionNext = !/^- /.test(n1) && ACTION_START_RX.test(n1.replace(/^- /, ''));
      const stacked = bulletSoon || actionNext || (section === 'experience' && (headingish(n1) || isRoleLine(n1)) && (headingish(lines[i - 1] || '') || isRoleLine(lines[i - 1] || '') || lineHeader(lines[i - 1] || '') || ACTION_START_RX.test((lines[i - 1] || '').replace(/^- /, '')) || /^- /.test(lines[i - 1] || '')));
      if (stacked) {
        let pi = i - 1; while (pi >= 0 && dateOnly(lines[pi])) pi--;            // "Employer" / "Oct 2025 – Present" / "Title"
        const pl = lines[pi] || '';
        const prevWasHead = currentRole && !/^- /.test(pl) && !lineHeader(pl) && (headingish(pl) || pl === currentRole);
        // employer + title = at most two stacked lines; a third short line starts the next role
        if (!(prevWasHead && !currentRole.includes(' · '))) roleDated = false;
        currentRole = prevWasHead && !currentRole.includes(' · ') ? currentRole + ' · ' + clean : clean;
        currentIsInternship = section === 'experience' && /\b(intern|internship|placement|insight|spring week|spring|summer analyst|work experience)\b/i.test(currentRole);
        return;
      }
    }
    if (!lab && ['experience', 'positions'].includes(section) && !isBullet && isRoleLine(clean)) {
      // "PEEL HUNT" / "Summer Analyst, Jun 2025 - Aug 2025": an employer heading on its own line, then the role line
      let pj = i - 1; while (pj >= 0 && !lines[pj].trim()) pj--;
      const prevHead = pj >= 0 && currentRole === lines[pj] && !currentRole.includes(' · ') && ((headingish(lines[pj]) && !isRoleLine(lines[pj])) || orgPlace(lines[pj]));
      roleDated = DATE_RX.test(clean);
      currentRole = prevHead ? lines[pj] + ' · ' + clean : clean; currentIsInternship = section === 'experience' && /\b(intern|internship|placement|insight|spring week|spring|summer analyst|work experience)\b/i.test(clean);
      // a positions line with no bullets under it is itself the claim (e.g. "Member, Finance Society, 2024")
      const next = lines[i + 1] || '';
      const nextIsItsOwnLine = !next || /^- /.test(next) ? false : (isRoleLine(next) || !!lineHeader(next));
      if (section === 'positions' && !/^- /.test(next) && (nextIsItsOwnLine || !next)) { standaloneText = clean.replace(/\s*\([^)]*\)\s*$/, '').split(/,\s*|\s+\|\s+|\s+[–—]\s+/).filter(p => p && !DATE_RX.test(p)).join(', '); /* standalone claim: judged without its dates (a date is not a result) */ } else return;
    }
    // A standalone positions line is its own item: a role-like line, or a plain line straight after a bulleted list.
    if (section === 'positions' && !isBullet && !lab && (isRoleLine(clean) || /^- /.test(lines[i - 1] || ''))) currentRole = null;
    if (sec === 'experience' && currentIsInternship) sec = 'internship';
    const item = { text: (standaloneText || clean).replace(/^(skills|technical skills|it|software|strengths|interests|hobbies)\s*:\s*/i, m => sec === 'interests' ? m : ''), section: sec, role: ['education','skills','interests'].includes(sec) ? null : currentRole, roleDated: !!currentRole && (roleDated || DATE_RX.test(currentRole)) };
    if (sec === 'interests' && !/^interests?:/i.test(item.text)) item.text = 'Interests: ' + item.text.replace(/^(hobbies|interests and hobbies|hobbies and interests)\s*:\s*/i, '');
    out.lines.push(item);
    if (isBullet || sec === 'positions') out.bullets.push(item.text);
    if (sec === 'internship') out.internshipLines.push(item.text);
    if (sec === 'skills') out.skillsLines.push(item.text);
    if (sec === 'interests') out.interestLines.push(item.text);
  });
  return out;
}

// ---------- 6. Run the framework ----------
// Who's doing the screening, by route, so wording never says "banks" to a Big Four applicant.
export const ROUTE_NOUN = { ib: 'banks', markets: 'banks', am: 'asset managers', big4: 'Big Four firms', consulting: 'consultancies', unsure: 'employers' };
export function routeNoun(route = '') {
  const r = route.toLowerCase();
  if (/big four|big 4|audit|accountanc/.test(r)) return ROUTE_NOUN.big4;
  if (/asset/.test(r)) return ROUTE_NOUN.am;
  if (/consult/.test(r)) return ROUTE_NOUN.consulting;
  if (/invest|bank|market|trading/.test(r)) return ROUTE_NOUN.ib;
  return ROUTE_NOUN.unsure;
}

// Friendly label shown above a flagged line when it has no job title.
export const SECTION_LABEL = { internship: 'Internship', experience: 'Work experience', positions: 'Societies & positions', skills: 'Skills', education: 'Education', interests: 'Interests' };
export function roleLabel(role) {
  if (!role) return '';
  // stacked heading from the parser: "Employer · Title" (or the other way round); put the title first
  if (role.includes(' · ')) {
    // each part may still carry its date ("Boots | Sep 2023 - Present", from a tabbed layout): keep the name only
    // keep the name: drop dates, and lower-case descriptions after a comma ("NatWest, contact centre" → "NatWest")
    const clean = t => { const ps = t.replace(/\s*\([^)]*\)/g, '').split(/\s*[|–—]\s*|\s+-\s+|,\s*/).map(p => p.trim()).filter(p => p && !DATE_RX.test(p));
      const keep = ps.filter((p, k) => k === 0 || !/^[a-z]/.test(p)); return keep.join(', ').trim() || t.trim(); };
    const [x, y] = role.split(' · ').map(clean);
    const R = /\b(intern|internship|placement|insight|programme|participant|attendee|delegate|assistant|analyst|associate|trainee|volunteer|waiter|waitress|barista|cashier|tutor|officer|manager|executive|consultant|crew|staff|member|sales|server|receptionist|ambassador|treasurer|president|secretary|captain|chair|founder|editor|head of|supervisor|advisor|adviser|operative|lead)\b/i;
    const tx = R.test(x), ty = R.test(y);
    return ty && !tx ? `${y} · ${x}` : tx && !ty ? `${x} · ${y}` : /^(participant|attendee|delegate|member|volunteer|intern)$/i.test(y) ? `${y} · ${x}` : `${y} · ${x}`;
  }
  // "Summer Analyst at Peel Hunt, Jun 2025 - Aug 2025": title at employer
  const atM = role.replace(/\([^)]*\)/g, '').match(/^(.{2,60}?)\s+at\s+([A-Z][^,|–—]{1,60}?)\s*(?:[,|–—]|$)/);
  if (atM && /\b(intern|internship|placement|insight|programme|spring week|assistant|analyst|associate|trainee|volunteer|waiter|waitress|barista|cashier|tutor|officer|manager|executive|consultant|crew|staff|member|sales|server|receptionist|ambassador|treasurer|president|secretary|captain|chair|founder|editor|head of)\b/i.test(atM[1])) return `${atM[1].trim()} · ${atM[2].trim()}`;
  const parts = role.replace(/\([^)]*\)/g, '').replace(DATE_RX, '').split(/\s*(?:[|–—]|,|\s-\s)\s*/)
    .map(x => x.trim()).filter(x => x && !DATE_RX.test(x) && !/^(19|20)\d\d$/.test(x) && x.length > 1);
  if (parts.length < 2) return parts[0] || '';
  const ROLE = /\b(intern|internship|placement|insight|programme|spring week|work experience|work shadowing|lifeguard|assistant|analyst|associate|trainee|volunteer|waiter|waitress|barista|cashier|tutor|officer|manager|executive|consultant|crew|staff|member|sales|server|receptionist|ambassador|treasurer|president|secretary|captain|chair|founder|editor|head of)\b/i;
  const PLACE = /^(london|manchester|birmingham|leeds|bristol|glasgow|edinburgh|cardiff|belfast|liverpool|newcastle|sheffield|nottingham|leicester|coventry|oxford|cambridge|durham|york|bath|exeter|brighton|reading|luton|dunstable|milton keynes|southampton|portsmouth|norwich|derby|st andrews|aberdeen|dundee|remote|uk|united kingdom)$/i;
  let [a, b] = parts; // put the job title first
  // 11 Dec: "Spring Intern – Audit, BC&A Chartered Accountants": the middle part is the team, the last is the employer
  const TEAM = /^(.+\bteams?|.+\bdesk|audit|tax|advisory|m&a|m&a advisory|markets|sales (&|and) trading|global markets|research|equity research|risk|operations|technology|consulting|assurance|corporate finance|investment banking|asset management|wealth management|equities|credit|fixed income|treasury|deals|transaction services|valuations?|restructuring|private equity|compliance|finance)(\s+(team|division))?$/i;
  if (parts.length >= 3 && TEAM.test(parts[1]) && /^[A-Z0-9]/.test(parts[parts.length - 1]) && !PLACE.test(parts[parts.length - 1])) { a = `${parts[0]} – ${parts[1]}`; b = parts[parts.length - 1]; }
  // "Amazon Warehouse Associate, Dunstable": the second part is a place, so the employer is inside the title
  if (PLACE.test(b) && parts.length === 2) { const m = a.match(/^([A-Z][\w&'.-]*(?: [A-Z][\w&'.-]*)*?) (?=(?:Warehouse|Store|Customer|Sales|Retail|Delivery|Kitchen|Shop|Team|Graduate|Summer)?\s?\b(?:Associate|Assistant|Advisor|Adviser|Operative|Driver|Picker|Packer|Member|Worker|Intern|Analyst|Cashier|Manager|Supervisor)\b)/); return m && m[1] !== a ? `${a.slice(m[1].length).trim()} · ${m[1]}` : a; }
  if (parts.length >= 3 && PLACE.test(b)) b = parts[2] && !DATE_RX.test(parts[2]) && !PLACE.test(parts[2]) ? parts[2] : b;
  // "NatWest, contact centre": a generic lower-case description is not the employer
  if (/^[a-z]/.test(b) && /^[A-Z]/.test(a) && !ROLE.test(a)) return a;
  return ROLE.test(b) && !ROLE.test(a) ? `${b} · ${a}` : `${a} · ${b}`;
}
export function lineLabel(item) {
  if (!item) return '';
  if (item.role) return roleLabel(item.role);
  return SECTION_LABEL[item.section] || '';
}

const STOP = new Set('with that this from their they them were have been into over about which what your for and the our team client clients worked helped'.split(' '));
const words = t => new Set((t.toLowerCase().match(/[a-z]{4,}/g) || []).filter(w => !STOP.has(w)).map(w => w.replace(/(ies|es|s)$/, '')));
function sharesTopic(a, b) { const A = words(a); for (const w of words(b)) if (A.has(w)) return true; return false; }
export function routeKind(route = '') {
  const r = String(route).toLowerCase().trim();
  if (['ib', 'markets', 'am', 'big4', 'consulting', 'unsure'].includes(r)) return r;   // short codes mean the same as the names
  if (/big four|big 4|audit|accountanc|tax|assurance/.test(r)) return 'big4';
  if (/asset/.test(r)) return 'am';
  if (/consult|advisory/.test(r)) return 'consulting';
  if (/market|trading|sales/.test(r)) return 'markets';
  if (/invest|bank|ibd|corporate/.test(r)) return 'ib';
  return 'unsure';
}
export function runFramework(rawCv, { firm = null, firms = null, route = '' } = {}) {
  const cv = parseCv(rawCv);
  const kind = routeKind(route);
  const firmArr = (firms && firms.length ? firms : (firm && firm !== 'the firm' ? [firm] : [])).filter(Boolean).slice(0, 3);
  const ctx = { kind, screener: routeNoun(route), firms: firmArr };
  // Flagged lines: bullets, positions and skills claims; ranked by weighted severity, then original order.
  const candidates = cv.lines.filter(x => ['internship','experience','positions','skills'].includes(x.section));
  const flagged = candidates.map((x, i) => {
    const allowed = SECTION_FAULTS[x.section];
    const strongLine = RX.number.test(x.text) && RX.outcome.test(x.text);
    const STRONG_EXEMPT = ['duty_not_achievement','weak_verb','no_outcome','no_number','too_short'];
    const ok0 = f => !(strongLine && STRONG_EXEMPT.includes(f.id));
    // Excel already proven elsewhere (a model, a DCF built in a role): the skills line is not an empty claim.
    const excelProven = candidates.some(y => y !== x && y.section !== 'skills' && /\b(model|dcf|lbo|comps|pivot|vlookup|macro|vba|valuation)s?\b/i.test(y.text));
    const ok1 = f => !(excelProven && f.id === 'skill_claim_no_evidence');
    const ok = f => ok0(f) && ok1(f) && (allowed === 'notSkills' ? f.id !== 'skill_claim_no_evidence' : (!allowed || allowed.includes(f.id)));
    let faults = LINE_FAULTS.filter(f => ok(f) && f.test(x.text))
      .sort((a, b) => WHY_PRIORITY.indexOf(a.id) - WHY_PRIORITY.indexOf(b.id));
    // "No result" is wrong when the result sits on another line of the same role: say that instead, and weigh it lighter.
    let why = (faults[0]?.why || '').replace('{Screener}', cap(ctx.screener)) || null;
    // 15 Dec (wrapper audit): the same sentence on five lines in a row reads like a template. Quote THEIR words back.
    { const t = String(x.text).replace(/^\W+/, '').replace(/[.;]\s*$/, ''); const id = faults[0]?.id;
      const PHRASE = /^((responsible|involved|engaged(?: \w+ly)?|participated|learnt|learned|gained \w+|exposed|duties)\s+(for|in|about|into|to|included))\b/i;
      const opener = (t.match(PHRASE) || [])[1] || (/^(did|was|helped|worked)\b/i.test(t) ? t.split(/\s+/).slice(0, 3).join(' ') : t.split(/\s+/)[0]);
      const tail = t.split(/\s+/).slice(-4).join(' ');
      if (id === 'duty_not_achievement') why = `"${opener}" says what the job was, not what you did. What did you actually do?`;
      else if (id === 'exposure_not_contribution') why = `"${opener}" reads as "I was in the room", and everyone on the programme was. An interviewer will ask "so what did you do?" Lead with that.`;
      else if (id === 'no_outcome' && t.split(/\s+/).length > 6) why = `It stops at "${tail}". What happened because of it?`;
      else if (id === 'step_not_result' && t.split(/\s+/).length > 6) why = `"${tail}" is a step, not a result. What did it lead to?`; }
    // 14 Dec (Kayyor): a line that makes the same kind of points as our strong reference lines (same kind of work + 2 of:
    // number, result, selectivity, money, a named deliverable, scale) is a GOOD line, however it's worded. If it already
    // has a number or a result it isn't flagged; otherwise it's at most a sharpen, never "hurting".
    const like = resemblesStrong(x.text);
    if (like && (RX.number.test(x.text) || RX.outcome.test(x.text))) faults = faults.filter(f => !['no_outcome', 'no_number', 'step_not_result', 'duty_not_achievement', 'weak_verb', 'too_short'].includes(f.id));
    else if (like) faults = faults.filter(f => !['duty_not_achievement', 'weak_verb'].includes(f.id));
    // 14 Dec (Abdullah): "Founded a sportswear brand…" + next line "Gained 17,000+ followers": the set-up line and the result
    // line belong together, which is good CV structure, not a fault.
    if (/^\W*(founded|co-founded|set up|launched|started|created)\b/i.test(x.text) && x.role
        && candidates.some(y => y !== x && y.role === x.role && RX.number.test(y.text) && (RX.outcome.test(y.text) || /\b(gained|grew|reached|raised|raising|sold|served)\b/i.test(y.text))))
      faults = faults.filter(f => !['no_outcome', 'no_number'].includes(f.id));
    if (faults[0]?.id === 'no_outcome' && x.role && candidates.some(y => y !== x && y.role === x.role && RX.outcome.test(y.text) && sharesTopic(x.text, y.text))) {
      faults = [{ id: 'step_not_result', weight: 2 }, ...faults.filter(f => f.id !== 'no_outcome' && f.id !== 'no_number')];
      why = 'This is a step, not a result. Your result is on another line: put them together.';
    }
    const sev = faults.reduce((s, f) => s + f.weight, 0) * (SECTION_WEIGHT[x.section] || 1);
    const actionNum = RX.number.test(x.text) && !RX.dutyStart.test(x.text) && !RX.weakVerb.test(x.text) && !RX.exposure.test(x.text);
    return { ...x, label: lineLabel(x), order: i, faults: faults.map(f => f.id), why, actionNum, severity: Math.round(sev * (actionNum ? 0.4 : 1) * 10) / 10 };
  }).filter(x => x.faults.length).sort((a, b) => b.severity - a.severity || a.order - b.order);

  // Always at least 3 lines: top up with true polish notes, then strong lines marked as strong. Never invent a fault.
  const MIN_LINES = 3;
  // TIER RULES (one definition, used everywhere):
  // "hurting" = wording that actively works against you (duty, exposure, weak verb, soft claim, self-undermining).
  // "sharpen" = a real line that's missing a result, number or length. A line with a number and an action verb
  // that is only missing a result is NOT flagged at all: it's already decent.
  const HURT = ['duty_not_achievement', 'exposure_not_contribution', 'weak_verb', 'soft_claim', 'self_undermining'];
  const MINOR = ['no_outcome', 'no_number', 'too_short'];
  for (let i = flagged.length - 1; i >= 0; i--) {
    const f = flagged[i];
    if (f.actionNum && f.faults.every(id => MINOR.includes(id))) flagged.splice(i, 1);
  }
  // A soft verb on real, counted work ("Helped prepare 15 tax returns") needs sharpening; it doesn't hurt you as much as a
  // duty line with no number at all (Megan, 3 Dec: her best line was marked hurting while "Filed paperwork" was only sharpen).
  flagged.forEach(f => { const hurt = f.faults.filter(id => HURT.includes(id)); f.tier = hurt.length && !(hurt.every(id => id === 'weak_verb') && /\d/.test(f.text)) ? 'hurting' : 'sharpen'; });
  if (flagged.length < MIN_LINES) {
    const have = new Set(flagged.map(f => f.text));
    const rank = { internship: 0, experience: 1, positions: 2, skills: 3 };
    const rest = candidates.filter(x => !have.has(x.text) && x.section !== 'skills')
      .map((x, i) => ({ ...x, label: lineLabel(x), order: i })).sort((a, b) => (rank[a.section] ?? 9) - (rank[b.section] ?? 9) || a.order - b.order);
    const polish = rest.map(x => { const f = POLISH_FAULTS.find(pf => pf.test(x.text)); return f ? { ...x, faults: [f.id], why: f.why, severity: 0.5, tier: 'sharpen', polish: true } : null; }).filter(Boolean);
    flagged.push(...polish.slice(0, MIN_LINES - flagged.length));
    if (flagged.length < MIN_LINES) {
      const used = new Set(flagged.map(f => f.text));
      flagged.push(...rest.filter(x => !used.has(x.text)).slice(0, MIN_LINES - flagged.length)
        .map(x => ({ ...x, faults: [], why: READY_NOTE, severity: 0, tier: 'ready' })));
    }
  }

  // Reasons: fired gaps by points, then TRUE fallbacks, always exactly 3.
  const fired = CV_GAPS.filter(g => g.check(cv, ctx)).sort((a, b) => b.points - a.points);
  const fallbacks = FALLBACK_GAPS.filter(g => g.check(cv, ctx));
  let pool = [...fired, ...fallbacks].slice(0, 3);
  if (!pool[0].headline) { // reason 1 must be a career-level problem
    const lead = [...fired, ...fallbacks].find(g => g.headline);
    if (lead) pool = [lead, ...pool.filter(g => g !== lead)].slice(0, 3);
  }
  const reasons = pool.map((g, i) => ({ id: g.id, points: g.points, text: g.reason(ctx), shown: i === 0 }));

  // Strong CV = no real problem in the experience a screener reads first, and no career-level gap.
  const strong = !flagged.some(f => f.tier === 'hurting' && ['internship', 'experience'].includes(f.section))
    && !fired.some(g => g.headline);

  const edu = cv.lines.filter(x => x.section === 'education').map(x => x.text).join(' ') || cv.text.slice(0, 300);
  // The ONE line shown in the free summary: the worst line from the most relevant section.
  const SECTION_RANK = ['internship', 'experience', 'positions', 'skills'];
  const TIER_RANK = { hurting: 0, sharpen: 1, ready: 2 };
  // The example shown must be one of the COUNTED lines (never a polish top-up), so the count, the group and the example agree.
  const counted = flagged.filter(f => f.tier !== 'ready' && !f.polish);
  const teaserPool = counted.length ? counted : flagged.some(f => f.tier !== 'ready') ? flagged.filter(f => f.tier !== 'ready') : flagged;
  const teaserLine = [...teaserPool].sort((a, b) => SECTION_RANK.indexOf(a.section) - SECTION_RANK.indexOf(b.section)
    || TIER_RANK[a.tier] - TIER_RANK[b.tier] || b.severity - a.severity)[0] || null;
  const noun = ctx.screener;
  return {
    mode: strong ? 'strong' : 'weak',
    headings: strong
      ? { line: 'Your best line, and how to make it land harder.', reasons: 'What would still hold you back' }
      : { line: "This is the line that's costing you.", reasons: "Why you wouldn't be shortlisted" },
    teaserLine,
    screener: noun,
    firms: firmArr,
    courseTeaser: `there's one thing ${noun} will check`,
    reasons,
    flaggedLines: flagged.slice(0, 3),
    _all: flagged.map(f => ({ tier: f.tier, text: f.text, faults: f.faults, polish: !!f.polish })), // debug/tests only — never send to the client
    // Counts + groups for the free result (no line text except the teaser ever leaves the server).
    ...(() => {
      const marked = flagged.filter(f => f.tier !== 'ready' && !f.polish); // polish top-ups are never counted as faults
      const byRole = new Map();
      for (const f of marked) {
        const key = f.role && ['internship', 'experience'].includes(f.section) ? roleLabel(f.role) : 'other';
        if (!byRole.has(key)) byRole.set(key, { label: key, count: 0, worst: 'sharpen', sections: new Set() });
        const g = byRole.get(key); g.count++; g.sections.add(SECTION_LABEL[f.section] || f.section); if (f.tier === 'hurting') g.worst = 'hurting';
      }
      let groups = [...byRole.values()].filter(g => g.label !== 'other').sort((a, b) => b.count - a.count);
      const rest = [...groups.slice(2), ...(byRole.has('other') ? [byRole.get('other')] : [])];
      groups = groups.slice(0, 2);
      if (rest.length) groups.push({ label: [...new Set(rest.flatMap(g => g.label === 'other' ? [...g.sections] : ['Other experience']))].join(', '), count: rest.reduce((n, g) => n + g.count, 0), worst: rest.some(g => g.worst === 'hurting') ? 'hurting' : 'sharpen' });
      return { markedCount: marked.length, hurtingCount: marked.filter(f => f.tier === 'hurting').length, sharpenCount: marked.filter(f => f.tier === 'sharpen').length,
        lineGroups: groups.map(g => ({ label: g.label, count: g.count, worst: g.worst })),
        // 14 Dec (Kayyor: "19 seems a lot for a CV that scores 80"): the 5 that matter most, in order. Show these; put the
        // rest behind "N more small polishes". Hurting first, then work experience before societies, then severity.
        focus: [...marked].sort((a, b) => (a.tier === 'hurting' ? 0 : 1) - (b.tier === 'hurting' ? 0 : 1)
          || (['internship', 'experience'].includes(a.section) ? 0 : 1) - (['internship', 'experience'].includes(b.section) ? 0 : 1)
          || (b.severity || 0) - (a.severity || 0)).slice(0, 5).map(f => { const r0 = referenceFor(f.text);
          // 16 Dec: never offer a student their OWN line (or anything already on their CV) as the line to aim for
          const norm = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
          const r = r0 && !norm(cv.lines.map(l => l.text).join(' ')).includes(norm(r0.line).slice(0, 60)) ? r0 : null; return { text: f.text, tier: f.tier, faults: f.faults, why: f.why,
          // 14 Dec: the strong line to aim for, from a real strong CV (consent given)
          aimFor: r ? { line: r.line, why: r.why } : null }; }),
        focusMore: Math.max(0, marked.length - 5) };
    })(),
    moreFlagged: Math.max(0, flagged.filter(f => f.tier !== 'ready').length - 3),
    // 15 Dec (human signals): an editor also says "leave this one alone". Up to 3 unflagged work lines that already
    // carry evidence, each with the specific reason it works. Restraint reads as judgement; a chatbot rewrites everything.
    keep: keepLines(candidates, flagged),
    course: { type: courseType(edu), note: COURSE_NOTES[courseType(edu)], grade: gradeNote(edu) },
  };
}

// Each reason must be literally true of the line, so these are tighter than the reference-line traits.
const KEEP_TRAITS = [
  ['picked', 'that you were picked', /\b(selected|chosen|shortlisted)\b|\bout of \d+|\d+\+? applicants/i],
  ['placed', 'where you placed', /\b(placed|placing) \d|\b\d(st|nd|rd|th) (place|out of)|\b(won|winning|winner|award(ed)?|finalist)\b/i],
  ['changed', 'what it changed', /\b(saving|saved|cut|reduc\w+|increas\w+|grew|growing|raised|raising|gained|generated|improv\w+)\b/i],
  ['money', 'the money involved', /[£$€]\s?\d|\b\d[\d,.]*\s?(k|m|bn|p)\b/i],
  ['scale', 'how many', /\b\d+\+?\s*(members|clients|students|people|teams|analysts|customers|followers|businesses|companies|line items|buyers|sponsors|opportunities)\b/i],
  ['made', 'what you produced', STRONG_TRAITS.deliverable],
];
export function keepLines(candidates, flagged) {
  const hit = new Set(flagged.filter(f => f.tier !== 'ready').map(f => f.text));
  return candidates.filter(x => ['internship', 'experience', 'positions'].includes(x.section) && !hit.has(x.text)
      && !RX.dutyStart.test(x.text) && !RX.exposure.test(x.text))
    .map(x => ({ x, t: KEEP_TRAITS.filter(([, , rx]) => rx.test(x.text)) }))
    .filter(({ t }) => t.length >= 2 && t.some(([k]) => ['picked', 'placed', 'changed', 'money'].includes(k)))
    .sort((a, b) => b.t.length - a.t.length).slice(0, 3)
    .map(({ x, t }) => {
      const parts = t.slice(0, 3).map(([, say]) => say);
      return { text: x.text, label: lineLabel(x), why: `Leave this one. It already shows ${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}.` };
    });
}

// ---------- 7. "The sections most students waste": education, skills, interests ----------
// Every row = WHAT IT SAYS (their exact words) -> WHAT'S WRONG (one plain line) -> WHAT TO CHANGE (one concrete instruction,
// naming a fact from their own CV where one exists). Banned words: leverage, showcase, passionate, dynamic, robust, impactful.

const SKILL_WORDS = ['Excel', 'PowerPoint', 'Python', 'SQL', 'MATLAB', 'VBA', 'Bloomberg', 'Tableau'];
const SKILL_USE = { // fallback words that show the skill in use, if the skill isn't named in an experience line
  Excel: /\b(spreadsheet|model|comparison table|reconcil)\b/i,
  PowerPoint: /\b(presented|presentation|slides|pitch(ed)?)\b/i,
  Python: /\b(script|code|automat|clean(ed)? (test )?data)\b/i,
  SQL: /\b(database|quer(y|ies))\b/i,
};
const SOFT = /\b(good communication|communication skills|team player|hard[- ]working|people person|self[- ]motivated|detail[- ]oriented|passionate|motivated|enthusiastic|fast learner|quick learner)\b/gi;
const SKILL_SPECIFIC = /\(([^)]*(dcf|lbo|comps|pivot|vlookup|xlookup|vba|macro|model|pandas)[^)]*)\)/i; // "Excel (DCF, comps)" = backed

// Interest -> the question it invites. Order matters: most specific first. [RAO] approve wording.
export const INTEREST_TRAPS = [
  { rx: /\b(blog|newsletter)\b/i, ask: 'What was your last piece about?', change: 'Be ready to talk through your latest piece in two minutes.' },
  { rx: /\b(investing|investment|stocks?|stock market|trading)\b/i, ask: 'Pitch me a stock.', change: 'Name one company you follow, or cut it.' },
  { rx: /\b(football|rugby|netball|hockey|cricket|basketball)\b/i, ask: 'What was your role in the team?', change: 'Add your role or level (e.g. captain, 1st XI), or cut it.' },
  { rx: /\b(reading|books?)\b/i, ask: 'What are you reading now?', change: 'Name a recent book, or cut it.' },
  { rx: /\b(travel(l)?ing|travel)\b/i, ask: 'Where did you go, and what did you learn?', change: 'Name one trip and what you did there, or cut it.' },
  { rx: /\b(chess)\b/i, ask: "What's your rating?", change: 'Add your rating or a result.' },
];

function shortEmployer(role) {
  if (!role) return null;
  const l = roleLabel(role).split(' · ');
  return l[1] || l[0];
}

export function sectionsCheck(rawCv) {
  const cv = parseCv(rawCv);
  const rows = [];
  // --- Education
  const eduText = cv.lines.filter(x => x.section === 'education').map(x => x.text).join(' ');
  if (eduText && !/module|coursework|project|dissertation|thesis/i.test(eduText)) {
    const course = ((eduText.match(/\b(?:BSc|BA|MEng|BEng|MSci|MA|LLB)\s+([^,.]+)/i) || [])[1] || 'your course').trim();
    rows.push({ kind: 'education', icon: '🎓',
      says: eduText.split(/(?<=\.)\s/)[0].slice(0, 90),
      wrong: 'It names your degree but nothing you did in it.',
      change: `Add your best module and mark in ${course}, and one project you can talk about.` });
  }
  // --- Skills
  const skillsText = cv.skillsLines.join(', ');
  const softHits = [...new Set((skillsText.match(SOFT) || []).map(s => s.toLowerCase()))];
  const expLines = cv.lines.filter(x => ['internship', 'experience', 'positions'].includes(x.section));
  let proof = null;
  for (const sk of SKILL_WORDS) {
    const named = new RegExp(`\\b${sk}\\b`, 'i');
    if (!named.test(skillsText)) continue;
    const hit = expLines.find(x => named.test(x.text)) || (SKILL_USE[sk] && expLines.find(x => SKILL_USE[sk].test(x.text)));
    if (hit) { proof = { skill: sk, line: hit.text, where: shortEmployer(hit.role) || 'your experience' }; break; }
  }
  const bare = !SKILL_SPECIFIC.test(skillsText);
  if (softHits.length || (bare && skillsText)) {
    rows.push({ kind: 'skills', icon: '⚠',
      says: skillsText.slice(0, 80) + (skillsText.length > 80 ? '…' : ''),
      wrong: softHits.length ? `"${softHits.slice(0, 2).join('", "')}": every applicant writes this.` : 'Just a list of tools. Nothing shows what you did with them.',
      change: proof
        ? `${softHits.length ? 'Cut the adjectives. ' : ''}Show ${proof.skill} with something you did: "${proof.line}" (${proof.where}).`
        : `${softHits.length ? 'Cut the adjectives. ' : ''}Next to each tool, add one thing you did with it.` });
  }
  // --- Interests
  const intText = cv.interestLines.join(', ').replace(/^interests?:\s*/i, '');
  const trap = INTEREST_TRAPS.find(t => t.rx.test(intText));
  if (trap) {
    const word = (intText.match(trap.rx) || [''])[0];
    rows.push({ kind: 'interests', icon: '⚠',
      says: intText,
      wrong: `You wrote "${word}". They'll ask: "${trap.ask}"`,
      change: trap.change });
  }
  return rows;
}

// ---------- 8. Test-based reason (input-driven) ----------
// Call with the test totals; returns a gap that competes with CV_GAPS on points.
export function testGap({ numerical = null, commercial = null } = {}, screener = 'banks') {
  if (numerical == null || commercial == null) return null;
  const total = numerical + commercial;
  if (total > 4) return null;
  return { id: 'tests_weak', points: Math.min(14, (10 - total) * 2),
    reason: `On these results, you'd struggle to pass the numbers test ${screener} use in the first round.`, headline: true };
}

// ---------- 9. Competencies (deterministic; evidence = the student's own cleaned line) ----------
// status: 'shown' (clear evidence), 'weak' (a hint, not proof), 'missing'. Never generous: a job title or a module list is never 'shown'.
const EXPOSURE = /^(shadowed|observed|attended|sat in on|watched)\b/i;
// Leadership / responsibility titles count as evidence on their own (a title is a fact on the CV).
const LEAD_TITLE = /\b(captain|president|chair(person)?|head of|founder|co-founder|manager|assistant manager|team leader|shift leader|supervisor|editor|director|lead)\b/i;
const MONEY_OR_PCT = /(£|\$|€)\s?\d|\d+(\.\d+)?\s?(%|percent|k\b)/i;
export const COMPETENCIES = [
  { id: 'leadership', label: 'Leadership',
    shown: /\b(led|leading|(started|founded|set up|launched) an? [\w -]{0,30}(group|society|club|team|network|newsletter|fund|business|company|chapter|programme)|leads? (a |the |my )?(team of )?\d+|leads? a (team|group|squad)|captain(ed)?|president|chair(ed)?|founded|co-founded|head of|managed|ran [\w ]{0,25}shifts?|(ran|run|running) (a|the) [\w -]{0,25}(team|shifts?|events?|squad|stall|campaign|competition|workshops?|scheme|programme)\b|trained \d+ (new )?(staff|people|members|colleagues|volunteers|students|athletes|juniors|team members|employees|starters)|coach(ed|ing)? (a |my )?(group|team|squad) of \d+|mentored|supervis|train(ed|ing)? new (starters|staff|joiners|colleagues|baristas|hires)|organised \d+|organis(e|ed|ing) a (team|group|squad) of \d+|organised an? [\w -]{0,25}(competition|conference|fair|tournament|summit|festival)|in charge of \d+)\b/i,
    title: LEAD_TITLE,
    weak: /\b(treasurer|secretary|(on|joined|elected to) (the )?[\w ]{0,20}committee|committee (member|role|position)|organis|organiz|coordinat|rep\b|representative|ambassador)\b/i,
    question: 'Tell me about a time you led something. What did you do, and what changed?' },
  { id: 'teamwork', label: 'Teamwork',
    // 9 Dec (Keshav): "placing 2nd out of 12 teams" is a team result; "teams" (plural) wasn't matched at all.
    shown: /\b(team of \d+|(group|squad) of \d+|in a (team|group) (of|to|with|that|which)|our team|with (a|my) team|collaborat|alongside \d+|as part of a team|squad of \d+|shifts? with|(plac\w*|finish\w*|came|ranked) \w+ (out )?of \d+ teams)\b/i,
    weak: /\b(teams?|squad|club member|society member|netball|football|rugby|hockey|rowing|rowers)\b/i,
    question: 'Tell me about a time you worked in a team. What was your part?' },
  { id: 'communication', label: 'Communication',
    shown: /\b(drafted|chased \d+|followed up (on )?\d+|presented|presenting|pitched|\d+\+? calls|resolved [\w ]{0,20}complaints|handle[sd]? [\w ]{0,15}complaints|(ran|taught|led|teach|run) [\w -]{0,20}(classes|tutorials|workshops|seminars|lessons|labs)|memos?|wrote|write|writing|published|newsletter|updates? for|debat|taught|teach|tutor(ed|ing)?|negotiat|trained \d+ (new )?(staff|people|members|colleagues|volunteers|students|starters|employees|juniors)|explained|findings to|followers|subscribers|audience of \d+|interviewed|recommended|reported (to|on)|briefed|produced an? [\w -]{0,20}(note|report|memo|presentation|guide))\b/i,
    weak: /\b(customers?|served|front of house|helpdesk|front desk|clients?)\b/i,
    question: 'Tell me about a time you had to explain something complicated.' },
  { id: 'commercial', label: 'Commercial awareness',
    shown: l => /\b(valuations?|investment committee|screen of \d+ [\w ]{0,20}stocks|DCF|comps|comparable compan\w*|IPO|pitch ?book|take-private|potential buyers|due diligence|pitched an? [\w ]{0,20}(stock|share|company)|sector (note|report)|equity research|FX|momentum|backtest\w*|LBO|buyout|deal|M&A|acquisition|stock pitch|pitched a (buy|sell)|EBITDA|revenue|pricing|market (share|sizing|research|updates?|commentary|report)|investment thesis|(articles|writing|blog|column) on (the )?markets?|on markets|(articles|writing|blog|column) on (the )?markets?|on markets|trading (competition|game)|sales target|cost model|stock pitch(es)?|portfolio|sponsorship|profit|margin|budget|sales of|business case)\b/i.test(l)
      || /\b(cut|reduced|saved) (costs?|waste|spend(ing)?|£)/i.test(l) || (/\b(raised|generated|sold|saved?|saving|hit)\b/i.test(l) && MONEY_OR_PCT.test(l)) || /\bgrew (revenue|sales|profits?|turnover)/i.test(l) || /\bincreased (its |their |our |the )?[\w ]{0,15}(sales|revenue|profits?|turnover)/i.test(l),
    weak: /\b(investing|markets?|finance society|investment society|trading society|economist|financial times|stock market|bloomberg|business|stock)\b/i,
    question: 'Tell me about a company or deal you have followed recently. What is your view?' },
  { id: 'analytical', label: 'Analytical ability',
    shown: l => /\b(analys\w*|modell?ed|built a (dcf|model|spreadsheet|tracker|dashboard)|reconcil\w*|matched [\w +,]{0,30}(to|against) (invoices|statements|records|orders)|forecast\w*|screened|calculated|tested \d+|reviewed \d+|flagged \d+|backtest\w*)/i.test(l) || (/\d/.test(l) && /\b(researched|compared|survey|data|model|tested|built)\w*/i.test(l)),
    weak: /\b(excel|data|modules?|statistics|econometrics|probability|accounts|bookkeeping|spreadsheet|python|\bR\b|research(ed)?)\b/i,
    question: 'Walk me through a piece of analysis you did. What did the numbers tell you?' },
  { id: 'drive', label: 'Drive',
    shown: l => /\b(\d+ hours (a|per) week|alongside (university|my studies|studies|degree|a full-time)|self-taught|self-employed|founded|started (a|my)|marathon|(won|placed|finalist|winner)\b.*competition|competition (winner|finalist)|award(ed)?|scholarship|while studying|introduced|set up|launched|first (class|place)|beat(ing)? (the |a )?target|exceed(ed|ing)|grew \w+.* from \d+|alongside full-time (study|studies|degree|university)|finished \d+(st|nd|rd|th)|(GB|England|Scotland|Wales|national|county) (under-?\d+|u\d+|squad|team|level)|fast-tracked|top \d+%|hit(ting)? [\w ]{0,15}targets?|\d+% of [\w ]{0,20}(rated|satisf)\w*|distinction|won (the )?[\w ]{0,25}(league|cup|championship|title|award|prize|competition)|won \d+ (of|out of) \d+|cut [\w' ]{0,40} from \d+[\w ]{0,15} to \d+)\b/i.test(l)
      || (/\b(raised|sold|cut|reduced|increased|improved|grew)\b/i.test(l) && MONEY_OR_PCT.test(l)),
    title: /\b(self-employed|freelance|founder|co-founder)\b/i,
    weak: /\b(part[- ]time|volunteer)\b/i,
    question: 'Tell me about something you achieved that took real effort.' },
];
// Green needs PROOF: the line shows what you did AND a number or a result. Otherwise it's yellow ("hinted"). [RAO: mark hard]
export const PROOF_RX = /\d|\b(led to|resulting|which (led|meant|helped|cut|saved|increased|reduced)|so that|raised|saved|cut|grew|increased|reduced|improved|won|ranked|flagged|used (by|in)|adopted|selected|reached|returned|finalist|semi-finalist|winner|awarded|distinction|first place|promoted|county|national|international|regional|grade \d)\b/i;
export function competencyCheck(raw) {
  const cv = parseCv(raw);
  const evid = cv.lines.filter(l => ['internship', 'experience', 'positions', 'interests'].includes(l.section) && !EXPOSURE.test(l.text));
  const roles = [...new Set(cv.lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section)).map(l => l.role).filter(Boolean))];
  const other = [...cv.lines.filter(l => ['education', 'skills'].includes(l.section)).map(l => ({ text: l.text, section: l.section })),
    ...roles.map(r => ({ text: r, section: 'role', label: roleLabel(r) }))];
  const test = (rx, t) => typeof rx === 'function' ? rx(t) : rx.test(t);
  const used = new Set();
  // Strongest evidence first: lines with numbers beat lines without.
  const byStrength = [...evid].sort((a, b) => (/\d/.test(b.text) ? 1 : 0) - (/\d/.test(a.text) ? 1 : 0));
  const rows = COMPETENCIES.map(c => {
    const hits = byStrength.filter(l => test(c.shown, l.text));
    // prefer a line WITH proof (unused first, then shared: a line can prove two competencies), then any matching line
    const s = hits.find(l => !used.has(l.text) && PROOF_RX.test(l.text)) || hits.find(l => PROOF_RX.test(l.text)) || hits.find(l => !used.has(l.text)) || hits[0];
    // proof can sit in the next bullet under the same role ("Tutor GCSE students" + "6 students, all improved a grade")
    const sibling = s && !PROOF_RX.test(s.text) && s.role ? evid.find(l => l !== s && l.role === s.role && PROOF_RX.test(l.text) && !EXPOSURE.test(l.text)) : null;
    if (sibling) { used.add(s.text); return { id: c.id, label: c.label, status: 'shown', evidence: s.text, proof: sibling.text, where: lineLabel(s) }; }
    if (s && !PROOF_RX.test(s.text)) {   // the right kind of thing, but no number or result: yellow, not green
      return { id: c.id, label: c.label, status: 'weak', evidence: s.section === 'interests' ? s.text.replace(/^Interests:\s*/i, 'Interests: ') : s.text, where: s.section === 'interests' ? 'Interests' : lineLabel(s), reason: 'no_proof' };
    }
    if (s) {
      used.add(s.text);
      let ev = s.text;
      if (s.section === 'interests') { const seg = ev.replace(/^Interests:\s*/i, '').split(/[;,]\s*/).find(p => test(c.shown, p)); if (seg) ev = seg.charAt(0).toUpperCase() + seg.slice(1); }
      return { id: c.id, label: c.label, status: 'shown', evidence: ev, where: s.section === 'interests' ? 'Interests' : lineLabel(s) };
    }
    // A responsibility title (Head of Research, Captain, Assistant Manager) is real leadership evidence.
    // A title on its own (President, Captain, Founder) shows you had the role, not what you did: yellow.
    if (c.title) { const t = roles.find(r => c.title.test(r)); if (t) return { id: c.id, label: c.label, status: 'weak', evidence: roleLabel(t), where: 'Role title', reason: 'title_only' }; }
    const w = evid.find(l => test(c.weak, l.text)) || other.find(o => test(c.weak, o.text));
    if (w) return { id: c.id, label: c.label, status: 'weak', evidence: w.label || w.text.replace(/^Interests:\s*/i, 'Interests: '), where: w.section === 'role' ? 'Role' : w.section ? (SECTION_LABEL[w.section] || '') : lineLabel(w) };
    return { id: c.id, label: c.label, status: 'missing', evidence: null, where: null };
  });
  const shown = rows.filter(r => r.status === 'shown').length;
  const gap = rows.find(r => r.status === 'missing') || rows.find(r => r.status === 'weak');
  return { rows, shown, total: rows.length, headline: `${shown} of ${rows.length} clearly shown on your CV`,
    question: gap ? COMPETENCIES.find(c => c.id === gap.id).question : null, gap: gap?.id || null };
}

// ---------- 10. Competency "how to evidence it" (approved wording + the student's own CV words) ----------
// [RAO] approve every template. Slots are filled ONLY from the CV: {line} = their evidence line, {job} = a job/internship
// they hold, {society} = a society/club they list. Nothing is invented: prompts ask, they never claim.
const the = x => !x ? x : /^[a-z]/.test(x) ? 'the ' + x : /^(Small|Local|Large|Family|Regional|Independent|Dental|Marketing|Small business)\b.*\b(agency|firm|company|business|practice|charity|shop|office|centre|council)$/i.test(x) || /^(Dental|Doctor'?s|GP|Vet) (practice|surgery)$/i.test(x) ? 'the ' + x.charAt(0).toLowerCase() + x.slice(1) : x;
export const HOW_TO = {
  leadership: {
    missing: x => x.job || x.society
      ? `Did you ever show a new starter the ropes${x.job ? ` at ${the(x.job)}` : ''}${x.job && x.society ? ', or' : ''}${x.society ? ` run anything for ${the(x.society)}` : ''}? That's your leadership story. Say what you did and what changed because of it.`
      : 'Think of one time you took charge: a project, a team, an event. Say what you did and what changed because of it.',
    weak: x => / · |^(president|captain|head of|chair|treasurer|secretary|founder|editor|manager)\b/i.test(x.line)
      ? `"${x.line}" says you held the role. Add one decision you made and what it changed: money raised, people who came, a problem you fixed.`
      : `"${x.line}": say how many people it involved, what you decided, and what changed because you ran it.` },
  teamwork: {
    missing: x => `Pick one time${x.job ? ` at ${the(x.job)}` : ''} when you had to rely on other people to get something done. Say what your part was.`,
    weak: x => /\b(squad|club|football|rugby|netball|hockey|cricket|rowing|basketball|tennis|athletics)\b|^(member|.*team member)/i.test(x.line)
      ? `"${x.line}": add your position, your level or league, and one thing the team achieved while you were in it.`
      : /\bteam\b/i.test(x.line) ? `"${x.line}": say how big the team was, what your part was, and how it turned out.`
      : `"${x.line}": say who you worked with and what your part was.` },
  communication: {
    missing: () => 'Have you presented, written for or taught anyone? Even one seminar presentation counts. Say who it was for and what happened.',
    weak: x => `"${x.line}": name one time you had to explain something or calm a situation, and how it ended.` },
  commercial: {
    missing: () => 'Nothing shows you follow business. Add one company you follow and your view on it, in one line.',
    weak: x => `"${x.line}" shows interest, not knowledge. Add one company or deal you follow and your view on it, in one line.` },
  analytical: {
    missing: () => 'Add one piece of work where you used numbers to reach an answer: a project, an assignment, a model.',
    weak: x => `"${x.line}": add what you worked on, how much of it (clients, accounts, rows) and what it was used for.` },
  drive: {
    missing: () => 'Add one thing that took sustained effort: a goal you trained for, something you started, a target you hit.',
    weak: x => `${x.job || 'Your part-time job'} alongside your degree is real evidence. Say it on your CV: how many hours a week, and for how long.` },
};
const cut = (t, n = 48) => t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t;
const UNLOCK_MISSING = ['leadership', 'commercial', 'analytical', 'communication', 'teamwork', 'drive'];
const UNLOCK_WEAK = ['drive', 'teamwork', 'leadership', 'analytical', 'commercial', 'communication'];
export function competencyFixes(raw) {
  const cv = parseCv(raw);
  const base = competencyCheck(raw);
  const roles = [...new Set(cv.lines.map(l => l.role).filter(Boolean))];
  const jobRole = roles.find(r => /part[- ]time|assistant|barista|waiter|waitress|cashier|crew|server|retail|sales/i.test(r)) || roles[0] || null;
  const job = jobRole ? (roleLabel(jobRole).split(' · ')[1] || roleLabel(jobRole)) : null;
  const socLine = cv.lines.find(l => l.section === 'positions' && /society|club|association/i.test(l.text));
  const society = socLine ? (socLine.text.match(/([A-Z][\w&' ]*(Society|Club|Association))/) || [])[1] || null : null;
  const rows = base.rows.map(r => {
    if (r.status === 'shown') return { ...r, howTo: null, uses: null };
    const x = { line: r.evidence ? cut(r.evidence.replace(/^Interests:\s*/i, '')) : '', job, society };
    const howTo = HOW_TO[r.id][r.status](x);
    // what a locked fix will draw on: shown so the student sees it's built from THEIR CV
    const uses = r.status === 'weak' ? (r.where === 'Part-time job' ? `your ${job || 'part-time job'} job` : `"${x.line}"`)
      : (r.id === 'leadership' && (society || job)) ? (society || `your ${job} job`) : 'your deep-assessment answers';
    return { ...r, howTo, uses };
  });
  const missing = UNLOCK_MISSING.map(id => rows.find(r => r.id === id && r.status === 'missing')).filter(Boolean);
  const weak = UNLOCK_WEAK.map(id => rows.find(r => r.id === id && r.status === 'weak')).filter(Boolean);
  const unlock = [missing[0] || weak[0], missing[0] ? weak[0] : weak[1]].filter(Boolean).map(r => r.id);
  const order = r => r.status === 'shown' ? 3 : unlock.includes(r.id) ? unlock.indexOf(r.id) : r.status === 'missing' ? 1.5 : 2;
  const out = rows.map(r => ({ ...r, unlocked: unlock.includes(r.id), locked: r.status !== 'shown' && !unlock.includes(r.id) }))
    .sort((a, b) => order(a) - order(b));
  const fixes = out.filter(r => r.status !== 'shown').length;
  // Display: proven = evidence shown in full; hidden = "it's in your CV but a screener won't see it" (the line is locked);
  // missing = not on the CV yet. Every non-proven row has a locked fix.
  const disp = out.map(r => ({ ...r, display: r.status === 'shown' ? 'proven' : r.status === 'weak' ? 'hidden' : 'missing' }))
    .sort((a, b) => ({ missing: 0, hidden: 1, proven: 2 })[a.display] - ({ missing: 0, hidden: 1, proven: 2 })[b.display]);
  const n = k => disp.filter(r => r.display === k).length;
  return { ...base, rows: disp, fixes, counts: { proven: n('proven'), hidden: n('hidden'), missing: n('missing') },
    intro: n('proven') === base.total ? 'All 6 are proven on your CV. Now make sure you can talk about each one.'
      : `You have more than your CV shows. ${n('proven')} proven · ${n('hidden')} hidden · ${n('missing')} missing.` };
}

// ---------- 11. ATS readiness (deterministic; level from real checks only) ----------
// Levels: WEAK / OK / STRONG. We never say "PASS": we can't know a firm's ATS settings, only how readable and
// keyword-matched the CV is. [RAO] approve the route key-term lists before launch.
export const ATS_TERMS = {
  ib: ['valuation', 'financial model', 'excel', 'due diligence', 'M&A', 'DCF', 'powerpoint', 'research', 'analysis', 'client'],
  markets: ['markets', 'trading', 'excel', 'analysis', 'research', 'risk', 'client', 'python', 'pricing', 'macro'],
  am: ['portfolio', 'investment', 'research', 'markets', 'excel', 'valuation', 'analysis', 'equity', 'fund', 'client'],
  big4: ['audit', 'accounting', 'excel', 'analysis', 'client', 'compliance', 'reconcil', 'tax', 'financial statements', 'controls'],
  consulting: ['analysis', 'problem solving', 'client', 'research', 'presentation', 'project', 'excel', 'powerpoint', 'strategy', 'stakeholder'],
  unsure: ['analysis', 'excel', 'client', 'research', 'project', 'presentation', 'financial', 'data', 'powerpoint', 'team'],
};
export function atsCheck(raw, { route = '' } = {}) {
  const cv = parseCv(raw);
  const kind = routeKind(route);
  const secs = new Set(cv.lines.map(l => l.section));
  const terms = ATS_TERMS[kind] || ATS_TERMS.unsure;
  const txt = cv.text.toLowerCase();
  // Match word forms, not exact strings: "analysis" also matches "analysed", "research" matches "researched".
  const stem = t => t.toLowerCase().replace(/ysis$/, 'ys').replace(/(ation|ing|ies|es|s|y)$/, '');
  const hit = terms.filter(t => new RegExp('\\b' + stem(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(txt));
  const miss = terms.filter(t => !hit.includes(t));
  const expB = cv.lines.filter(l => ['internship', 'experience'].includes(l.section));
  const numbered = expB.filter(l => /\d/.test(l.text)).length;
  const hard = cv.skillsLines.join(' ');
  const checks = [
    { id: 'sections', w: 15, label: 'Standard section headings', pass: secs.has('education') && (secs.has('experience') || secs.has('internship')) && secs.has('skills'),
      fail: 'Software looks for Education, Experience and Skills headings. One is missing or named unusually.' },
    { id: 'contact', w: 5, label: 'Email address readable', pass: /[\w.+-]+@[\w-]+\.[\w.]+/.test(String(raw)),
      fail: 'No readable email address at the top.' },
    { id: 'dates', w: 10, label: 'Dates on every role', pass: (() => { const rl = cv.lines.filter(l => l.role); const rs = [...new Set(rl.map(l => l.role))]; return rs.length > 0 && rs.every(r => rl.some(l => l.role === r && (l.roleDated || DATE_RX.test(r)))); })(),
      fail: 'At least one role has no date software can read.' },
    { id: 'keywords', w: 25, frac: Math.min(1, hit.length / 6), label: `Key terms for ${ROUTE_NOUN[kind] || 'employers'}`, pass: hit.length >= 6, partial: hit.length >= 4,
      fail: `Your CV matches ${hit.length} of ${terms.length} key terms we check for this route.` },
    { id: 'numbers', w: 25, label: 'Numbers in your experience', pass: expB.length > 0 && numbered / expB.length >= 0.5, partial: numbered > 0,
      fail: numbered ? `Only ${numbered} of ${expB.length} experience lines has a number.` : 'None of your experience lines has a number.' },
    { id: 'hard_skills', w: 20, label: 'Hard skills, not adjectives', pass: SKILL_SPECIFIC.test(hard) && !RX.softClaim.test(hard), partial: SKILL_SPECIFIC.test(hard) || !RX.softClaim.test(hard),
      fail: RX.softClaim.test(hard) ? 'Your skills list has adjectives ("team player", "hard working") that software ignores.' : 'Tools are listed with nothing specific (what you built with them).' },
  ];
  const score = Math.round(checks.reduce((s, c) => s + (c.frac != null ? c.w * c.frac : c.pass ? c.w : c.partial ? c.w / 2 : 0), 0));
  const level = score >= 80 ? 'STRONG' : score >= 58 ? 'OK' : 'WEAK';
  const failed = checks.filter(c => !c.pass).sort((a, b) => b.w - a.w);
  return { level, score, line: { STRONG: 'Software should read your CV cleanly and find what it looks for.', OK: 'Readable, but you could be filtered below other applicants.', WEAK: 'Software may rank you below applicants with weaker experience.' }[level],
    checks: checks.map(c => ({ id: c.id, label: c.label, status: c.pass ? 'pass' : c.partial ? 'partial' : 'fail', detail: c.pass ? null : c.fail })),
    topIssue: failed[0]?.fail || null, missingTerms: miss, matched: hit.length, termsTotal: terms.length };
}

// ---------- Overall score /100 (Dec 2026): the instant "where do I stand" number ----------
// Built ONLY from the three framework checks, so the number always agrees with what the page shows.
//   Tests        20 pts: 5 numerical + 5 commercial questions, 2 marks each (skipped = 0)
//   Experience   20 pts: WHERE it came from, scaled ×0.8 from experienceCheck (Tier A internship 25 → 20)
//   Lines        20 pts: share of experience lines that are hurting (×1) or need sharpening (×0.4)
//   Competencies 25 pts: per competency clearly shown (6 checked)
//   ATS          25 pts: ATS score × 0.25
// Displayed = 5 + 0.85 × raw, capped at 88. We mark on the aggressive side [RAO]: only a strong CV reaches Competitive (75+). Bands = VERDICTS above. [RAO] approve weights.
// 9 Dec (Keshav): never give a confident score for a CV we couldn't read. If no experience or positions lines were found but
// the CV plainly has dated roles and bullet points, the parse failed: say so and flag it, don't score it.
export function parseHealth(rawCv) {
  const cv = parseCv(rawCv); const text = String(rawCv || '');
  const found = cv.lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section)).length;
  const dates = (text.match(/\b(19|20)\d\d\s*[–—-]\s*((19|20)\d\d|present|current|now)\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.? (19|20)\d\d\b/gi) || []).length;
  const bullets = (text.match(/^\s*[•●▪◦\-–*]\s+\S/gm) || []).length;
  const ok = found > 0 || (dates < 3 && bullets < 4);
  return { ok, found, dates, bullets,
    message: ok ? null : 'We couldn’t read your experience section, so we haven’t scored your CV yet. It’s usually the section headings. We’ve been told and we’re fixing it; you don’t need to do anything.' };
}
export function overallScore(rawCv, { route = '', tests = null } = {}) {
  const health = parseHealth(rawCv);
  if (!health.ok) return { score: null, outOf: 100, unreadable: true, message: health.message, health };
  const fw = runFramework(rawCv, { route }); const comp = competencyCheck(rawCv); const ats = atsCheck(rawCv, { route }); const exp = experienceCheck(rawCv, { route });
  const acad = academicsCheck(rawCv, { route });
  const n = parseCv(rawCv).lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section)).length;
  // Seven parts out of 100 (4 Dec, Kayyor: completeness counts): academics 20, experience 20, lines 15, competencies 15,
  // ATS 12, tests 12, completeness 6 (how full the super template is: dates, grade, modules, LinkedIn, skills…).
  const lines = 15 * Math.max(0, 1 - (fw.hurtingCount + 0.4 * fw.sharpenCount) / Math.max(n, 4));
  const c = comp.shown * 15 / 6, a = ats.score * 0.12, e = exp.points * 0.8;
  const t = testMarks(tests); const tm = t.marks * 0.6;
  const tc = templateCheck(rawCv, { route }); const k = tc.pct * 0.06;
  const parts = { academics: acad.points, experience: Math.round(e), lines: Math.round(lines), competencies: Math.round(c), ats: Math.round(a), tests: Math.round(tm), complete: Math.round(k) };
  const score = Math.min(88, Math.round(5 + 0.85 * (acad.points + lines + c + a + e + tm + k)));
  return { score, outOf: 100, verdict: verdictFor(score), parts, partsMax: { academics: 20, experience: 20, lines: 15, competencies: 15, ats: 12, tests: 12, complete: 6 }, experience: exp, academics: acad,
    tests: { ...t, max: 12, marks: Math.round(tm) }, completeness: { pct: tc.pct, filled: tc.filled, boxes: tc.boxes, missing: tc.missing.map(m => m.label) } };
}
// tests = { numerical: correct out of 5, commercial: correct out of 5 } | { skipped: true } | null
export function testMarks(tests) {
  const ok = x => Number.isInteger(x) && x >= 0 && x <= 5;
  if (!tests || tests.skipped || !ok(tests.numerical) || !ok(tests.commercial))
    return { marks: 0, max: 20, skipped: true, numerical: null, commercial: null, line: 'You skipped the tests, so they score 0. Banks test you on these in the first round.' };
  const marks = (tests.numerical + tests.commercial) * 2;
  return { marks, max: 20, skipped: false, numerical: tests.numerical, commercial: tests.commercial,
    line: marks >= 16 ? 'Strong. On this set, you are at first-round standard.' : marks >= 12 ? 'Borderline. A real first-round test could stop you.' : 'On this set, a real first-round test would likely stop you. Practice moves this fastest.' };
}

// ---------- Industry experience (Dec 2026): WHERE the experience came from ----------
// A Goldman Sachs summer internship counts for more than a local accountancy firm, which counts for more than retail.
// Tier A = firms students target for these routes (names only, no claims). Tier B = any other finance / professional-services employer.
// [RAO] approve the list and the points.
// Each firm has a TYPE. Experience counts in full for the route it matches, partly for a neighbouring route, and is marked down
// for an unrelated one (a Big Four audit internship applying to Goldman, or a Goldman internship applying to KPMG). [RAO]
const FIRMS_A = {
  bank: /\b(goldman sachs|j\.?\s?p\.?\s?morgan|jpmorgan|morgan stanley|bank of america|bofa|citi(group|bank)?|barclays|deutsche bank|ubs|hsbc|bnp paribas|soci[eé]t[eé] g[eé]n[eé]rale|nomura|jefferies|rbc|royal bank of canada|mizuho|mufg|macquarie|natwest markets|cicc|peel hunt)\b/i,
  advisory: /\b(lazard|evercore|rothschild|centerview|pjt|moelis|perella|greenhill|houlihan lokey)\b/i,
  am: /\b(blackrock|vanguard|fidelity|schroders|legal & general|lgim|abrdn|m&g|aviva investors|pimco|wellington|baillie gifford)\b/i,
  pe: /\b(blackstone|kkr|carlyle|apollo)\b/i,
  hf: /\b(citadel|millennium|point72|bridgewater|man group|optiver|jane street|imc|susquehanna|sig|flow traders|xtx|hudson river|jump trading|drw|virtu)\b/i,
  accounting: /\b(deloitte|pwc|pricewaterhousecoopers|ey|ernst & young|kpmg)\b/i,
  consulting: /\b(mckinsey|bcg|boston consulting|bain|oliver wyman)\b/i,
};
export const TIER_A_FIRMS = new RegExp(Object.values(FIRMS_A).map(r => r.source).join('|'), 'i');
const FIRMS_B = {
  // [RAO signed off 2 Dec] Boutique / mid-market advisory = tier 2, below the bulge brackets and elite boutiques in FIRMS_A.
  advisory: /\b(hawkpoint|alantra|dc advisory|lincoln international|william blair|baird|raymond james|harris williams|cavendish|canaccord|shore capital|singer capital|zeus capital|n\+1 singer|arma partners|code advisors|clearwater|kpmg corporate finance)\b/i,
  accounting: /\b(accountan\w*|chartered|audit\w*|tax|grant thornton|bdo|mazars|forvis|rsm|crowe)\b/i,
  consulting: /\b(consult\w*|accenture|kearney|l\.?e\.?k|roland berger|strategy)\b/i,
  am: /\b(asset management|investments?|wealth|fund|family office|rathbones)\b/i,
  bank: /\b(bank(ing)?|capital|securities|broker\w*|corporate finance|marex|lloyds|santander|natwest|investec|numis|liberum|panmure|stifel|cantor|bgc|trading)\b/i,
  finance: /\b(financial|finance|insurance|fintech|treasury|advisory|bloomberg|refinitiv|lseg|london stock exchange|s&p global|moody's|fitch|morningstar|fca|bank of england)\b/i,
};
// A deals / transaction role inside a Big Four firm is advisory work, not audit.
const DEALS_ROLE = /\b(m&a|corporate finance|transaction|deals?|valuations?|restructuring)\b/i;
// route fit: 1 = the same kind of work, 0.6 = neighbouring, 0.4 = different career. [RAO]
const FIT = {
  bank:       { ib: 1,   markets: 1,   am: 0.6, big4: 0.4, consulting: 0.6 },
  advisory:   { ib: 1,   markets: 0.6, am: 0.6, big4: 0.4, consulting: 0.6 },
  am:         { ib: 0.6, markets: 0.6, am: 1,   big4: 0.4, consulting: 0.4 },
  pe:         { ib: 1,   markets: 0.6, am: 1,   big4: 0.4, consulting: 0.6 },
  hf:         { ib: 0.6, markets: 1,   am: 1,   big4: 0.4, consulting: 0.4 },
  accounting: { ib: 0.4, markets: 0.4, am: 0.4, big4: 1,   consulting: 0.6 },
  consulting: { ib: 0.6, markets: 0.4, am: 0.4, big4: 0.6, consulting: 1 },
  finance:    { ib: 0.6, markets: 0.6, am: 0.6, big4: 0.6, consulting: 0.6 },
};
const ROUTE_WORD = { ib: 'investment banking', markets: 'markets', am: 'asset management', big4: 'the Big Four', consulting: 'consulting' };
const KIND = r => /\b(virtual|forage|online (programme|experience)|e-?learning)\b/i.test(r) ? 'virtual'
  // 9 Dec (Keshav): "Spring Intern – Audit" (six weeks) is an internship; a spring WEEK or insight scheme is not.
  : (/\b(insight|work experience|open day|discovery|spring (week|insight|programme|program|scheme))\b/i.test(r) || (/\bspring\b/i.test(r) && !/\bintern(ship)?\b/i.test(r))) ? 'insight'
  : /\b(intern|internship|summer analyst|placement|industrial|off-?cycle)\b/i.test(r) ? 'internship'
  : /\b(analyst|associate|trainee|graduate|auditor|accountant|consultant)\b/i.test(r) ? 'job' : 'other';
// Virtual experiences (Forage etc.) are open to anyone and take a few hours: they count, but barely. [RAO: mark aggressively]
const EXP_POINTS = { A: { internship: 25, job: 25, insight: 11, virtual: 3, other: 8 }, B: { internship: 12, job: 13, insight: 5, virtual: 2, other: 4 } };
// An unknown firm, but the TITLE says it is the work itself ("M&A Summer Analyst", "Audit Intern"): treat as a second-tier firm of that type.
const ROLE_TYPE = [[/\b(m&a|mergers|corporate finance|investment bank\w*|ecm|dcm|leveraged finance|summer analyst)\b/i, 'advisory'],
  [/\b(equity research|sales (and|&) trading|trader|trading)\b/i, 'bank'], [/\b(private equity|venture capital)\b/i, 'pe'],
  [/\b(portfolio|asset management|investment analyst)\b/i, 'am'], [/\b(audit|tax|transaction services|assurance)\b/i, 'accounting'],
  [/\b(strategy consult\w*|management consult\w*)\b/i, 'consulting']];
const typeOf = (r, firms) => Object.keys(firms).find(k => firms[k].test(r)) || null;
// 14 Dec (Abdullah's CV): "M&A Summer Intern, 07/2024" and "Private Credit Intern, 03/2022" happened at school, before university
// started (09/2025). Recruiters read dates: school-age schemes count, but not like a university internship (60%).
const YM = s => { const m = String(s).match(/(\d{1,2})\/(\d{4})|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\w*\.?\s+(\d{4})|\b((?:19|20)\d\d)\b/i);
  if (!m) return null; if (m[1]) return +m[2] * 12 + (+m[1] - 1);
  if (m[3]) return +m[4] * 12 + ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m[3].slice(0, 3).toLowerCase()); return +m[5] * 12; };
const allYM = s => (String(s).match(/\d{1,2}\/\d{4}|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\w*\.?\s+\d{4}|\b(?:19|20)\d\d\b/gi) || []).map(YM).filter(x => x != null);
export function uniStart(raw) {
  const L = String(raw).split('\n');
  for (let i = 0; i < L.length; i++) if (/\b(universit\w*|college london|school of economics|business school|imperial college|\bucl\b|\blse\b|\bkcl\b)/i.test(L[i]) && !/\b(grammar|academy|high school|sixth form)\b/i.test(L[i])) {
    for (let j = i; j < Math.min(L.length, i + 4); j++) { const d = allYM(L[j]); if (d.length) return Math.min(...d); } }
  return null;
}
function roleEnd(raw, role) {
  { const own = allYM(role); if (own.length) return Math.max(...own); }   // dates often sit in the role line itself
  const L = String(raw).split('\n'); const names = String(role).split(/\s+[·|]\s+|,\s+/).map(x => x.trim()).filter(x => x.length > 2);
  for (const n of names) { const i = L.findIndex(l => l.includes(n)); if (i < 0) continue;
    for (let j = i; j < Math.min(L.length, i + 4); j++) { if (/^\s*[-•●▪*]/.test(L[j]) && j > i) break; const d = allYM(L[j]); if (d.length) return Math.max(...d); } }
  return null;
}
export function experienceCheck(raw, { route = '' } = {}) {
  const cv = parseCv(raw);
  const kindRoute = ['ib', 'markets', 'am', 'big4', 'consulting'].includes(route) ? route : routeKind(route);
  const roles = [...new Set(cv.lines.filter(l => ['internship', 'experience'].includes(l.section) && l.role).map(l => l.role))]
    .filter(r => !/\b(society|club|union|ambassador)\b/i.test(r));
  const scored = roles.map(r => {
    let tier = null, type = typeOf(r, FIRMS_A);
    if (type) tier = 'A'; else { type = typeOf(r, FIRMS_B); if (type) tier = 'B'; }
    if (!tier) { const rt = ROLE_TYPE.find(([rx]) => rx.test(r)); if (rt) { tier = 'B'; type = rt[1]; } }
    if (type === 'accounting' && DEALS_ROLE.test(r)) type = 'advisory';
    // 9 Dec (Keshav): a small firm matched only as generic 'finance' hid what the role was ("Summer Analyst · M&A Advisory" fitted IB at 0.6).
    // The role's own words decide the type when the firm alone can't.
    if (type === 'finance') { const rt = ROLE_TYPE.find(([rx]) => rx.test(r)); if (rt) type = rt[1]; }
    const kind = KIND(r); let base = tier ? EXP_POINTS[tier][kind] : 0;
    const us = uniStart(raw), end = us != null && ['internship', 'job'].includes(kind) ? roleEnd(raw, r) : null;
    const preUni = end != null && end < us; if (preUni) base = Math.round(base * 0.6);
    const fit = tier && FIT[type][kindRoute] != null ? FIT[type][kindRoute] : 1;   // no route chosen → no penalty
    return { role: roleLabel(r), tier, type, kind, base, fit, points: Math.round(base * fit), ...(preUni ? { preUni: true } : {}) };
  }).sort((a, b) => b.points - a.points);
  // 14 Dec (Abdullah): breadth counts. Three top-firm insight schemes at university is strong, and recruiters read it that way;
  // the old bonus (max 4 for the second role, nothing after) under-rated it. Second role up to 6, third up to 3.
  const best = scored[0] || null; const second = scored[1] && scored[1].points ? Math.min(6, Math.round(scored[1].points / 2)) : 0;
  const third = scored[2] && scored[2].points ? Math.min(3, Math.round(scored[2].points / 3)) : 0;
  const points = Math.min(25, (best ? best.points : 0) + second + third);
  const level = points >= 22 ? 'STRONG' : points >= 10 ? 'SOME' : points > 0 ? 'LIGHT' : 'NONE';
  const offRoute = best && best.tier && best.fit < 1 && ROUTE_WORD[kindRoute];
  return { points, max: 25, level, best, roles: scored, offRoute: !!offRoute,
    line: offRoute && best.fit <= 0.4
      ? `Good experience, but it isn't what ${ROUTE_WORD[kindRoute]} screeners look for first. Your answers need to explain the switch.`
      : { STRONG: 'You have the kind of experience screeners look for first.', SOME: 'You have relevant experience. Make every line on it count.',
        LIGHT: 'Some relevant exposure, but not yet the experience screeners look for first.', NONE: 'No finance or professional-services experience yet, so your other lines have to work harder.' }[level] };
}

// ---------- Competency story (Dec 2026): traffic lights that SAY something ----------
// Green = proven (their own line + the interview question it readies them for).
// Amber = hinted (their line + WHY a screener won't count it). Red = missing (the question they'll get, with no example to give).
// Every sentence is fixed text [RAO] + the student's own CV words. Fixes stay locked for members.
const WEAK_WHY = (r) => {
  const ev = r.evidence || '';
  if (r.reason === 'title_only') return 'A title shows you had the role, not what you did in it.';
  if (r.reason === 'no_proof') return 'It says what you did, not how well. Add a number or a result.';
  if (r.where === 'Education') return /\b(BSc|BA|MA|MSc|MEng|LLB|degree)\b/i.test(r.evidence || '') ? 'Your degree shows you studied it, not that you have used it.' : 'A module shows you studied it, not that you have used it.';
  if (/^Interests/i.test(r.where || '') || /^Interests:/i.test(ev)) return 'An interest is not evidence. Screeners look for something you did.';
  if (/^(Role|Role title)$/.test(r.where || '') || / · /.test(ev)) return 'A job title shows you had the role, not what you did in it.';
  if (/\b(member|team member)\b/i.test(ev)) return 'Being a member is not evidence. What did you do?';
  if (/^(helped|assisted|supported|worked on|involved|responsible)/i.test(ev)) return 'It says you helped, not what you did yourself. No number, no result.';
  if (!/\d/.test(ev)) return 'It says what you did, not how well. No number, no result.';
  return 'It is there, but it does not prove the point on its own.';
};
const short = t => { const w = String(t || '').split(/\s+/); return w.length > 16 ? w.slice(0, 16).join(' ') + '…' : String(t || ''); };
export function competencyStory(raw) {
  const base = competencyCheck(raw);
  const Q = Object.fromEntries(COMPETENCIES.map(c => [c.id, c.question]));
  // Short, readable "example" text: a degree becomes "your degree (Subject)"; interests become the one matching item.
  const Cdef = Object.fromEntries(COMPETENCIES.map(c => [c.id, c]));
  const exampleOf = r => { const ev = r.evidence || '';
    if (r.where === 'Education') { const subj = (ev.match(/\b(?:BSc|BA|MA|MSc|MEng|LLB|BBA|MMath)\b\s*(?:\(Hons\)\s*)?([A-Z][A-Za-z&' ]{2,40})/) || [])[1]; return subj ? `your degree (${subj.trim()})` : (/^Modules?:/i.test(ev) ? ev.replace(/^Modules?:\s*/i, 'your modules: ') : ev); }
    if (r.where === 'Interests' || /^Interests:/i.test(ev)) { const items = ev.replace(/^Interests:\s*/i, '').split(/[;,]\s*/); const c = Cdef[r.id]; const t = (rx, x) => typeof rx === 'function' ? rx(x) : rx.test(x);
      return items.find(x => c && (t(c.shown, x) || t(c.weak, x))) || items[0]; }
    return ev; };
  base.rows = base.rows.map(r => r.evidence ? { ...r, source: r.evidence, evidence: exampleOf(r) } : r);
  const rows = base.rows.map(r => {
    if (r.status === 'shown') return { id: r.id, label: r.label, light: 'green', tag: 'Proven', evidence: short(r.evidence), source: r.source, where: r.where,
      line: `Ready for: “${Q[r.id]}”` };
    if (r.status === 'weak') return { id: r.id, label: r.label, light: 'amber', tag: 'Hinted', evidence: short(r.evidence), source: r.source, where: r.where,
      line: WEAK_WHY(r), locked: 'How to turn this into proof' };
    return { id: r.id, label: r.label, light: 'red', tag: 'Missing', evidence: null, where: null,
      line: `They'll ask: “${Q[r.id]}” Right now you have no example to give.`, locked: 'Where to find one on your CV' };
  });
  const n = l => rows.filter(r => r.light === l).length;
  const order = { red: 0, amber: 1, green: 2 };
  rows.sort((a, b) => order[a.light] - order[b.light]);
  // One vague line propping up several competencies: say it once, then call it out.
  const seen = new Map();
  for (const r of rows) if (r.light === 'amber' && r.evidence) { if (seen.has(r.evidence)) { r.sameAs = seen.get(r.evidence); r.line = `Same line again. One vague line is trying to prove ${rows.filter(x => x.evidence === r.evidence).length} things.`; } else seen.set(r.evidence, r.label); }
  const R = n('red'), A = n('amber'), G = n('green');
  const headline = G === 0 ? 'None of the six is proven yet.'
    : R && A ? `${R} you can't answer yet. ${A} only hinted at.`
    : R ? `${R} question${R > 1 ? 's' : ''} you can't answer yet.`
    : A ? `${A} you've hinted at but not proven.` : 'All six proven. Now make sure you can tell each one out loud.';
  // E2 layout: big number + one competency opened with a REAL free fix from their CV; the rest locked.
  const fixes = Object.fromEntries((competencyFixes(raw).rows || []).map(r => [r.id, r.howTo]));
  // Teamwork and leadership matter most (Rao), so open one of those first when it needs work.
  const KEY = ['teamwork', 'leadership'];
  const pick = rows.find(r => r.light === 'red' && KEY.includes(r.id)) || rows.find(r => r.light === 'red')
    || rows.find(r => r.light === 'amber' && KEY.includes(r.id)) || rows.find(r => r.light === 'amber') || null;
  const orgs = [...new Set(parseCv(raw).lines.filter(l => l.role).map(l => (roleLabel(l.role).split(' · ')[1] || '').trim()).filter(x => x.length > 2))];
  const fixText = pick && fixes[pick.id] ? fixes[pick.id] : null;
  const open = pick ? { id: pick.id, label: pick.label, light: pick.light, question: Q[pick.id],
    problem: pick.light === 'red' ? 'Nothing on your CV answers this.' : pick.line, evidence: pick.evidence,
    fix: fixText, highlight: fixText ? [...new Set([...orgs.filter(o => fixText.includes(o)),
      ...(fixText.match(/\b[A-Z][\w&'.-]*(?: (?:&|[A-Z][\w&'.-]*))+/g) || []).filter(x => String(raw).includes(x))])] : [] } : null;
  const repeat = Math.max(0, ...[...seen.keys()].map(e => rows.filter(x => x.evidence === e).length));
  const big = G === 0 ? { n: 0, text: 'proven on your CV.' + (repeat >= 2 ? ` One line is trying to prove ${['', '', 'two', 'three', 'four', 'five', 'six'][repeat]} of them.` : '') }
    : R ? { n: R, text: `question${R > 1 ? 's' : ''} you can't answer from your CV yet.` }
    : A ? { n: G, text: `proven on your CV. ${A} more only hinted at.` } : { n: 6, text: 'proven. Now make sure you can tell each one out loud.' };
  const others = rows.filter(r => r.light !== 'green' && r !== pick);
  const locked = others.length === 1 ? `The fix for ${others[0].label}` : others.length ? `Fixes for the other ${others.length}, from your CV` : null;
  const note = { by: 'Kayyor Rao', text: 'Of all the competencies, teamwork and leadership matter most. Make them shine on your CV, in your applications and in your interviews.' }; // [RAO] his words
  // v5 (Codex + Rao): evidence found is not an answer ready. Lead with the gaps; every light gets a next step. [RAO]
  const NEXT = { green: { step: 'Sharpen it', text: 'Make your contribution and result clear.' },
    amber: { step: 'Build the evidence', text: 'The line names a task but doesn\'t prove the competency.' },
    red: { step: 'Find an example', text: 'Nothing on this CV currently supports it.' } };
  for (const r of rows) r.next = NEXT[r.light];
  { const firstBy = {}; for (const r of rows) { const k = r.source || r.evidence; if (!k || r.light === 'red') continue; if (firstBy[k]) r.sameAs = firstBy[k]; else firstBy[k] = r.label; } }
  const bySrc = {}; for (const r of rows) if (r.light !== 'red' && (r.source || r.evidence)) (bySrc[r.source || r.evidence] ||= []).push(r.label);
  const sharedList = Object.values(bySrc).find(l => l.length >= 2) || null;
  const shared = sharedList ? `The same example is carrying ${sharedList.length === 2 ? sharedList.join(' and ') : sharedList.slice(0, -1).join(', ') + ' and ' + sharedList.at(-1)}. Prepare for follow-up questions on ${sharedList.length === 2 ? 'both' : 'all of them'}.` : null;
  const tally = { evidenced: G, weak: A, missing: R };
  const probe = G ? 'You have material to work with. Can you explain your part, your decisions and what changed when they probe?'
    : 'Right now, your CV can\'t answer most of what they will ask.';
  if (open) open.problem = open.light === 'red' ? 'Your CV gives you no example to answer this yet.' : open.problem;
  const offer = 'Find your missing examples. Strengthen the ones you have. Build six answers you can defend.';
  return { rows, counts: { green: G, amber: A, red: R }, tally, probe, shared, offer, headline, sub: `${G} of 6 proven on your CV`, big, open, locked, note };
}

// ---------- ATS story (Dec 2026): the count, ONE missing keyword with a real fix, the rest locked ----------
// A keyword is only ever suggested where a line on THEIR CV already shows that work (never stuff keywords). [RAO]
const TERM_EVIDENCE = {
  'valuation': /\b(DCF|comps|comparable|valu(ed|ing)|multiples?|take-private|pitch)\b/i,
  'financial model': /\b(model(led|ling)?|three-statement|forecast\w*|spreadsheet)\b/i,
  'excel': /\b(spreadsheets?|pivot|vlookup|data entry)\b/i,
  'due diligence': /\b(screened|tested|checked|reviewed|verified|investigat\w*)\b/i,
  'M&A': /\b(acquisitions?|buyers|bid|merger|take-private|deal)\b/i,
  'DCF': /\b(discounted cash flow)\b/i,
  'powerpoint': /\b(presentations?|presented|slides|deck|pitch)\b/i,
  'research': /\b(researched|investigated|compared|survey|market updates?|reports?)\b/i,
  'analysis': /\b(analys\w*|analyz\w*|survey|screened|tested|compared|calculated|modell?ed)\b/i,
  'client': /\b(businesses|small business|companies|residents|stakeholders|accounts? for)\b/i,
  'markets': /\b(market updates?|stocks?|shares|trading|portfolio|prices?)\b/i,
  'trading': /\b(trading (competition|game|society)|paper trad\w*|traded)\b/i,
  'risk': /\b(flagged|errors?|mismatch\w*|controls?|checked)\b/i,
  'pricing': /\b(prices?|priced|quotes?)\b/i,
  'portfolio': /\b(ISA|stocks?|fund|holdings?)\b/i,
  'investment': /\b(invest\w*|ISA|stocks?|fund)\b/i,
  'audit': /\b(tested|checked|sample|sign-off|invoices?|bank statements?)\b/i,
  'accounting': /\b(bookkeeping|accounts?|ledgers?|invoices?|reconcil\w*)\b/i,
  'reconcil': /\b(matched [\w ]{0,30}(to|against)|checked [\w ]{0,30}against)\b/i,
  'financial statements': /\b(revenue|balance sheet|P&L|income statement|year-end|annual accounts|three-statement)\b/i,
  'controls': /\b(checklists?|process|errors?|reduced [\w ]{0,20}errors)\b/i,
  'problem solving': /\b(introduced|fixed|solved|resolved|cut|reduced|improved)\b/i,
  'presentation': /\b(presented|presentations?|pitched|spoke|briefed)\b/i,
  'project': /\b(organised|ran|launched|built|set up|case study)\b/i,
  'strategy': /\b(options|recommend\w*|plan(ned)?|new [\w ]{0,15}system)\b/i,
  'stakeholder': /\b(committee|board|partners?|senior|managers?|VPs?|Vice Presidents)\b/i,
  'data': /\b(survey|figures|results|numbers|spreadsheet|Excel)\b/i,
  'team': /\b(team|squad|crew|colleagues)\b/i,
  'financial': /\b(budget|£|revenue|costs?|accounts)\b/i,
};
export function atsStory(raw, { route = '' } = {}) {
  const a = atsCheck(raw, { route }); const cv = parseCv(raw);
  const lines = cv.lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section) && l.text.split(/\s+/).length >= 4 && !/^(shadowed|observed|attended|watched|sat in)\b/i.test(l.text));
  const supported = a.missingTerms.map(t => ({ term: t, line: lines.find(l => TERM_EVIDENCE[t]?.test(l.text)) || null }));
  const pick = supported.find(x => x.line) || null;
  const missing = a.missingTerms.length;
  const level = { WEAK: 'LOW', OK: 'MEDIUM', STRONG: 'HIGH' }[a.level];
  const big = { n: missing, of: a.termsTotal, text: missing === 0 ? 'missing. Software should find what it looks for.'
    : `words the screening software searches for ${missing === 1 ? 'is' : 'are'} missing from your CV.` };
  const open = pick ? { term: pick.term, line: pick.line.text, where: pick.line.role ? roleLabel(pick.line.role) : null,
    problem: `Software searching for “${pick.term}” won't find you.`,
    fix: `Your line “${pick.line.text.replace(/\.$/, '')}” already shows this work. Say it in their words: use “${pick.term}” in that line.` }
    : missing ? { term: a.missingTerms[0], line: null, where: null, problem: `Software searching for “${a.missingTerms[0]}” won't find you.`,
      fix: `Nothing on your CV shows this work yet. Don't add the word without the experience behind it.` } : null;
  const rest = Math.max(0, missing - (open ? 1 : 0));
  const terms = ATS_TERMS[routeKind(route)] || ATS_TERMS.unsure;
  const words = terms.map(t => ({ term: t, hit: !a.missingTerms.includes(t), open: open?.term === t }));
  return { level, score: a.score, big, open, words, locked: rest ? `The other ${rest} missing word${rest > 1 ? 's' : ''}, and where your CV already supports them` : null,
    supportedCount: supported.filter(x => x.line).length };
}

// ---------- Academics (Dec 2026): university + degree grade, weighted by route ----------
// Screeners filter on both before reading the rest. Banks recruit hardest from a small set of universities and expect a 2:1+;
// the Big Four recruit far more widely and several have dropped strict degree-class cut-offs, so it counts for less there.
// Tier A = the universities banks target most [RAO approve]. Tier B = Russell Group (a public, fixed list). Tier C = other universities.
export const UNI_TIER_A = /\b(oxford|cambridge|london school of economics|\bLSE\b|imperial college|imperial\b|university college london|\bUCL\b|warwick|durham|st\.? andrews|edinburgh|king'?s college london|\bKCL\b|bath)\b/i;
export const UNI_RUSSELL = /\b(birmingham|bristol|cardiff|exeter|glasgow|leeds|liverpool|manchester|newcastle|nottingham|queen mary|\bQMUL\b|queen'?s university belfast|sheffield|southampton|york)\b/i;
const NOT_UNI_RX = /\b(metropolitan|trent|hallam|beckett|brookes|john moores|city university|met\b)\b/i; // "Manchester Metropolitan", "Nottingham Trent", "Sheffield Hallam", "Leeds Beckett", "Oxford Brookes", "Liverpool John Moores"
const UNI_LINE = /\b(university|universit[àa]|college|school of|institute|\bLSE\b|\bUCL\b|\bKCL\b|\bQMUL\b|imperial)\b/i;
const ACAD = {
  uni: { ib: { A: 12, B: 8, C: 4 }, markets: { A: 12, B: 8, C: 4 }, am: { A: 11, B: 8, C: 5 }, consulting: { A: 12, B: 8, C: 4 }, big4: { A: 10, B: 9, C: 7 }, unsure: { A: 11, B: 8, C: 5 } },
  grade: { ib: { first: 8, '21': 6, '22': 1, third: 0, none: 3 }, markets: { first: 8, '21': 6, '22': 1, third: 0, none: 3 },
    am: { first: 8, '21': 6, '22': 2, third: 0, none: 3 }, consulting: { first: 8, '21': 6, '22': 1, third: 0, none: 3 },
    big4: { first: 8, '21': 7, '22': 4, third: 1, none: 5 }, unsure: { first: 8, '21': 6, '22': 2, third: 0, none: 3 } },
};
const GRADE_OF = t => /\b(first|1st)\b(?! year)|\bdistinction\b/i.test(t) ? 'first' : /\b2[:.]1\b|upper second|\bmerit\b/i.test(t) ? '21'
  : /\b2[:.]2\b|lower second/i.test(t) ? '22' : /\bthird\b(?! year)/i.test(t) ? 'third' : null;
export function academicsCheck(raw, { route = '' } = {}) {
  const kind = routeKind(route); const k = ACAD.uni[kind] ? kind : 'unsure';
  const edu = parseCv(raw).lines.filter(l => l.section === 'education').map(l => l.text);
  const all = edu.length ? edu : String(raw).split('\n').slice(0, 12);
  const uniLines = all.filter(t => UNI_LINE.test(t));
  const tierOf = t => NOT_UNI_RX.test(t) ? 'C' : UNI_TIER_A.test(t) ? 'A' : UNI_RUSSELL.test(t) ? 'B' : 'C';
  const order = { A: 0, B: 1, C: 2 };
  const best = uniLines.map(t => ({ t, tier: tierOf(t) })).sort((a, b) => order[a.tier] - order[b.tier])[0] || null;
  const uniRaw = best ? (best.t.match(/City,\s*University of London/i)?.[0] || best.t.match(/[^,|—–-]*\b(university|college|LSE|UCL|KCL|imperial|school)\b[^,|—–-]*/i)?.[0] || best.t) : null;
  const uniName = cleanUniName(uniRaw);
  // Grade only from degree lines: a uni line, or a line that names a degree / predicted grade. "Distinction" only counts for a Master's.
  const DEG = /\b(BSc|BA|BEng|MEng|MSci|MMath|MPhys|MChem|MA|MSc|LLB|LLM|MRes|MPhil|BBA|degree|honours|hons|predicted|expected|achieved|on track|classification)\b/i;
  const NOT_DEG = /\b(AAT|ACCA|CIMA|A-?levels?|GCSEs?|BTEC|IB diploma|level \d)\b/i;
  // the line straight after a degree line belongs to it ("BA History, Durham University" / "Oct 2022 - Jun 2025 · 2:1")
  const degLines = all.filter((t, i) => ((UNI_LINE.test(t) || DEG.test(t)) || (i > 0 && (UNI_LINE.test(all[i - 1]) || DEG.test(all[i - 1])) && !UNI_LINE.test(t))) && !NOT_DEG.test(t));
  const gText = degLines.map(t => /\bdistinction|merit\b/i.test(t) && !/\b(MSc|MA|LLM|MRes|MPhil|master'?s)\b/i.test(t) ? t.replace(/\b(distinction|merit)\b/gi, '') : t).join(' ');
  const grade = GRADE_OF(gText) || 'none';
  const tier = best ? best.tier : 'C';
  const points = Math.min(20, ACAD.uni[k][tier] + ACAD.grade[k][grade]);
  const firmWord = { ib: 'banks', markets: 'banks', am: 'asset managers', consulting: 'consultancies', big4: 'the Big Four', unsure: 'top employers' }[k];
  const gradeTxt = { first: 'a First', '21': 'a 2:1', '22': 'a 2:2', third: 'a Third', none: 'no degree grade on your CV' }[grade];
  const line = grade === '22' || grade === 'third'
    ? (k === 'big4' ? `Some Big Four firms no longer set a degree-class cut-off, but ${gradeTxt} still counts against you. Your experience has to make up for it.`
      : `Most ${firmWord} look for a 2:1. With ${gradeTxt}, many applications stop before a person reads them, so apply where it isn't a hard cut-off and lean on your experience.`)
    : grade === 'none' ? 'Your CV has no predicted or achieved grade. Screeners look for it first: add it.'
    : tier === 'A' ? `${uniName || 'Your university'} and ${gradeTxt} put you in the group ${firmWord} recruit from most.`
    : tier === 'B' ? `A Russell Group degree and ${gradeTxt} clear most academic screens. The rest of your CV decides it.`
    : (k === 'big4' ? `The Big Four recruit from a wide range of universities. ${gradeTxt[0].toUpperCase() + gradeTxt.slice(1)} meets the usual bar, so your experience decides it.`
      : `${firmWord[0].toUpperCase() + firmWord.slice(1)} recruit most from a smaller set of universities. From ${uniName || 'your university'}, your experience, tests and networking have to work harder.`);
  return { points, max: 20, tier, grade, university: uniName, line };
}

// ---------- Home truths (Dec 2026): the questions students are scared to ask, answered straight, for THIS student ----------
// Each item: q, a (the straight answer), truth, you (from their CV/results), help (a REAL member feature). [RAO approve]
export function homeTruths(raw, { route = '', tests = null, now = new Date('2026-12-02') } = {}) {
  const kind = routeKind(route); const acad = academicsCheck(raw, { route }); const exp = experienceCheck(raw, { route });
  const ats = atsCheck(raw, { route }); const t = testMarks(tests);
  const firms = { ib: 'banks', markets: 'banks', am: 'asset managers', consulting: 'consultancies', big4: 'the Big Four' }[kind] || 'top employers';
  const Firms = firms[0].toUpperCase() + firms.slice(1);
  const edu = parseCv(raw).lines.filter(l => l.section === 'education').map(l => l.text).join(' ') || String(raw).split('\n').slice(0, 8).join(' ');
  // graduation year = the latest year on the degree line
  const years = (edu.match(/\b20\d\d\b/g) || []).map(Number); const grad = years.length ? Math.max(...years) : null;
  const season = now.getMonth() >= 8 ? now.getFullYear() + 1 : now.getFullYear();   // Sep–Dec recruits for next summer
  const left = grad ? grad - season : null;                                         // 0 = graduating this academic year
  const course = (edu.match(/\b(?:BSc|BA|MA|MEng|MSci|MMath|BEng|LLB|MSc|BBA)\b\s*(?:\(Hons\)\s*)?([A-Z][A-Za-z&,' ]{2,60}?)(?=\s*(?:[,|(–—-]|\b(?:19|20)\d\d\b|$))/) || [])[1]?.trim() || null;
  const financeDegree = course && /\b(finance|accounting|economics|business|management|banking|actuarial)\b/i.test(course);
  const gradeTxt = { first: 'a First', '21': 'a 2:1', '22': 'a 2:2', third: 'a Third', none: null }[acad.grade];
  const atsWord = { WEAK: 'low', OK: 'medium', STRONG: 'high' }[ats.level];
  const items = [
    { q: 'Is it too late for me?', a: 'No.',
      truth: 'Final-year students and graduates get in through graduate schemes and off-cycle internships. It is harder, not closed.',
      you: left == null ? 'Your CV has no graduation date. Add it: screeners use it to place you.'
        : left >= 2 ? 'You are early. Spring weeks are open to you now, and they lead to internships.'
        : left === 1 ? 'You are in the year that matters most: summer internships, the main route into graduate jobs.'
        : left === 0 ? 'You are in your final year: graduate schemes and off-cycle internships are your routes now.'
        : 'You have graduated: graduate schemes and off-cycle internships are still open to you.',
      help: 'Our deadlines tracker shows what is still open for you, by date.' },
    { q: 'Does the university I go to count?', a: 'Yes.',
      truth: `${Firms} recruit most heavily from a smaller set of universities. It is not a closed door, but from elsewhere everything else has to work harder.`,
      you: acad.tier === 'A' ? `${acad.university || 'Your university'} is one they recruit from most. Don't let that make you lazy on the rest.`
        : acad.tier === 'B' ? `${acad.university || 'Your university'} is Russell Group: it gets you read. Your experience decides the rest.`
        : `From ${acad.university || 'your university'}, your experience, tests and networking have to carry more of the weight.`,
      // 15 Dec (Gemini): "do the work your university can't" said to an LSE student is a mail-merge tell. Fit it to the tier.
      help: acad.tier === 'A' ? 'Your university gets you read. Your lines and answers get you the interview.'
        : acad.tier === 'B' ? 'We help your experience and answers carry the rest.'
        : 'We make your experience and answers do the work your university can\'t.' },
    { q: 'Do my grades matter?', a: 'Yes.',
      truth: kind === 'big4' ? 'Some Big Four firms have dropped strict cut-offs, but your degree grade still counts, and some look at your A-levels.'
        : 'Most look for a 2:1 or above, and some also look at your A-levels.',
      you: gradeTxt ? (acad.grade === 'first' || acad.grade === '21' ? `${gradeTxt[0].toUpperCase() + gradeTxt.slice(1)} clears the usual bar.` : `With ${gradeTxt}, choose firms without a hard cut-off and lean on your experience.`)
        : 'Your CV has no predicted grade. Add it: its absence is the first thing a screener notices.',
      help: 'We turn your experience into proof, so your grade isn\'t the only thing they judge.' },
    { q: 'Do I need a finance degree, or finance experience?', a: 'No.',
      truth: `${Firms} hire from every degree. What they need to see is that you understand the job and have done something real.`,
      you: (course && !financeDegree ? `Your ${course} degree isn't the barrier. ` : '')
        + (exp.points >= 10 ? 'Your experience is relevant: make every line on it count.' : 'You have no finance experience yet, so your other lines have to show how you think.'),
      help: 'We rewrite your lines so any job shows the skills they hire for.' },
    { q: 'Do I need to know someone?', a: 'No, but it helps.',
      truth: 'Talking to people at the firm gives you something real to say in "Why us?", and people remember names.',
      you: 'Start with alumni from your university at the firms you want. One conversation gives you a line no other applicant has.',
      help: 'Meet people who do the job at our live seminars, and ask them what you want to know.' },
    { q: 'Does a computer reject me before a person sees it?', a: 'Often, yes.',
      truth: 'Many firms use online tests and screening software before anyone reads your application.',
      you: `Your CV scored ${atsWord} on our screening check` + (t.skipped ? ', and you skipped the tests.' : `, and you got ${t.numerical + t.commercial} of 10 in the tests.`),
      help: 'We show you the missing words, and give you timed practice tests.' },
  ];
  return { kicker: 'The questions most applicants are scared to ask', title: 'Your home truths.', items, close: 'We\'re here to help.' };
}
