// The Desk · CHEAT SHEET (8 Dec, Kayyor: "a cheat sheet they can download and print… take with them to the interview").
// One A4 page, built from the same terms as Learn, so it never goes out of date. Free: the 10 core concepts.
// Members: one per sector. The page prints cleanly (browser "Save as PDF") and the server can render it to PDF.
import { coreConcepts, learningHub } from './learning-hub.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function cheatSheetData(which = 'core', { member = false } = {}) {
  if (which === 'core') return member ? { title: 'The 10 concepts every interview asks', sub: 'Core concepts · all routes', items: coreConcepts({ member: true }) }
    : { locked: true, title: 'The 10 concepts every interview asks', reason: 'The printable cheat sheets are for members.', preview: '/img/cheat-sheet-preview.png' };
  const h = learningHub(which, { member: true }); if (!h) return null;
  if (!member) return { locked: true, title: h.label, reason: 'Sector cheat sheets are for members.' };
  return { title: h.label + ': the terms to know', sub: h.focus, items: h.terms };
}

export function cheatSheetHtml(which = 'core', { member = false, name = '' } = {}) {
  const d = cheatSheetData(which, { member }); if (!d || d.locked) return null;
  const items = d.items.map(t => `<section><h3>${esc(t.term)}</h3><p>${esc(t.plain)}</p><p class="ex">${esc(t.example)}</p><p class="say">“${esc(t.say)}”</p></section>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(d.title)} | The Desk cheat sheet</title>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@500;600&family=Figtree:wght@400;600;700&display=swap" rel="stylesheet">
<style>
@page{size:A4;margin:11mm 12mm}*{box-sizing:border-box;margin:0}
body{font:8.6pt/1.32 Figtree,Arial,sans-serif;color:#1f2a2e;background:#fff}
header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #1f2a2e;padding-bottom:5pt;margin-bottom:7pt}
h1{font:600 19pt/1.05 "EB Garamond",Georgia,serif}.sub{color:#5d676b;font-size:8.5pt;margin-top:2pt}
.brand{text-align:right;font:700 7.5pt Figtree;letter-spacing:.14em;color:#c4562a}.brand b{display:block;font:600 13pt "EB Garamond",serif;letter-spacing:0;color:#1f2a2e}
main{columns:2;column-gap:9mm}
section{break-inside:avoid;padding:5pt 0 6pt;border-bottom:1px solid #e4ded4}
h3{font:600 11.5pt/1.1 "EB Garamond",Georgia,serif;margin-bottom:2pt}
.ex{color:#5d676b;margin-top:2pt}.ex::before{content:"e.g. ";font-weight:700;color:#c4562a}
.say{margin-top:3pt;font-style:italic;background:#f4f1ec;border-left:2.5pt solid #c4562a;padding:3pt 5pt}
.say::before{content:"Say: ";font-style:normal;font-weight:700;color:#1f2a2e}
footer{margin-top:6pt;display:flex;justify-content:space-between;color:#8a8f92;font-size:7.5pt}
.tip{column-span:all;background:#1f2a2e;color:#f4f1ec;padding:5pt 8pt;border-radius:4pt;margin:0 0 6pt;font-size:8.3pt}
@media screen{body{max-width:210mm;margin:16px auto;padding:0 14px}.print{position:fixed;right:16px;top:16px;font:700 13px Figtree;background:#1f2a2e;color:#fff;border:0;border-radius:99px;padding:10px 16px;cursor:pointer}}
@media print{.print{display:none}}
</style></head><body>
<button class="print" onclick="window.print()">Download / print</button>
<header><div><h1>${esc(d.title)}</h1><div class="sub">${esc(d.sub)}</div></div><div class="brand">CHEAT SHEET<b>The Desk</b></div></header>
<main><div class="tip">How to use it: definition first, then a quick example with numbers, then why it matters. Read it on the way in, then put it away: interviewers notice notes.</div>${items}</main>
<footer><span>${name ? 'Prepared for ' + esc(name) + ' · ' : ''}thedeskfinance.co.uk/learn</span><span>Practise every one out loud on The Desk</span></footer>
</body></html>`;
}
