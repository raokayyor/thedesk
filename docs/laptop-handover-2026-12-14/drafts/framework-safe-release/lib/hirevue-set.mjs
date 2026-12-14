// The Desk: member HireVue practice (4 Dec, Kayyor: "HireVue should run off a curated list of questions we have").
// A HireVue round is its own thing: a few one-way video questions (motivation, you, behaviour), fixed prep and answer
// times, no follow-ups. Per firm we use: (1) the firm's HireVue FORMAT from our firm packs (checked Nov 2026, reported),
// (2) the questions past applicants REPORT for that firm, (3) the standard first-round set to fill up to the firm's count.
// Every question gets a draft from the CV where we honestly can (same builders as applications) and the 10-point marking.
import { APPLICATION_QUESTIONS, QUESTION_THEMES } from '../data/application-questions.mjs';
import { applicationSet } from './member-applications.mjs';
import { markApplicationAnswer } from './member-applications.mjs';
import { intentFor } from './question-intent.mjs';

// From interview-firm-packs.js (checked Nov 2026). n = questions, prep/answer in seconds. All 'reported' (candidate reports).
export const HIREVUE_FORMAT = {
  'goldman sachs':  { n: 6, prep: 30, answer: 90,  note: 'One report: 6 questions, 90 seconds each, mostly behavioural. Prep time not reported, so we use 30s.' },
  'ubs':            { n: 5, prep: 30, answer: 120, note: '5 questions, 30 seconds to prepare, 2 minutes to answer.' },
  'morgan stanley': { n: 4, prep: 30, answer: 120, note: 'Reported as 3–5 questions; we practise 4.' },
  'j.p. morgan':    { n: 3, prep: 30, answer: 120, note: 'Reported as about 3 questions (outside London IB, which uses a group activity and interviews).' },
  'blackrock':      { n: 3, prep: 30, answer: 120, note: 'About 3 questions, roughly 2 minutes each with prep time.' },
};
const DEFAULT = { n: 4, prep: 30, answer: 120, note: 'Most first-round video interviews are 3–6 questions with 30 seconds to prepare and about 2 minutes to answer.' };
// The standard first-round order when a firm's own reported questions run out.
const STANDARD = ['aboutYou', 'whyFirm', 'whyDivision', 'teamwork', 'leadership', 'challenge', 'commercial'];
const STANDARD_TEXT = { aboutYou: 'Tell us about yourself.', whyFirm: 'Why do you want to work at {firm}?', whyDivision: 'Why {route}?',
  teamwork: 'Tell us about a time you worked in a team. What was your part?', leadership: 'Tell us about a time you led something.',
  challenge: 'Tell us about a setback. What did you do next?', commercial: 'Tell us about a market story or deal you have followed recently.' };
const ROUTE_NAME = { ib: 'investment banking', markets: 'sales and trading', am: 'asset management', big4: 'audit', consulting: 'consulting', unsure: 'this programme' };

export function hirevueSession(cvText = '', { route = '', firm = '' } = {}) {
  const f = String(firm || '').trim(); const fk = f.toLowerCase();
  const format = { ...(HIREVUE_FORMAT[fk] || DEFAULT), firm: f || null, confidence: HIREVUE_FORMAT[fk] ? 'reported' : 'typical' };
  const app = applicationSet(cvText, { route, firm: f });                         // drafts/plans per theme, from the CV
  const byTheme = Object.fromEntries(app.questions.map(q => [q.theme, q]));
  const reported = APPLICATION_QUESTIONS.filter(q => q.stage === 'video' && f && q.firm.toLowerCase() === fk);
  const picked = []; const seen = new Set();
  for (const r of reported) if (picked.length < format.n && !seen.has(r.theme)) { seen.add(r.theme); picked.push({ theme: r.theme, question: r.text, confidence: 'reported', source: r.source }); }
  for (const t of STANDARD) if (picked.length < format.n && !seen.has(t)) { seen.add(t);
    picked.push({ theme: t, question: STANDARD_TEXT[t].replace('{firm}', f || 'this firm').replace('{route}', ROUTE_NAME[app.route] || 'this programme'), confidence: 'standard', source: null }); }
  const questions = picked.map((p, i) => {
    const a = byTheme[p.theme] || {};
    return { n: i + 1, ...p, really: intentFor(p.theme), prep: format.prep, answer: format.answer,
      draft: a.draft || null, plan: a.plan || (a.draft ? null : ['Set the scene.', 'What you did yourself.', 'The result, with a number.', 'Why it matters for this job.']),
      marks: ['teamwork', 'leadership', 'challenge'].includes(p.theme) ? '10-point matrix' : p.theme === 'whyFirm' ? 'why-firm checks' : 'feedback only' };
  });
  return { format, questions, rules: ['One take per question, like the real thing (members can redo it afterwards).', 'No follow-up questions: HireVue doesn’t ask them.', 'Your video stays on your device. Only your words are marked.'],
    note: 'Formats and “reported” questions come from candidate reports, checked Nov 2026. Firms change them, so treat them as practice, not a promise.' };
}
export const markHirevueAnswer = (text, theme, opts) => markApplicationAnswer(text, theme, opts);
