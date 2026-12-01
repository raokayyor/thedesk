import {roleLabel} from './cv-fault-framework.mjs';

const sectionNames={positions:'Positions',interests:'interests',education:'education',skills:'skills',experience:'experience',internship:'internship'};
const shorten=s=>s.length>20?s.slice(0,19).trimEnd()+'…':s;
const worst=lines=>lines.some(l=>l.tier==='hurting')?'hurting':'sharpen';
// Counts and role metadata only. Never return another flagged line or its diagnosis.
export function lineStorySummary(framework){
 const lines=framework.allFlaggedLines.filter(l=>l.tier==='hurting'||l.tier==='sharpen');
 const roles=new Map(),sections=[];
 for(const line of lines){
  if(line.role&&['experience','internship'].includes(line.section)){
   const key=line.role;if(!roles.has(key))roles.set(key,[]);roles.get(key).push(line);
  }else sections.push(line);
 }
 const ranked=[...roles].map(([role,items],order)=>({role,items,order})).sort((a,b)=>b.items.length-a.items.length||a.order-b.order);
 const top=ranked.slice(0,2),rest=[...ranked.slice(2).flatMap(r=>r.items),...sections];
 const groups=top.map(({role,items})=>{const [title,...org]=roleLabel(role).split(' · ');return {role:title||'Work experience',org:org.length?shorten(org.join(' · ')):null,count:items.length,worst:worst(items)};});
 if(rest.length){
  const names=[...new Set(rest.map(l=>l.role&&['experience','internship'].includes(l.section)?'Other experience':sectionNames[l.section]||'Other sections'))];
  groups.push({role:names.join(', ').replace(/^\p{L}/u,c=>c.toUpperCase()),org:null,count:rest.length,worst:worst(rest)});
 }
 return {lineGroups:groups,hurtingCount:lines.filter(l=>l.tier==='hurting').length,sharpenCount:lines.filter(l=>l.tier==='sharpen').length};
}
