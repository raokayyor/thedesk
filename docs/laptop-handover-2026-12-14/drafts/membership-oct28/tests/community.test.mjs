import assert from 'node:assert/strict';
import { displayName, cleanUniversity, scrubText, validCallUrl, guessType, validateReport, similarity, clusterQuestions, reportedForMode, mergeReported,
  streakFrom, weekStart, rank, challengeStandings, describeActivity, weekAtFirms, peerQuestions, validatePeerFeedback, validatePeerPrefs } from '../lib/community-core.mjs';
import { buildQuestions, withFirm } from '../interview-practice-core.mjs';

// Names: only a first name and an initial are ever shown.
assert.equal(displayName('amelia', 'jones'), 'Amelia J.');
assert.equal(displayName('  Jean-luc ', ''), 'Jean-Luc');
assert.equal(displayName('a', 'b'), null);
assert.equal(displayName('shitface', 'x'), null);
assert.equal(displayName('Sam123', 'K'), 'Sam K.');
assert.equal(cleanUniversity('University of Bristol'), 'University of Bristol');
assert.equal(cleanUniversity('www.spam.com'), '');

// Contact details and links never reach other students.
const s = scrubText('Email me at sam@x.com or 07700 900123, see https://bit.ly/x and @samk', 300);
assert(!/sam@x|07700|bit\.ly|@samk/.test(s), s);

// Peer mock call links: only known video-call hosts, https only.
assert.equal(validCallUrl('https://meet.google.com/abc-defg-hij'), 'https://meet.google.com/abc-defg-hij');
assert(validCallUrl('https://us05web.zoom.us/j/123'));
assert.equal(validCallUrl('http://meet.google.com/abc'), null);
assert.equal(validCallUrl('https://meet.google.com.evil.io/x'), null);
assert.equal(validCallUrl('https://evil.io/meet.google.com'), null);
assert.equal(validCallUrl(''), '');

// Question types are guessed sensibly.
assert.equal(guessType('Walk me through how you would value a company'), 'technical');
assert.equal(guessType('What do you think about the Bank of England cutting interest rates?'), 'commercial');
assert.equal(guessType('Why do you want to work at Barclays?'), 'motivation');
assert.equal(guessType('Tell me about a time you led a team'), 'competency');

// Reports: validated, contact details scrubbed, no online-test questions.
const now = new Date('2026-10-30T12:00:00Z');
const ok = validateReport({ firm: 'barclays', stage: 'First round', month: '2026-10', outcome: 'Still waiting', difficulty: 4, questions: ['Why Barclays rather than HSBC?', 'short', 'Why Barclays rather than HSBC?', 'Tell me about a time you led a team under pressure'], tip: 'They push hard on your CV.', confirm: true }, now);
assert(ok.report, JSON.stringify(ok));
assert.equal(ok.report.firm, 'Barclays');
assert.equal(ok.report.questions.length, 2, 'dupes and short questions dropped');
assert(validateReport({ firm: 'Barclays', stage: 'Online test', month: '2026-10', questions: ['What is 12% of 80 million pounds?'], tip: 'Numerical test, 20 minutes', confirm: true }, now).error, 'no test questions');
assert(validateReport({ firm: 'Barclays', stage: 'Online test', month: '2026-10', questions: [], tip: 'Numerical test, 20 minutes, no calculator.', confirm: true }, now).report);
assert(validateReport({ firm: 'Barclays', stage: 'First round', month: '2024-01', questions: ['Why Barclays rather than HSBC?'], confirm: true }, now).error, 'too old');
assert(validateReport({ firm: 'Barclays', stage: 'First round', month: '2026-10', questions: ['Why Barclays rather than HSBC?'] }, now).error, 'must confirm');

// Matching reports of the same question.
assert(similarity('Why Barclays and not HSBC?', 'Why do you want Barclays rather than HSBC?') >= 0.5);
assert(similarity('Why Barclays and not HSBC?', 'Walk me through a DCF') < 0.2);

// A question goes live only once two different students reported it.
const rows = [
  { reportId: 1, accountId: 'a', firm: 'HSBC', stage: 'First round', month: '2026-09', text: 'What would a rate cut mean for HSBC’s margins?', type: 'commercial' },
  { reportId: 2, accountId: 'b', firm: 'HSBC', stage: 'First round', month: '2026-10', text: 'What would a rate cut mean for HSBC margins?', type: 'commercial' },
  { reportId: 3, accountId: 'a', firm: 'HSBC', stage: 'First round', month: '2026-10', text: 'Tell me about a time you failed', type: 'competency' },
  { reportId: 4, accountId: 'a', firm: 'HSBC', stage: 'First round', month: '2026-10', text: 'Tell me about a time you failed at something', type: 'competency' }
];
const cl = clusterQuestions(rows);
const rate = cl.find(c => /rate cut/.test(c.text));
assert(rate.live && rate.reporters === 2, 'two reporters → live');
const fail = cl.find(c => /failed/.test(c.text));
assert(!fail.live && fail.reporters === 1, 'one student twice is not enough');
assert.equal(reportedForMode(cl, 'HSBC', 'first').length, 1);
assert.equal(reportedForMode(cl, 'Barclays', 'first').length, 0);

// The reported question replaces one generated question (never the opener) and carries a label.
const ctx = withFirm({ name: 'Amelia', firm: 'HSBC', division: 'Investment Banking', programme: '', cvText: '', interviewRisks: [], competencies: [{ name: 'Leadership', score: 2 }], worked: [], whyFirmSkeleton: '' }, 'HSBC', 'Investment Banking');
const base = buildQuestions(ctx, 'first');
const merged = mergeReported(base, reportedForMode(cl, 'HSBC', 'first'), 'HSBC', ctx);
assert.equal(merged.length, base.length);
assert.equal(merged[0].text, base[0].text, 'opener kept');
const r = merged.find(q => q.reported);
assert(r && /Reported by 2 students at HSBC/.test(r.reported.label) && r.guide, JSON.stringify(r));

// Streaks: today not done yet doesn't break it.
assert.deepEqual(streakFrom(['2026-10-28', '2026-10-29'], '2026-10-30'), { current: 2, best: 2, doneToday: false });
assert.equal(streakFrom(['2026-10-28', '2026-10-29', '2026-10-30'], '2026-10-30').current, 3);
assert.equal(streakFrom(['2026-10-27'], '2026-10-30').current, 0);
assert.equal(weekStart('2026-10-30'), '2026-10-26');

// Leaderboards rank effort; ties share a rank; zero points not listed.
const rk = rank([{ name: 'A', points: 5, streak: 1 }, { name: 'B', points: 9, streak: 0 }, { name: 'C', points: 5, streak: 3 }, { name: 'D', points: 0, streak: 0 }]);
assert.deepEqual(rk.map(x => [x.name, x.rank]), [['B', 1], ['C', 2], ['A', 2]]);
// Society challenge: per member, with a floor of 5 so tiny societies can't win on one keen member.
const ch = challengeStandings([{ id: 'x', name: 'Big', members: 40, points: 200 }, { id: 'y', name: 'Tiny', members: 1, points: 30 }]);
assert.equal(ch[0].name, 'Tiny'); assert.equal(ch[0].perMember, 6); assert.equal(ch[1].perMember, 5);

// Feed text is generated, never written by students.
assert.equal(describeActivity('interview', { firm: 'Barclays', mode: 'first', n: 5 }), 'practised 5 first-round questions for Barclays');
assert.equal(describeActivity('drill', { n: 1 }), 'did today’s market drill');
assert.equal(describeActivity('peer', { with: 'Sam K.' }), 'finished a peer mock interview with Sam K.');

// This week at your firms: deadlines plus aggregates only at 3 or more.
const progs = [
  { firm: 'HSBC', name: 'Spring Insight', status: 'open', closes: '2026-11-02', opens: '2026-10-01' },
  { firm: 'HSBC', name: 'Graduate', status: 'open', opens: '2026-10-28' },
  { firm: 'Barclays', name: 'Grad', status: 'open', closes: '2026-11-01' }
];
const wk = weekAtFirms(progs, ['HSBC'], { HSBC: { byStage: { 'First round': 3 }, heardBack14: 2 } }, '2026-10-30');
assert(wk.some(i => i.kind === 'closing' && /3 days/.test(i.text)));
assert(wk.some(i => i.kind === 'opened' && /2 days ago/.test(i.text)));
assert(wk.some(i => i.kind === 'reports' && /3 students/.test(i.text)));
assert(!wk.some(i => i.kind === 'heard'), 'fewer than 3 not shown');
assert(!wk.some(i => i.firm === 'Barclays'));

// Peer mocks: a realistic set, firm-specific, with follow-ups; reported questions included.
const pq = peerQuestions(validatePeerPrefs({ mode: 'first', firm: 'hsbc', division: 'Markets' }), reportedForMode(cl, 'HSBC', 'first'), 3);
assert.equal(pq.length, 5);
assert(pq.some(q => /HSBC/.test(q.text)), 'firm named');
assert(pq.every(q => q.followUps.length === 3 && q.lookFor.length));
assert(pq.some(q => q.reported));
assert(validatePeerFeedback({ scores: { structure: 4, evidence: 3, delivery: 5, pushback: 2 }, well: 'Clear opening', fix: 'Give results' }).feedback.overall === 3.5);
assert(validatePeerFeedback({ scores: { structure: 9 }, well: 'x', fix: 'y' }).error);

console.log('community tests passed');
