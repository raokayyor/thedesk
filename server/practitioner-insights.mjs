import {numericalStartNote} from './kayyor-notes.mjs';
import {PRACTITIONER_INSIGHTS,insightById,insightsFor} from '../data/practitioner-insights.mjs';
const publicNote=({id,by,role,stage,q,note})=>({id,by,role,stage,q,note});
export function insightsResponse({member=false,view='library',id='',competency=''}={}){
 const count=PRACTITIONER_INSIGHTS.length,people=[...new Set(PRACTITIONER_INSIGHTS.map(n=>n.by))];
 if(view==='test-start')return {member,note:numericalStartNote()};
 if(view==='library')return {member,count,people,notes:(member?PRACTITIONER_INSIGHTS:PRACTITIONER_INSIGHTS.slice(0,2)).map(publicNote)};
 if(view==='count')return {count};
 if(view==='interview')return {member,count,notes:member&&['walk_cv','failure','setback','teamwork','questions'].includes(competency)?insightsFor({competency}):[]};
 const allowed=member?['kr-online-tests','kr-test-week','kr-why-this-bank','kr-research']:['kr-online-tests'];
 return {member,count,notes:allowed.includes(id)?[insightById(id)].filter(Boolean):[]};
}
