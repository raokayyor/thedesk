// The Desk · community, pure helpers (no database), so they can be unit-tested.
// Design rules:
//  - Effort is public, scores never are. Leaderboards count practice, not readiness scores or feedback marks.
//  - Almost nothing students write is shown to other students. The feed is generated from what they did
//    ("practised 5 Barclays first-round questions"). The only student-written text others see is
//    (a) interview report questions and tips, which staff approve first, and (b) peer-mock feedback,
//    which only the partner sees.
//  - Aggregates about firms ("4 students reported HSBC first rounds") only show at MIN_COUNT or more.
import { firmInfo, buildQuestions, buildGuide, withFirm, FOLLOW_POOL, COMPETENCY_LOOKFOR, MOTIVATION_LOOKFOR, MODES } from '../interview-practice-core.mjs';

export const MIN_COUNT = 2;            // reporters needed before a reported question goes live
export const AGG_MIN = 3;              // smallest count shown in firm-level aggregates
export const VISIBILITY = ['club', 'all', 'none'];
export const STAGES = ['Online test', 'Video interview', 'Phone screen', 'First round', 'Assessment centre / superday', 'Partner / final interview'];
export const STAGE_MODE = { 'Video interview': 'video', 'Phone screen': 'first', 'First round': 'first', 'Assessment centre / superday': 'superday', 'Partner / final interview': 'partner' };
export const MODE_STAGES = { video: ['Video interview'], first: ['First round', 'Phone screen'], superday: ['Assessment centre / superday'], partner: ['Partner / final interview', 'Assessment centre / superday'] };
export const OUTCOMES = ['Still waiting', 'Moved to the next stage', 'Offer', 'Rejected', 'Prefer not to say'];
export const HEARD_BACK = ['Moved to the next stage', 'Offer', 'Rejected'];
export const PROGRAMME_TYPES = ['Spring week', 'Summer internship', 'Off-cycle internship', 'Graduate', 'Placement'];
export const REPORT_QTYPES = ['opening', 'motivation', 'values', 'cv', 'competency', 'technical', 'commercial', 'closing'];
export const FLAG_REASONS = ['Harassment or bullying', 'Inappropriate or sexual', 'Spam or scam', 'Shares personal details', 'Test answers or confidential content', 'Under 18', 'Something else'];
export const POINTS = { interview: 1, drill: 1, answer: 2, peer: 3, report: 2 };
export const PEER_RUBRIC = [
  { key: 'structure', label: 'Structure', hint: 'Easy to follow, with a clear start and finish' },
  { key: 'evidence', label: 'Evidence', hint: 'Real examples, with what they did and what happened' },
  { key: 'delivery', label: 'Delivery', hint: 'Confident, clear, not rushed or hedged' },
  { key: 'pushback', label: 'Handling push-back', hint: 'Held their ground on follow-ups with reasons' }
];
// Video-call links students can put in a peer mock. Anything else is refused (no phishing links between strangers).
export const CALL_HOSTS = ['meet.google.com', 'teams.microsoft.com', 'teams.live.com', 'zoom.us', 'whereby.com'];

const clean = s => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
const DAY = 86400000;
export const ukDay = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

// ---------- Names ----------
const BAD = /\b(fuck|shit|cunt|bitch|wank|twat|dick|cock|pussy|slut|whore|nigg|fag|retard|rape|nazi|hitler|porn|sex)/i;
// "Amelia Jones" → "Amelia J." Only a first name and an initial ever appear to other students.
export function displayName(first, last) {
  const f = clean(first).replace(/[^A-Za-zÀ-ÖØ-öø-ÿ'’ -]/g, '').trim().slice(0, 20);
  const l = clean(last).replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, '').slice(0, 1).toUpperCase();
  if (f.length < 2 || BAD.test(f)) return null;
  const nice = f.split(/([ '’-])/).map(p => p.length > 1 ? p[0].toUpperCase() + p.slice(1).toLowerCase() : p).join('');
  return l ? `${nice} ${l}.` : nice;
}
export function cleanUniversity(u) {
  const s = clean(u).replace(/[^A-Za-z0-9À-ÖØ-öø-ÿ&'’(),. -]/g, '').slice(0, 80);
  return s.length >= 3 && !BAD.test(s) && !/https?:|www\.|@/i.test(s) ? s : '';
}
export const slug = s => clean(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
export const cleanJoinCode = s => clean(s).toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);

// ---------- Text that will be shown to others ----------
// Strips contact details and links. Returns '' if what's left is too short.
export function scrubText(s, max) {
  return clean(s)
    .replace(/https?:\/\/\S+|www\.\S+/gi, '[link removed]')
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email removed]')
    .replace(/(?:\+?44\s?|0)(?:\d[\s-]?){9,10}\b/g, '[number removed]')
    .replace(/@[A-Za-z0-9_.]{3,}/g, '[handle removed]')
    .slice(0, max);
}
export function validCallUrl(u) {
  const s = clean(u); if (!s) return '';
  let url; try { url = new URL(s); } catch (e) { return null; }
  if (url.protocol !== 'https:' || url.username || url.password) return null;
  const h = url.hostname.toLowerCase();
  return CALL_HOSTS.some(ok => h === ok || h.endsWith('.' + ok)) ? url.href.slice(0, 300) : null;
}

// ---------- Interview reports ----------
export function guessType(text) {
  const t = String(text).toLowerCase();
  if (/walk me through (your|you)|tell me about yourself|introduce yourself/.test(t)) return 'opening';
  if (/\bvalues\b|principles|our culture|company culture/.test(t)) return 'values';
  if (/why (this|our|us|the) (firm|bank|division|role|team)|why (do you want|are you applying|investment banking|markets|audit|tax)|why us\b/.test(t)) return 'motivation';
  if (/value a company|dcf|ebitda|wacc|enterprise value|equity value|bond|yield|duration|option|accounting|balance sheet|cash flow statement|three statements|depreciation|p\/e|multiple/.test(t)) return 'technical';
  if (/market|news|deal|interest rate|inflation|bank of england|economy|recent|follow|pitch (me )?a stock|trend/.test(t)) return 'commercial';
  if (/your (cv|internship|placement|experience|degree)|on your cv|you mentioned/.test(t)) return 'cv';
  if (/why should we|questions for (me|us)|anything else/.test(t)) return 'closing';
  return 'competency';
}
const monthOk = (m, now) => { if (!/^\d{4}-\d{2}$/.test(m || '')) return false; const d = new Date(m + '-01T00:00:00Z'); const diff = (now - d) / DAY; return diff > -32 && diff < 400; };
// Validates a report from the form. Returns { report } or { error }.
export function validateReport(body, now = new Date()) {
  body = body || {};
  const f = firmInfo(body.firm);
  if (!f || f.name.length < 2) return { error: 'Choose the firm.' };
  const stage = STAGES.includes(body.stage) ? body.stage : null; if (!stage) return { error: 'Choose the stage.' };
  const month = monthOk(body.month, now) ? body.month : null; if (!month) return { error: 'Choose the month it happened (in the last year).' };
  const programme = PROGRAMME_TYPES.includes(body.programme) ? body.programme : '';
  const division = clean(body.division).slice(0, 60);
  const outcome = OUTCOMES.includes(body.outcome) ? body.outcome : 'Prefer not to say';
  const difficulty = Math.max(1, Math.min(5, Math.round(Number(body.difficulty) || 3)));
  const raw = Array.isArray(body.questions) ? body.questions : [];
  const seen = new Set();
  const questions = raw.slice(0, 8).map(q => scrubText(typeof q === 'string' ? q : q && q.text, 300)).filter(t => t.length >= 10 && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase())).map(text => ({ text, type: guessType(text) }));
  if (stage === 'Online test') { if (questions.length) return { error: 'Please don’t share online test questions. Tell us about the format in the tip instead.' }; }
  else if (!questions.length) return { error: 'Add at least one question you were asked.' };
  const tip = scrubText(body.tip, 400);
  if (stage === 'Online test' && tip.length < 10) return { error: 'Add a short tip about the format (no actual test questions).' };
  if (body.confirm !== true) return { error: 'Please confirm the report is your own and doesn’t include test answers or anything you agreed to keep confidential.' };
  return { report: { firm: f.name, division, programme, stage, month, outcome, difficulty, questions, tip } };
}

// Words that carry the meaning of a question, for matching reports of the same question.
const STOP = new Set('a an the and or but of to in on at for with about from by as is are was were be been being do does did you your yours me my i we our us they their them it its this that these those what which who whom why how when where would could should can will tell walk through give time example one some any have has had there here than then so if not no just really very more most also into over under out up down'.split(' '));
const stem = w => w.replace(/(ings?|ed|es|s)$/,'');
export function tokens(text) { return [...new Set((String(text).toLowerCase().match(/[a-z0-9£%]+/g) || []).filter(w => !STOP.has(w) && w.length > 1).map(stem))]; }
export function similarity(a, b) {
  const A = new Set(tokens(a)), B = new Set(tokens(b)); if (!A.size || !B.size) return 0;
  let n = 0; for (const x of A) if (B.has(x)) n++;
  return n / (A.size + B.size - n);
}
// Groups approved questions about one firm into clusters of the same question.
// rows: [{ reportId, accountId, firm, stage, month, text, type, verified }] — text is the staff-approved wording.
// A cluster is live once MIN_COUNT different students reported it, or staff marked one report verified.
export function clusterQuestions(rows, threshold = 0.5) {
  const byFirm = {};
  for (const r of rows) (byFirm[r.firm] ||= []).push(r);
  const out = [];
  for (const [firm, list] of Object.entries(byFirm)) {
    const clusters = [];
    for (const r of list.slice().sort((a, b) => String(a.month).localeCompare(String(b.month)))) {
      let best = null, bestS = 0;
      for (const c of clusters) { const s = similarity(c.text, r.text); if (s > bestS) { bestS = s; best = c; } }
      if (best && bestS >= threshold) { best.items.push(r); }
      else clusters.push({ firm, text: r.text, type: r.type, items: [r] });
    }
    for (const c of clusters) {
      const reporters = new Set(c.items.map(i => i.accountId)).size;
      const stages = [...new Set(c.items.map(i => i.stage))];
      const lastMonth = c.items.map(i => i.month).sort().pop();
      // The wording shown is the one most reports used (ties: the most recent).
      const counts = {}; c.items.forEach(i => { counts[i.text] = (counts[i.text] || 0) + 1; });
      const text = Object.entries(counts).sort((a, b) => b[1] - a[1] || 0)[0][0];
      out.push({ firm, text, type: c.items.find(i => i.text === text).type, reporters, reports: c.items.length, stages, lastMonth, live: reporters >= MIN_COUNT || c.items.some(i => i.verified) });
    }
  }
  return out.sort((a, b) => b.reporters - a.reporters || String(b.lastMonth).localeCompare(String(a.lastMonth)));
}
// Live reported questions that fit an interview format.
export function reportedForMode(clusters, firm, mode) {
  const f = firmInfo(firm); if (!f) return [];
  const want = MODE_STAGES[mode] || [];
  return clusters.filter(c => c.live && c.firm === f.name && c.type !== 'opening' && (!want.length || c.stages.some(s => want.includes(s)) || mode === 'first'));
}
const LOOKFOR = { motivation: MOTIVATION_LOOKFOR, values: ['One value, not all of them', 'A real example where you acted on it', 'What you did and what happened', 'Why it matters in this job'], cv: ['Be precise about what you did', 'Explain your method', 'Give the result', 'Be ready to defend it'], technical: ['Give the answer first', 'Then the reasoning in one or two steps', 'No waffle'], commercial: COMPETENCY_LOOKFOR['Commercial awareness'], closing: ['Three reasons, not ten', 'Each backed by something real', 'Under a minute'], competency: ['A specific situation', 'What YOU did', 'A result you can stand behind', 'What you learned'], opening: ['In time order', 'Ends on why you are here'] };
export const reportedLabel = (c, firm) => `Reported by ${c.reporters} student${c.reporters === 1 ? '' : 's'} at ${firm} this season`;
// Swaps one reported question into a generated set (never the opener or the "why us" question). Pure.
export function mergeReported(questions, reported, firm, ctx) {
  if (!reported.length || !questions.length) return questions;
  const have = new Set(questions.map(q => q.text.toLowerCase()));
  const pick = reported.find(r => !have.has(r.text.toLowerCase()) && !questions.some(q => similarity(q.text, r.text) >= 0.5));
  if (!pick) return questions.map(q => { const m = reported.find(r => similarity(q.text, r.text) >= 0.5); return m ? Object.assign({}, q, { reported: { count: m.reporters, label: reportedLabel(m, firm) } }) : q; });
  const order = ['commercial', 'competency', 'technical', 'values', 'closing', 'cv'];
  let idx = -1;
  for (const t of order) { idx = questions.findIndex((q, i) => i > 0 && q.type === t); if (idx > 0) break; }
  if (idx < 1) idx = questions.length - 1;
  const old = questions[idx];
  const q = { id: old.id, type: pick.type, text: pick.text, why: `Students reported being asked this at ${firm} (${pick.stages.join(', ').toLowerCase()}) this season.`, lookFor: (LOOKFOR[pick.type] || LOOKFOR.competency).slice(0, 4), evidence: '', modelAnswer: '', prepSec: old.prepSec, answerSec: old.answerSec, guide: null, reported: { count: pick.reporters, label: reportedLabel(pick, firm) } };
  try { q.guide = buildGuide(q, ctx || { firm }); } catch (e) { q.guide = old.guide || null; }
  return questions.map((x, i) => i === idx ? q : x);
}

// ---------- Streaks, points, leaderboards ----------
// days: array of 'YYYY-MM-DD' (UK days) with any practice. Today not done yet doesn't break the streak.
export function streakFrom(days, today = ukDay()) {
  const set = new Set(days);
  const d = new Date(today + 'T12:00:00Z');
  if (!set.has(today)) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0; while (set.has(d.toISOString().slice(0, 10))) { n++; d.setUTCDate(d.getUTCDate() - 1); }
  let best = 0, run = 0, prev = null;
  for (const x of [...set].sort()) { run = prev && (new Date(x) - new Date(prev)) === DAY ? run + 1 : 1; best = Math.max(best, run); prev = x; }
  return { current: n, best, doneToday: set.has(today) };
}
export const pointsOf = (kind, n) => (POINTS[kind] || 0) * Math.max(1, Math.min(50, Number(n) || 1));
// Start of this week (Monday, UK).
export function weekStart(today = ukDay()) { const d = new Date(today + 'T12:00:00Z'); const dow = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - dow); return d.toISOString().slice(0, 10); }
// rows: [{ key, name, points, streak }] → ranked, ties share a rank.
export function rank(rows) {
  const sorted = rows.filter(r => r.points > 0).sort((a, b) => b.points - a.points || b.streak - a.streak || String(a.name).localeCompare(String(b.name)));
  let last = null, r = 0;
  return sorted.map((x, i) => { if (x.points !== last) { r = i + 1; last = x.points; } return Object.assign({ rank: r }, x); });
}
// Society challenge: points per member, so big societies don't win just by being big (minimum 5 members counted).
export function challengeStandings(clubs) {
  return clubs.map(c => ({ ...c, perMember: Math.round((c.points / Math.max(5, c.members)) * 10) / 10 })).sort((a, b) => b.perMember - a.perMember || b.points - a.points);
}

// ---------- The feed ----------
const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
export function describeActivity(kind, data) {
  data = data || {}; const firm = clean(data.firm); const at = firm ? ` for ${firm}` : '';
  const n = Math.max(1, Number(data.n) || 1);
  const mode = MODES[data.mode] ? MODES[data.mode].label.toLowerCase().replace(' interview', '').replace(' / final round', '') : '';
  switch (kind) {
    case 'interview': return `practised ${plural(n, mode ? mode + ' question' : 'interview question')}${at}`;
    case 'drill': return n > 1 ? `did ${n} market drills today` : 'did today’s market drill';
    case 'answer': return `built an application answer${at}`;
    case 'peer': return `finished a peer mock interview${data.with ? ' with ' + clean(data.with) : ''}`;
    case 'streak': return `hit a ${n}-day practice streak`;
    case 'joined': return 'joined the community';
    default: return 'practised';
  }
}

// ---------- This week at your firms ----------
// programmes: tracker rows; stats: { [firm]: { reports30, byStage: {stage:n}, heardBack14 } }
export function weekAtFirms(programmes, firms, stats, today = ukDay()) {
  const t = new Date(today + 'T00:00:00Z');
  const days = iso => iso ? Math.round((new Date(iso + 'T00:00:00Z') - t) / DAY) : null;
  const items = [];
  const mine = programmes.filter(p => !firms.length || firms.includes(p.firm));
  for (const p of mine) {
    const c = days(p.closes), o = days(p.opens);
    if (p.status === 'open' && c !== null && c >= 0 && c <= 7) items.push({ kind: 'closing', firm: p.firm, sort: c, text: `${p.name} closes ${c === 0 ? 'today' : c === 1 ? 'tomorrow' : 'in ' + c + ' days'}`, url: p.url });
    else if (p.status === 'open' && o !== null && o <= 0 && o >= -7) items.push({ kind: 'opened', firm: p.firm, sort: 10 - o, text: `${p.name} opened ${o === 0 ? 'today' : -o === 1 ? 'yesterday' : -o + ' days ago'}`, url: p.url });
    else if (p.status === 'notyet' && o !== null && o >= 0 && o <= 14) items.push({ kind: 'opening', firm: p.firm, sort: 20 + o, text: `${p.name} expected to open in ${o} day${o === 1 ? '' : 's'}`, url: p.url });
  }
  for (const [firm, s] of Object.entries(stats || {})) {
    if (firms.length && !firms.includes(firm)) continue;
    const top = Object.entries(s.byStage || {}).filter(([, n]) => n >= AGG_MIN).sort((a, b) => b[1] - a[1])[0];
    if (top) items.push({ kind: 'reports', firm, sort: 30, text: `${top[1]} students reported ${firm} ${top[0].toLowerCase()} interviews in the last month`, link: '/reports.html?firm=' + encodeURIComponent(firm) });
    if ((s.heardBack14 || 0) >= AGG_MIN) items.push({ kind: 'heard', firm, sort: 31, text: `${s.heardBack14} Desk students heard back from ${firm} in the last two weeks` });
  }
  return items.sort((a, b) => a.sort - b.sort).slice(0, 12);
}

// ---------- Peer mocks ----------
// Questions for the person being interviewed: a realistic generic set for their format and firm (no CV, which stays private),
// with up to two reported questions for that firm, plus the follow-ups the interviewer can use.
export function peerQuestions(prefs, reported = [], seed = 0) {
  const mode = MODES[prefs.mode] ? prefs.mode : 'first';
  const comps = ['Leadership', 'Teamwork', 'Resilience', 'Communication', 'Analytical ability', 'Commercial awareness'];
  const rot = seed % comps.length;
  const ctx = withFirm({ name: '', firm: '', division: '', programme: '', cvText: '', interviewRisks: [], worked: [], whyFirmSkeleton: '', competencies: comps.slice(rot).concat(comps.slice(0, rot)).map(name => ({ name, score: 0, evidence: '' })) }, prefs.firm, prefs.division);
  let qs = buildQuestions(ctx, mode).map(q => ({ type: q.type, text: q.text, lookFor: q.lookFor || [] }));
  const extra = reported.filter(r => !qs.some(q => similarity(q.text, r.text) >= 0.5)).slice(0, 2);
  extra.forEach((r, i) => { const at = qs.length - 1 - i; if (at > 0) qs[at] = { type: r.type, text: r.text, lookFor: (LOOKFOR[r.type] || LOOKFOR.competency).slice(0, 4), reported: reportedLabel(r, ctx.firm) }; });
  return qs.map(q => ({ ...q, followUps: (FOLLOW_POOL[q.type] || FOLLOW_POOL.competency).slice(0, 3) }));
}
export function validatePeerPrefs(b) {
  b = b || {};
  const f = firmInfo(b.firm);
  return { mode: MODES[b.mode] ? b.mode : 'first', firm: f ? f.name : '', division: clean(b.division).slice(0, 60) };
}
export function validatePeerFeedback(b) {
  b = b || {}; const scores = {};
  for (const r of PEER_RUBRIC) { const n = Math.round(Number(b.scores && b.scores[r.key])); if (!(n >= 1 && n <= 5)) return { error: 'Score each area from 1 to 5.' }; scores[r.key] = n; }
  const well = scrubText(b.well, 300), fix = scrubText(b.fix, 300);
  if (well.length < 5 || fix.length < 5) return { error: 'Add one thing they did well and one thing to fix.' };
  return { feedback: { scores, well, fix, overall: Math.round(Object.values(scores).reduce((a, x) => a + x, 0) / PEER_RUBRIC.length * 10) / 10 } };
}
