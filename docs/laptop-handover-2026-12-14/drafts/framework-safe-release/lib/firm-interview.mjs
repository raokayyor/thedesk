// The Desk: firm-specific interview (4 Dec, Kayyor: "a Barclays interview is different from a GS or consulting one…
// apply The Desk framework"). Same framework everywhere (STAR+, 10-point marking, follow-ups); the FIRM changes:
//  1. "Why {firm}?" in that firm's own wording (from our firm pack), with a draft from the CV,
//  2. up to 2 firm-specific questions from the pack (The Desk's view, practitioner-reviewed, not confirmed employer questions),
//  3. a short brief: what this firm's interviews test.
// Then the six competencies, weakest first, as before.
import fs from 'fs';
import { memberInterview } from './member-interview.mjs';
import { applicationSet } from './member-applications.mjs';
import { intentFor } from './question-intent.mjs';
const PACKS = JSON.parse(fs.readFileSync(new URL('../data/firm-interview-packs.json', import.meta.url), 'utf8')).firms;
const KIND_INTENT = { motivation: 'whyFirm', technical: 'technical', cv: 'cvLine', case: 'commercial', behavioural: 'teamwork' };
export const firmList = () => Object.entries(PACKS).map(([key, f]) => ({ key, label: f.label })).sort((a, b) => a.label.localeCompare(b.label));
export function resolveFirm(name) {
  const n = String(name || '').trim().toLowerCase(); if (!n) return null;
  const hit = Object.entries(PACKS).find(([k, f]) => k === n || f.label.toLowerCase() === n || (f.aliases || []).some(a => a.toLowerCase() === n));
  return hit ? { key: hit[0], ...hit[1] } : null;
}
export function firmInterview(cvText = '', route = '', { firm = '', name = '' } = {}) {
  const base = memberInterview(cvText, route, { name });
  const f = resolveFirm(firm);
  if (!f) return { ...base, firm: null, firmQuestions: [], firmNote: firm ? `We don’t have an interview pack for ${firm} yet, so you get the standard set. The framework is the same.` : null };
  const app = cvText.trim() ? applicationSet(cvText, { route, firm: f.label }) : null;
  const whyDraft = app?.questions.find(q => q.theme === 'whyFirm');
  const firmQuestions = [
    { kind: 'whyFirm', question: f.why || `Why ${f.label}?`, really: intentFor('whyFirm'), draft: whyDraft?.draft || null, plan: whyDraft?.plan || null, marks: 'feedback only' },
    ...(f.qs || []).filter(q => q.kind !== 'motivation' || !/^why\b/i.test(q.q)).slice(0, 2).map(q => ({ kind: q.kind, question: q.q, really: intentFor(KIND_INTENT[q.kind] || 'teamwork'),
      draft: null, plan: ['Answer the question in one line first.', 'Give one real example or fact.', 'Add your own view or the number that matters.', '+ Why it matters at ' + f.label + '.'], marks: 'feedback only' })),
  ];
  return { ...base, firm: { key: f.key, label: f.label, focus: f.focus, tests: f.tests || [], source: f.source || null },
    firmQuestions, firmNote: `What ${f.label}’s interviews test, and these questions, are The Desk’s view for practice, reviewed by people who’ve done the job. They aren’t ${f.label}’s confirmed questions.` };
}
