// The Desk: measure a CV against the FULL template (4 Dec, Kayyor).
// One frame drives everything: the free assessment says what's MISSING, the deep review ASKS for it, the export FILLS it.
//  1. templateCheck(raw)  → every box in the template: have / missing, weighted, with the question to ask.
//  2. layoutCheck(raw, file?) → alignment, links, spacing, length, fonts… from the text, plus the file itself if the
//     upload step passes what it can see (docx XML parts or PDF facts). Pure functions: no file libraries in here.
//  3. fillSlots(raw, fills) → the student's answers written into their CV text, so the score re-runs and the export is full.
// Rules: we never invent; every fill is the student's own words; phone/address are never stored or filled.
import { parseCv, INTEREST_TRAPS, routeKind, roleLabel } from './cv-fault-framework.mjs';
import { exportCv } from './cv-template.mjs';
import { tipFor, tipsFor } from './cv-tips.mjs';

const W = { high: 3, mid: 2, low: 1 };
export const TYPOS = Object.entries({ recieved: 'received', recieve: 'receive', acheived: 'achieved', acheive: 'achieve', managment: 'management', responsibile: 'responsible',
  sucessful: 'successful', succesful: 'successful', successfull: 'successful', comunication: 'communication', communcation: 'communication', analysed: null, analitical: 'analytical',
  enviroment: 'environment', experiance: 'experience', expereince: 'experience', proffesional: 'professional', profesional: 'professional', occured: 'occurred', seperate: 'separate',
  definately: 'definitely', accomodate: 'accommodate', commited: 'committed', calender: 'calendar', reccomend: 'recommend', recomend: 'recommend', buisness: 'business', bussiness: 'business',
  finacial: 'financial', financal: 'financial', analisys: 'analysis', excell: 'Excel', liase: 'liaise', persue: 'pursue', untill: 'until', begining: 'beginning', independant: 'independent',
  knowlege: 'knowledge', oppurtunity: 'opportunity', oportunity: 'opportunity', organisaton: 'organisation', particpated: 'participated', strenght: 'strength', teh: 'the', adn: 'and' }).filter(([, g]) => g);
const LINKEDIN_RX = /(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/[\w%-]+\/?/i;
const GRADE_RX = /\b(first|1st|2[:.]1|2[:.]2|third|distinction|merit|\d{2}(?:\.\d)?%|predicted|expected|achieved|on track for|gpa)\b/i;
const ALEVEL_RX = /\b(a-?levels?|a level|ib\b|international baccalaureate|btec|scottish highers|highers|leaving cert|gcses?|abitur|baccalaur)/i;
const SOFT_RX = /\b(customer service|teamwork|team ?player|communication( skills)?|hard[- ]?working|leadership|problem[- ]solving|time management|motivated|organis(ed|ation)|attention to detail|people skills|interpersonal)\b/i;
const LANG_RX = /\b(languages?|fluent|native|bilingual|conversational|proficien)/i;
const CERT_RX = /\b(certificat\w*|bloomberg market concepts|\bBMC\b|virtual (experience|internship|insight)|forage|CFA|ACCA|ACA\b|CIMA|CISI|IMC|course(ra)?|udemy|excel (course|certificate)|wall street prep|\bWSP\b|financial edge|AAT)\b/i;
const TECH_RX = /\b(microsoft office|ms office|office 365|word|excel|vba|python|sql|r\b|stata|matlab|power ?bi|tableau|bloomberg|capital iq|factset|refinitiv|xero|sage|quickbooks|powerpoint|c\+\+|java|javascript|financial model\w*|dcf)\b/i;

// Every box, in template order. `ask` is shown with `because` (why we're asking), same as the line probes.
export const SLOTS = {
  email:      { w: 'high', label: 'Email address',        ask: 'What email should firms use?',                                   because: 'There is no email on your CV.' },
  phone:      { w: 'high', label: 'Phone number',         ask: null,                                                             because: 'There is no phone number. Add it to your downloaded CV (we never store phone numbers).' },
  linkedin:   { w: 'high', label: 'LinkedIn link',        ask: 'Paste your LinkedIn address (linkedin.com/in/…).',              because: 'Screeners click it. Without it, they look you up, or don’t.' },
  eduDates:   { w: 'high', label: 'Graduation dates',     ask: 'When does your degree start and finish? e.g. Sept 2024 – June 2027', because: 'Firms use your graduation year to decide which programmes you can apply for.' },
  degree:     { w: 'high', label: 'Degree name',          ask: 'What is your degree called? e.g. BSc Economics',                because: 'Your CV doesn’t say what you study.' },
  grade:      { w: 'high', label: 'Grade',                ask: 'What is your predicted (or achieved) grade? e.g. Predicted 2:1', because: 'Most firms filter on a 2:1. A missing grade reads as a low one.' },
  modules:    { w: 'mid',  label: 'Relevant modules',     ask: 'Which 3–4 modules are most relevant to {routeName}? e.g. {modulesEg}', because: 'Your degree has no modules listed. Relevant modules show you already know some of the job.' },
  school:     { w: 'mid',  label: 'A-levels (or equivalent)', ask: 'What did you get at A-level (or IB / equivalent)? e.g. Maths (A), Economics (B)', because: 'Some firms look at A-levels too, and an empty box makes them wonder.' },
  roleDates:  { w: 'high', label: 'Dates for every job',  ask: 'When did you work at {org}? e.g. June 2025 – Present',          because: 'There are no dates for {org}. Screeners read the right-hand edge for dates first.' },
  roleTitle:  { w: 'mid',  label: 'Job title for every job', ask: 'What was your job title at {org}?',                           because: 'There is no title for {org}, so it’s unclear what you did there.' },
  extra:      { w: 'mid',  label: 'Societies, sport or volunteering', ask: 'Any society, sport, volunteering or responsibility? One line each.', because: 'There’s nothing outside work and study. Interviewers use it to judge drive and teamwork.' },
  tech:       { w: 'mid',  label: 'Technical skills',     ask: 'Which tools can you really use? e.g. {toolsEg}', because: 'No technical skills are listed. Screening software looks for them by name.' },
  languages:  { w: 'low',  label: 'Languages',            ask: 'Do you speak any other languages? Say how well.',               because: 'Languages are a real edge at international firms. Skip if it’s just English.' },
  certs:      { w: 'low',  label: 'Certifications and courses', ask: 'Any courses or certificates? e.g. Bloomberg Market Concepts, a virtual experience', because: 'Free courses show interest. Leave it if you have none.' },
  interests:  { w: 'mid',  label: 'Interests you can talk about', ask: 'What do you do outside study that you could talk about for two minutes?', because: 'Interviewers ask about your interests. One-word or generic ones ({word}) give them nothing to ask.' },
};
const SLOTS_ROUTE = {};
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

export function templateCheck(raw, { route = '' } = {}) {
  const kind = routeKind(route) === 'unsure' ? 'ib' : routeKind(route);
  const text = String(raw || ''); const ex = exportCv(text); const top = text.split('\n').slice(0, 5).join(' ');
  const out = [];
  for (const k in SLOTS_ROUTE) delete SLOTS_ROUTE[k];
  const add = (key, have, vars = {}, extra = {}) => { const s = { ...SLOTS[key], ...(SLOTS_ROUTE[key] || {}) }; out.push({ key: vars.org ? `${key}:${vars.org}` : key, slot: key, label: fill(s.label, vars) + (vars.org ? ` (${vars.org})` : ''), have, weight: W[s.w],
    ask: s.ask ? fill(s.ask, vars) : null, because: fill(s.because, vars), tip: tipFor('slot:' + key), ...extra }); };
  add('email', !!ex.contact.email);
  add('phone', /(?:\+44\s?7\d{3}|\b07\d{3})[\s-]?\d{3}[\s-]?\d{3}\b/.test(top));
  add('linkedin', LINKEDIN_RX.test(text), {}, /\blinkedin\b/i.test(top) && !LINKEDIN_RX.test(text) ? { note: 'Your CV says “LinkedIn” but we can’t see an address. If it’s a link in your file, check it opens your profile.' } : {});
  const edu = ex.sections.find(s => s.title === 'Education')?.entries || [];
  const uni = edu.find(e => /universit|college|school of|lse|ucl|imperial|kcl/i.test(e.org)) || edu[0];
  const eduText = edu.flatMap(e => [e.org, e.title, e.dates, ...e.bullets]).join(' ');
  // dates: use the parser's own signals (layout-proof, tested by the sweep), not a re-read of the layout
  const P = parseCv(text);
  add('eduDates', /\b(19|20)\d\d\b/.test(P.lines.filter(l => l.section === 'education').map(l => l.text).join(' ')) || !!(uni && uni.dates));
  add('degree', !!(uni && /\b(BSc|BA|MSc|MA|MEng|BEng|MSci|MMath|LLB|BBA|MBA|PhD|Bachelor|Master|degree|Hons)\b/i.test(eduText)));
  add('grade', GRADE_RX.test(eduText));
  const MOD_EG = { ib: 'Corporate Finance, Econometrics, Financial Accounting', markets: 'Statistics, Financial Markets, Derivatives', am: 'Investments, Financial Economics, Statistics', big4: 'Financial Accounting, Audit & Assurance, Data Analytics', consulting: 'Strategy, Data Analytics, Economics' };
  const ROUTE_NAME = { ib: 'investment banking', markets: 'markets', am: 'asset management', big4: 'audit and accounting', consulting: 'consulting' };
  add('modules', /\b(modules?|coursework|dissertation|thesis|relevant (courses|units))\b/i.test(eduText), { routeName: ROUTE_NAME[kind], modulesEg: MOD_EG[kind] });
  add('school', ALEVEL_RX.test(eduText));
  const jobs = ex.sections.find(s => s.title === 'Work experience')?.entries || [];
  const dated = org => P.lines.some(l => l.role && l.roleDated && roleLabel(l.role).includes(org));
  for (const j of jobs) { if (!j.org) continue; add('roleDates', !!j.dates || dated(j.org), { org: j.org }); add('roleTitle', !!j.title, { org: j.org }); }
  if (kind === 'big4') SLOTS_ROUTE.extra = { ask: 'Any volunteering, community work, society role or sport? One line each.', because: 'There’s nothing outside work and study. Big Four firms look for volunteering and responsibility as well as grades.' };
  add('extra', !!ex.sections.find(s => s.title === 'Extracurricular activities') || /\b(society|club|captain|volunteer|treasurer|president|committee|team)\b/i.test(jobs.map(j => j.org + ' ' + j.title).join(' ')));
  const skills = (ex.sections.find(s => s.title === 'Skills & interests')?.entries[0]?.bullets || []).join(' | ');
  const TOOLS_EG = { ib: 'Excel (financial modelling), PowerPoint, Capital IQ', markets: 'Excel, Python, Bloomberg', am: 'Excel, Bloomberg, Python', big4: 'Excel, Xero or Sage, Power BI', consulting: 'Excel, PowerPoint, Tableau' };
  const add2 = add; const addT = (k, h) => add2(k, h, { toolsEg: TOOLS_EG[kind] });
  const skillTxt = skills.split(' | ').filter(b => !/^(Interests|Languages|Certifications?)\s*:/i.test(b)).join(' ');
  const soft = (skillTxt.match(SOFT_RX) || [])[0];
  const realTool = TECH_RX.test(skillTxt.replace(/\b(microsoft office|ms office|office 365|word)\b/gi, ''));
  addT('tech', realTool && !soft, soft ? { toolsEg: TOOLS_EG[kind] } : {});
  if (soft) { const last = out[out.length - 1]; last.because = `Your skills line lists “${soft}”. Everyone writes that, and screening software skips it. List tools you can actually use.`; }
  add('languages', LANG_RX.test(skills));
  add('certs', CERT_RX.test(text));
  // interests: labelled line, or the parser's interest lines, or the tail of a combined "Skills & Interests" line ("Excel, Xero · Netball, baking")
  let intLine = (skills.match(/Interests?:\s*([^|]*)/i) || [])[1] || parseCv(text).interestLines.join(', ').replace(/^interests?:\s*/i, '');
  if (!intLine && /interests/i.test(text) && / · /.test(skills)) intLine = skills.split(' · ').slice(1).join(', ');
  const items = intLine.split(/\s*[,;]\s*|\s+and\s+/).map(x => x.trim()).filter(Boolean);
  const trapOf = x => INTEREST_TRAPS.find(t => t.rx.test(x));
  const specific = items.filter(x => !trapOf(x) && (x.split(/\s+/).length >= 2 || /\d/.test(x) || /\b(captain|team|club|society|marathon|grade|county|league|volunteer|piano|guitar|chess)\b/i.test(x)));
  const firstTrap = items.find(trapOf);
  add('interests', specific.length > 0, { word: firstTrap ? `“${firstTrap}”` : items.length ? `“${items[0]}”` : 'none listed' });
  const missing = out.filter(s => !s.have).sort((a, b) => b.weight - a.weight);
  const total = out.reduce((n, s) => n + s.weight, 0), got = out.filter(s => s.have).reduce((n, s) => n + s.weight, 0);
  return { boxes: out.length, filled: out.filter(s => s.have).length, pct: Math.round(got / total * 100), missing, slots: out };
}

// Questions for the deep review: missing boxes only, most important first, skip ones we can't ask (phone).
export const slotQuestions = (raw, opts) => templateCheck(raw, opts).missing.filter(s => s.ask).map(s => ({ id: 'slot:' + s.key, slot: s.slot, label: s.label, ask: s.ask, because: s.because, tip: s.tip }));

// ---------- layout: what a screener notices before reading a word ----------
// file (optional, filled by the upload step): { kind:'docx', documentXml, relsXml, appXml } or { kind:'pdf', pages, producer, creator, links:[] }
export function layoutCheck(raw, file = null) {
  const text = String(raw || ''); const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const notes = []; const add = (key, sev, say, fix) => notes.push({ key, sev, say, fix, tip: tipFor('layout:' + key) });
  // dates: one style throughout
  const styles = new Set(); for (const m of text.matchAll(/\b(?:(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(?:19|20)\d\d|\d{1,2}\/(?:19|20)?\d\d|(?:19|20)\d\d)\b/gi)) styles.add(m[0].includes('/') ? 'num' : /[a-z]/i.test(m[0]) ? (m[0].split(/\s/)[0].replace('.', '').length > 4 ? 'longmonth' : 'shortmonth') : 'year');
  styles.delete('year'); if (styles.size > 1) add('dates', 'mid', 'Your dates are written in different styles (e.g. “Sept 2023” and “09/2023”).', 'Use one style everywhere: “Sept 2023 – June 2024”.');
  const bulletLines = lines.filter(l => /^[-•*▪●◦·]\s/.test(l));
  const marks = new Set(bulletLines.map(l => l[0])); if (marks.size > 1) add('bullets', 'low', 'You use different bullet symbols.', 'Use one bullet style throughout.');
  if (bulletLines.length >= 4) { const dots = bulletLines.filter(l => /\.$/.test(l)).length; if (dots && dots < bulletLines.length) add('fullstops', 'low', `${dots} of your ${bulletLines.length} bullet points end with a full stop, the rest don’t.`, 'Pick one: all with full stops, or none.'); }
  const words = (text.match(/\S+/g) || []).length;
  if (words > 750) add('length', 'high', `Your CV is about ${words} words, which usually runs past one page.`, 'UK finance CVs are one page. Cut the weakest lines first.');
  if (words < 220) add('length', 'mid', `Your CV is only about ${words} words. There’s room for more evidence.`, 'Use the space: a line with a number for every role.');
  if (/\blinkedin\b/i.test(text) && !LINKEDIN_RX.test(text) && !(file?.links || []).some(u => LINKEDIN_RX.test(u))) add('linkedin', 'mid', 'Your CV mentions LinkedIn, but we can’t see a working address.', 'Make “LinkedIn” a link to linkedin.com/in/your-name, or write the address out.');
  if (/\b(profile|personal statement|about me|summary|objective)\b/i.test(lines.slice(0, 8).join(' ')) && /\b(hardworking|motivated|passionate|driven|team player)\b/i.test(text)) add('profile', 'mid', 'Your profile is generic adjectives (“motivated”, “hardworking”).', 'Cut it, or make it one line with your target role and one real fact.');
  // bullets per job (from the generic template we were sent: "most important first"; for students 2–5 is right)
  { let cur = 0, heavy = 0; for (const l of lines) { if (/^[-•*▪●◦·]\s/.test(l)) cur++; else { if (cur > 5) heavy++; cur = 0; } } if (cur > 5) heavy++;
    if (heavy) add('bullets-many', 'mid', `${heavy === 1 ? 'One job has' : heavy + ' jobs have'} more than 5 bullet points.`, 'Keep the 3–4 strongest, most important first. Screeners read the first two.'); }
  // typos: a fixed list of common misspellings (deterministic; we never guess)
  { const hit = []; for (const [bad, good] of TYPOS) if (new RegExp('\\b' + bad + '\\b', 'i').test(text)) hit.push(`“${bad}” → “${good}”`);
    if (hit.length) add('typos', 'high', `Possible typo${hit.length > 1 ? 's' : ''}: ${hit.slice(0, 3).join(', ')}.`, 'Fix it. One typo can be enough for a screener to stop reading.'); }
  // one point per bullet, ideally one line: screeners skim the first 10–15 seconds
  { const long = bulletLines.filter(l => (l.match(/\S+/g) || []).length > 26).length; if (long) add('bullet-long', 'low', `${long} bullet point${long > 1 ? 's are' : ' is'} over two lines.`, 'One point per bullet, ideally one line. Split it or cut it.'); }
  const ODD = /^(my journey|about me|hobbies|other stuff|things i like|work history & stuff)$/i; if (lines.some(l => ODD.test(l))) add('headings', 'mid', 'Some section headings aren’t standard, so screening software may not recognise them.', 'Use: Education, Work Experience, Extracurricular Activities, Skills & Interests.');
  // ---- file-level (only when the upload step passes it) ----
  if (file?.kind === 'docx') {
    const d = file.documentXml || '';
    const pages = +((file.appXml || '').match(/<Pages>(\d+)<\/Pages>/) || [])[1] || null;
    if (pages > 1) add('pages', 'high', `Your Word file is ${pages} pages.`, 'Cut it to one page.');
    if (/<w:drawing>|<w:pict>/.test(d)) add('photo', 'high', 'Your CV has an image or photo.', 'Remove it. UK firms don’t want photos, and screening software can’t read images.');
    if (/<w:txbxContent>/.test(d)) add('textbox', 'high', 'Some of your CV is inside text boxes.', 'Screening software often skips text boxes. Put everything in normal text.');
    if (/<w:cols [^>]*w:num="[2-9]"/.test(d)) add('columns', 'high', 'Your CV uses two columns.', 'Use one column: screening software can read two columns in the wrong order.');
    const fonts = new Set([...d.matchAll(/w:ascii="([^"]+)"/g)].map(m => m[1])); if (fonts.size > 2) add('fonts', 'mid', `Your CV uses ${fonts.size} fonts.`, 'Use one font, e.g. Times New Roman or Calibri, 10.5–11pt.');
    const sizes = [...d.matchAll(/<w:sz w:val="(\d+)"/g)].map(m => +m[1] / 2); if (sizes.length && sizes.filter(x => x < 10).length > sizes.length / 3) add('small', 'mid', 'Much of your text is smaller than 10pt.', 'Body text 10.5–11pt. Cut words rather than shrinking them.');
    const blanks = (d.match(/<w:p(?: [^>]*)?>(?:<w:pPr>(?:(?!<\/w:pPr>).)*<\/w:pPr>)?<\/w:p>/g) || []).length; if (blanks > 12) add('spacing', 'low', 'You use lots of blank lines for spacing.', 'Use paragraph spacing instead, so it doesn’t break when you edit.');
    // dates aligned right? A paragraph with a date range but no tab and not in a table = dates inline in the text.
    const paras = d.split(/<\/w:p>/); let inline = 0, dated = 0;
    for (const p of paras) { const t = (p.match(/<w:t[^>]*>([^<]*)<\/w:t>/g) || []).map(x => x.replace(/<[^>]+>/g, '')).join(''); if (!/(19|20)\d\d\s*[–-]\s*((19|20)\d\d|present)/i.test(t)) continue; dated++; if (!/<w:tab\/>|<w:ptab|<w:jc w:val="right"\/>/.test(p) && !/<w:tc>/.test(p)) inline++; }
    if (dated >= 2 && inline >= dated / 2) add('align', 'mid', 'Your dates sit inside the text instead of lined up on the right.', 'Put dates on the right edge (a right tab), so a screener can scan them in one glance.');
    const colours = new Set([...d.matchAll(/<w:color w:val="([0-9A-Fa-f]{6})"/g)].map(m => m[1].toUpperCase()).filter(c => !/^(000000|0D0D0D|1A1A1A|111111|222222|262626|333333|404040|595959)$/.test(c)));
    if (colours.size) add('colour', 'mid', 'Your CV uses coloured text.', 'Keep it all black. Colour looks like a design CV, and some screening software reads it badly.');
    const rels = file.relsXml || ''; if (/\blinkedin\b/i.test(text) && !/linkedin\.com\/in\//i.test(rels) && !LINKEDIN_RX.test(text)) add('linkedin-link', 'mid', 'The word “LinkedIn” on your CV isn’t linked to your profile.', 'Make it a hyperlink to linkedin.com/in/your-name.');
  }
  if (file?.kind === 'pdf') {
    if (file.pages > 1) add('pages', 'high', `Your PDF is ${file.pages} pages.`, 'Cut it to one page.');
    if (/canva|photoshop|illustrator|indesign|figma/i.test(`${file.producer || ''} ${file.creator || ''}`)) add('design-tool', 'high', `Your PDF was made in ${(`${file.producer} ${file.creator}`.match(/canva|photoshop|illustrator|indesign|figma/i) || [''])[0]}.`, 'Design-tool CVs often read in the wrong order for screening software. Use Word with one column.');
    if (Array.isArray(file.links) && /\blinkedin\b/i.test(text) && !LINKEDIN_RX.test(text) && !file.links.some(u => LINKEDIN_RX.test(u))) add('linkedin-link', 'mid', 'The word “LinkedIn” on your CV isn’t a working link.', 'Link it to linkedin.com/in/your-name.');
  }
  const SEV = { high: 3, mid: 2, low: 1 };
  return { notes: notes.sort((a, b) => SEV[b.sev] - SEV[a.sev]), checkedFile: !!file };
}

// ---------- fill: write the student's own answers into their CV text ----------
const clean = v => String(v || '').trim().replace(/\s+/g, ' ').replace(/[.;]+$/, '');
export function validSlot(slot, v) {
  const t = clean(v); if (!t) return false;
  if (t.split(/\s+/).length > 30) return false;
  if (slot === 'linkedin') return LINKEDIN_RX.test(t);
  if (/https?:\/\//i.test(t)) return false;
  if (slot === 'roleDates' || slot === 'eduDates') return /(19|20)\d\d/.test(t);
  if (slot === 'grade') return GRADE_RX.test(t);
  return true;
}
export function fillSlots(raw, fills = {}) {
  let L = String(raw || '').replace(/\r/g, '').split('\n'); const applied = [], rejected = [];
  const idx = rx => L.findIndex(l => rx.test(l));
  const head = h => L.findIndex(l => new RegExp('^\\s*' + h + '\\s*$', 'i').test(l.trim()));
  const sectionEnd = i => { let j = i + 1; while (j < L.length && !(/^[A-Z][A-Z &/]{3,}$/.test(L[j].trim()) && L[j].trim().length < 40)) j++; while (j > i + 1 && !L[j - 1].trim()) j--; return j; };
  for (const [key, val] of Object.entries(fills)) {
    const [slot, org] = key.split(/:(.+)/); const v = clean(val);
    if (!validSlot(slot, v)) { if (v) rejected.push({ key, reason: 'doesn’t look right' }); continue; }
    if (slot === 'linkedin' || slot === 'email') { let i = idx(/@|\+44|\b07\d{3}|\|/); if (i < 0 || i > 4) { L.splice(1, 0, v); } else L[i] = L[i].trimEnd() + ' | ' + v; applied.push(key); continue; }
    const eduH = head('education');
    if (slot === 'grade' || slot === 'degree' || slot === 'eduDates' || slot === 'school' || slot === 'modules') {
      if (eduH < 0) { L.push('', 'EDUCATION', v); applied.push(key); continue; }
      const uniI = L.findIndex((l, i) => i > eduH && /universit|college|school of|\blse\b|\bucl\b|imperial/i.test(l));
      if (slot === 'eduDates' && uniI > 0) L[uniI] = L[uniI].trimEnd() + ' — ' + v;
      else if (slot === 'school') L.splice(sectionEnd(eduH), 0, (/^a-?levels?|^ib\b|^btec/i.test(v) ? v : 'A-levels: ' + v));
      else if (slot === 'modules') { let at = uniI > 0 ? uniI + 1 : eduH + 1; while (at < L.length && L[at].trim() && !/a-?levels?|school|college|sixth form/i.test(L[at]) && at < sectionEnd(eduH)) at++; L.splice(at, 0, /^(relevant |key )?modules?\s*:/i.test(v) ? v : 'Relevant modules: ' + v); }
      else { let at = uniI > 0 ? uniI + 1 : eduH + 1; while (at < L.length && /^\s*((jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\.?\s+)?(19|20)\d\d|^\s*(BSc|BA|MSc|MA|MEng|BEng|LLB)\b/i.test(L[at])) at++;
        L.splice(at, 0, slot === 'grade' && !/predicted|expected|achieved|on track/i.test(v) ? 'Predicted ' + v : v); }
      applied.push(key); continue;
    }
    if (slot === 'roleDates' || slot === 'roleTitle') {
      const i = L.findIndex(l => org && l.includes(org) && !/^\s*[-•*]/.test(l)); if (i < 0) { rejected.push({ key, reason: 'job not found' }); continue; }
      if (slot === 'roleDates') L[i] = L[i].replace(/\s+$/, '') + ' — ' + v; else L.splice(i + 1, 0, v);
      applied.push(key); continue;
    }
    if (slot === 'extra') { const sk = idx(/^\s*skills/i); const block = ['EXTRACURRICULAR ACTIVITIES', ...v.split(/\s*[;\n]\s*/).map(x => '- ' + x)];
      if (sk > 0) L.splice(sk, 0, ...block, ''); else L.push('', ...block); applied.push(key); continue; }
    if (['tech', 'languages', 'certs', 'interests'].includes(slot)) {
      const label = { tech: 'Technical Skills', languages: 'Languages', certs: 'Certifications', interests: 'Interests' }[slot];
      const nextLine = h => { for (let q = h + 1; q < L.length; q++) if (L[q].trim()) return /^[A-Z][A-Z &/]{3,}$/.test(L[q].trim()) ? -1 : q; return -1; };
      if (slot === 'interests' || slot === 'tech') {
        const labelRx = slot === 'interests' ? /^\s*[-•*]?\s*interests?\s*:/i : /^\s*[-•*]?\s*(technical skills|skills|tools)\s*:/i;
        const headRx = slot === 'interests' ? /^\s*interests?\s*$/i : /^\s*(technical )?skills\s*$/i;
        const ii = idx(labelRx); if (ii >= 0) { L[ii] = label + ': ' + v; applied.push(key); continue; }
        const hh = idx(headRx); const nl = hh >= 0 ? nextLine(hh) : -1;
        if (nl > 0 && !/:/.test(L[nl])) { L[nl] = v; applied.push(key); continue; }
      }
      if (slot === 'interests') {
        const sk0 = idx(/^\s*skills/i); if (sk0 >= 0) for (let q = sk0 + 1; q < sectionEnd(sk0); q++) if (/ · /.test(L[q])) L[q] = L[q].split(' · ')[0]; }
      let sk = idx(/^\s*skills/i); if (sk < 0) { L.push('', 'SKILLS & INTERESTS'); sk = L.length - 1; }
      L.splice(sectionEnd(sk), 0, `${label}: ${v}`); applied.push(key); continue;
    }
  }
  return { text: L.join('\n'), applied, rejected };
}

// ---------- the free assessment's home truth: "Is anything missing from my CV?" (same shape as homeTruths items) ----------
// Append this to homeTruths(...).items. Shows the top 3 missing boxes (high/mid only), and how full the template is.
export function missingTruth(raw, { route = '' } = {}) {
  const c = templateCheck(raw, { route }); const L = layoutCheck(raw);
  const top = c.missing.filter(m => m.weight >= 2).slice(0, 3).map(m => m.label.replace(/^Dates for every job \((.+)\)$/, 'dates for $1').replace(/^Job title for every job \((.+)\)$/, 'a job title for $1'));
  const typo = L.notes.find(n => n.key === 'typos');
  const list = top.length ? top.map(t => /^(LinkedIn|A-levels)/.test(t) ? t : t[0].toLowerCase() + t.slice(1)).join(', ').replace(/, ([^,]*)$/, ' and $1') : '';
  return { q: 'Is anything missing from my CV?', a: top.length || typo ? 'Yes.' : 'Not much.',
    truth: 'Screeners expect the same boxes on every CV: dates, grade, modules, LinkedIn, skills. An empty box reads like something to hide.',
    you: (top.length ? `Yours is missing ${list}.` : 'Every important box is filled. Now make each line prove something.') + (typo ? ' ' + typo.say : ''),
    help: `Members fill every gap in the deep review. Your CV has ${c.filled} of ${c.boxes} boxes filled.`, missing: c.missing, layout: L.notes,
    tips: tipsFor([...c.missing.filter(m => m.weight >= 2).map(m => 'slot:' + m.slot), ...L.notes.map(n => 'layout:' + n.key)], 2) };
}

// Add a new line to the CV (e.g. an interview story that isn't on it yet). Goes under EXTRACURRICULAR ACTIVITIES
// (created before SKILLS if missing). The student's own words only; the deep review sharpens it afterwards.
export function addCvLine(raw, line, { heading = 'EXTRACURRICULAR ACTIVITIES' } = {}) {
  const v = String(line || '').trim().replace(/\.$/, ''); if (!v || v.split(/\s+/).length > 40) return { text: raw, added: false };
  const L = String(raw || '').replace(/\r/g, '').split('\n');
  let h = L.findIndex(l => /^\s*(extra-?curricular|positions of responsibility|other experience|other|activities|leadership|societies)/i.test(l.trim()) && l.trim().length < 45);
  if (h < 0) { const sk = L.findIndex(l => /^\s*skills/i.test(l)); const block = [heading, '- ' + v, '']; if (sk > 0) L.splice(sk, 0, ...block); else L.push('', ...block); return { text: L.join('\n'), added: true }; }
  const HEAD = /^(education|(work |relevant )?experience|employment|skills( & interests| and interests)?|technical skills|interests|languages|certifications?|projects|awards|achievements|references)\b\s*(:|$)/i;
  let j = h + 1; while (j < L.length && !HEAD.test(L[j].trim()) && !(/^[A-Z][A-Z &/]{3,}$/.test(L[j].trim()) && L[j].trim().length < 40)) j++; while (j > h + 1 && !L[j - 1].trim()) j--;
  L.splice(j, 0, '- ' + v); return { text: L.join('\n'), added: true };
}
