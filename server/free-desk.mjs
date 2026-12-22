import {cvVerdict} from './cv-verdict.mjs';
import {deskKayyorNote} from './kayyor-notes.mjs';
import {deskReady,practiceDial} from '../lib/desk-ready.mjs';
import {datedAttempts} from './member-desk.mjs';
import {nextExploreDeadline,matchesDeadlineRoute} from '../lib/explore-deadline.mjs';
export function buildFreeDesk({cvText='',route='',attempts=[],programmes=[],resultHref='',now=new Date(),fixesOpened=false,member=false}={}){
 const verdict=cvVerdict(cvText,route),hasCv=verdict.value!==null;
 const history=datedAttempts(attempts),dials={cv:verdict.value};
 for(const key of Object.keys(history))dials[key]=practiceDial(history[key],now);
 const deadline=nextExploreDeadline(programmes.filter(p=>matchesDeadlineRoute(p,route)),now);
 return {cvVerdict:verdict,note:deskKayyorNote({cvScored:dials.cv!==null,fixesOpened,member}),hasCv,fixCount:verdict.fixes,resultHref:hasCv?resultHref:'',dials,
  applying:deskReady({stage:'applying',dials,partial:true}),interview:deskReady({stage:'interview',dials,partial:true}),
  deadline:deadline?{firm:deadline.firm,programme:deadline.name,days:deadline.days,href:'/tracker.html'}:null};
}
