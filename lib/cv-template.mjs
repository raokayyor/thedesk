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
      // a line laid out in columns ("2022–2026   University of St Andrews   MA (Hons) Economics   Predicted 2:1"): read each column by what it is
      const rawCols = t.split(/\s+\|\s+/).map(x => x.trim()).filter(Boolean);   // the parser turns column gaps into " | "
      if (rawCols.length >= 3 && rawCols.some(x => /universit|college|school|institute|academy/i.test(x))) {
        const inst = rawCols.find(x => /universit|college|school|institute|academy/i.test(x)); const deg = rawCols.find(x => DEGREE.test(x) && x !== inst) || '';
        const dt = rawCols.find(x => DATE_ONLY.test(x)) || ''; const rest = rawCols.filter(x => x !== inst && x !== deg && x !== dt);
        eduEntry = { org: inst, location: '', title: deg, dates: dt ? tidyDates(dt) : '', bullets: rest.map(bullet) }; add('education', eduEntry); continue;
      }
      if (DATE_ONLY.test(t)) { if (eduEntry && !eduEntry.dates) eduEntry.dates = tidyDates(t.trim()); continue; }
      // 14 Dec: a place on its own line under the institution ("Durham, UK") is the location, never the degree
      if (eduEntry && /^[A-Z][\w'’. -]+,\s*(?:[A-Z]{2},\s*)?([A-Z]{2,3}|[A-Z][a-z]+( [A-Z][a-z]+)?)$/.test(t) && t.split(/\s+/).length <= 5) { if (!eduEntry.location) eduEntry.location = t; continue; }
      const inst = /\b(universit\w*|college|school|academy|institute|lse|ucl|kcl|business school)\b/i.test(h.rest) && h.rest.split(/\s+/).length <= 9 && !/^(predicted|expected|key|modules|grade|a-?levels?:)/i.test(h.rest);
      if (inst || !eduEntry) {
        const [org0, ...deg] = h.rest.split(/\s+[—–]\s+|,\s+(?=(?:BSc|BA|MSc|MA|MEng|BEng|LLB|BBA|MBA)\b)/);
        // "Keele University | Keele" → org + place; "Leeds University | BSc Economics | 2024 – 2027" → org + degree (never a degree as the place)
        const parts = org0.split(/\s+\|\s+/); const org = parts[0]; const degPart = parts.slice(1).find(x => DEGREE.test(x));
        const location = parts.length === 2 && !degPart ? parts[1] : '';
        if (degPart) deg.unshift(degPart);
        eduEntry = { org: org.trim(), location: location.trim(), title: deg.join(', ').trim(), dates: h.dates, bullets: [] }; add('education', eduEntry); continue;
      }
      const rawE = RAW.find(r => r.replace(/^(?:[-•*▪●◦·]|\d{1,2}[.)])\s*/, '') === t.trim() || r.includes(t.trim())) || '';
      if (!eduEntry.title && !eduEntry.bullets.length && !/^(?:[-•*▪●◦·]|\d{1,2}[.)])\s/.test(rawE.trim()) && t.split(/\s+/).length <= 10 && !/^(predicted|expected|achieved|grade|relevant|modules|a-?levels?:|dissertation)/i.test(t)) { const dh = splitHeading(t); eduEntry.title = bullet(dh.rest.replace(/\s+\|\s*$/, '')); if (!eduEntry.dates && dh.dates) eduEntry.dates = dh.dates; continue; }
      if (!eduEntry.title && DEGREE.test(t) && t.split(/\s+/).length <= 10) { const dh = splitHeading(t); eduEntry.title = bullet(dh.rest.replace(/\s+\|\s*$/, '')); if (!eduEntry.dates && dh.dates) eduEntry.dates = dh.dates; continue; }   // "BSc … | 2024 – 2027"
      // 14 Dec: a long degree line ("BSc Accounting and Finance – First Class Predicted (Year 1 – 82%…)"): degree = title, rest = bullet
      if (!eduEntry.title && DEGREE.test(t) && /\s[—–-]\s/.test(t)) { const [deg, ...more] = t.split(/\s+[—–]\s+/); if (DEGREE.test(deg) && deg.split(/\s+/).length <= 8) { eduEntry.title = bullet(deg); if (more.length) eduEntry.bullets.push(bullet(more.join(' – '))); continue; } }
      eduEntry.bullets.push(bullet(t)); continue;
    }
    if (k === 'skills') { if (DATE_ONLY.test(l.text.trim())) continue;
      const body = bullet(l.text.replace(/^(Interests|Skills)\s*:\s*/i, ''));
      const rawLine = RAW.find(r => r.includes(body.slice(0, 25))) || '';
      const own = (rawLine.replace(/^(?:[-•*]|\d{1,2}[.)])\s*/, '').match(/^([A-Z][\w &]{1,30}):/) || [])[1];
      const lab = own || (l.section === 'interests' ? 'Interests' : 'Technical Skills');
      add('skills', { org: '', title: '', dates: '', bullets: [`${lab === 'Skills' ? 'Technical Skills' : lab}: ${body}`] }); continue; }
    // a standalone activity line ("Member, University netball team, 2023 - 2024"): its own entry, keeping title, organisation and dates
    if (isOther) { const raw = RAW.find(r => r.replace(/^(?:[-•*▪●◦·]|\d{1,2}[.)])\s*/, '').startsWith(l.text.replace(/\s*\(.*$/, ''))) || '';
      const isBul = /^(?:[-•*▪●◦·]|\d{1,2}[.)])\s/.test(raw.trim()); const parts = raw.replace(/^(?:[-•*▪●◦·]|\d{1,2}[.)])\s*/, '').split(/,\s+/);
      if (!isBul && parts.length >= 2 && parts.length <= 4 && parts.every(x => x.split(/\s+/).length <= 8)) {
        const dt = parts.find(x => DATE_ONLY.test(x.trim())); const rest = parts.filter(x => x !== dt);
        if (rest.length === 2) { add(k, { org: rest[1].trim(), location: '', title: rest[0].trim(), dates: dt ? tidyDates(dt.trim()) : '', bullets: [] }); cur = null; curRole = undefined; continue; } } }
    if (l.role !== curRole || !cur || cur.key !== k) {
      curRole = l.role;
      if (isOther) cur = { key: k, org: '', location: '', title: '', dates: '', bullets: [] };
      else { const h = splitHeading(l.role); const lab = roleLabel(l.role).split(' · ');
        let org = (lab[1] || lab[0]).replace(/\s*\([A-Z]{2,8}\)$/, ''), location = '';
        const lm = org.match(/^(.+?),\s*([A-Z][\w'-]+(?: [A-Z][\w'-]+)?)$/); if (lm) { org = lm[1]; location = lm[2]; }
        if (!location) { const rm = h.rest.match(/,\s*([A-Z][\w'-]+(?: [A-Z][\w'-]+)?)\s*$/); if (rm && !TITLE_WORD.test(rm[1]) && !org.includes(rm[1])) location = rm[1]; }
        cur = { key: k, org, location, title: lab[1] ? lab[0].replace(/\s*\((part[- ]time|full[- ]time)\)$/i, '') : '', dates: h.dates || String(l.role).split(/\s+·\s+/).map(x => splitHeading(x).dates).find(Boolean) || datesNear(cur0(l.role)), bullets: [] }; }
      add(k, cur);
    }
    cur.bullets.push(bullet(l.text));
  }
  // one-line activities ("Member, Finance Society, 2023 – 2024") go after the ones with detail: the usual CV order,
  // and it means the template always reads back in exactly (4 Dec round-trip test)
  for (const k of ['experience', 'positions']) if (sections[k]) sections[k].entries = sections[k].entries.map((e, i) => ({ e, i })).sort((a, b) => (a.e.bullets.length ? 0 : 1) - (b.e.bullets.length ? 0 : 1) || a.i - b.i).map(x => x.e);
  // strongest line first within each job (a line with a number leads); stable otherwise
  for (const k of ['experience', 'positions']) for (const e of sections[k]?.entries || []) e.bullets = e.bullets.map((b, i) => ({ b, i, n: /\d/.test(b) ? 1 : 0 })).sort((x, y) => y.n - x.n || x.i - y.i).map(x => x.b);
  // "BSc Mathematics and Economics, Oct 2023 - Jun 2026, Predicted First" → title / dates / grade bullet
  for (const e of sections.education?.entries || []) { if (!e.title || !/,\s/.test(e.title)) continue;
    const parts = e.title.split(/,\s+/); const keep = [];
    for (const p of parts) { if (DATE_ONLY.test(p)) { if (!e.dates) e.dates = tidyDates(p); } else if (/^(predicted|expected|achieved|on track)\b|\b(first|2[:.]1|2[:.]2|\d{2}%)\b/i.test(p) && keep.length) e.bullets.unshift(bullet(p)); else keep.push(p); }
    e.title = keep.join(', '); }
  const cap1 = x => x ? x.charAt(0).toUpperCase() + x.slice(1) : x;
  for (const s of Object.values(sections)) s.entries.forEach(e => { delete e.key; e.org = cap1(e.org); e.location ??= ''; });
  // labelled lines the parser doesn't keep (Languages:, Certifications:…): read them straight from the text
  { const have = (sections.skills?.entries || []).flatMap(e => e.bullets).join(' | ').toLowerCase();
    for (const r of RAW) { const m = r.replace(/^(?:[-•*]|\d{1,2}[.)])\s*/, '').match(/^(Languages?|Certifications?|Courses|Technical Skills|Tools|Software|Interests)\s*:\s*(.+)$/i);
      if (m && !have.includes(bullet(m[2]).toLowerCase().slice(0, 20))) add('skills', { org: '', title: '', dates: '', bullets: [`${m[1][0].toUpperCase() + m[1].slice(1)}: ${bullet(m[2])}`] }); } }
  // merge the one-line skills/interests entries into one block
  if (sections.skills) sections.skills.entries = [{ org: '', title: '', dates: '', bullets: sections.skills.entries.flatMap(e => e.bullets) }];
  // 14 Dec (Kayyor: "Keshav's and Abdullah's CVs are the template"): every role carries its place and its dates, written
  // one way ("Apr 2026", "Jun 2025 – Aug 2025"), read from the CV line itself or the lines just under the employer.
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const PLACE_LINE = /^[A-Z][\w'’. -]+,\s*(?:[A-Z]{2},\s*)?([A-Z]{2,3}|[A-Z][a-z]+( [A-Z][a-z]+)?)$/;
  const CITY = /\b(London|Manchester|Birmingham|Leeds|Edinburgh|Glasgow|Bristol|Cambridge|Oxford|Durham|Portsmouth|Dublin|Paris|Frankfurt|New York|Hong Kong|Singapore|Zurich|Geneva|Luxembourg|Dubai|Remote)$/;
  const niceDate = d => { let t = String(d || '').replace(/\b(\d{1,2})\/(\d{4})\b/g, (_, m, y) => `${MON[+m - 1] || m} ${y}`).replace(/\s*[–—-]\s*/, ' – ');
    const [a, b] = t.split(' – '); return b && a.trim() === b.trim() ? a.trim() : t.trim(); };
  for (const k of ['experience', 'positions']) for (const e of sections[k]?.entries || []) {
    if (!e.org) continue;
    const i = RAW.findIndex(r => r.includes(e.org)); if (i < 0) continue;
    const line = RAW[i];
    const dm = line.match(/(\d{1,2}\/\d{4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\w*\.?\s+\d{4})\s*[–—-]\s*(\d{1,2}\/\d{4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\w*\.?\s+\d{4}|present|now|current)/i);
    if (dm && (!e.dates || /^\d{4}$/.test(e.dates))) e.dates = tidyDates(dm[0]);
    if (!e.location) { const cm = line.replace(/\|[^|]*\d{4}[^|]*$/, '').trim().match(CITY); if (cm) e.location = cm[1];
      else for (let j = i + 1; j < Math.min(RAW.length, i + 3); j++) { if (/^[-•●*]/.test(RAW[j])) break; if (PLACE_LINE.test(RAW[j]) && RAW[j].split(/\s+/).length <= 5) { e.location = RAW[j]; break; } } }
    if (e.location && e.title) e.title = e.title.replace(new RegExp('\\s+' + e.location.split(',')[0] + '$'), '');
    e.dates = niceDate(e.dates);
  }
  for (const e of sections.education?.entries || []) e.dates = niceDate(e.dates);
  const order = ['education', 'experience', 'positions', 'skills'];
  return { template: 'the-desk-uk-finance-v1', name: name || (text.split('\n')[0] || '').trim(),
    contact: { email, linkedin: linkedin || '[Your LinkedIn URL]', phone: '[Your phone]', location: '[Your town]' },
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

// The template as plain text, in the same order and shape as the PDF/Word file (Employer | Place / Title | Dates / • bullets).
// Used by the round-trip test: our own template must read back in exactly.
export function renderCvText(ex) {
  const out = [ex.name, [ex.contact.email, ex.contact.phone, ex.contact.linkedin].filter(Boolean).join(' | '), ''];
  for (const s of ex.sections) { out.push(s.title.toUpperCase());
    for (const e of s.entries) {
      // a role with no bullets is itself the claim: one line, the way students write it ("Captain, Oxford University Cricket 2nd XI, 2024 – 2025")
      if (!e.bullets.length && /^(Work experience|Extracurricular activities)$/.test(s.title)) { out.push([e.title, e.org, e.dates].filter(Boolean).join(', ')); continue; }
      if (!e.title && (e.org || e.dates)) out.push([e.org, e.location, e.dates].filter(Boolean).join(' | '));
      else { if (e.org || e.location) out.push([e.org, e.location].filter(Boolean).join(' | ')); if (e.title || e.dates) out.push([e.title, e.dates].filter(Boolean).join(' | ')); }
      const standalone = !e.org && !e.title && !e.dates;
      for (const b of e.bullets) { out.push((s.title === 'Skills & interests' || standalone ? '' : '• ') + b); if (standalone) out.push(''); } }   // blank line: never glued to the next one
    out.push(''); }
  return out.join('\n');
}
