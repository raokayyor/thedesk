// The Desk: make the daily briefing personal, using only what we already know about the student.
// Deterministic: no model. Each line is the briefing's sourced line + the student's own data.
// A line only appears if it genuinely matches. Nothing forced, nothing invented.
import { parseCv, roleLabel } from '../lib/cv-fault-framework.mjs';
import {assessmentFirms} from '../lib/assessment-targets.mjs';
import {checkProfile} from '../lib/cv-data-minimisation.mjs';
import {briefingRoute} from '../lib/daily-briefing.mjs';

const norm = s => String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim();
const FIRM_ALIASES = { 'j.p. morgan': ['jpm', 'jp morgan', 'j.p. morgan', 'jpmorgan'], 'goldman sachs': ['gs', 'goldman'], 'morgan stanley': ['ms'],
  'bank of america': ['bofa', 'bank of america'], 'rothschild & co': ['rothschild'], 'citi': ['citigroup', 'citi'] };
const sameFirm = (a, b) => { const A = norm(a), B = norm(b); if (A === B) return true;
  for (const [k, al] of Object.entries(FIRM_ALIASES)) { const s = [k, ...al]; if (s.includes(A) && s.includes(B)) return true; } return false; };

// student: { firstName, route, firms:[], cvText, missedTopics:[] }
export function personaliseBriefing(b, student = {}) {
  const out = { greeting: null, firm: null, concept: null, cv: null, route: null, matched: [] };
  const day = new Date(b.date + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'Europe/London' });
  out.greeting = student.firstName ? `${student.firstName}, your 2 minutes for ${day}` : `Your 2 minutes for ${day}`;

  // 1. One of their firms in today's news
  const fm = (b.firmMentions || []).find(m => (student.firms || []).some(f => sameFirm(f, m.firm)));
  if (fm) { const theirs = (student.firms || []).find(f => sameFirm(f, fm.firm));
    out.firm = { label: `${theirs}, one of your firms, is in today's news`, line: fm.line, source: fm.source }; out.matched.push('firm'); }

  // 2. A test topic they got wrong, shown in today's real numbers
  const missed = (student.missedTopics || []).map(norm);
  const c = (b.concepts || []).find(k => (k.keys || []).map(norm).some(key => missed.some(m => m === key || m.includes(key) || key.includes(m))));
  if (c) { const t = (student.missedTopics || []).find(m => (c.keys || []).map(norm).some(key => norm(m).includes(key) || key.includes(norm(m))));
    out.concept = { label: `You lost a mark on ${t}. Here it is in a real deal`, line: c.line, source: c.source, topic:t }; out.matched.push('concept'); }

  // 3. Their own CV: a sector they've worked in that today's news touches (their words + the briefing's line)
  if (student.cvText) {
    const cv = parseCv(student.cvText);
    const lines = cv.lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section));
    for (const s of b.sectors || []) {
      const keys = (s.keys || []).map(norm);
      const hit = lines.find(l => keys.some(k => new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(l.text + ' ' + (l.role || ''))));
      if (hit) { const lab = hit.role ? roleLabel(hit.role) : ''; const employer = lab.split(' · ')[1] || lab.split(' · ')[0] || null;
        out.cv = { label: employer ? `Your link: ${s.sector}, like your work at ${employer}` : `Your link: ${s.sector}, from your CV`, line: s.line, sector: s.sector };
        out.matched.push('cv'); break; }
    }
  }
  // 4. Their route
  if (student.route && b.routeAngles?.[student.route]) { out.route = { label: `For you · ${ROUTE_NAME[student.route] || student.route}`, line: b.routeAngles[student.route],key:student.route }; out.matched.push('route'); }
  return out;
}
const ROUTE_NAME = { ib: 'Investment banking', markets: 'Markets', am: 'Asset management', big4: 'Big Four', consulting: 'Consulting' };
export function briefingStudent(row){
 const input=row?.input||{},profile=input.profile||{},cvText=input.cvText||'',identity=checkProfile(cvText,profile),rawName=(identity.name||'').trim().split(/\s+/)[0]||'',firstName=rawName===rawName.toUpperCase()?rawName.charAt(0).toUpperCase()+rawName.slice(1).toLowerCase():rawName;
 return {firstName,route:briefingRoute(profile.targetSector||profile.targetDivision||''),firms:assessmentFirms(profile),cvText,missedTopics:[...new Set((input.quiz?.missed||[]).map(m=>m.topic).filter(Boolean))]};
}
