import {founderNote} from './data/founder-notes.mjs';
import {safeCvText} from './cv-output-guard.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function keepLinesMarkup(keep=[]){return keep.length?'<section class="keep-lines" aria-label="Leave these alone"><h4>Leave these alone</h4>'+keep.slice(0,3).map(l=>'<article><small>'+esc(safeCvText(l.label,''))+'</small><blockquote>'+esc(l.text)+'</blockquote><p>'+esc(safeCvText(l.why,'Keep the evidence in this line.'))+'</p></article>').join('')+'</section>':'';}
export function founderNoteMarkup(fault){const n=founderNote(fault);if(!n)return '';const video=n.video&&/^\/(?!\/)[\w/.-]+\.(mp4|webm)$/i.test(n.video)?n.video:null;return '<aside class="founder-note"><img src="/assets/kayyor-rao.jpg" alt="Kayyor Rao" width="30" height="30"><div><b>Kayyor Rao</b><p>'+esc(safeCvText(n.note,''))+'</p>'+(video?'<video controls preload="none" playsinline src="'+esc(video)+'" aria-label="Kayyor’s note"></video>':'')+'</div></aside>';}

if(typeof document!=='undefined'&&!document.querySelector('[data-assessment-editing]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/assessment-editing.css';css.dataset.assessmentEditing='';document.head.append(css);}
