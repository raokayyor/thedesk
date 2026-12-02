// The Desk: "Questions from your CV" (Dec 2026). Free shows ONE; members get the rest.
// Deterministic. The question is an approved template + the student's OWN line, quoted. Every highlighted point is
// taken from their CV or is a fixed, approved tip. Nothing about them is invented. [RAO] approve templates + tips.
import { parseCv, roleLabel, routeKind, competencyCheck } from './cv-fault-framework.mjs';
import { WHY_ROUTE_SCRIPT, SKILL_FROM_LINE, themeOf, pickProof, atPhrase } from './why-firm-answer.mjs';

// Follow-ups an interviewer uses on a CV line, by what the line is about. [RAO]
const FOLLOW = {
  number: n => `Walk me through how you got to ${n}.`,
  result: () => 'What did you do yourself that made that happen?',
  markets: () => 'What view did you take, and how did it turn out?',
  data: () => 'What did you find, and what changed because of it?',
  clients: () => 'What did the client need, and what did you personally do for them?',
  lead: () => 'What would have gone wrong if you had not been there?',
  general: () => 'What exactly did you do, and what difference did it make?',
};
const MONEY = /£\d[\d,.]*(k|m)?|\d[\d,.]*%/i;
const NUM = /\d[\d,.]*\+?(?:\s(?:clients?|people|members|residents|transactions|students|customers|followers|attendees|events?))?/gi;
// The number they'll be pushed on: money or % first, else the biggest count on the line (not "a team of 5").
// Numbers that are names or time spans aren't achievements: FTSE 250, S&P 500, Year 12, 15 years, 3 months.
const NOT_ACHIEVEMENT = (n, t) => { const h = n.split(' ')[0].replace(/[+.]/g, '\\$&');
  return new RegExp('(FTSE|S&P|Stoxx|Euro ?Stoxx|Russell|Nikkei|DAX|CAC|Year|Grade|Level|GCSE|Top) ?' + h + '\\b', 'i').test(t)
    || new RegExp('\\b' + h + ' ?(years?|months?|weeks?|days?|hours?|minutes?)\\b', 'i').test(t) || /^(19|20)\d\d$/.test(n.split(' ')[0])
    || new RegExp('(panel|audience|group|team|squad|class|board) of ' + h + '\\b', 'i').test(t)
    || new RegExp('(\\d+(st|nd|rd|th)|first|second|third|top) (out )?of ' + h + '\\b', 'i').test(t)
    || new RegExp('\\b' + h + '(st|nd|rd|th)\\b', 'i').test(t)
    || new RegExp('\\b' + h + '-(page|minute|hour|day|week|month|year|slide|point|person)', 'i').test(t); };
const keyNumber = t => (t.match(MONEY) || [null])[0] || ((t.match(NUM) || []).filter(n => !NOT_ACHIEVEMENT(n, t)).filter(n => !new RegExp('(team|squad|group) of ' + n.split(' ')[0].replace(/[+.]/g, '\\$&')).test(t))
  .sort((a, b) => parseFloat(b.replace(/,/g, '')) - parseFloat(a.replace(/,/g, '')))[0] || null);
const RESULT = /\b(which|so that|so the|leading to|led to|resulting in|saving|saved|raising|raised|cut|reduced|increased|grew|won|ranked|flagged|adopted|selected|narrowed|of whom|used by|used in|reached|invited to|returned|fast-tracked|finished \d)\b.*$/i;
const PROBEABLE = l => ['internship', 'experience', 'positions'].includes(l.section)
  && !/^(shadowed|observed|attended|member|participant|attendee)\b/i.test(l.text) && !/\bmember$/i.test(l.text) && l.text.split(/\s+/).length >= 4;
// Interviewers go for the line with a number first (they will test it), then the most relevant role.
const rank = l => (/\d/.test(l.text) ? 3 : 0) + (l.section === 'internship' ? 1.5 : l.section === 'experience' ? 1 : 0.5) + Math.min(l.text.split(/\s+/).length, 20) / 40;

export function cvQuestion(cvText, route) {
  const kind = ['ib', 'markets', 'am', 'big4', 'consulting'].includes(route) ? route : routeKind(route);
  const rs = WHY_ROUTE_SCRIPT['route:' + kind];
  const cv = parseCv(cvText);
  const pool = cv.lines.filter(PROBEABLE).sort((a, b) => rank(b) - rank(a));
  // SAME line the "Why {route}?" answer uses as its proof (same picker), so the two stories agree.
  const l = (rs && pickProof(cv, 'route:' + kind)) || pool[0]; if (!l) return { unavailable: true, reason: 'no experience line to ask about' };
  const line = l.text.replace(/\.$/, '').trim();
  const { employer, at, title } = atPhrase(l);
  const num = keyNumber(line);
  const theme = themeOf(line);
  const res = line.match(RESULT);
  const numHead = num ? num.trim().split(' ')[0] : null;
  const ask = res && numHead ? `Talk me through the ${numHead}. What did you do yourself that made the difference?`
    : res ? FOLLOW.result() : (num && MONEY.test(num)) ? FOLLOW.number(num.trim())
    : theme === 'clients' && /\bcustomers?\b/i.test(line) ? 'What did the customer need, and what did you personally do for them?' : FOLLOW[theme]();
  const question = `${at ? at.replace(/, $/, ', your') : title ? `Under “${title}”, your` : 'Your'} CV says: “${line}.” ${ask}`;
  const followUp = rs ? `And how does that help you in ${rs.label}?` : null;

  const points = [];
  points.push(num
    ? { label: 'Your number', text: num.trim(), from: 'cv', tip: 'Know exactly how you counted it. They will push on it.' }
    : { label: 'Your number', text: null, from: 'gap', tip: 'This line has no number. Have one ready: how many, how much, how often.' });
  points.push(res
    ? { label: 'Your result', text: res[0], from: 'cv', tip: 'Lead with this. It is what they remember.' }
    : { label: 'Your result', text: null, from: 'gap', tip: 'This line does not say what happened next. That is the first follow-up you will get.' });
  points.push({ label: 'Say "I", not "we"', text: line, from: 'cv', tip: 'Say what you did yourself, not what the team did.' });
  const back = competencyCheck(cvText).rows.find(r => r.status === 'shown' && r.evidence && !line.includes(r.evidence.replace(/\.$/, '')));
  if (back) points.push({ label: `Back it up (${back.label.toLowerCase()})`, text: back.evidence, from: 'cv', tip: 'Bring in a second example from your CV if they ask for more.' });
  const skill = (SKILL_FROM_LINE.find(([rx]) => rx.test(line)) || [])[1];
  if (rs && skill) points.push({ label: `Link it to ${rs.label}`, text: rs.bring.replace('{skill}', skill), from: 'approved', tip: 'Finish by joining it to the job.' });

  const more = pool.filter(x => x !== l).length;
  // The CV excerpt the interviewer is looking at: this role's lines, with the asked-about line marked.
  const context = { role: l.role ? roleLabel(l.role).replace(' · ', ', ') : null,
    lines: cv.lines.filter(x => x.role === l.role && ['internship', 'experience', 'positions'].includes(x.section)).slice(0, 4).map(x => ({ text: x.text, hit: x === l })) };
  // Chips: the facts from their line to have ready (only text that is on their CV).
  // A number always travels with what it counts: "120 potential buyers", not "120".
  const withNoun = n => { if (!n) return null; const h = n.trim().split(' ')[0]; const i = line.indexOf(h); if (i < 0) return n.trim();
    const after = line.slice(i + h.length).split(/[,;.]| and | which | that | to | for | from | across | used | sent | read | invited | was | were /)[0].trim().split(/\s+/).slice(0, 3).join(' ');
    return (h + (after ? ' ' + after : '')).trim(); };
  const numChip = withNoun(num);
  const chips = [numChip && !(res && res[0].includes(numChip)) && numChip, res && res[0]].filter(Boolean);
  const gaps = [!num && 'A number. They\'ll ask “how many?” and you\'ll be guessing on the spot.', !res && 'A result. “So what changed?” comes next, and the line doesn\'t say.'].filter(Boolean);
  // Two follow-ups, like a real interview: the first digs at the gap in THEIR line, the second links it to the job. [RAO]
  const askIsNumber = /^Walk me through how you got to/.test(ask);
  const probe = askIsNumber ? 'What did you do differently from everyone else to get there?' : numChip && res ? 'How do you know it was your work that made the difference, not the team\'s?'
    : numChip ? `How did you get to ${num.trim()}, and what happened because of it?`
    : res ? 'If I asked for the numbers behind that, what would you tell me?'
    : 'How would you know if you had done it well?';
  const followUps = [probe, followUp].filter(Boolean);
  // The answer plan: built from their line, shown BLURRED in the free result (members get it). [RAO]
  const skillTxt = (SKILL_FROM_LINE.find(([rx]) => rx.test(line)) || [])[1];
  const plan = [
    { step: 'Set the scene', text: `${employer ? `At ${employer}` : 'In that role'}, what the task was and why it mattered.` },
    { step: 'What you did yourself', text: `“${line}”: say it in the first person, with your own decisions.` },
    { step: 'The result', text: res ? `Lead with “${res[0]}”.` : 'Give one number: how many, how much or how often, and what changed.' },
    { step: 'Link it to the job', text: rs ? (skillTxt ? rs.bring.replace('{skill}', skillTxt) : `Say why that matters in ${rs.label}.`) : 'Say why that matters for the role.' },
  ];
  return { proofLine: l.text, question, ask, followUps, plan, context, chips, gaps, followUp, line, employer, theme, points, locked: { count: more, label: more > 0 ? `${more} more question${more === 1 ? '' : 's'} from your CV` : `More ${rs ? rs.label + ' ' : ''}questions` } };
}
