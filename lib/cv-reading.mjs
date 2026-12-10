// The Desk · READ, then SCORE (10 Dec, Kayyor: "how do we get better at reading different CV formats while putting it
// through the same model?").
//   Any CV → READING → one standard form (our CV template: sections → entries {org, location, title, dates, bullets})
//          → SCORING → the same fixed model, always.
// Two readers: our parser, and Gemini (which can read the PDF itself, so two-column layouts and tables survive).
// Our reading is used unless it clearly failed; then Gemini's reading is turned into the standard form and scored by the
// SAME model. The text actually scored is returned so it can be STORED: re-scoring later uses it and gives the same score.
// Nothing about readers or review is ever shown to a student.
import { parseCv, parseHealth, overallScore } from './cv-fault-framework.mjs';
import { renderCvText, exportCv } from './cv-template.mjs';
import { compareReading } from './cv-crosscheck.mjs';
import { geminiJson } from './gemini.mjs';

export const SECTION_TITLES = ['Education', 'Work experience', 'Extracurricular activities', 'Skills & interests'];
export function readPrompt(cvText, { hasPdf = false } = {}) {
  return `Read this UK student's CV${hasPdf ? ' (the attached PDF is the original; the text below may be scrambled by columns)' : ''} into JSON.
Copy wording EXACTLY as written: never rewrite, summarise, correct or add anything. Leave out the name, email, phone and address.
Put every job, internship, insight scheme or spring week in "Work experience". Put societies, positions of responsibility,
sport, volunteering, projects and self-directed activities (e.g. a personal portfolio) in "Extracurricular activities".
Return JSON only:
{"sections":[{"title":"Education"|"Work experience"|"Extracurricular activities"|"Skills & interests",
  "entries":[{"org":"…","location":"…","title":"…","dates":"…","bullets":["…"]}]}]}
For "Skills & interests", use one entry whose bullets are the lines as written (e.g. "Technical: Excel, Python").

CV text:
"""
${String(cvText || '').slice(0, 12000)}
"""`;
}
const str = x => (typeof x === 'string' ? x : '').replace(/\s+/g, ' ').trim().slice(0, 400);
// Turn a reading into our template shape, refusing anything malformed. Contact details are never kept.
export function toStandardForm(reading) {
  const secs = Array.isArray(reading?.sections) ? reading.sections : null;
  if (!secs) return null;
  const sections = [];
  for (const t of SECTION_TITLES) {
    const entries = secs.filter(s => s && s.title === t).flatMap(s => Array.isArray(s.entries) ? s.entries : [])
      .map(e => ({ org: str(e?.org), location: str(e?.location), title: str(e?.title), dates: str(e?.dates),
        bullets: (Array.isArray(e?.bullets) ? e.bullets : []).map(str).filter(Boolean).slice(0, 12) }))
      .filter(e => e.org || e.title || e.bullets.length);
    if (entries.length) sections.push({ title: t, entries });
  }
  if (!sections.length) return null;
  return { template: 'the-desk-uk-finance-v1', name: 'CANDIDATE', contact: { email: '', linkedin: '', phone: '', location: '' }, sections };
}
const roleCount = text => new Set(parseCv(text).lines.filter(l => ['internship', 'experience', 'positions'].includes(l.section)).map(l => l.role || l.text)).size;
// Gemini's entries in the cross-check shape
export function entriesOf(form) {
  return (form?.sections || []).filter(s => /^(Work experience|Extracurricular activities)$/.test(s.title))
    .flatMap(s => s.entries.map(e => ({ organisation: e.org, title: e.title, kind: s.title === 'Work experience' ? 'job' : 'position' })));
}
// Decide which reading to score. Pure: no network, so it's fully testable.
export function chooseReading(cvText, reading) {
  const health = parseHealth(cvText);
  const form = toStandardForm(reading);
  if (!form) return { source: 'ours', status: health.ok ? 'skipped' : 'unreadable', text: cvText, check: null };
  const check = compareReading(cvText, { entries: entriesOf(form) });
  // contact details come from the CV itself (read locally, never from Gemini) so email/LinkedIn still count: a CV must
  // never lose marks because the second reader was used
  const own = exportCv(cvText); form.name = own.name || 'CANDIDATE'; form.contact = { ...own.contact };
  const geminiText = renderCvText(form);
  const ourRoles = roleCount(cvText), theirRoles = roleCount(geminiText);
  // ours clearly failed: unreadable, or the second reader found jobs/positions we missed and has MORE roles than us
  const oursFailed = !health.ok || (check.status === 'hold' && theirRoles > ourRoles);
  if (oursFailed && parseHealth(geminiText).ok && theirRoles > 0) return { source: 'gemini', status: 'used_second_reader', text: geminiText, form, check };
  return { source: 'ours', status: check.status === 'hold' ? 'hold' : check.status, text: cvText, form, check };
}
// The one entry point Codex calls. Returns the score AND the text that was scored (store it: re-score from it).
//   status: agree | note | skipped → show the score
//           used_second_reader     → show the score (it came from Gemini's reading, scored by our model); queue for review
//           hold                   → readers disagree and we can't tell who's right: don't show yet; queue for review
//           unreadable             → neither reader worked: don't show; queue for review
export async function readAndScore(cvText, { route = '', tests = null, pdfBase64 = null, ...gem } = {}) {
  const r = await geminiJson(readPrompt(cvText, { hasPdf: !!pdfBase64 }), { timeoutMs: 8000, files: pdfBase64 ? [{ mime: 'application/pdf', base64: pdfBase64 }] : [], ...gem });
  const pick = chooseReading(cvText, r.ok ? r.data : null);
  const show = !['hold', 'unreadable'].includes(pick.status);
  const result = show ? overallScore(pick.text, { route, tests }) : null;
  return { show: show && !!result && result.score != null, status: pick.status, source: pick.source, scoredText: pick.text,
    result, review: ['note', 'hold', 'unreadable', 'used_second_reader'].includes(pick.status) ? { missed: pick.check?.missed || [], form: pick.form || null } : null };
}
// Weekly: what share of CVs needed a second reader or were held. Should fall over time.
export function readingStats(records = []) {
  const n = records.length, c = k => records.filter(r => r.status === k).length;
  const held = c('hold') + c('unreadable'), second = c('used_second_reader');
  return { total: n, held, second, note: c('note'), heldRate: n ? +(held / n).toFixed(3) : 0, secondRate: n ? +(second / n).toFixed(3) : 0 };
}
