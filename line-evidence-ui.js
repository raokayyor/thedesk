
import {safeCvText} from './cv-output-guard.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function keepLinesMarkup(keep=[]){return keep.length?'<section class="keep-lines" aria-label="Leave these alone"><h4>Leave these alone</h4>'+keep.slice(0,3).map(l=>'<article><small>'+esc(safeCvText(l.label,''))+'</small><blockquote>'+esc(l.text)+'</blockquote><p>'+esc(safeCvText(l.why,'Keep the evidence in this line.'))+'</p></article>').join('')+'</section>':'';}
export function founderNoteMarkup(){return '';}

if(typeof document!=='undefined'&&!document.querySelector('[data-assessment-editing]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/assessment-editing.css';css.dataset.assessmentEditing='';document.head.append(css);}
