import {runFramework} from '../lib/cv-fault-framework.mjs';
import {cvRoleLabel} from '../cv-role-display.mjs';
export const focusKey=s=>String(s||'').replace(/^\s*[-•*]\s*/,'').replace(/\s+/g,' ').replace(/[.]$/,'').trim();
export function cvFocus(cv,route=''){
 const f=runFramework(cv,{route}),focus=(f.focus||[]).slice(0,5),keys=new Set(focus.map(x=>focusKey(x.text))),decorate=l=>({...l,role:cvRoleLabel(cv,l.text,l.role)});
 return {focus:focus.map(decorate),focusMore:f.focusMore||0,moreLines:(f._all||[]).filter(l=>l.tier!=='ready'&&!keys.has(focusKey(l.text))).map(decorate)};
}
export function orderFixSession(session){
 const f=cvFocus(session.originalCv,session.route),rank=new Map(f.focus.map((l,i)=>[focusKey(l.text),i]));
 session.lines.sort((a,b)=>(rank.get(focusKey(a.text))??999)-(rank.get(focusKey(b.text))??999));
 session.lines.forEach(l=>{l.core=rank.has(focusKey(l.text));l.aimFor=f.focus.find(f=>focusKey(f.text)===focusKey(l.text))?.aimFor||null;});
 return f;
}
