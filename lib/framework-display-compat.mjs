// Legacy paid-page presentation helpers only; findings remain in the supplied framework.
import {sectionsCheck} from './cv-fault-framework.mjs';
export function lineMissingChips(line,validatedDraft){
 if(!line)return [];
 const faults=new Set(line.faults||[]),labels=[];const add=label=>{if(!labels.includes(label))labels.push(label);};
 for(const gap of String(validatedDraft?.line||'').match(/\[[^\]]+\]/g)||[]){
  if(/who|audience|recipient|used/i.test(gap))add('+ who used it');
  if(/what.*(?:show|achiev|chang)|finding|conclusion|outcome|result|impact/i.test(gap))add('+ what it achieved');
  if(/how many|number|scale|volume|amount/i.test(gap)&&faults.has('no_number'))add('+ a number');
  if(/contribution|your.*(?:task|action|role)|you.*did/i.test(gap))add('+ what you did');
 }
 if(faults.has('duty_not_achievement')||faults.has('exposure_not_contribution')||faults.has('weak_verb'))add('+ what you did');
 if(faults.has('membership_only'))add('+ your contribution');
 if(faults.has('soft_claim')||faults.has('skill_claim_no_evidence'))add('+ a real example');
 if(faults.has('no_outcome'))add('+ what it achieved');
 if(faults.has('no_number'))add('+ a number');
 if(faults.has('too_short'))add('+ the task and context');
 if(faults.has('self_undermining'))add('+ your contribution');
 if(labels.length<2&&faults.has('no_outcome'))add('+ why it mattered');
 if(labels.length<2)add('+ evidence behind the claim');
 return labels.slice(0,3);
}

// [RAO] Interest follow-up wording supplied for editorial approval. No score penalty is added by these prompts.
const LEGACY_INTEREST_TRAPS=[
 {id:'markets',match:/\b(investing|markets?|trading)\b/i,question:'What market story are you following?',alternative:'Pitch me a stock.',prep:['Choose a company or market story you genuinely follow.','Explain your view and one risk; use figures you can substantiate.']},
 {id:'writing',match:/\b(blog|newsletter)\b/i,question:'What was your last piece about?',prep:['Re-read your most recent piece and prepare its main point.','Explain why you wrote it and what you learned; do not invent readership or feedback.']},
 {id:'sports',match:/\b(?:football|netball|rugby|cricket|hockey|basketball|sports?)\b.*\bteam\b|\bteam\b.*\b(?:football|netball|rugby|cricket|hockey|basketball|sports?)\b/i,question:'What was your role in the team?',prep:['Describe your actual role in the team.','Prepare one occasion when your own contribution mattered.']},
 {id:'reading',match:/\breading\b/i,question:'What are you reading now, and what did you take from it?',prep:['Name something you are actually reading now.','Explain one idea you took from it and your own view.']},
 {id:'travel',match:/\btravell?ing\b/i,question:'Where, and what did you learn?',prep:['Choose a trip you actually took.','Explain one specific thing you learned, rather than listing destinations.']}
];
export function skillsInterestsCard(raw,unlocked=false){
 const cv=parseCv(raw),flagged=CV_GAPS.filter(g=>['skills_as_claims','interests_generic'].includes(g.id)&&g.check(cv)).map(g=>g.id);
 let softClaim;for(const line of cv.skillsLines){const hit=line.match(RX.softClaim);if(hit){softClaim=line.split(/[,;·]/).find(piece=>piece.toLowerCase().includes(hit[0].toLowerCase()))?.replace(/^skills:\s*/i,'').trim()||hit[0];break;}}
 let trap;for(const line of cv.interestLines){for(const interest of line.replace(/^interests?:\s*/i,'').split(/[,;·]/).map(s=>s.trim().replace(/\.$/,''))){const match=LEGACY_INTEREST_TRAPS.find(t=>t.match.test(interest));if(match){trap={interest,question:match.id==='markets'&&/investing|trading/i.test(interest)?match.alternative:match.question,prep:match.prep};break;}}if(trap)break;}
 if(!flagged.length&&!trap)return null;
 const tool=(cv.skillsLines.join(' ')+' '+cv.lines.filter(l=>['experience','internship','positions'].includes(l.section)).map(l=>l.text).join(' ')).match(/\b(?:Excel|Python|SQL|PowerPoint|VBA)\b/i)?.[0],evidence=cv.lines.find(l=>['experience','internship','positions'].includes(l.section)&&tool&&new RegExp('\\b'+tool+'\\b','i').test(l.text));
 const rewrite=tool?(tool+': '+(evidence?.text||'[Describe a real task you completed with this tool and its result.]')):'[Replace the soft-skill claim with one specific action and result from your experience.]';
 return {flags:flagged,...(softClaim?{softClaim}:{}),...(trap?{interest:trap.interest,question:trap.question}:{}),...(unlocked?{rewrite,prep:trap?.prep||['Choose one real example that supports the skill you have claimed.','Be ready to explain your own action and the result.']}:{})};
}


export function sectionsPreview(raw,{unlocked=false,member=false}={}) {return sectionsCheck(raw).map(({id,says,wrong,change,rewrite},i)=>({id,says,...(unlocked||member||i===0?{wrong}:{}),...(member||unlocked?{change}:{}),...(member?{rewrite}:{})}));}

