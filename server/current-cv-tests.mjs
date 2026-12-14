import {sql} from '../lib/report-store.mjs';
import {ownerItemScope} from './owner-test-profiles.mjs';
// Engine input is five marks per section. Preserve the raw test results separately.
export function currentTestMarks(quiz={},attempts=[]){
 const marks={};
 for(const section of ['numerical','commercial']){
  const recent=attempts.filter(x=>{const p=(x.data||x)[section];return p&&Number.isFinite(p.correct)&&p.total>0&&p.correct>=0&&p.correct<=p.total;}).slice(0,3).map(x=>{const p=(x.data||x)[section];return p.correct/p.total;});
  if(Number.isInteger(quiz[section+'Correct'])&&!quiz.skipped)recent.push(quiz[section+'Correct']/5);
  if(recent.length)marks[section]=Math.round(Math.max(...recent.slice(0,3))*5);
 }
 return Object.keys(marks).length?marks:{skipped:true};
}
export async function accountTestMarks(accountId,quiz={},since=null){
 const principal='account:'+accountId,scope=await ownerItemScope(principal);
 const attempts=await sql().query("SELECT data FROM desk_value_items WHERE principal=$1 AND kind='test' AND coalesce(data->>'_ownerTestAssessmentId','')=$2 AND ($3::timestamptz IS NULL OR created_at >= $3) ORDER BY created_at DESC LIMIT 100",[principal,scope,since]);
 return currentTestMarks(quiz,attempts);
}
export function quizWithMarks(quiz,marks){return {...quiz,skipped:marks.skipped===true,numericalCorrect:marks.numerical,commercialCorrect:marks.commercial};}
