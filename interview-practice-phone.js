import {cvRoleLabel} from './cv-role-display.mjs';
import {parseCv} from './lib/cv-fault-framework.mjs';
import {exportCv} from './lib/cv-template.mjs';
export function questionWithoutName(text,name,phone){if(!phone||!name)return text;const prefix=String(name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return String(text).replace(new RegExp('^'+prefix+'[,!:.]?\\s+','i'),'').replace(/^./,c=>c.toUpperCase());}
export function exampleOrganisation(cv,line){return cvRoleLabel(cv,line);}
export function openPracticeTips(html){
 document.querySelector('#practiceTipsSheet')?.remove();
 const sheet=document.createElement('dialog');sheet.id='practiceTipsSheet';sheet.className='practice-tips-sheet';sheet.setAttribute('aria-label','Tips from Kayyor');sheet.innerHTML='<button class="quiet tips-close" aria-label="Close tips">Close ×</button>'+html;document.body.append(sheet);
 const old=document.activeElement;sheet.querySelector('button').onclick=()=>sheet.close();sheet.onclick=e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right)sheet.close();}};sheet.onclose=()=>{sheet.remove();old?.focus();};sheet.showModal();
}
