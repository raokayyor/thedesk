// Evidence-only practice rubric. Quotes are exact answer spans; no model supplies marks.
export const GENERIC_TEAMWORK_ANSWER='I thrive in collaborative environments. In a group project, we divided tasks, communicated effectively and delivered on time.';
const actions=/\b(?:organised|organized|allocated|checked|built|created|analysed|analyzed|compared|reconciled|called|asked|resolved|proposed|suggested|changed|wrote|prepared|tested|scheduled|assigned|explained|trained|reviewed|negotiated|calculated|presented)\b/i;
export function scoreTeamworkAnswer(answer){
 const text=String(answer||'').trim(),words=text.match(/\S+/g)||[],sentences=text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[];
 const find=fn=>sentences.map(s=>s.trim()).find(fn)||'',own=s=>/\bI\b/i.test(s)&&actions.test(s);
 const role=find(s=>/\bI\b/i.test(s)&&/\b(?:responsible|led|was the|my role|took|organised|organized|coordinated|managed|allocated|built|created)\b/i.test(s));
 const situation=find(s=>/\b(?:during|when|last|at|while|in our|in my|for our)\b/i.test(s)&&/\b(?:project|shift|internship|event|team|deadline|client|competition|society|job|presentation|week)\b/i.test(s)&&!/\b(?:always|usually|generally)\b/i.test(s));
 const action=find(own);
 const result=find(s=>/\b(?:result|achieved|reduced|increased|saved|raised|completed|finished|delivered|met|resolved|approved|won|improved|passed)\b/i.test(s)&&/\b(?:by|to|before|on time|deadline|as a result|so that|which meant|result was|resulted|without)\b|\d|[£%]/i.test(s));
 const reflection=find(s=>/\b(?:learned|learnt|next time|would do|would use|would change|taught me|again I|in future)\b/i.test(s));
 const filler=/\b(?:thrive in|collaborative environment|team player|excellent communication|passionate about|synergy|leverage|hardworking)\w*/i.test(text);
 const concise=words.length>=40&&words.length<=200&&!filler;
 const rows=[['Your role is clear',2,role],['A specific situation',2,situation],['What you actually did',2,action],['A result or what changed',2,result],['Reflection',1,reflection],['Concise, no filler',1,concise?find(s=>!!s):'']].map(([label,max,evidence])=>({label,max,score:evidence?max:0,evidence}));
 return {score:rows.reduce((n,r)=>n+r.score,0),rows,words:words.length};
}
