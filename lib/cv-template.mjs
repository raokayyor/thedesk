// The Desk CV template: export + render (moved out of deep-review.mjs, 4 Dec).
import { parseCv, roleLabel } from './cv-fault-framework.mjs';
// THE DESK CV TEMPLATE (4 Dec, Kayyor: "our own framework", not a builder's design template).
// The UK finance standard: one page, one column, no photo/tables/icons. Name, contact line, then
// Education → Experience → Positions & volunteering → Skills & interests. Each entry: Employer (bold) · dates right, Title (italic), bullets.
// Contact: email/LinkedIn from their CV; phone + town are ALWAYS placeholders (we never store or fill them).
const DATES_RX = new RegExp(String.raw`((?:(?:\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?|summer|spring|autumn|winter)\s+)?(?:19|20)\d\d(?:\s*[–-]\s*(?:(?:(?:\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?|summer|spring|autumn|winter)\s+)?(?:19|20)\d\d|present|now|current))?)\s*$`, 'i');
const DATE_ONLY = new RegExp('^' + DATES_RX.source.replace(/\\s\*\$$/, '') + '$', 'i');
const TITLE_WORD = /\b(assistant|associate|analyst|intern|manager|officer|president|treasurer|secretary|member|participant|volunteer|tutor|lead|head|director|captain|ambassador|representative|executive|advisor|adviser|consultant|trainee|barista|cashier|server|operative|worker|apprentice)\b/i;
const DEGREE = /\b(BSc|BA|MSc|MA|MEng|BEng|LLB|BBA|MBA|PhD|Hons|A-?Levels?|GCSEs?|IB Diploma|International Baccalaureate|BTEC|Foundation)\b/i;
const tidyDates = d => d.trim().replace(/\s*[–-]\s*/, ' – ').replace(/\b(present|now|current)\b/i, 'Present').replace(/^(\w)/, c => c.toUpperCase());
const bullet = t => String(t).trim().replace(/^(?:[-•*]|\d{1,2}[.)])\s*/, '').replace(/[.;]+$/, '');      // one style: no full stops
function splitHeading(raw) {
  const r = String(raw || '').trim(); const m = r.match(DATES_RX);
  const dates = m ? tidyDates(m[1]) : ''; const rest = m ? r.slice(0, m.index).replace(/[\s—–,|-]+$/, '') : r;
  return { rest, dates };
}
export function exportCv(cvText, { name = '' } = {}) {
  const cv = parseCv(cvText); const text = cv.text || String(cvText);
  const top = text.split('\n').slice(0, 4).join(' ');
  const email = (top.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [''])[0];
  const linkedin = (top.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w-]+/i) || [''])[0];
  const KEY = { internship: 'experience', experience: 'experience', positions: 'positions', education: 'education', skills: 'skills', interests: 'skills' };
  const TITLE = { education: 'Education', experience: 'Work experience', positions: 'Extracurricular activities', skills: 'Skills & interests' };
  const RAW = String(cvText).replace(/\r/g, '').split('\n').map(x => x.trim());
  const cur0 = role => String(role).split(/\s+·\s+|,\s+/)[0].trim();
  // stacked layouts put the dates on their own line under the employer: look a few lines down, stop at the first bullet
  const datesNear = org => { const i = RAW.findIndex(r => org && r.startsWith(org)); if (i < 0) return '';
    for (let j = i + 1; j < Math.min(RAW.length, i + 5); j++) { if (/^[-•*]/.test(RAW[j])) break; if (DATE_ONLY.test(RAW[j])) return tidyDates(RAW[j]); } return ''; };
  const sections = {}; const add = (k, entry) => (sections[k] ||= { title: TITLE[k], entries: [] }).entries.push(entry);
  let eduEntry = null, cur = null, curRole = undefined;
  for (const l of cv.lines) {
    let k = KEY[l.section]; if (!k) continue;
    const isOther = !l.role || /^(other|other experience|additional|extra-?curricular|volunteering)$/i.test(String(l.role).trim());
    if (k === 'experience' && isOther) k = 'positions';
    if (k === 'education') {
      const t = l.text.trim(); const h = splitHeading(t);
      if (DATE_ONLY.test(t)) { if (eduEntry && !eduEntry.dates) eduEntry.dates = tidyDates(t.trim()); continue; }
      const inst = /\b(universit\w*|college|school|academy|institute|lse|ucl|kcl|business school)\b/i.test(h.rest) && h.rest.split(/\s+/).length <= 9 && !/^(predicted|expected|key|modules|grade|a-?levels?:)/i.test(h.rest);
      if (inst || !eduEntry) {
        const [org, ...deg] = h.rest.split(/\s+[—–]\s+|,\s+(?=(?:BSc|BA|MSc|MA|MEng|BEng|LLB|BBA|MBA)\b)/);
        eduEntry = { org: org.trim(), location: '', title: deg.join(', ').trim(), dates: h.dates, bullets: [] }; add('education', eduEntry); continue;
      }
      if (!eduEntry.title && DEGREE.test(t) && t.split(/\s+/).length <= 8) { eduEntry.title = bullet(t); continue; }
      eduEntry.bullets.push(bullet(t)); continue;
    }
    if (k === 'skills') { if (DATE_ONLY.test(l.text.trim())) continue;
      const body = bullet(l.text.replace(/^(Interests|Skills)\s*:\s*/i, ''));
      const rawLine = RAW.find(r => r.includes(body.slice(0, 25))) || '';
      const own = (rawLine.replace(/^(?:[-•*]|\d{1,2}[.)])\s*/, '').match(/^([A-Z][\w &]{1,30}):/) || [])[1];
      const lab = own || (l.section === 'interests' ? 'Interests' : 'Technical Skills');
      add('skills', { org: '', title: '', dates: '', bullets: [`${lab === 'Skills' ? 'Technical Skills' : lab}: ${body}`] }); continue; }
    if (l.role !== curRole || !cur || cur.key !== k) {
      curRole = l.role;
      if (isOther) cur = { key: k, org: '', title: '', dates: '', bullets: [] };
      else { const h = splitHeading(l.role); const lab = roleLabel(l.role).split(' · ');
        let org = (lab[1] || lab[0]).replace(/\s*\([A-Z]{2,8}\)$/, ''), location = '';
        const lm = org.match(/^(.+?),\s*([A-Z][\w'-]+(?: [A-Z][\w'-]+)?)$/); if (lm) { org = lm[1]; location = lm[2]; }
        if (!location) { const rm = h.rest.match(/,\s*([A-Z][\w'-]+(?: [A-Z][\w'-]+)?)\s*$/); if (rm && !TITLE_WORD.test(rm[1]) && !org.includes(rm[1])) location = rm[1]; }
        cur = { key: k, org, location, title: lab[1] ? lab[0].replace(/\s*\((part[- ]time|full[- ]time)\)$/i, '') : '', dates: h.dates || String(l.role).split(/\s+·\s+/).map(x => splitHeading(x).dates).find(Boolean) || datesNear(cur0(l.role)), bullets: [] }; }
      add(k, cur);
    }
    cur.bullets.push(bullet(l.text));
  }
  // strongest line first within each job (a line with a number leads); stable otherwise
  for (const k of ['experience', 'positions']) for (const e of sections[k]?.entries || []) e.bullets = e.bullets.map((b, i) => ({ b, i, n: /\d/.test(b) ? 1 : 0 })).sort((x, y) => y.n - x.n || x.i - y.i).map(x => x.b);
  for (const s of Object.values(sections)) s.entries.forEach(e => delete e.key);
  // labelled lines the parser doesn't keep (Languages:, Certifications:…): read them straight from the text
  { const have = (sections.skills?.entries || []).flatMap(e => e.bullets).join(' | ').toLowerCase();
    for (const r of RAW) { const m = r.replace(/^(?:[-•*]|\d{1,2}[.)])\s*/, '').match(/^(Languages?|Certifications?|Courses|Technical Skills|Tools|Software|Interests)\s*:\s*(.+)$/i);
      if (m && !have.includes(bullet(m[2]).toLowerCase().slice(0, 20))) add('skills', { org: '', title: '', dates: '', bullets: [`${m[1][0].toUpperCase() + m[1].slice(1)}: ${bullet(m[2])}`] }); } }
  // merge the one-line skills/interests entries into one block
  if (sections.skills) sections.skills.entries = [{ org: '', title: '', dates: '', bullets: sections.skills.entries.flatMap(e => e.bullets) }];
  const order = ['education', 'experience', 'positions', 'skills'];
  return { template: 'the-desk-uk-finance-v1', name: name || (text.split('\n')[0] || '').trim(),
    contact: { email, linkedin, phone: '[Your phone]', location: '[Your town]' },
    sections: order.filter(k => sections[k]).map(k => sections[k]),
    note: 'One page, no photo, no tables or columns, so screening software can read it.' };
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// The template, rendered (UK banking standard): Times New Roman 11pt, A4, 1.5cm margins; name centred 24pt bold;
// contact centred: email | phone | LinkedIn (a hyperlinked word, no town); section heads BOLD UNDERLINED CAPS; each entry = [Employer bold | location bold right] / [Title italic | dates italic right];
// bullets; skills as "Label:" italic + text, no bullets. Codex: build the .docx with exactly these rules (no tables needed:
// use a right-aligned tab stop at the right margin for location/dates).
export function renderCvHtml(ex) {
  const li = ex.contact.linkedin ? `<a href="${esc(/^http/.test(ex.contact.linkedin) ? ex.contact.linkedin : 'https://' + ex.contact.linkedin)}">LinkedIn</a>` : '';
  const contact = [ex.contact.email ? esc(ex.contact.email) : '<span class="ph">[Your email]</span>', `<span class="ph">${esc(ex.contact.phone)}</span>`, li].filter(Boolean).join(' | ');
  const two = (l, r, cls) => `<div class="row ${cls}"><span>${esc(l)}</span><span>${esc(r)}</span></div>`;
  const entry = e => `<div class="entry">${e.org || e.location ? two(e.org, e.location || '', 'b') : ''}${e.title || e.dates ? two(e.title || '', e.dates || '', 'i') : ''}${e.bullets.length ? `<ul>${e.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div>`;
  const skills = e => e.bullets.map(b => { const m = b.match(/^([^:]{1,30}):\s*(.*)$/); return `<p class="sk">${m ? `<i>${esc(m[1])}:</i> ${esc(m[2])}` : esc(b)}</p>`; }).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(ex.name)} CV</title><style>
@page{size:A4;margin:15mm}*{box-sizing:border-box;margin:0}body{font-family:"Times New Roman",Times,serif;font-size:11pt;line-height:1.22;color:#000;max-width:180mm;margin:0 auto}
h1{font-size:24pt;font-weight:700;text-align:center}.contact{text-align:center;margin:2pt 0 10pt}.ph{color:#b4433a}a{color:inherit;text-decoration:underline}
h2{font-size:11pt;font-weight:700;text-decoration:underline;text-transform:uppercase;margin:10pt 0 4pt}
.entry{margin-bottom:6pt}.row{display:flex;justify-content:space-between;gap:12pt}.row span:last-child{white-space:nowrap}.row.b{font-weight:700}.row.i{font-style:italic}
ul{padding-left:16pt;margin-top:1pt}li{margin:0}.sk{margin:1pt 0}
</style></head><body><h1>${esc(ex.name.replace(/\b([A-Z])([A-Z]+)\b/g, (m, a, b) => a + b.toLowerCase()))}</h1><div class="contact">${contact}</div>${ex.sections.map(s => `<h2>${esc(s.title)}</h2>${s.title === 'Skills & interests' ? s.entries.map(skills).join('') : s.entries.map(entry).join('')}`).join('')}</body></html>`;
}
