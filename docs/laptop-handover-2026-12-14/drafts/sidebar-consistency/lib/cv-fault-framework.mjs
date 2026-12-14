// The Desk: CV fault framework (v1)
// One fixed rulebook so every free summary is built the same way.
// Deterministic: same CV text in -> same faults, same order out. No AI needed to find faults;
// AI is only used later to WRITE fixes, and those are validated separately.
// Wording marked [RAO] needs Rao's sign-off before launch.

// ---------- 1. Verdict bands ----------
export const VERDICTS = [
  { min: 0,  max: 44,  band: 'Developing',  headline: "Right now, you'd likely be screened out." },
  { min: 45, max: 64,  band: 'Developing',  headline: "You'd get read, but not shortlisted." },
  { min: 65, max: 74,  band: 'Borderline',  headline: "You're close, but something would stop you." },
  { min: 75, max: 100, band: 'Competitive', headline: "You'd likely be shortlisted, but not every line is pulling its weight." },
]; // [RAO] headlines

export function verdictFor(score) {
  return VERDICTS.find(v => score >= v.min && score <= v.max) || VERDICTS[0];
}

// ---------- 2. Line-level faults (each flagged CV line) ----------
// weight = how much it hurts a screener's read; why = the one-line reason shown to the student.
const RX = {
  dutyStart: /^(responsible for|helped|assisted|supported|did|involved in|duties included|tasks included|in charge of)\b/i,
  exposure: /^(shadowed|observed|attended|sat in on|watched|learnt about|learned about)\b/i,
  number: /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|dozen|hundred|thousand)\b/i,
  outcome: /\b(so that|which (led|meant|helped|allowed|cut|saved|increased|reduced)|resulting|result(ed)? in|increas|reduc|sav(ed|ing)|cut|grew|growth|won|delivered|improv|raised|launched|achiev|led to|meaning|so the|used (by|in|to)|adopted|selected|approved|recommend|because|flagged|identified|matched|chosen|went to|ranked|placed|top \d|first of|won|awarded|adjusted|corrected|fixed|resolved)/i,
  weakVerb: /^(helped|assisted|supported|did|worked|was|got|went|made)\b/i,
  softClaim: /\b(team player|hard[- ]working|good communication|communication skills|excellent communicat|people person|self[- ]motivated|detail[- ]oriented|passionate|motivated|enthusiastic|fast learner|quick learner)\b/i,
  memberOnly: /^(member|attendee|participant)\b/i,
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
  { id: 'exposure_not_contribution', weight: 5, test: l => RX.exposure.test(l),
    why: 'Shows you were in the room, not what you contributed.' },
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
const BULLET_RX = /^\s*(?:[-•*·▪▫◦●○■□►▸‣∙➢➤✓✔→]||||o(?=\s))\s*/;
const NOISE_RX = /^(page \d+( of \d+)?|\d+|curriculum vitae|cv|references( available)?( on request| upon request)?\.?|referees? available.*)$/i;
const CONTACT_RX = /(@[a-z0-9-]+\.[a-z]|linkedin\.com|github\.com|\+?\d[\d\s]{8,}\d|\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b)/i;
// Section headers, matched on the whole line (letters only). Order matters.
const HEADERS = [
  [/^(education|academic|qualifications|education and qualifications|academic background|academic qualifications)$/, 'education'],
  [/^((relevant |professional |work |employment |industry |internship |career )?(experience|history)|employment|work|internships?|experience and employment|professional experience)$/, 'experience'],
  [/^(positions( of responsibility)?|leadership|leadership (and|&)? ?(activities|experience|positions)|extra ?curricular( activities)?|extracurriculars|activities|societies|volunteering|achievements|awards|achievements and awards|projects|other experience|leadership and extracurricular activities)$/, 'positions'],
  [/^(skills|technical skills|key skills|skills (and|&)? ?(interests|languages|other)|skills languages and interests|additional (information|skills)|other (information|skills)|languages and skills|it skills|certifications|skills and certifications)$/, 'skills'],
  [/^(interests|hobbies|interests (and|&)? ?(hobbies|activities))$/, 'interests'],
  [/^(profile|personal (statement|profile)|summary|about me|objective|career objective)$/, 'profile'],
  [/^(languages|referees|references)$/, 'info'],
];
export function normaliseCvText(raw) {
  let t = String(raw || '').replace(/([^\n])\s+(Leadership\s*(?:&|and)\s*Activities)\s*(?=\n|$)/g,'$1\n$2')
    .replace(/ﬀ/g, 'ff').replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/ﬃ/g, 'ffi').replace(/ﬄ/g, 'ffl')
    .replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/ /g, ' ').replace(/\t/g, '   ')
    .replace(/\r/g, '');
  const rawLines = t.split('\n');
  const out = []; let normalSection='other';
  for (let i = 0; i < rawLines.length; i++) {
    let l = rawLines[i];
    // dates glued onto the previous word ("Summer InternJuly 2024", "SchoolSep 2023")
    l = l.replace(new RegExp(`([a-z\\)])(${MONTH}\\s*(?:19|20)\\d\\d)`, 'gi'), '$1 | $2')
         .replace(/([a-z\)])((?:19|20)\d\d\s*[–—-]\s*(?:(?:19|20)\d\d|present))/gi, '$1 | $2');
    // column gaps (3+ spaces) become a separator
    l = l.replace(/\s{3,}(?=\S)/g, ' | ').replace(/\s+$/, m => m ? ' ' : '');
    const trimmed = l.trim();
    if (!trimmed) { out.push(''); continue; }
    if (NOISE_RX.test(trimmed)) continue;
    const sectionHeader=lineHeader(trimmed); if(sectionHeader)normalSection=sectionHeader;
    const prev = out.length ? out[out.length - 1] : null;
    const isBullet = BULLET_RX.test(trimmed);
    const startsLower = /^[a-z(]/.test(trimmed);
    const prevIsBullet = prev && (BULLET_RX.test(prev.trim()) || (['skills','interests'].includes(normalSection)&&!lineHeader(prev)&&/^[a-z(]/.test(trimmed)));
    const prevOpen = prev && /[ ,;:&–-]$/.test(prev) || (prev && !/[.!?)]$/.test(prev.trim()));
    // a wrapped bullet continues on the next line: join it back
    if (prev && prevIsBullet && !isBullet && !DATE_RX.test(trimmed) && !lineHeader(trimmed) && (startsLower || (prevOpen && /\s$/.test(rawLines[i - 1] || '')))) {
      out[out.length - 1] = prev.trimEnd() + ' ' + trimmed; continue;
    }
    out.push(isBullet ? '- ' + trimmed.replace(BULLET_RX, '').trim() : trimmed);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
function lineHeader(l) {
  if (l.length > 60 || BULLET_RX.test(l)) return null;
  const h = l.replace(/&/g, ' and ').replace(/[^a-z ]/gi, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  for (const [rx, sec] of HEADERS) if (rx.test(h)) return sec;
  return null;
}
// A role line: not a bullet, carries a date, and reads like "Title, Company" / "Company – Title" / "Title | Company | Date".
function isRoleLine(l) {
  if (BULLET_RX.test(l) || l.length > 150 || /[.!?]$/.test(l)) return false;
  return DATE_RX.test(l) || (/\s[|–—]\s|,/.test(l) && /\b(intern|internship|placement|insight|spring week|assistant|analyst|associate|trainee|volunteer|waiter|waitress|barista|cashier|tutor|officer|manager|executive|consultant|crew|staff|team member|sales|server|receptionist|ambassador|treasurer|president|secretary|captain|chair|officer|founder|co-founder|editor|head of)\b/i.test(l) && l.split(/\s+/).length <= 12);
}
const LABELLED = [
  [/^(skills|technical skills|key skills|it( skills)?|software|technical|computer skills|tools|strengths|core skills)\s*:/i, 'skills'],
  [/^(interests|hobbies|interests and hobbies|hobbies and interests)\s*:/i, 'interests'],
  [/^(languages?|certifications?|certificates|nationality|driving licen[cs]e|right to work|visa|references|referees|date of birth|dob|address|phone|email|linkedin)\s*:/i, 'info'],
  [/^(relevant )?(modules|coursework|dissertation|a[- ]levels?|gcses?|ib diploma|predicted)\b/i, 'education'],
];
export function parseCv(raw) {
  const text = normaliseCvText(raw);
  const lines = text.split('\n').map(s => s.trim()).filter(Boolean);
  let section = 'other', currentRole = null, currentIsInternship = false;
  const out = { text, lines: [], bullets: [], internshipLines: [], skillsLines: [], interestLines: [] };
  const newSection = s => { section = s; currentRole = null; currentIsInternship = false; };
  lines.forEach((l, i) => {
    const hdr = lineHeader(l);
    if (hdr) { newSection(hdr); return; }
    if (section === 'other' && i < 4 && (CONTACT_RX.test(l) || i === 0)) return; // name + contact block
    if (CONTACT_RX.test(l) && /@|linkedin/i.test(l)) return;
    const isBullet = /^- /.test(l);
    const clean = l.replace(/^- /, '').trim();
    // "Skills: …" / "Interests: …" / "Languages: …" inside any section
    const lab = !isBullet && LABELLED.find(([rx]) => rx.test(clean));
    if (lab && lab[1] === 'info') return;
    let sec = lab ? lab[1] : section;
    if (sec === 'info' || sec === 'profile') return;
    if (!lab && ['experience', 'positions'].includes(section) && !isBullet && isRoleLine(clean)) {
      // A separate dates row belongs to the preceding role; it is not a new employer.
      if (DATE_RX.test(clean) && !clean.replace(/\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|present|current|now|summer|spring|autumn|winter|to)\b/gi, '').replace(/[\s\d–—\-|/,().]+/g, '')) return;
      currentRole = clean; currentIsInternship = section === 'experience' && /\b(intern|internship|placement|insight|spring week|spring|summer analyst|work experience)\b/i.test(clean);
      // a positions line with no bullets under it is itself the claim (e.g. "Member, Finance Society, 2024")
      const next = lines[i + 1] || '';
      if (section === 'positions' && !/^- /.test(next)) { /* fall through and judge it */ } else return;
    }
    if (section === 'positions' && !isBullet && !lab) currentRole = null; // a standalone positions line is its own item
    if (sec === 'experience' && currentIsInternship) sec = 'internship';
    const item = { text: clean.replace(/^(skills|technical skills|it|software|strengths|interests|hobbies)\s*:\s*/i, m => sec === 'interests' ? m : ''), section: sec, role: ['education','skills','interests'].includes(sec) ? null : currentRole };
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
  const parts = role.replace(/\([^)]*\)/g, '').replace(DATE_RX, '').split(/\s*(?:[|–—]|,|\s-\s)\s*/)
    .map(x => x.trim()).filter(x => x && !DATE_RX.test(x) && !/^(19|20)\d\d$/.test(x) && x.length > 1);
  if (parts.length < 2) return parts[0] || '';
  const ROLE = /\b(intern|internship|placement|insight|programme|spring week|assistant|analyst|associate|trainee|volunteer|waiter|waitress|barista|cashier|tutor|officer|manager|executive|consultant|crew|staff|member|sales|server|receptionist|ambassador|treasurer|president|secretary|captain|chair|founder|editor|head of)\b/i;
  const [a, b] = parts; // put the job title first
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
  const r = String(route).toLowerCase();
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
  const firmArr = (Array.isArray(firms) ? firms : (firm && firm !== 'the firm' ? [firm] : [])).filter(Boolean).slice(0, 3);
  const ctx = { kind, screener: routeNoun(route), firms: firmArr };
  // Flagged lines: bullets, positions and skills claims; ranked by weighted severity, then original order.
  const candidates = cv.lines.filter(x => ['internship','experience','positions','skills'].includes(x.section));
  const flagged = candidates.map((x, i) => {
    const allowed = SECTION_FAULTS[x.section];
    const strongLine = RX.number.test(x.text) && RX.outcome.test(x.text);
    const STRONG_EXEMPT = ['duty_not_achievement','weak_verb','no_outcome','no_number','too_short'];
    const ok0 = f => !(strongLine && STRONG_EXEMPT.includes(f.id));
    const ok = f => ok0(f) && (allowed === 'notSkills' ? f.id !== 'skill_claim_no_evidence' : (!allowed || allowed.includes(f.id)));
    let faults = LINE_FAULTS.filter(f => ok(f) && f.test(x.text))
      .sort((a, b) => WHY_PRIORITY.indexOf(a.id) - WHY_PRIORITY.indexOf(b.id));
    // "No result" is wrong when the result sits on another line of the same role: say that instead, and weigh it lighter.
    let why = (faults[0]?.why || '').replace('{Screener}', cap(ctx.screener)) || null;
    if (faults[0]?.id === 'no_outcome' && x.role && candidates.some(y => y !== x && y.role === x.role && RX.outcome.test(y.text) && sharesTopic(x.text, y.text))) {
      faults = [{ id: 'step_not_result', weight: 2 }, ...faults.filter(f => f.id !== 'no_outcome' && f.id !== 'no_number')];
      why = 'This is a step, not a result. Your result is on another line: put them together.';
    }
    const sev = faults.reduce((s, f) => s + f.weight, 0) * (SECTION_WEIGHT[x.section] || 1);
    return { ...x, label: lineLabel(x), order: i, faults: faults.map(f => f.id), why, severity: Math.round(sev * 10) / 10 };
  }).filter(x => x.faults.length).sort((a, b) => b.severity - a.severity || a.order - b.order);

  // Always at least 3 lines: top up with true polish notes, then strong lines marked as strong. Never invent a fault.
  const MIN_LINES = 3;
  flagged.forEach(f => { f.tier = f.faults[0] === 'step_not_result' ? 'sharpen' : 'hurting'; if(f.faults[0]==='no_outcome'&&(RX.number.test(f.text)||candidates.some(c=>c.role===f.role&&c.text!==f.text&&RX.number.test(c.text)&&RX.outcome.test(c.text)))&&/^(built|created|designed|analysed|analyzed|researched|reconciled|screened|compared|wrote|tested|led|organised|organized|trained|presented|introduced|modelled|modeled)\b/i.test(f.text)){f.tier='sharpen';f.why='Could be sharper: explain what this work was used for.';} });
  if (flagged.length < MIN_LINES) {
    const have = new Set(flagged.map(f => f.text));
    const rank = { internship: 0, experience: 1, positions: 2, skills: 3 };
    const rest = candidates.filter(x => !have.has(x.text) && x.section !== 'skills')
      .map((x, i) => ({ ...x, label: lineLabel(x), order: i })).sort((a, b) => (rank[a.section] ?? 9) - (rank[b.section] ?? 9) || a.order - b.order);
    const polish = rest.map(x => { const f = POLISH_FAULTS.find(pf => pf.test(x.text)); return f ? { ...x, faults: [f.id], why: f.why, severity: 0.5, tier: 'sharpen' } : null; }).filter(Boolean);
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
  const teaserPool = flagged.some(f => f.tier !== 'ready') ? flagged.filter(f => f.tier !== 'ready') : flagged;
  const teaserLine = [...teaserPool].sort((a, b) => SECTION_RANK.indexOf(a.section) - SECTION_RANK.indexOf(b.section)
    || TIER_RANK[a.tier] - TIER_RANK[b.tier] || b.severity - a.severity)[0] || null;
  const noun = ctx.screener;
  return {
    allFlaggedLines: teaserLine ? [teaserLine, ...flagged.filter(l=>l!==teaserLine)] : flagged,
    lineCount: flagged.filter(l=>l.tier!=='ready').length,
    evidenceGaps: fired.filter(g=>g.headline).map(g=>g.reason(ctx)),
    mode: strong ? 'strong' : 'weak',
    headings: strong
      ? { line: 'Your best line, and how to make it land harder.', reasons: 'What would still hold you back' }
      : { line: "One of the lines that's costing you.", reasons: "Why you wouldn't be shortlisted" },
    teaserLine,
    screener: noun,
    firms: firmArr,
    courseTeaser: `there's one thing ${noun} will check`,
    reasons,
    flaggedLines: flagged.slice(0, 3),
    moreFlagged: Math.max(0, flagged.filter(f => f.tier !== 'ready').length - 3),
    course: { label: (edu.match(/(?:BSc|BA|MSc|MA|BEng|MEng)\s+[^,.]+/i)||['Your course'])[0], gradeLabel: gradeNote(edu).split(':')[0], type: courseType(edu), note: COURSE_NOTES[courseType(edu)], grade: gradeNote(edu) },
  };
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
  return rows.map(row=>({...row,id:row.kind,rewrite:row.kind==='skills'&&proof?proof.skill+': '+proof.line.replace(/^Did\s+/i,'').replace(new RegExp('\\bin '+proof.skill+'\\b','i'),'').trim()+' ('+proof.where+').':'[Add a verified example.]'}));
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

export function lineMissingChips(line,validatedDraft){
 if(!line)return [];
 const faults=new Set(line.faults||[]),labels=[];const add=label=>{if(!labels.includes(label))labels.push(label);};
 for(const gap of String(validatedDraft?.line||'').match(/\[[^\]]+\]/g)||[]){
  if(/who|audience|recipient|used/i.test(gap))add('+ who used it');
  if(/what.*(?:show|achiev|chang)|finding|conclusion|outcome|result|impact/i.test(gap))add('+ what it achieved');
  if(/how many|number|scale|volume|amount/i.test(gap)&&faults.has('no_number'))add('+ a number');
  if(/contribution|your.*(?:task|action|role)|you.*did/i.test(gap))add('+ what you did');
 }
 if(faults.has('duty_not_achievement')||faults.has('exposure_not_contribution')||faults.has('weak_verb'))add('+ what you did');
 if(faults.has('membership_only'))add('+ your contribution');
 if(faults.has('soft_claim')||faults.has('skill_claim_no_evidence'))add('+ a real example');
 if(faults.has('no_outcome'))add('+ what it achieved');
 if(faults.has('no_number'))add('+ a number');
 if(faults.has('too_short'))add('+ the task and context');
 if(faults.has('self_undermining'))add('+ your contribution');
 if(labels.length<2&&faults.has('no_outcome'))add('+ why it mattered');
 if(labels.length<2)add('+ evidence behind the claim');
 return labels.slice(0,3);
}

// [RAO] Interest follow-up wording supplied for editorial approval. No score penalty is added by these prompts.
const LEGACY_INTEREST_TRAPS=[
 {id:'markets',match:/\b(investing|markets?|trading)\b/i,question:'What market story are you following?',alternative:'Pitch me a stock.',prep:['Choose a company or market story you genuinely follow.','Explain your view and one risk; use figures you can substantiate.']},
 {id:'writing',match:/\b(blog|newsletter)\b/i,question:'What was your last piece about?',prep:['Re-read your most recent piece and prepare its main point.','Explain why you wrote it and what you learned; do not invent readership or feedback.']},
 {id:'sports',match:/\b(?:football|netball|rugby|cricket|hockey|basketball|sports?)\b.*\bteam\b|\bteam\b.*\b(?:football|netball|rugby|cricket|hockey|basketball|sports?)\b/i,question:'What was your role in the team?',prep:['Describe your actual role in the team.','Prepare one occasion when your own contribution mattered.']},
 {id:'reading',match:/\breading\b/i,question:'What are you reading now, and what did you take from it?',prep:['Name something you are actually reading now.','Explain one idea you took from it and your own view.']},
 {id:'travel',match:/\btravell?ing\b/i,question:'Where, and what did you learn?',prep:['Choose a trip you actually took.','Explain one specific thing you learned, rather than listing destinations.']}
];
export function skillsInterestsCard(raw,unlocked=false){
 const cv=parseCv(raw),flagged=CV_GAPS.filter(g=>['skills_as_claims','interests_generic'].includes(g.id)&&g.check(cv)).map(g=>g.id);
 let softClaim;for(const line of cv.skillsLines){const hit=line.match(RX.softClaim);if(hit){softClaim=line.split(/[,;·]/).find(piece=>piece.toLowerCase().includes(hit[0].toLowerCase()))?.replace(/^skills:\s*/i,'').trim()||hit[0];break;}}
 let trap;for(const line of cv.interestLines){for(const interest of line.replace(/^interests?:\s*/i,'').split(/[,;·]/).map(s=>s.trim().replace(/\.$/,''))){const match=LEGACY_INTEREST_TRAPS.find(t=>t.match.test(interest));if(match){trap={interest,question:match.id==='markets'&&/investing|trading/i.test(interest)?match.alternative:match.question,prep:match.prep};break;}}if(trap)break;}
 if(!flagged.length&&!trap)return null;
 const tool=(cv.skillsLines.join(' ')+' '+cv.lines.filter(l=>['experience','internship','positions'].includes(l.section)).map(l=>l.text).join(' ')).match(/\b(?:Excel|Python|SQL|PowerPoint|VBA)\b/i)?.[0],evidence=cv.lines.find(l=>['experience','internship','positions'].includes(l.section)&&tool&&new RegExp('\\b'+tool+'\\b','i').test(l.text));
 const rewrite=tool?(tool+': '+(evidence?.text||'[Describe a real task you completed with this tool and its result.]')):'[Replace the soft-skill claim with one specific action and result from your experience.]';
 return {flags:flagged,...(softClaim?{softClaim}:{}),...(trap?{interest:trap.interest,question:trap.question}:{}),...(unlocked?{rewrite,prep:trap?.prep||['Choose one real example that supports the skill you have claimed.','Be ready to explain your own action and the result.']}:{})};
}


export function sectionsPreview(raw,{unlocked=false,member=false}={}) {return sectionsCheck(raw).map(({id,says,wrong,change,rewrite},i)=>({id,says,...(unlocked||member||i===0?{wrong}:{}),...(member||unlocked?{change}:{}),...(member?{rewrite}:{})}));}

// Result-page checks remain in the same deterministic rulebook.
export function journeyChecks(raw,options={}) {
 const cv=parseCv(raw),f=runFramework(raw,options),ctx={kind:routeKind(options.route),screener:f.screener,firms:f.firms},fit=FALLBACK_GAPS.find(g=>g.id==='firm_fit');
 const example=sectionsCheck(raw).find(r=>r.kind==='skills')||null;
 if(example){
  const tool=example.says.match(/\b(?:Excel|Python|SQL|PowerPoint|VBA|Canva)\b/i)?.[0];
  const evidence=tool?cv.lines.filter(l=>['internship','experience','positions'].includes(l.section)&&new RegExp('\\b'+tool+'\\b','i').test(l.text)&&/\b(?:built|created|modelled|reconciled|analysed|automated|designed|compared|prepared|produced)\b/i.test(l.text)).sort((a,b)=>Number(/built|created|automated/i.test(b.text))-Number(/built|created|automated/i.test(a.text)))[0]:null;
  example.rewrite=evidence?evidence.text:tool?tool+': [Add one thing you built or completed in '+tool+', and what it was used for.]':'[Replace the claim with one specific action and result you can support.]';
 }
 return {framework:f,applications:f.firms.map(firm=>({firm,ready:!fit.check(cv,{...ctx,firms:[firm]})})),ats:{needsWork:CV_GAPS.find(g=>g.id==='skills_as_claims').check(cv,ctx),example}};
}

// ---------- 9. Competencies (deterministic; evidence = the student's own cleaned line) ----------
// status: 'shown' (clear evidence), 'weak' (a hint, not proof), 'missing'. Never generous: a job title or a module list is never 'shown'.
const EXPOSURE = /^(shadowed|observed|attended|sat in on|watched)\b/i;
export const COMPETENCIES = [
  { id: 'leadership', label: 'Leadership',
    shown: /\b(led|captain(ed)?|president|chair(ed)?|founded|co-founded|head of|managed (a|the|\d|£)|trained \d|mentored)\b/i,
    weak: /\b(treasurer|secretary|committee|organis|organiz|coordinat|rep\b|representative)\b/i,
    question: 'Tell me about a time you led something. What did you do, and what changed?' },
  { id: 'teamwork', label: 'Teamwork',
    shown: /\b(team of \d|in a team of|our team|with (a|my) team|collaborat|alongside \d|as part of a team)\b/i,
    weak: /\b(team|squad|club member)\b/i,
    question: 'Tell me about a time you worked in a team. What was your part?' },
  { id: 'communication', label: 'Communication',
    shown: /\b(presented|pitched|wrote|published|newsletter|debat|taught|tutor(ed)?|negotiat|trained \d|explained)\b/i,
    weak: /\b(customers?|served|front of house|helpdesk|front desk)\b/i,
    question: 'Tell me about a time you had to explain something complicated.' },
  { id: 'commercial', label: 'Commercial awareness',
    shown: /\b(valuation|DCF|comps|deal|M&A|acquisition|stock pitch|pitched a (buy|sell)|EBITDA|revenue|pricing|market (share|sizing|research)|investment thesis)\b/i,
    weak: /\b(investing|markets|finance society|investment society|economist|financial times|stock market)\b/i,
    question: 'Tell me about a company or deal you have followed recently. What is your view?' },
  { id: 'analytical', label: 'Analytical ability',
    shown: l => /\d/.test(l) && /\b(analys|model|tested|screened|calculated|reconcil|forecast|researched|compared|built)\w*/i.test(l),
    weak: /\b(excel|data|modules?|statistics|accounts|bookkeeping|spreadsheet)\b/i,
    question: 'Walk me through a piece of analysis you did. What did the numbers tell you?' },
  { id: 'drive', label: 'Drive',
    shown: /\b(\d+ hours (a|per) week|alongside (university|my studies|studies|degree)|self-taught|founded|started (a|my)|marathon|competition|award|scholarship|while studying)\b/i,
    weak: /\b(part[- ]time)\b/i,
    question: 'Tell me about something you achieved that took real effort.' },
];
export function competencyCheck(raw) {
  const cv = parseCv(raw);
  const origin = l => l.role ? (roleLabel(l.role).split(' · ').slice(1).join(' · ') || roleLabel(l.role)) : l.section === 'role' ? (roleLabel(l.text).split(' · ').slice(1).join(' · ') || roleLabel(l.text)) : ({interests:'Interests',skills:'Skills',education:'Education',positions:'Activities'}[l.section] || 'Experience');
  const evid = cv.lines.filter(l => ['internship', 'experience', 'positions', 'interests'].includes(l.section) && !EXPOSURE.test(l.text));
  const roles = [...new Set(cv.lines.map(l => l.role).filter(Boolean))];
  const other = [...cv.lines.filter(l => ['education', 'skills'].includes(l.section)).map(l => ({ text: l.text, section: l.section })),
    ...roles.map(r => ({ text: r, section: 'role', label: roleLabel(r) }))];
  const test = (rx, t) => typeof rx === 'function' ? rx(t) : rx.test(t);
  const used = new Set();
  const rows = COMPETENCIES.map(c => {
    const hits = evid.filter(l => test(c.shown, l.text));
    const s = hits.find(l => !used.has(l.text)) || hits[0]; // prefer a line not already used for another competency
    if (s) used.add(s.text);
    if (s) {
      let ev = s.text;
      if (s.section === 'interests') { const seg = ev.replace(/^Interests:\s*/i, '').split(/[;,]\s*/).find(p => test(c.shown, p)); if (seg) ev = seg.charAt(0).toUpperCase() + seg.slice(1); }
      return { id: c.id, label: c.label, status: 'shown', evidence: ev, origin: origin(s), where: s.section === 'interests' ? 'Interests' : lineLabel(s) };
    }
    const w = evid.find(l => test(c.weak, l.text)) || other.find(o => test(c.weak, o.text));
    if (w) return { id: c.id, label: c.label, status: 'weak', origin: origin(w), evidence: w.label || w.text.replace(/^Interests:\s*/i, 'Interests: '), where: w.section === 'role' ? 'Part-time job' : w.section ? (SECTION_LABEL[w.section] || '') : lineLabel(w) };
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
export const HOW_TO = {
  leadership: {
    missing: x => x.job || x.society
      ? `Did you ever show a new starter the ropes${x.job ? ` at ${x.job}` : ''}${x.job && x.society ? ', or' : ''}${x.society ? ` run anything for ${x.society}` : ''}? That's your leadership story. Say what you did and what changed because of it.`
      : 'Think of one time you took charge: a project, a team, an event. Say what you did and what changed because of it.',
    weak: x => `"${x.line}" says you held the role. Add one decision you made and what it changed: money raised, people who came, a problem you fixed.` },
  teamwork: {
    missing: x => `Pick one time${x.job ? ` at ${x.job}` : ''} when you had to rely on other people to get something done. Say what your part was.`,
    weak: x => /team|squad|club/i.test(x.line)
      ? `"${x.line}": add your position, your level or league, and one thing the team achieved while you were in it.`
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
  const hit = terms.filter(t => txt.includes(t.toLowerCase()));
  const miss = terms.filter(t => !hit.includes(t));
  const expB = cv.lines.filter(l => ['internship', 'experience'].includes(l.section));
  const numbered = expB.filter(l => /\d/.test(l.text)).length;
  const hard = cv.skillsLines.join(' ');
  const checks = [
    { id: 'sections', w: 15, label: 'Standard section headings', pass: secs.has('education') && (secs.has('experience') || secs.has('internship')) && secs.has('skills'),
      fail: 'Software looks for Education, Experience and Skills headings. One is missing or named unusually.' },
    { id: 'contact', w: 10, label: 'Email address readable', pass: /[\w.+-]+@[\w-]+\.[\w.]+/.test(String(raw)),
      fail: 'No readable email address at the top.' },
    { id: 'dates', w: 10, label: 'Dates on every role', pass: (() => { const rs = [...new Set(cv.lines.map(l => l.role).filter(Boolean))]; return rs.length > 0 && rs.every(r => DATE_RX.test(r)); })(),
      fail: 'At least one role has no date software can read.' },
    { id: 'keywords', w: 35, label: `Key terms for ${ROUTE_NOUN[kind] || 'employers'}`, pass: hit.length >= 6, partial: hit.length >= 4,
      fail: `Your CV matches ${hit.length} of ${terms.length} key terms we check for this route.` },
    { id: 'numbers', w: 15, label: 'Numbers in your experience', pass: expB.length > 0 && numbered / expB.length >= 0.5, partial: numbered > 0,
      fail: numbered ? `Only ${numbered} of ${expB.length} experience lines has a number.` : 'None of your experience lines has a number.' },
    { id: 'hard_skills', w: 15, label: 'Hard skills, not adjectives', pass: SKILL_SPECIFIC.test(hard) && !RX.softClaim.test(hard), partial: SKILL_SPECIFIC.test(hard) || !RX.softClaim.test(hard),
      fail: RX.softClaim.test(hard) ? 'Your skills list has adjectives ("team player", "hard working") that software ignores.' : 'Tools are listed with nothing specific (what you built with them).' },
  ];
  const score = Math.round(checks.reduce((s, c) => s + (c.pass ? c.w : c.partial ? c.w / 2 : 0), 0));
  const level = score >= 80 ? 'STRONG' : score >= 55 ? 'OK' : 'WEAK';
  const failed = checks.filter(c => !c.pass).sort((a, b) => b.w - a.w);
  return { level, score, line: { STRONG: 'Software should read your CV cleanly and find what it looks for.', OK: 'Readable, but you could be filtered below other applicants.', WEAK: 'Software may rank you below applicants with weaker experience.' }[level],
    checks: checks.map(c => ({ id: c.id, label: c.label, status: c.pass ? 'pass' : c.partial ? 'partial' : 'fail', detail: c.pass ? null : c.fail })),
    topIssue: failed[0]?.fail || null, missingTerms: miss, matched: hit.length, termsTotal: terms.length };
}

// Fixed line-fix prompts: questions, never inferred achievements.
export const LINE_HOW_TO = Object.freeze({
 duty_not_achievement: ['What did {subject} actually involve?', 'Who relied on it?', 'What changed because you did it?'],
 exposure_not_contribution: ['What did you personally do during {subject}?', 'Who used your work?', 'What did it help them decide or do?'],
 no_number: ['How much or how many did {subject} involve?', 'Over what period?', 'What changed because of your work?'],
 default: ['What was your personal contribution to {subject}?', 'Who relied on your work?', 'What changed because you did it?']
});
export function lineFixQuestions(line){
 if(!line)return [];
 const text=String(line.text||'');
 const task=text.match(/filing and admin|bookkeeping|data entry(?: in Excel)?|(?:company |market |equity )?research|stock|reporting and administrative tasks|reporting|reports?\b|comparison table|pitch|Instagram account|customers|financial model/i)?.[0];
 const org=roleLabel(line.role||'').split(' · ').slice(1).join(' · ');
 const short=(task&&/^(?:pitch|comparison table|Instagram account|financial model)$/i.test(task)?'the '+task:task)|| (org?'your work at '+org:'this work');
 return (LINE_HOW_TO[line.faults?.[0]]||LINE_HOW_TO.default).map(q=>q.replace('{subject}',short||'this work'));
}
