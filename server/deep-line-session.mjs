import {runFramework,overallScore,parseCv} from '../lib/cv-fault-framework.mjs';
import {memberInterview} from '../lib/member-interview.mjs';
import {previewReviewLine} from '../deep-line-preview.mjs';
export {previewReviewLine};
export function sourceSpan(cv,line){if(cv.includes(line))return line;const rx=new RegExp(line.split(/\s+/).map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s+'));return cv.match(rx)?.[0]||null;}
export function startLineReview(cv,{route='',tests=null}={}){
 const seen=new Set(),lines=runFramework(cv,{route})._all||[];
 const items=lines.flatMap((f,i)=>{const original=sourceSpan(cv,f.text);if(!original||seen.has(original))return [];seen.add(original);return [{id:'line:'+i,kind:'line',original,role:f.role||'',answers:{did:'',result:''},state:'todo'}];});
 for(const q of memberInterview(cv,route).competencies||[])if(q.status==='missing')items.push({id:'gap:'+q.competency,kind:'gap',competency:q.competency,original:'',role:'',label:'No example of '+q.competency+' yet',answers:{did:'',result:''},state:'todo'});
 const score=overallScore(cv,{route,tests}).score;return {v:1,route,tests,baseCv:cv,workingCv:cv,before:score,score,position:0,items:items.slice(0,8),status:items.length?'draft':'complete'};
}
export function validateLineAnswers(value){if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!['did','result','edit'].includes(k))||Object.values(value).some(v=>typeof v!=='string'||v.length>3000))throw Error('Keep each answer under 3,000 characters.');return {did:value.did||'',result:value.result||'',...(Object.hasOwn(value,'edit')?{edit:value.edit}:{})};}
export function changeLineReview(input,{action,id,answers}){
 const s=structuredClone(input),item=s.items[s.position];if(!item||item.id!==id)throw Error('This line has changed. Refresh to continue.');
 item.answers=validateLineAnswers(answers);if(action==='draft')return s;
 if(action==='skip')item.state='skipped';
 else if(action==='use'){
  const preview=previewReviewLine(s,item,item.answers);
  if(!preview.line?.trim()||preview.cvText===s.workingCv)throw Error(item.kind==='gap'?'Add your own example first; keep it under 40 words.':'Add what you did or what happened, or skip this line.');
  item.state='saved';item.after=preview.line;s.workingCv=preview.cvText;s.score=preview.after;
 }else throw Error('Choose a review action.');
 s.position++;s.status=s.position>=s.items.length?'complete':'draft';return s;
}
export function reviewCvChoices(cv){return parseCv(cv).lines.filter(l=>['internship','experience','positions'].includes(l.section)).map(l=>({text:l.text,role:l.role||''}));}
