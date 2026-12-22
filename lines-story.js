import {compactLockedCvMarkup} from './locked-cv-ui.mjs';
import {firstFixInsightMarkup,practitionerInsightMarkup} from './practitioner-insights-ui.js';
import {cleanRolePart} from './cv-role-display.mjs';
import {keepLinesMarkup,founderNoteMarkup} from './line-evidence-ui.js';
import {firstFixMarkup} from './free-first-fix.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function linesStoryMarkup(entry){
 const n=entry.lineCount,t=entry.teaser,h=entry.hurtingCount||0,s=entry.sharpenCount||0;
 const clauses=[h?`${h} ${h===1?'is':'are'} actively hurting you.`:'',s?`${s} ${s===1?'needs':'need'} sharpening.`:''].filter(Boolean).join(' ');
 return `<article class="swipe-card lines-e2" aria-label="Your CV"><div class="card-top"><h3 class="card-title">${entry.firstName?esc(entry.firstName)+', your CV review':'Your CV review'}</h3><span>1 of 6</span></div><div class="lines-hero"><strong>${n}</strong><h4>${n===1?'of your lines would get you marked down':'of your lines would get you marked down'}</h4></div><p class="lines-split">${esc(clauses||'No weak lines were flagged.')}</p>${t?`<section class="lines-teaser"><div class="lines-teaser-top"><b class="${t.tier==='sharpen'?'sharpen':''}">HERE’S ONE · ${t.tier==='hurting'?'HURTING':t.tier==='sharpen'?'TO SHARPEN':'ALREADY STRONG'}</b><small>${esc(cleanRolePart(t.label))}</small></div><p class="lines-opened">${esc(t.text)}</p><p class="lines-note">${esc(t.why)}</p>${entry.member?'':firstFixMarkup(entry)}${entry.member?practitionerInsightMarkup(entry.lineInsight):firstFixInsightMarkup(entry.lineInsight)}</section>`:''}${compactLockedCvMarkup(entry.lockedLines)}${keepLinesMarkup(entry.keep)}</article>`;
}
