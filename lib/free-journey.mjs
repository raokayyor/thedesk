import interviewSample from '../samples/amelia-interview-showcase.json' with {type:'json'};
import {journeyChecks,competencyPreview,verdictFor} from './cv-fault-framework.mjs';
import {assessmentFirms,targetRoute} from './assessment-targets.mjs';
import {assessmentInterview} from './assessment-value-blocks.mjs';
import {whyFirmFor,whyFirmKey} from '../data/why-firm.mjs';
import {assessmentTestReview} from './assessment-value-blocks.mjs';
import {whyRewriteInput,validateWhyRewrite,WHY_REWRITE_VERSION} from './why-firm-rewrite.mjs';
import {createHash} from 'node:crypto';
import {checkProfile} from './cv-data-minimisation.mjs';

const supported=new Set(['barclays','rothschild','gs','jpm','ms','lazard','evercore','hsbc','citi','blackrock','ey']);
// Only explicitly visible evidence crosses this boundary. Hidden findings stay server-side.
export function freeJourneyEntry(row){
 const input=row.input||{},profile=input.profile||{},raw=input.cvText||'',route=profile.targetSector||profile.targetDivision||'General Finance';
 const {framework:f,applications,ats}=journeyChecks(raw,{route,firms:assessmentFirms(profile)}) ,quiz=input.quiz||{};
 const tests=!quiz.skipped&&[quiz.numericalCorrect,quiz.commercialCorrect].every(n=>Number.isInteger(n)&&n>=0&&n<=5)?{numerical:quiz.numericalCorrect,commercial:quiz.commercialCorrect}:null;
 const selected=f.firms.find(firm=>supported.has(whyFirmKey(firm))),pack=selected?whyFirmFor(selected):null;
 let application=null;
 if(pack){
  application={firm:selected,question:'Why '+selected+'?',asking:pack.tip,source:pack.source,script:null};
  try{const context=whyRewriteInput(row),key=createHash('sha256').update(JSON.stringify({version:WHY_REWRITE_VERSION,input:context})).digest('hex'),cached=row.report?.whyRewrites?.[key];if(cached)application.script=validateWhyRewrite(cached,context).script;}catch{}
 }
 const total=tests?tests.numerical+tests.commercial:null;
 const lineCount=f.lineCount,problemCount=Number(lineCount>0)+Number(applications.some(a=>!a.ready))+1+Number(total===null||total<8)+Number(ats.needsWork);
 const testReview=assessmentTestReview(input,true),topics=testReview?.topics||[];
 const competencies=competencyPreview(raw,row.result?.competencies);
 const score=row.result?.overallScore??row.result?.cvEvidenceScore??0,max=row.result?.readinessComplete===false?80:100;
 return {journey:true,version:1,mode:f.mode,headings:f.headings,score,max,verdict:max===100?verdictFor(score).headline:'Your CV evidence, reviewed. Complete the tests for your full readiness score.',
  firstName:(checkProfile(raw,profile).name||'').split(/\s+/)[0],route:targetRoute(route)?.label||route,firms:f.firms,screener:f.screener,lineCount,problemCount,
  teaser:f.teaserLine?{text:f.teaserLine.text,label:f.teaserLine.label,why:f.teaserLine.why,tier:f.teaserLine.tier}:null,
  placeholders:f.allFlaggedLines.filter(l=>l!==f.teaserLine&&l.text!==f.teaserLine?.text).slice(0,2).map(l=>({length:Math.min(120,Math.max(25,l.text.length))})),
  reason:f.reasons[0]?.text||null,reasonCount:f.reasons.length,applications,application,interview:assessmentInterview(raw,f.teaserLine,false)?.question||null,interviewEvidence:f.teaserLine?{text:f.teaserLine.text,label:f.teaserLine.label}:null,tests,testTopics:topics,competencies,interviewPreview:{score:interviewSample.after.score/10,max:10,sample:interviewSample.sample},
  ats:{needsWork:ats.needsWork,...(ats.needsWork&&ats.example?{before:ats.example.says,after:ats.example.rewrite||ats.example.change}: {})},unlocked:false};
}
