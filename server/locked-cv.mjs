import {runFramework} from '../lib/cv-fault-framework.mjs';
import {rewriteLine} from '../lib/cv-rewrite.mjs';
import {lineHash} from './your-lines.mjs';
const tags={duty_not_achievement:'Duty, not achievement',exposure_not_contribution:'Exposure, not contribution',no_outcome:'No result',no_number:'No number',weak_verb:'Weak opening verb',soft_claim:'Claim without evidence',skill_claim_no_evidence:'Skill without evidence',membership_only:'Membership without action',too_short:'Too little detail',self_undermining:'Undersells your contribution',team_not_you:'Your part is unclear',buried_point:'Main point is buried',step_not_result:'A step, not a result',no_so_what:'No result',no_scale:'No scale'};
export const faultTags=line=>[...new Set((line.faults||[]).map(id=>tags[id]||'Evidence is unclear'))];
const faulted=framework=>(framework._all||[]).filter(l=>l.tier!=='ready'&&l.faults?.length);
export function lockedCvModel(cv,{route='',originalCv=cv,member=false,records=[],confirmed=null,deadline=null,now=new Date()}={}){
 const fw=runFramework(cv,{route}),original=runFramework(originalCv,{route}),originalKeys=new Set(faulted(original).map(l=>lineHash(l.text)));
 const fixed=new Set(records.filter(r=>r.status==='done'&&originalKeys.has(r.lineHash)).map(r=>r.lineHash));if(confirmed?.confirmed&&originalKeys.has(lineHash(confirmed.original)))fixed.add(lineHash(confirmed.original));
 const seen=new Set();const lines=faulted(fw).flatMap(l=>{const id=lineHash(l.text);if(seen.has(id)||fixed.has(id))return [];seen.add(id);const item={id,text:l.text,tags:faultTags(l),mainTag:faultTags(l)[0]};
  // Authorization precedes generation. Free JSON has no rewrite/aimFor/why/draft field at all.
  if(member){const draft=rewriteLine(l.text);item.rewrite=draft.valid?draft.display:l.text+' [Add what you did and what changed.]';}
  return [item];});
 const date=deadline?.date,days=/^\d{4}-\d{2}-\d{2}$/.test(date||'')?Math.ceil((Date.parse(date+'T00:00:00Z')-Date.parse(now.toISOString().slice(0,10)+'T00:00:00Z'))/86400000):null;
 return {member,fixed:fixed.size,total:fixed.size+lines.length,lines,deadline:deadline?.firm&&days!==null&&days>=0&&days<=14?{firm:deadline.firm,days}:null};
}
export function compactCvLines(cv,{route='',first='',member=false}={}){
 const model=lockedCvModel(cv,{route,member});return {...model,lines:member?model.lines:model.lines.filter(l=>lineHash(l.text)!==lineHash(first))};
}
