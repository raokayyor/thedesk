import {parseCv} from './lib/cv-fault-framework.mjs';
import {exportCv} from './lib/cv-template.mjs';
export function questionWithoutName(text,name,phone){if(!phone||!name)return text;const prefix=String(name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return String(text).replace(new RegExp('^'+prefix+'[,!:.]?\\s+','i'),'').replace(/^./,c=>c.toUpperCase());}
export function exampleOrganisation(cv,line){
 if(!cv||!line)return 'Your example';
 const entry=exportCv(cv).sections.flatMap(s=>s.entries||[]).find(e=>(e.bullets||[]).includes(line));
 const role=parseCv(cv).lines.find(l=>l.text===line)?.role||'',parts=role.split(',').map(x=>x.trim());
 const locationParts=(entry?.location||'').split(',').map(x=>x.trim().toLowerCase());
 const tail=parts.slice(1).filter(p=>!locationParts.includes(p.toLowerCase())&&!/^(UK|United Kingdom|United States|USA|US)$/i.test(p));
 return (tail.at(-1)||entry?.org||'Your example').trim();
}
export function openPracticeTips(html){
 document.querySelector('#practiceTipsSheet')?.remove();
 const sheet=document.createElement('dialog');sheet.id='practiceTipsSheet';sheet.className='practice-tips-sheet';sheet.setAttribute('aria-label','Tips from Kayyor');sheet.innerHTML='<button class="quiet tips-close" aria-label="Close tips">Close ×</button>'+html;document.body.append(sheet);
 const old=document.activeElement;sheet.querySelector('button').onclick=()=>sheet.close();sheet.onclick=e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right)sheet.close();}};sheet.onclose=()=>{sheet.remove();old?.focus();};sheet.showModal();
}
