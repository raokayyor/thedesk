// 18 Dec 2026 (Kayyor): the "Competency answers" page. Take the CV, list the six competencies interviewers score,
// and for each one: is it proven on the CV, which CV line it's built from, the built STAR+ answer, its mark, and the gap.
// Every fact comes from the CV (buildCompetencyAnswer); nothing invented. Each answer uses a different CV line where possible.
import { parseCv, competencyCheck, COMPETENCIES } from './cv-fault-framework.mjs';
import { buildCompetencyAnswer } from './competency-answer.mjs';
import { markAnswer } from './competency-rubric.mjs';

const ACTION = /^(helped|assisted|supported|[a-z]+ed|ran|led|built|wrote|made|took|set up|won|sold|taught|kept|grew|cut|manage|organis|organiz|coach|tutor|train)\b/i;
const LEAD = /\b(founded|co-founded|set up|led|leading|captain\w*|chair\w*|president|head of|ran (a|the|my)|managed a team|team of \d+|sergeant|mentored|coached)\b/i;
const STATUS_WORD = { shown: 'On your CV', weak: 'Hinted at', missing: 'Not on your CV yet' };

export function competencySet(cvText, route = '') {
  const cv = parseCv(cvText); const check = competencyCheck(cvText);
  const pool = cv.lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section) && ACTION.test(l.text) && !/^member\b|\bmember$/i.test(l.text)).map(l => l.text);
  const used = new Set();
  const items = COMPETENCIES.map(c => {
    const row = check.rows.find(r => r.id === c.id) || { status: 'missing' };
    let built = buildCompetencyAnswer(cvText, route, { competency: c.id });
    // Leadership: a line where they actually led (founded, captained, chaired, ran a team) beats a task line.
    if (c.id === 'leadership') {
      const lead = cv.lines.find(l => ['positions', 'experience', 'internship'].includes(l.section) && LEAD.test(l.text) && !used.has(l.text));
      if (lead && !LEAD.test(built.proofLine || '')) { const b2 = buildCompetencyAnswer(cvText, route, { competency: c.id, useLine: lead.text }); if (!b2.unavailable) built = b2; }
    }
    // Same line already used for another competency? Try the next unused action line instead, so the six don't repeat.
    if (!built.unavailable && used.has(built.proofLine)) {
      const alt = pool.find(t => !used.has(t));
      if (alt) { const b2 = buildCompetencyAnswer(cvText, route, { competency: c.id, useLine: alt }); if (!b2.unavailable) built = b2; }
    }
    const status = row.status === 'shown' ? 'shown' : row.status === 'weak' ? 'weak' : 'missing';
    if (built.unavailable) return { id: c.id, label: c.label, question: c.question, status, statusWord: STATUS_WORD[status], answer: null, line: null, mark: null,
      gap: 'Nothing on your CV shows this yet. Tell us about a time you did it, and we will build the answer from that.' };
    used.add(built.proofLine);
    const m = markAnswer(built.answer, c.id);
    return { id: c.id, label: c.label, question: c.question, status, statusWord: STATUS_WORD[status], answer: built.answer, line: built.proofLine,
      mark: m.score, outOf: m.outOf, complete: built.complete, gap: built.parts?.gap || (m.rows.find(r => !r.score)?.fix ?? null),
      otherLines: pool.filter(t => t !== built.proofLine).slice(0, 4) };
  });
  // Order: proven first (strongest mark first), then hinted, then missing.
  const rank = { shown: 0, weak: 1, missing: 2 };
  items.sort((a, b) => rank[a.status] - rank[b.status] || (b.mark ?? -1) - (a.mark ?? -1));
  return { items, ready: items.filter(i => i.answer && i.complete).length, total: items.length };
}
