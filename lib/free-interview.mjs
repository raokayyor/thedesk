// The Desk: the free HireVue-style interview question (3 Dec, Rao).
// A standard competency question, exactly as banks ask it, chosen from the student's CV: the weakest competency we can
// still build an answer for (so the locked "your answer, built from your CV" is real). Same model as the competencies page.
import { competencyCheck, COMPETENCIES } from './cv-fault-framework.mjs';
import { buildCompetencyAnswer } from './competency-answer.mjs';

// [RAO 3 Dec] The free question is always teamwork or leadership: the two that matter most. One marking matrix each.
const PRIORITY = ['leadership', 'teamwork'];
const DEFAULT = 'teamwork';
const GENERIC_PLAN = ['Set the scene: where you were and what was at stake.', 'What you did yourself, in the first person.',
  'The result: a number, and what changed because of you.', 'What it taught you, and why it matters for this job.'];

export function freeInterviewQuestion(cvText = '', route = '') {
  const q = id => COMPETENCIES.find(c => c.id === id);
  if (!cvText || !cvText.trim()) return { format: 'hirevue', competency: DEFAULT, label: q(DEFAULT).label, question: q(DEFAULT).question, fromCv: false, locked: { builtFromCv: false, plan: GENERIC_PLAN } };
  const rows = competencyCheck(cvText).rows;
  const byPri = list => PRIORITY.map(id => list.find(r => r.id === id)).filter(Boolean);
  // 1) weak ones we can build from (the student has a line, but it isn't proof yet), 2) missing ones, 3) the default
  for (const r of byPri(rows.filter(r => r.status === 'weak'))) {
    const a = buildCompetencyAnswer(cvText, route, { competency: r.id });
    if (!a.unavailable) return { format: 'hirevue', competency: r.id, label: q(r.id).label, question: q(r.id).question, fromCv: true, why: `${q(r.id).label} is weak on your CV.`, locked: { builtFromCv: true, answer: a.answer } };
  }
  const missing = byPri(rows.filter(r => r.status === 'missing'))[0];
  const id = missing ? missing.id : DEFAULT;
  return { format: 'hirevue', competency: id, label: q(id).label, question: q(id).question, fromCv: !!missing,
    why: missing ? `${q(id).label} is missing from your CV.` : null, locked: { builtFromCv: false, plan: GENERIC_PLAN } };
}
