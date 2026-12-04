// The Desk: member interview (3 Dec, Rao: "lets get the interview working"). Deterministic, built from the CV.
// Free = one HireVue teamwork question. Members = the full set:
//   1. Six competency questions, WEAKEST FIRST (missing → weak → shown), each with an answer built from their own line
//      where we can (buildCompetencyAnswer), else a 4-step plan. Every answer is marked with the same 10-point matrix.
//   2. "Why {route}?" built from the CV (buildWhyRoute).
//   3. The question an interviewer will ask about their CV (cvQuestion).
//   Technical questions come from the site's own interview bank (interview-bank.js), not from here.
import { competencyCheck, COMPETENCIES } from './cv-fault-framework.mjs';
import { buildCompetencyAnswer } from './competency-answer.mjs';
import { buildWhyRoute } from './why-firm-answer.mjs';
import { cvQuestion } from './cv-questions.mjs';
import { MATRICES, markAnswer } from './competency-rubric.mjs';
import { likelyFollowUps, followUp, markWithFollowUp } from './follow-ups.mjs';
import { intentFor } from './question-intent.mjs';
export { followUp, markWithFollowUp };

const ORDER = { missing: 0, weak: 1, shown: 2 };
export const FRAME_NOTE = 'A framework, not a script. These are your facts in the right order: fill the brackets, add the detail only you know, and say it in your own words.';
const WHY = { missing: l => `${l} is missing from your CV, so expect it.`, weak: l => `${l} is on your CV but not proven. They will dig.`, shown: l => `${l} is your strength. Make it land.` };
export const PLAN = ['Set the scene: where you were and what was at stake.', 'What you did yourself, in the first person.',
  'The result: a number, and what changed because of you.', 'What it taught you, and why it matters for this job.'];

export function memberInterview(cvText = '', route = '') {
  const hasCv = !!String(cvText).trim();
  const rows = hasCv ? competencyCheck(cvText).rows : COMPETENCIES.map(c => ({ id: c.id, status: 'missing' }));
  const order = COMPETENCIES.map((c, i) => ({ c, i, row: rows.find(r => r.id === c.id) || { status: 'missing' } }))
    .sort((a, b) => (ORDER[a.row.status] ?? 0) - (ORDER[b.row.status] ?? 0) || a.i - b.i);
  const competencies = order.map(({ c, row }) => {
    const a = hasCv ? buildCompetencyAnswer(cvText, route, { competency: c.id }) : { unavailable: true };
    const built = !a.unavailable && a.competency === c.id;
    return { competency: c.id, label: c.label, question: c.question, status: row.status, why: hasCv ? WHY[row.status](c.label) : null,
      answer: built ? { builtFromCv: true, text: a.answer, complete: a.complete, proofLine: a.proofLine,
        // 4 Dec (Kayyor): show it as a FRAMEWORK the student makes their own, in STAR+ parts, never as a script to read out.
        label: 'Your framework, built from your CV', note: FRAME_NOTE,
        frame: [
          { step: 'S·T', label: 'Situation & task', text: a.parts.scene || '[Where were you, and what was at stake?]' },
          { step: 'A', label: 'What you did', text: a.parts.action },
          { step: 'R', label: 'Result', text: a.parts.gap || '[Say the result in your own words, with the number.]' },
          { step: '+', label: 'Link it to the job', text: [a.parts.means, a.parts.close].filter(Boolean).join(' ') },
        ],
        // A starting draft, not a finished answer: never show it a score. Show what the matrix says is still missing.
        toAdd: markAnswer(a.answer, c.id).rows.filter(r => !r.score).map(r => r.fix) } : { builtFromCv: false, plan: PLAN, label: 'How to answer this (STAR+)', note: 'Nothing on your CV fits this yet. Pick a real example and follow these steps.' },
      matrix: MATRICES[c.id].map(r => ({ label: r.label, max: r.max })).concat([{ label: 'Clear, no filler', max: 1 }]),
      likely: likelyFollowUps(c.id), really: intentFor(c.id) };
  });
  const wr = hasCv ? buildWhyRoute(cvText, route) : { unavailable: true };
  const cq = hasCv ? cvQuestion(cvText, route) : { unavailable: true };
  return { format: 'member', hasCv, competencies,
    whyRoute: wr.unavailable ? null : { question: wr.question, answer: wr.answer, really: intentFor('whyDivision') },
    cvQuestion: cq.unavailable ? null : { question: cq.question, followUp: cq.followUp || null, points: cq.points || [], really: intentFor('cvLine') },
    technicalReally: intentFor('technical'),
    technical: { source: 'interview-bank.js', route },
    note: "Marked with The Desk's practice framework, based on what interviewers look for. Not any employer's own scoring." };
}
// Mark a student's own spoken/typed answer to one of the six.
export const markMemberAnswer = (answer, competency) => markAnswer(answer, MATRICES[competency] ? competency : 'teamwork');
