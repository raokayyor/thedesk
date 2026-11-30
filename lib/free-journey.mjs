import {journeyChecks,parseCv,verdictFor} from './cv-fault-framework.mjs';
import {assessmentFirms,targetRoute} from './assessment-targets.mjs';
import {assessmentInterview} from './assessment-value-blocks.mjs';
import {whyFirmFor,whyFirmKey} from '../data/why-firm.mjs';
import {whyFirmDraft} from './why-firm.mjs';
import {checkProfile} from './cv-data-minimisation.mjs';

const supported=new Set(['barclays','rothschild','gs','jpm','ms','lazard','evercore','hsbc','citi','blackrock','ey']);
// Only explicitly visible evidence crosses this boundary. Hidden findings stay server-side.
export function freeJourneyEntry(row){
 const input=row.input||{},profile=input.profile||{},raw=input.cvText||'',route=profile.targetSector||profile.targetDivision||'General Finance';
 const {framework:f,applications,ats}=journeyChecks(raw,{route,firms:assessmentFirms(profile)}),cv=parseCv(raw),quiz=input.quiz||{};
 const tests=!quiz.skipped&&[quiz.numericalCorrect,quiz.commercialCorrect].every(n=>Number.isInteger(n)&&n>=0&&n<=5)?{numerical:quiz.numericalCorrect,commercial:quiz.commercialCorrect}:null;
 const selected=f.firms.find(firm=>supported.has(whyFirmKey(firm))),pack=selected?whyFirmFor(selected):null;
 let application=null;
 if(pack){
  const sources=cv.lines.filter(l=>['internship','experience','positions'].includes(l.section)).map((l,i)=>({id:'cv-'+i,text:l.text,source:l.role||l.section}));
  const draft=whyFirmDraft({firm:selected,sources}),hook=draft?.parts.find(p=>p.firmFact&&pack.hooks.some(h=>!h.research&&h.fact===p.text));
  const proof=draft?.proof&&sources.some(s=>s.id===draft.proof.id&&s.text===draft.proof.text)?draft.proof:null;
  const evidence=proof?.text||f.teaserLine?.text;
  const primary=sources.find(s=>s.text===evidence),more=sources.filter(s=>s.source===primary?.source&&s.text!==evidence).slice(0,2);
  const evidenceParts=[...(evidence?[{text:evidence,kind:'cvFact'}]:[]),...more.map(s=>({text:s.text,kind:'cvFact'}))];
  application={firm:selected,question:'Why '+selected+'?',parts:[...(hook?[{text:hook.text,kind:'firmFact'}]:[]),...evidenceParts,{text:'Add your personal link: why does this experience make this work at '+selected+' appeal to you?',kind:'gap'}],asking:pack.tip,source:pack.source};
 }
 const total=tests?tests.numerical+tests.commercial:null;
 const lineCount=f.lineCount,problemCount=Number(lineCount>0)+Number(applications.some(a=>!a.ready))+Number(total!==null&&total<=4)+Number(ats.needsWork);
 const score=row.result?.overallScore??row.result?.cvEvidenceScore??0,max=row.result?.readinessComplete===false?80:100;
 return {journey:true,version:1,mode:f.mode,headings:f.headings,score,max,verdict:max===100?verdictFor(score).headline:'Your CV evidence, reviewed. Complete the tests for your full readiness score.',
  firstName:(checkProfile(raw,profile).name||'').split(/\s+/)[0],route:targetRoute(route)?.label||route,firms:f.firms,screener:f.screener,lineCount,problemCount,
  teaser:f.teaserLine?{text:f.teaserLine.text,label:f.teaserLine.label,why:f.teaserLine.why,tier:f.teaserLine.tier}:null,
  placeholders:f.allFlaggedLines.filter(l=>l!==f.teaserLine&&l.text!==f.teaserLine?.text).slice(0,2).map(l=>({length:Math.min(120,Math.max(25,l.text.length))})),
  reason:f.reasons[0]?.text||null,reasonCount:f.reasons.length,applications,application,interview:assessmentInterview(raw,f.teaserLine,false)?.question||null,tests,
  ats:{needsWork:ats.needsWork,...(ats.needsWork&&ats.example?{before:ats.example.says,after:ats.example.rewrite||ats.example.change}: {})},unlocked:false};
}
