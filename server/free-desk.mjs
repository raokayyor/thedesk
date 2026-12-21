import {deskReady,cvDial,practiceDial} from '../lib/desk-ready.mjs';
import {overallScore,runFramework} from '../lib/cv-fault-framework.mjs';
import {datedAttempts} from './member-desk.mjs';
import {insightById,insightForLine} from '../data/practitioner-insights.mjs';
import {nextExploreDeadline,matchesDeadlineRoute} from '../lib/explore-deadline.mjs';
export const firstSentence=text=>String(text||'').match(/^.*?[.!?](?:["”])?(?=\s|$)/s)?.[0]||String(text||'');
export function buildFreeDesk({cvText='',route='',attempts=[],programmes=[],resultHref='',now=new Date()}={}){
 const hasCv=!!cvText.trim(),framework=hasCv?runFramework(cvText,{route}):null;
 const history=datedAttempts(attempts),dials={cv:hasCv?cvDial(overallScore(cvText,{route})):null};
 for(const key of Object.keys(history))dials[key]=practiceDial(history[key],now);
 const source=hasCv?insightForLine(framework?.focus?.[0]||framework?._all?.[0]):insightById('kr-responsible-for');
 const deadline=nextExploreDeadline(programmes.filter(p=>matchesDeadlineRoute(p,route)),now);
 return {hasCv,fixCount:framework?.focus?.length||0,resultHref:hasCv?resultHref:'',dials,
  applying:deskReady({stage:'applying',dials,partial:true}),interview:deskReady({stage:'interview',dials,partial:true}),
  note:source?{id:source.id,by:source.by,text:firstSentence(source.note)}:null,
  deadline:deadline?{firm:deadline.firm,programme:deadline.name,days:deadline.days,href:'/tracker.html'}:null};
}
