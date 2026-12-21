import {deskKayyorNote} from './kayyor-notes.mjs';
import {deskReady,cvDial,practiceDial} from '../lib/desk-ready.mjs';
import {overallScore,runFramework} from '../lib/cv-fault-framework.mjs';
import {datedAttempts} from './member-desk.mjs';
import {nextExploreDeadline,matchesDeadlineRoute} from '../lib/explore-deadline.mjs';
export function buildFreeDesk({cvText='',route='',attempts=[],programmes=[],resultHref='',now=new Date(),fixesOpened=false,member=false}={}){
 const hasCv=!!cvText.trim(),framework=hasCv?runFramework(cvText,{route}):null;
 const history=datedAttempts(attempts),dials={cv:hasCv?cvDial(overallScore(cvText,{route})):null};
 for(const key of Object.keys(history))dials[key]=practiceDial(history[key],now);
 const deadline=nextExploreDeadline(programmes.filter(p=>matchesDeadlineRoute(p,route)),now);
 return {note:deskKayyorNote({cvScored:dials.cv!==null,fixesOpened,member}),hasCv,fixCount:framework?.focus?.length||0,resultHref:hasCv?resultHref:'',dials,
  applying:deskReady({stage:'applying',dials,partial:true}),interview:deskReady({stage:'interview',dials,partial:true}),
  deadline:deadline?{firm:deadline.firm,programme:deadline.name,days:deadline.days,href:'/tracker.html'}:null};
}
