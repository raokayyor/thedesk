// Reconstruct wrapped PDF bullets without changing words or joining separate claims.
export const CV_BULLET=/^\s*(?:[-•*·▪–]\s*|\d{1,2}[.)]\s+)/;
const heading=/^(?:education|academic(?: background| qualifications)?|experience|work experience|employment|professional experience|internships?|positions(?: of responsibility)?|leadership(?:\s*(?:and|&)\s*(?:activities|experience|positions))?|extra.?curricular(?: activities)?|activities|projects|skills(?: and interests)?|technical skills|interests?(?: and hobbies)?)\s*:?$/i;
const action=/^(?:Built|Led|Managed|Analysed|Analyzed|Compared|Researched|Created|Supported|Helped|Assisted|Responsible for|Worked|Trained|Presented|Negotiated|Organised|Organized|Developed|Wrote|Reconciled|Flagged|Modelled|Modeled|Introduced|Maintained|Served|Attended|Identified|Produced|Prepared|Reviewed|Completed|Delivered|Coordinated|Tracked|Shadowed|Observed|Sat in on)\b/;
const datedRole=s=>/[,|—–]/.test(s)&&/\b(?:19|20)\d{2}\b/.test(s);
const roleHeader=/^(?:(?:member|president|vice president|treasurer|secretary|captain|chair)|(?:[\w&/-]+\s+){0,5}(?:intern|analyst|assistant|associate|manager|officer|engineer|consultant|placement))\s*[,|—–]/i;
const date=/^(?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\b.*\d{4}|(?:19|20)\d{2}(?:\s*[–-].*)?)$/i;
export function logicalCvLines(value){const text=String(value||''),physical=[...text.matchAll(/[^\r\n]+(?:\r\n|\n|\r|$)|(?:\r\n|\n|\r)/g)],out=[];let current=null,section='other';
 for(const match of physical){const raw=match[0],line=raw.trim(),start=match.index,end=start+raw.replace(/[\r\n]+$/,'').length;if(!line){current=null;continue;}
  const isHeading=heading.test(line);if(isHeading)section=/skills/i.test(line)?'skills':/interest/i.test(line)?'interests':/education|academic/i.test(line)?'education':/experience|employment|internship|positions|leadership|activities|projects/i.test(line)?'experience':'other';
  const bullet=CV_BULLET.test(line),hard=isHeading||roleHeader.test(line)||datedRole(line)||date.test(line)||/^(?:Modules?|Relevant modules?|Languages?|Skills|Interests?)\s*:/i.test(line)||/^[A-Z][A-Z &/]{2,60}:?$/.test(line),previous=current?text.slice(current.start,current.end).trim():'';
  const continues=current&&!bullet&&!hard&&!action.test(line)&&(!/[.!?]$/.test(previous)||/^[a-z(]/.test(line));
  if(continues){current.end=end;out[out.length-1]=text.slice(current.start,end).trim();continue;}
  out.push(text.slice(start,end).trim());current=!hard&&(bullet||action.test(line)||['skills','interests'].includes(section))?{start,end}:null;
 }
 return out;
}
export function repairPdfText(value){return logicalCvLines(value).map(line=>line.replace(/\s*[\r\n]+\s*/g,' ')).join('\n');}
