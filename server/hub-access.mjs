import {HUB_SECTORS,learningHub as engineHub,coreConcepts,findTerm,hubQuestions,markHubAnswer} from '../lib/learning-hub.mjs';
const bad=(text,status=400)=>{throw Object.assign(Error(text),{status});};
export function hubSector(value){if(typeof value!=='string'||value!=='core'&&!HUB_SECTORS.some(s=>s.key===value))bad('Choose a sector.');return value;}
export function learningHub(sector,{member=false}={}){
 if(sector==='core')return {sector,label:'Core concepts',terms:coreConcepts({member}).filter(t=>t.id.startsWith('core-')),skills:[],member,unlock:member?null:{label:'Unlock every concept',text:'Members get the examples, interview answers, videos and practice for all ten core concepts.',href:'/signup.html?plan=member'}};
 return engineHub(sector,{member});
}
export function hubSearch(q,{member=false}={}){return findTerm(q).flatMap(t=>{const h=learningHub(t.sector,{member}),item=h?.terms.find(x=>x.term===t.term);return item?[{...item,sector:h.sector,sectorLabel:h.label}]:[];});}
export function accessibleHubQuestions(sector,{member=false,ids=null}={}){const h=learningHub(hubSector(sector),{member}),allowed=new Set(h.terms.filter(t=>!t.locked).map(t=>t.id));if(ids!==null&&(!Array.isArray(ids)||!ids.length||ids.length>5||ids.some(id=>typeof id!=='string'||!h.terms.some(t=>t.id===id))))bad('Choose up to five terms from this sector.');if(ids?.some(id=>!allowed.has(id)))bad('This term is part of membership.',403);const picked=hubQuestions(sector,{ids:ids||(member?null:[...allowed]),count:5});return {member,sector,label:h.label,unlock:h.unlock,questions:picked.map(({model,...q})=>q)};}
export function accessibleHubMark(id,answer,{member=false}={}){if(typeof id!=='string'||!/^([a-z]+)-\d+$/.test(id)||typeof answer!=='string'||!answer.trim()||answer.length>18000)bad('Record or type your own answer.');const sector=hubSector(id.slice(0,id.lastIndexOf('-'))),h=learningHub(sector,{member}),term=h.terms.find(t=>t.id===id);if(!term)bad('Choose a term from the hub.');if(term.locked)bad('This term is part of membership.',403);return markHubAnswer(id,answer);}
export {HUB_SECTORS,coreConcepts};
