// The Desk: "Ask the team a question" on What's next (4 Dec, Kayyor: "needs to be a bit better").
// A blank box is hard, so we offer 3 one-tap questions built from THEIR result (weakest line, missing competency,
// experience gap / grade), in the student's voice, plus "Ask my own". Deterministic; never more than 3.
import { runFramework, competencyCheck, experienceCheck, academicsCheck, routeKind } from './cv-fault-framework.mjs';
const ROUTE = { ib: 'investment banking', markets: 'markets', am: 'asset management', big4: 'the Big Four', consulting: 'consulting', unsure: 'finance' };
const short = (t, n = 6) => { const w = String(t).replace(/[.;]+$/, '').split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '…' : w.join(' '); };
export function suggestedQuestions(cvText = '', { route = '' } = {}) {
  const kind = routeKind(route) || 'unsure'; const r = ROUTE[kind] || 'finance'; const out = [];
  if (!String(cvText).trim()) return [`What should a first CV for ${r} include?`, 'How do I get finance experience before applications close?', 'Which firms should I apply to first?'];
  const fw = runFramework(cvText, { route }); const worst = (fw.flaggedLines || []).find(l => l.tier === 'hurting') || (fw.flaggedLines || [])[0];
  if (worst) { const where = worst.label ? worst.label.split(' · ').pop() : worst.role ? String(worst.role).split(/\s+·\s+|,\s+|\s+[—–]\s+/)[0] : ''; const notJob = /\b(virtual|insight|spring|programme|program|society|club|team|course|experience|competition|challenge)\b/i.test(where);
    out.push(where && where.split(/\s+/).length <= 4 ? `Is my ${where}${notJob ? '' : ' job'} worth keeping on my CV for ${r}?` : `How do I make “${short(worst.text)}” work on my CV?`); }
  const miss = competencyCheck(cvText).rows.find(x => x.status === 'missing'); const EX = { leadership: 'a leadership example', teamwork: 'a teamwork example', communication: 'a communication example', commercial: 'an example of commercial awareness', analytical: 'an analytical example', drive: 'an example of drive and resilience' };
  if (miss) out.push(`I don’t have ${EX[miss.id] || 'an example for ' + miss.label.toLowerCase()}. What could I use?`);
  const exp = experienceCheck(cvText, { route }); const acad = academicsCheck(cvText, { route });
  if (/2[:.]2|third/i.test(acad.grade || '')) out.push(`Can I still get into ${r} with a ${acad.grade}?`);
  else if (!(exp.points >= 12)) out.push('How do I get finance experience before applications close?');
  out.push(`Which firms should I apply to first for ${r}?`);
  return [...new Set(out)].slice(0, 3);
}

// 4 Dec (Kayyor: "it's ripe for a sell"): each suggested question maps to the paid tool that answers it TODAY.
// The free question still gets a real answer; the offer sits next to it, never in front of it.
export const OFFER = {
  cvLine:     { plan: 'member', price: '£89',  line: 'Or fix it now: members rewrite this exact line in the CV review.', cta: 'See membership', href: '/signup.html?plan=member' },
  competency: { plan: 'member', price: '£89',  line: 'Or build it now: members turn their own example into a STAR+ answer in the interview tool.', cta: 'See membership', href: '/signup.html?plan=member' },
  experience: { plan: 'member-plus', price: '£349', line: 'Rather talk it through? Two 1:1 calls with someone who’s done the job.', cta: 'See Member + 1:1', href: '/signup.html?plan=member-plus' },
  grade:      { plan: 'member-plus', price: '£349', line: 'Rather talk it through? Two 1:1 calls with someone who’s done the job.', cta: 'See Member + 1:1', href: '/signup.html?plan=member-plus' },
  firms:      { plan: 'member', price: '£89',  line: 'Or see them now: members get the full deadlines tracker, with every programme’s dates.', cta: 'See membership', href: '/signup.html?plan=member' },
  general:    { plan: 'member-plus', price: '£349', line: 'Rather talk it through? Two 1:1 calls with someone who’s done the job.', cta: 'See Member + 1:1', href: '/signup.html?plan=member-plus' },
};
export function askTeam(cvText = '', { route = '' } = {}) {
  const qs = suggestedQuestions(cvText, { route });
  const kindOf = q => /worth keeping|work on my CV/.test(q) ? 'cvLine' : /example\. What could I use/.test(q) ? 'competency' : /finance experience/.test(q) ? 'experience' : /still get into/.test(q) ? 'grade' : /firms should I apply/.test(q) ? 'firms' : 'general';
  return { heading: 'Ask us about your CV.', kicker: 'CAN’T MAKE FRIDAY?', sub: 'Pick one, or ask your own.',
    by: 'Answered by Kayyor and the team', byLine: 'People who’ve done the job, not recruiters',
    questions: qs.map(text => ({ text, kind: kindOf(text), offer: OFFER[kindOf(text)] })), ownOffer: OFFER.general,
    foot: 'We reply by email. The best questions get answered live on Friday too.' };
}
