import {cleanUniversityLabel,cleanCourseLabel} from './education-display.mjs';
// Contact details are not assessment evidence. Remove them before persistence or AI calls.
export function minimiseCv(raw){return String(raw||'').split(/\r?\n/).map(line=>line.replace(/\b(?:date of birth|d\.?o\.?b\.?|born)\s*:?\s*[^|;\n]+/ig,'').replace(/\b(?:home address|postal address|address)\s*:\s*[^|;\n]+/ig,'').replace(/(?:\+44\s?(?:\(0\))?|\b0)(?:[\s().-]*\d){9,10}\b/g,'').replace(/\b(?:telephone|phone|mobile|tel)\s*:\s*(?=[|;]|$)/ig,'').replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi,'').trim()).filter(line=>line&&!/^\d{1,5}[A-Za-z]?\s+[^|,]{1,65}\b(?:street|road|avenue|lane|close|drive|way|court|place|terrace|gardens|crescent|square|st\.?|rd\.?)\b/i.test(line)).join('\n');}
// PDF headers can put the name beside contact details or on a line after "CV".
export function cvHeaderName(raw){
 const lines=String(raw||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean).slice(0,10);
 for(const line of lines){
  if(/^(?:education|academic qualifications|professional experience|work experience)\b/i.test(line))break;
  let candidate=line.replace(/^(?:curriculum vitae|resume|cv|name)\s*[:|·—–-]\s*/i,'').split(/[|·•,;\t]/)[0];
  candidate=candidate.split(/\b(?:email|e-mail|phone|mobile|tel|linkedin)\s*:?|[\w.+-]+@[\w.-]+|https?:|www\.|\+?\d{3}|(?=University|UNIVERSITY|Education|EDUCATION)/)[0].trim();
  if(/\b(?:university|college|school|curriculum|vitae|resume|profile|summary|education|experience|skills|interests|finance|analyst|intern|student|contact|london|birmingham|manchester|coventry|leeds|bristol|nottingham|greater|united kingdom|personal details)\b/i.test(candidate))continue;
  if(/^\p{L}[\p{L}'’-]+(?:\s+\p{L}[\p{L}'’-]+){1,3}$/u.test(candidate))return candidate;
 }
 return '';
}
export function checkProfile(cv,profile={}){const text=minimiseCv(cv),lines=text.split('\n').map(s=>s.trim()).filter(Boolean),name=String(profile.name||'').trim()||cvHeaderName(text),university=cleanUniversityLabel(String(profile.university||'')||lines.find(l=>/university|college|\bLSE\b/i.test(l))||''),course=cleanCourseLabel(String(profile.course||'')||text.match(/\b(?:BSc|BA|BEng|MEng|MSci|MSc|MA|LLB)\s+(?:\(Hons\)\s*)?([^,;\n.]+)/i)?.[0]||''),grade=String(profile.grade||'')||text.match(/\b(?:Predicted|Expected|Achieved|Awarded)\s*(?:a\s+)?(?:First|1st|2:1|2:2|Upper Second)\b/i)?.[0]||'',experience=lines.filter(l=>/\b(?:intern|analyst|assistant|associate|supervisor|tutor|team member|volunteer)\b/i.test(l)&&/[,—–|]/.test(l)&&!/^[-•]/.test(l)).slice(0,5);return {name,university,course,grade,experience};}
