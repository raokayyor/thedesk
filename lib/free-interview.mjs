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
  if (!cvText || !cvText.trim()) return { ...base, fromCv: false, why: null, locked: { builtFromCv: false, plan: GENERIC_PLAN, label: 'Your STAR+ framework, built from your CV', sub: 'Upload your CV and members get a STAR+ framework for every question, built from what you’ve done.' } };
  const row = competencyCheck(cvText).rows.find(r => r.id === FREE_COMPETENCY);
  const why = row?.status === 'missing' ? 'Teamwork is missing from your CV.' : row?.status === 'weak' ? 'Teamwork is weak on your CV.' : null;
  const a = buildCompetencyAnswer(cvText, route, { competency: FREE_COMPETENCY });
  // 4 Dec (Kayyor): the locked box names what members get: their CV turned into a STAR+ framework for this question.
  const LOCK = { label: 'Your STAR+ framework, built from your CV', sub: 'Members get your CV turned into a STAR+ framework for every question: your facts in the right order, ready to make your own.' };
  return { ...base, fromCv: true, why, locked: a.unavailable ? { builtFromCv: false, plan: GENERIC_PLAN, ...LOCK, sub: 'Nothing on your CV fits this yet. Members get a STAR+ framework to build one from a real example.' }
    : { builtFromCv: true, answer: a.answer, ...LOCK,
        frame: [ { step: 'S·T', text: a.parts.scene || '' }, { step: 'A', text: a.parts.action }, { step: 'R', text: a.parts.gap || '' }, { step: '+', text: [a.parts.means, a.parts.close].filter(Boolean).join(' ') } ].filter(f => f.text) } };
}
