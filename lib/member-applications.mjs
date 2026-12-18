// The Desk: member applications (4 Dec, Kayyor: "paid application working" for January testing).
// Pick a firm (and route) → the written questions that firm is reported to ask, plus the standard ones every form asks,
// each with a draft BUILT FROM THE CV where we honestly can, a plan where we can't, the word limit, and the marking.
// Same rules as everything else: every fact from the CV, firm facts only from approved scripts, gaps in [brackets].
import { APPLICATION_QUESTIONS, QUESTION_THEMES } from '../data/application-questions.mjs';
import { WHY_FIRM_SCRIPT, buildWhyFirm, buildWhyRoute, gradeWhyFirm, pickProof, proofSentence, stripPlace } from './why-firm-answer.mjs';
import { buildCompetencyAnswer } from './competency-answer.mjs';
import { markAnswer, MATRICES } from './competency-rubric.mjs';
import { parseCv, routeKind } from './cv-fault-framework.mjs';
import { exportCv } from './cv-template.mjs';
import { tipFor } from './cv-tips.mjs';
import { intentFor } from './question-intent.mjs';
import { cleanCvForAnswers } from './cv-clean.mjs';
import { exampleOptions } from './member-interview.mjs';
import { howToAnswer } from './how-to-answer.mjs';
import { competencySet } from './competency-set.mjs';

const FIRM_KEY = { 'barclays': 'barclays', 'j.p. morgan': 'jpm', 'jp morgan': 'jpm', 'jpmorgan': 'jpm', 'j.p.morgan': 'jpm',
  'goldman sachs': 'gs', 'morgan stanley': 'ms', 'lazard': 'lazard', 'evercore': 'evercore', 'rothschild & co': 'rothschild', 'rothschild': 'rothschild',
  'hsbc': 'hsbc', 'citi': 'citi', 'citigroup': 'citi', 'blackrock': 'blackrock', 'ubs': 'ubs', 'deutsche bank': 'db', 'bank of america / merrill': 'bofa', 'bank of america': 'bofa',
  'ey': 'ey', 'pwc': 'pwc', 'deloitte': 'deloitte', 'kpmg': 'kpmg' };
// 18 Dec: callers sometimes pass the key ("barclays"), which showed as "Why barclays?". Always show the firm's own name.
const FIRM_NAME = { barclays: 'Barclays', jpm: 'J.P. Morgan', gs: 'Goldman Sachs', ms: 'Morgan Stanley', lazard: 'Lazard', evercore: 'Evercore', rothschild: 'Rothschild & Co',
  hsbc: 'HSBC', citi: 'Citi', blackrock: 'BlackRock', ubs: 'UBS', db: 'Deutsche Bank', bofa: 'Bank of America', ey: 'EY', pwc: 'PwC', deloitte: 'Deloitte', kpmg: 'KPMG' };
const ROUTE_NAME = { ib: 'investment banking', markets: 'markets', am: 'asset management', big4: 'audit and assurance', consulting: 'consulting', unsure: 'this programme' };
const PLAN = {
  integrity: ['The situation: what was the right thing, and what made it hard?', 'What you did, in the first person.', 'What happened as a result.', 'Why it matters in this job (client trust, accuracy).'],
  commercial: ['Name one deal, company or trend, and when it happened.', 'Why it happened: what the company or market gains.', 'One number that matters.', 'Your own view, and what you’d watch next.'],
  values: ['Pick ONE value from the firm’s own careers page.', 'One real example from your CV where you showed it.', 'What you did and what changed.', 'Why it matters to you at this firm.'],
};
const words = t => (String(t || '').match(/\S+/g) || []).length;
const fit = (text, limit) => !limit ? null : words(text) > limit ? { over: words(text) - limit, note: `Over the ${limit}-word limit by ${words(text) - limit}. Cut the scene, keep the action and the result.` } : { over: 0, note: `${words(text)} of ${limit} words.` };

function aboutYou(cvText, kind) {
  const ex = exportCv(cvText); const uni = ex.sections.find(s => s.title === 'Education')?.entries[0];
  const cv = parseCv(cvText); const best = pickProof(cv, 'route:' + kind) || cv.lines.find(l => ['internship', 'experience', 'positions'].includes(l.section));
  const gb = (uni?.bullets || []).find(b => /\b(first|2[:.]1|2[:.]2|predicted|expected|%)/i.test(b));
  const grade = (gb && gb.split(/\s+/).length <= 6 && !/modules?:/i.test(gb) ? gb : null) || (String(cvText).match(/\b(predicted|expected)\s+(a\s+)?(first|2[:.]1|2[:.]2)\b/i) || [])[0];
  if (uni && uni.title) { const d = uni.title.match(/^(BSc|BA|MSc|MA|BEng|MEng|LLB|MPhil|MMath|MSci|BCom|MBA)\s*(\(Hons\))?\s+[A-Z][A-Za-z&]*(?:\s+(?:and|&)\s+[A-Z][A-Za-z]*)?/); if (d) uni.title = d[0]; }
  const g = grade ? grade.replace(/^predicted grade:\s*/i, 'predicted ').replace(/^expected grade:\s*/i, 'expected ').replace(/^grade:\s*/i, '') : '';
  if (uni) { uni.org = stripPlace(uni.org); if (uni.title && stripPlace(uni.title) !== uni.title && !/\b(BSc|BA|MSc|MA|BEng|MEng|LLB)\b/.test(uni.title)) uni.title = null;
    if (!uni.title) { const d = String(cvText).match(/\b(BSc|BA|MSc|MA|BEng|MEng|LLB|MPhil|MMath|MSci|BCom)\s*(\(Hons\))?\s+[A-Z][A-Za-z&]*(?:\s+(?:and|&)\s+[A-Z][A-Za-z]*)?/); if (d) uni.title = d[0]; } }
  const subject = uni?.title ? uni.title.replace(/^(BSc|BA|MSc|MA|BEng|MEng|LLB|MPhil|MMath|MSci|BCom)\s*(\(Hons\))?\s+/, '') : null;   // say it as people do: "Accounting and Finance"
  const s1 = uni ? `I’m studying ${subject || '[your degree]'} at ${/^university of/i.test(uni.org) ? 'the ' : ''}${uni.org}${g ? `, ${/^[A-Z][a-z]/.test(g) && !/^(First|Upper|Lower)/.test(g) ? g.charAt(0).toLowerCase() + g.slice(1) : g}` : ''}.` : '[Your degree and university.]';
  const s2 = best ? proofSentence(best).sentence : '[The most relevant thing you’ve done, with a number.]';
  // 15 Dec (Gemini): a bare "[one reason in your own words]" reads like a prompt leaking through. Give a concrete nudge.
  const NUDGE = { markets: 'something in the markets you’ve followed this year, and why it hooked you', ib: 'a deal you’ve read about and what made it interesting', am: 'a company or fund you follow, and the view you hold on it', big4: 'what you enjoyed about the audit or client work you’ve done', consulting: 'a problem you helped solve and what you liked about it' };
  const s3 = `Now I’m applying for ${ROUTE_NAME[kind]} because [${NUDGE[kind] || 'one real reason: something you’ve done or followed that hooked you'}].`;   // "That's why" didn't follow from an audit example
  return { text: [s1, s2, s3].join(' '), builtFromCv: !!(uni && best), gaps: (s1 + s2 + s3).match(/\[[^\]]+\]/g) || [] };
}

export function applicationSet(cvText = '', { route = '', firm = '' } = {}) {
  cvText = cleanCvForAnswers(cvText);
  const kind = routeKind(route) || 'unsure'; const hasCv = !!String(cvText).trim();
  const f0 = String(firm || '').trim(); const fk = FIRM_KEY[f0.toLowerCase()] || (FIRM_NAME[f0.toLowerCase()] ? f0.toLowerCase() : null);
  const f = (fk && FIRM_NAME[fk]) || f0;
  const reported = APPLICATION_QUESTIONS.filter(q => f && q.firm.toLowerCase() === f.toLowerCase() && q.stage === 'form');
  const themes = [...new Set([...reported.map(q => q.theme), 'whyFirm', 'whyDivision', 'aboutYou', 'teamwork', 'leadership', 'challenge', 'commercial'])];
  const used = new Set(); const cv0 = parseCv(cvText);   // 15 Dec: each answer uses a different CV line where it can
  const qs = themes.map(theme => {
    const r = reported.find(q => q.theme === theme);
    const realQ = r && /\?\s*$/.test(r.text);
    const text = realQ ? r.text : theme === 'whyFirm' ? `Why ${f || 'this firm'}?` : theme === 'whyDivision' ? `Why ${ROUTE_NAME[kind]}?` : QUESTION_THEMES[theme];
    const base = { theme, question: text, wordLimit: r?.wordLimit ?? null, source: r ? { confidence: r.confidence, url: r.source, note: realQ ? null : r.text } : { confidence: 'standard', url: null } };
    let draft = null, mark = null, plan = null;
    if (!hasCv) plan = PLAN[theme] || ['Set the scene.', 'What you did yourself.', 'The result, with a number.', 'Why it matters for this job.'];
    else if (theme === 'whyFirm') {
      if (fk && WHY_FIRM_SCRIPT[fk] && WHY_FIRM_SCRIPT[fk].approved !== false) { /* drafts stay a [gap] until Kayyor approves the firm line */ let w = buildWhyFirm(cvText, fk, { exclude: used }); if (w.unavailable) w = buildWhyFirm(cvText, fk); if (!w.unavailable) { if (w.proofLine) used.add(w.proofLine); mark = gradeWhyFirm(w.answer, fk, cvText);
        draft = { text: w.answer, builtFromCv: true, gaps: (w.answer.match(/\[[^\]]+\]/g) || []),
          toAdd: (mark.checks || []).filter(c => c.got < c.max && c.id !== 'proof').map(c => c.id === 'own_research' ? `One thing you found out about ${f} yourself: someone you spoke to, an event, or a deal they worked on.` : c.id === 'answers_angle' ? `Say why ${f} over a US bank: the international side, not just the UK.` : c.label),
          note: 'This is built from your CV and our checked facts. The marks it can’t get are the ones only you can add.' }; } }
      // 15 Dec (wrapper audit): the fallback used to paste the whole "why this route" answer under a gap, so "Why Goldman
      // Sachs?" and "Why asset management?" read word for word the same. Now: the firm gap, ONE proof line, and a fit gap.
      if (!draft) { const pr = pickProof(cv0, 'route:' + kind, used) || pickProof(cv0, 'route:' + kind);
        const firmGap = `[One specific thing about ${f || 'the firm'} you’ve looked into: a deal, a business, or someone you spoke to.]`;
        const fitGap = `[Why that makes ${f || 'this firm'} the right place for you, not just a good firm.]`;
        if (pr) { used.add(pr.text); draft = { text: `${firmGap} ${proofSentence(pr).sentence} ${fitGap}`, builtFromCv: true, gaps: [firmGap, fitGap], note: `We don’t have checked facts about ${f || 'this firm'} yet, so the firm part is yours to fill. Generic praise (“great reputation”) is marked down.` }; } }
    } else if (theme === 'whyDivision') { let wr = buildWhyRoute(cvText, kind, { exclude: used }); if (wr.unavailable) wr = buildWhyRoute(cvText, kind); if (!wr.unavailable) { if (wr.proofLine) used.add(wr.proofLine); draft = { text: wr.answer, builtFromCv: true, gaps: [] }; } }
    else if (theme === 'aboutYou') draft = aboutYou(cvText, kind);
    else if (['teamwork', 'leadership', 'challenge'].includes(theme)) {
      const comp = theme === 'challenge' ? 'drive' : theme;
      const best = exampleOptions(cvText, comp).find(o => o.fits !== 'a stretch')?.text || null;   // the line that suits this question
      // 9 Dec (member walkthrough): a setback answer was built from "hit store targets", which isn't a setback. Only build a
      // challenge draft from a line that actually has a problem in it; otherwise give the plan, not a draft that misses the point.
      const SETBACK = /\b(despite|problem|issue|fell|missed|lost|short[- ]staffed|failed|setback|difficult|challenge|behind|late|broke|complain\w*|mistake|error|rejected|dropped|declin\w+|struggl\w+|under pressure|went wrong)\b/i;
      if (theme === 'challenge' && !(best && SETBACK.test(best))) { plan = ['What went wrong: one sentence, where and when.', 'What you did next, in the first person.', 'What changed, with a number if you can.', 'What you’d do differently now, and why that matters in this job.'];
        return { ...base, really: intentFor(theme), how: howToAnswer(theme), draft: null, plan, fit: null, mark: null, tip: null }; }
      // 18 Dec: use the same CV line as the Competency answers page (one leadership story everywhere), unless it's already used here
      const setItem = (competencySet(cvText, route).items || []).find(i => i.id === comp && i.line && !used.has(i.line));
      let a = setItem && theme !== 'challenge' ? buildCompetencyAnswer(cvText, route, { competency: comp, useLine: setItem.line }) : buildCompetencyAnswer(cvText, route, { competency: comp, useLine: best });
      if (a.unavailable) a = buildCompetencyAnswer(cvText, route, { competency: comp }); if (a.proofLine) used.add(a.proofLine);
      if (!a.unavailable && a.competency === comp) draft = { text: a.answer, builtFromCv: true, gaps: a.answer.match(/\[[^\]]+\]/g) || [], note: theme === 'challenge' ? 'Built from your strongest “drive” line. Add the setback: what went wrong, and what you did.' : null,
        toAdd: markAnswer(a.answer, comp).rows.filter(x => !x.score).map(x => x.fix) };
      else plan = ['Set the scene: where, when, what was at stake.', 'What you did yourself, in the first person.', 'The result, with a number.', '+ Why that matters in this job.'];
    } else plan = PLAN[theme] || null;
    return { ...base, really: intentFor(theme), how: howToAnswer(theme), draft, plan, fit: draft ? fit(draft.text, base.wordLimit) : null, mark: mark ? { score: mark.score ?? null, checks: mark.checks || mark.rows || null } : null,
      tip: theme === 'whyFirm' ? tipFor('rewrite') : null };
  });
  return { firm: f || null, route: kind, questions: qs,
    note: 'Questions marked “reported” come from candidate reports and guides, not the firm’s live form. Check the wording on the real form before you submit.',
    consistency: 'Every draft is built from the same CV, so your form, CV and interview tell one story.' };
}
// Mark the student's own final answer: competency themes use the 10-point matrix; whyFirm uses the why-firm grader.
export function markApplicationAnswer(answer, theme, { firm = '', cvText = '' } = {}) {
  const fk = FIRM_KEY[String(firm).toLowerCase()];
  if (theme === 'whyFirm' && fk) return gradeWhyFirm(answer, fk, cvText);
  const comp = theme === 'challenge' ? 'drive' : MATRICES[theme] ? theme : null;
  return comp ? markAnswer(answer, comp) : { score: null, note: 'No marking for this question type yet.' };
}
