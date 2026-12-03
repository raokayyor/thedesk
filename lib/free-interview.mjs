// The Desk: the free HireVue-style interview question (3 Dec, Rao): ONE question for everyone, teamwork.
// Asked exactly as banks ask it. The CV only decides two things: the amber "why" line, and whether the locked
// "your answer, built from your CV" can be real. Same model as the competencies page.
import { competencyCheck, COMPETENCIES } from './cv-fault-framework.mjs';
import { buildCompetencyAnswer } from './competency-answer.mjs';

export const FREE_COMPETENCY = 'teamwork';   // [RAO 3 Dec] stick to one
const GENERIC_PLAN = ['Set the scene: where you were and what was at stake.', 'What you did yourself, in the first person.',
  'The result: a number, and what changed because of you.', 'What it taught you, and why it matters for this job.'];

export function freeInterviewQuestion(cvText = '', route = '') {
  const c = COMPETENCIES.find(x => x.id === FREE_COMPETENCY);
  const base = { format: 'hirevue', competency: FREE_COMPETENCY, label: c.label, question: c.question };
  if (!cvText || !cvText.trim()) return { ...base, fromCv: false, why: null, locked: { builtFromCv: false, plan: GENERIC_PLAN } };
  const row = competencyCheck(cvText).rows.find(r => r.id === FREE_COMPETENCY);
  const why = row?.status === 'missing' ? 'Teamwork is missing from your CV.' : row?.status === 'weak' ? 'Teamwork is weak on your CV.' : null;
  const a = buildCompetencyAnswer(cvText, route, { competency: FREE_COMPETENCY });
  return { ...base, fromCv: true, why, locked: a.unavailable ? { builtFromCv: false, plan: GENERIC_PLAN } : { builtFromCv: true, answer: a.answer } };
}
