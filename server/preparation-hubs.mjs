import {cvVerdict} from './cv-verdict.mjs';
import {bandOf,BANDS,practiceDial} from '../lib/desk-ready.mjs';
import {atsCheck} from '../lib/cv-fault-framework.mjs';
import {datedAttempts} from './member-desk.mjs';
import {competencyAnswers} from './competency-answers.mjs';
import {applicationSet} from '../lib/member-applications.mjs';
import {applicationRoute} from '../application-route.mjs';
import {resolveFirm} from '../lib/firm-interview.mjs';
import {applicationReasons} from './answer-reason.mjs';
import {answerParts,partsStatus} from '../answer-parts.mjs';

const status=(key,label,href,value=null,line='Not started')=>{const band=bandOf(value);return {key,label,href,value,band,colour:band?BANDS[band].colour:'#e2ddd5',line};};
const progress=(key,label,href,ready,total,started)=>{const row=status(key,label,href,started&&total?100*ready/total:null,started?`${ready} of ${total} ready`:'Not started');if(started&&ready<total&&row.band==='green'){row.band='amber';row.colour=BANDS.amber.colour;}return row;};
const marked=(key,label,href,value)=>status(key,label,href,value,Number.isFinite(value)?`${Math.round(value)}/100 · ${BANDS[bandOf(value)].word}`:'Not started');
export function preparationHubs({cv='',route='',firm='',confirmedReasons={},attempts=[],applicationStates=[],competencyStates=[],member=false,now=new Date()}={}){
 const hasCv=!!cv.trim(),history=datedAttempts(attempts),dials={};
 for(const key of Object.keys(history))dials[key]=practiceDial(history[key],now);
 const trial=member?'':'?trial=1&explore=1',cvHref='/desk-section.html?view=cv';
 const formatChecks=hasCv?atsCheck(cv,{route}).checks.filter(c=>['sections','contact','dates'].includes(c.id)):[];
 const formatScore=formatChecks.length?100*formatChecks.filter(c=>c.status==='pass').length/formatChecks.length:null;
 const format={checks:formatChecks,hasCv};
 const resolved=resolveFirm(firm)?.label;
 let applications=status('applications','Application answers','/applications.html'+trial),competencies=status('competencies','Competency answers','/competency-answers.html');
 if(member&&hasCv){
  const c=competencyAnswers(cv,route,competencyStates);competencies=progress('competencies','Competency answers','/competency-answers.html',c.ready,c.total,true);
  if(resolved){
   const appRoute=applicationRoute(resolved,route),model=applicationReasons(applicationSet(cv,{firm:resolved,route:appRoute}),cv,confirmedReasons,true);
   const qs=model.questions.map(q=>{const saved=applicationStates.find(s=>s.firm===resolved&&s.route===appRoute&&s.theme===q.theme);return partsStatus(saved?.parts?.length?saved.parts:answerParts(q),q.wordLimit);});
   applications=progress('applications','Application answers','/applications.html?firm='+encodeURIComponent(resolved),qs.filter(q=>q.ready).length,qs.length,true);
  }
 }
 const testStarted=Number.isFinite(dials.numeracy)||Number.isFinite(dials.commercial),both=Number.isFinite(dials.numeracy)&&Number.isFinite(dials.commercial);
 const tests=status('tests','Tests','/tests.html'+(member?'?section=numerical':'?trial=1&section=numerical'),testStarted?((dials.numeracy??0)+(dials.commercial??0))/2:null,testStarted?`Numerical ${dials.numeracy??'not started'} · Commercial ${dials.commercial??'not started'}`:'Not started');
 // A missing test cannot count as a green preparation check.
 if(testStarted&&!both){tests.band='red';tests.colour=BANDS.red.colour;}
 const acHistory=attempts.flatMap(r=>{const d=r.data||{},at=r.createdAt||r.created_at;if(r.kind==='ac-inbox'&&Number.isFinite(d.score?.pct))return [{score:d.score.pct,at}];if(!['ac-group','ac-case'].includes(r.kind))return [];const scores=d.feedback?.behaviours||d.feedback?.scores||[];const valid=scores.filter(s=>Number.isFinite(s.score)&&s.score>=1&&s.score<=4);return valid.length?[{score:100*valid.reduce((n,s)=>n+s.score,0)/(4*valid.length),at}]:[];});
 const verdict=cvVerdict(cv,route);
 const apply=[{key:'cv',label:'CV',href:cvHref,...verdict},status('format','Format check','/format-check.html',formatScore,hasCv?`${formatChecks.filter(c=>c.status==='pass').length} of ${formatChecks.length} checks passed`:'Not started'),applications,competencies,tests];
 const interview=[marked('hirevue','HireVue',member?'/interview.html?mode=member&format=hirevue':'/interview-taster.html',dials.hirevue),marked('general','General',member?'/interview.html?mode=member&format=competency':'/interview-questions.html',dials.general),marked('technical','Technical',member?'/interview.html?mode=member&format=technical':'/concept-interview.html?concept=ib-1.q1&trial=1',dials.technical),marked('assessment','Assessment centre','/assessment-centre.html',practiceDial(acHistory,now))];
 return {apply,interview,format,member};
}
