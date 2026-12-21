// The Desk: the free HireVue-style interview question (3 Dec, Rao): ONE question for everyone, teamwork.
// Asked exactly as banks ask it. The CV only decides two things: the amber "why" line, and whether the locked
// "your answer, built from your CV" can be real. Same model as the competencies page.
import { competencyCheck, COMPETENCIES } from './cv-fault-framework.mjs';
import { buildCompetencyAnswer } from './competency-answer.mjs';

export const FREE_COMPETENCY = 'teamwork';   // [RAO 3 Dec] stick to one — still the default (summer internship)
// 21 Dec (Kayyor): the free question and the advice change with the programme they're applying for.
// Spring week = first years (effort, curiosity; no finance experience expected) · Summer internship = teamwork, your part
// and a result · Graduate programme = leadership and real impact. One question each, asked as banks ask it.
export const FREE_BY_PROGRAMME = {
  spring: { competency: 'drive', label: 'Spring week',
    expect: 'First-years aren’t expected to have finance experience. Any real example works: sport, a job, a project.',
    tips: ['Pick something that was genuinely hard for you.', 'Say what you did to keep going, and what you learnt.'] },
  summer: { competency: 'teamwork', label: 'Summer internship',
    expect: 'They want your part, not the team’s, and what changed because of it.',
    tips: ['Say “I”, not just “we”.', 'End on the result, with a number if you can.'] },
  graduate: { competency: 'leadership', label: 'Graduate programme',
    expect: 'By now they expect real impact: a decision you made and what changed, with a number.',
    tips: ['Name the call you made yourself.', 'Say what changed because of you, and how you know.'] },
};
export const programmeOf = p => { const t = String(p || '').toLowerCase();
  return /spring|insight|first[- ]year|discovery/.test(t) ? 'spring' : /grad|full[- ]time|analyst programme|final/.test(t) ? 'graduate' : 'summer'; };
const GENERIC_PLAN = ['Set the scene: where you were and what was at stake.', 'What you did yourself, in the first person.',
  'The result: a number, and what changed because of you.', 'What it taught you, and why it matters for this job.'];

export function freeInterviewQuestion(cvText = '', route = '', { programme = '' } = {}) {
  const prog = programmeOf(programme); const P = FREE_BY_PROGRAMME[prog]; const comp = P.competency;
  const c = COMPETENCIES.find(x => x.id === comp);
  const base = { format: 'hirevue', programme: prog, programmeLabel: P.label, expect: P.expect, tips: P.tips, competency: comp, label: c.label, question: c.question };
  if (!cvText || !cvText.trim()) return { ...base, fromCv: false, why: null, locked: { builtFromCv: false, plan: GENERIC_PLAN, label: 'Your STAR+ framework, built from your CV', sub: 'Upload your CV and members get a STAR+ framework for every question, built from what you’ve done.' } };
  const row = competencyCheck(cvText).rows.find(r => r.id === comp);
  const why = row?.status === 'missing' ? `${c.label} is missing from your CV.` : row?.status === 'weak' ? `${c.label} is weak on your CV.` : null;
  const a = buildCompetencyAnswer(cvText, route, { competency: comp });
  // 4 Dec (Kayyor): the locked box names what members get: their CV turned into a STAR+ framework for this question.
  const LOCK = { label: 'Your STAR+ framework, built from your CV', sub: 'Members get your CV turned into a STAR+ framework for every question: your facts in the right order, ready to make your own.' };
  return { ...base, fromCv: true, why, locked: a.unavailable ? { builtFromCv: false, plan: GENERIC_PLAN, ...LOCK, sub: 'Nothing on your CV fits this yet. Members get a STAR+ framework to build one from a real example.' }
    : { builtFromCv: true, answer: a.answer, ...LOCK,
        frame: [ { step: 'S·T', text: a.parts.scene || '' }, { step: 'A', text: a.parts.action }, { step: 'R', text: a.parts.gap || '' }, { step: '+', text: [a.parts.means, a.parts.close].filter(Boolean).join(' ') } ].filter(f => f.text) } };
}
