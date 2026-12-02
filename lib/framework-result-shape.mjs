// Server-only compatibility metadata for older paid-report consumers.
// Faults, tiers, counts and ordering are still the supplied framework's decisions.
import {runFramework as fixedFramework,parseCv,LINE_FAULTS,verdictFor} from './cv-fault-framework.mjs';
export {verdictFor};
export function runFramework(raw,options){
 const f=fixedFramework(raw,options),cv=parseCv(raw);
 const allFlaggedLines=f._all.map(item=>{
  const full=f.flaggedLines.find(l=>l.text===item.text),source=cv.lines.find(l=>l.text===item.text)||{};
  const why=full?.why||LINE_FAULTS.find(rule=>rule.id===item.faults[0])?.why?.replace('{Screener}',f.screener[0].toUpperCase()+f.screener.slice(1))||null;
  return {...source,...item,...full,why};
 });
 return {...f,allFlaggedLines,lineCount:f.markedCount,evidenceGaps:f.reasons.map(r=>r.text),course:{...f.course,gradeLabel:f.course.grade?.split(':')[0]||'',label:cv.lines.find(l=>l.section==='education')?.text||'Your course'}};
}
