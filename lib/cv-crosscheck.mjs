// The Desk · CV cross-check (10 Dec, after a real CV's work experience was missed and scored 43).
// A second engine reads the CV independently and lists the jobs and positions it finds. We compare that with our parser.
//   agree    → show the score as normal
//   hold     → Gemini found a job or position we missed: DON'T show the score; queue it for review (this is the Keshav case)
//   note     → smaller differences (we found more than Gemini, or dates differ): show the score, log it for review
//   skipped  → no key / Gemini down / bad reply: show the score as normal (never block a student on Google)
// Nothing about the cross-check is ever shown to the student (Kayyor, 10 Dec). Our engine still gives every score.
import { parseCv } from './cv-fault-framework.mjs';
import { geminiJson } from './gemini.mjs';

export function cvReadPrompt(cvText) {
  return `You are checking a UK student's CV. List every job, internship, insight scheme, society role, position of responsibility,
project or self-directed activity that has its own heading or entry on the CV. Do NOT list education, modules, skills or interests.
Return JSON only, exactly this shape:
{"entries":[{"organisation":"…","title":"…","dates":"…","kind":"job"|"internship"|"insight"|"position"|"project"}]}
Use the organisation and title exactly as written. If there is no organisation, use "".

CV:
"""
${String(cvText || '').slice(0, 12000)}
"""`;
}
const norm = s => String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\b(ltd|limited|plc|llp|uk|the|and)\b/g, ' ').replace(/\s+/g, ' ').trim();
// one of their entries is "found" if our parsed roles (or the lines under them) name its organisation or its title
export function compareReading(cvText, reading) {
  const parsed = parseCv(cvText).lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section));
  const ours = [...new Set(parsed.map(l => l.role).filter(Boolean))];
  const hay = norm([...ours, ...parsed.map(l => l.text)].join(' | '));
  const entries = Array.isArray(reading?.entries) ? reading.entries.filter(e => e && (e.organisation || e.title)) : null;
  if (!entries) return { status: 'skipped', reason: 'bad_reading', ours: ours.length, theirs: 0, missed: [] };
  const missed = entries.filter(e => {
    const org = norm(e.organisation), title = norm(e.title);
    return !((org && hay.includes(org)) || (title && title.length > 3 && hay.includes(title)));
  });
  const jobsMissed = missed.filter(e => e.kind !== 'project');
  const status = jobsMissed.length ? 'hold' : (missed.length || ours.length > entries.length + 1 ? 'note' : 'agree');
  return { status, ours: ours.length, theirs: entries.length, missed: missed.map(e => ({ organisation: e.organisation || '', title: e.title || '', kind: e.kind || '' })) };
}
// 8 seconds at most: run it IN PARALLEL with scoring (Promise.all), so a student waits no longer than today unless Gemini is
// slow, and never more than 8s. Past that it's skipped and the score shows as normal.
export async function crossCheckCv(cvText, opts = {}) {
  const r = await geminiJson(cvReadPrompt(cvText), { timeoutMs: 8000, ...opts });
  if (!r.ok) return { status: 'skipped', reason: r.error, missed: [] };
  return { ...compareReading(cvText, r.data), model: r.model };
}
