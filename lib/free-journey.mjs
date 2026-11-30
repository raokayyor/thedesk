import{applicationExampleFirms}from'./application-examples.mjs';
import{competencyExampleRewrite}from'./competency-example.mjs';
import {interviewStoryPreview} from './interview-story-preview.mjs';
import {checkRouteKeywords} from './ats-readiness.mjs';
import {journeyChecks,competencyFixes,verdictFor} from './cv-fault-framework.mjs';
import {assessmentFirms,targetRoute} from './assessment-targets.mjs';
import {workExperienceInterview} from './assessment-value-blocks.mjs';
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
 const exampleFirms=applicationExampleFirms(profile),displayFirms=f.firms.length?f.firms:exampleFirms;
 const selected=displayFirms.find(firm=>supported.has(whyFirmKey(firm))),pack=selected?whyFirmFor(selected):null;
 let application=null;
 if(pack){
  application={example:!f.firms.length,firm:selected,question:'Why '+selected+'?',asking:pack.tip,source:pack.source,script:null};
  try{const context=whyRewriteInput(row),key=createHash('sha256').update(JSON.stringify({version:WHY_REWRITE_VERSION,input:context})).digest('hex'),cached=row.report?.whyRewrites?.[key];if(cached?.quality?.passed){const checked=validateWhyRewrite(cached,context);application.script=checked.script;application.breakdown=checked.breakdown;}}catch{}
 }
 const interview=workExperienceInterview(raw,f.teaserLine);
 const keywords=checkRouteKeywords(raw,{targetSector:route});
 const total=tests?tests.numerical+tests.commercial:null;
 const lineCount=f.lineCount,problemCount=Number(lineCount>0)+Number(applications.some(a=>!a.ready))+1+Number(total===null||total<10)+Number(ats.needsWork||keywords.missing.length>0);
 const testReview=assessmentTestReview(input,true),topics=testReview?.topics||[];
 const cf=competencyFixes(raw),visibleCompetency=cf.rows.find(r=>r.id==='leadership'&&r.display==='proven')||cf.rows.find(r=>r.display==='proven'),competencies={shown:cf.shown,total:cf.total,headline:cf.headline,intro:cf.intro,counts:cf.counts,fixes:cf.fixes,rows:cf.rows.map(r=>({id:r.id,label:r.label,display:r.display,...(r===visibleCompetency?{exampleVisible:true,evidence:r.evidence,where:r.where,improved:competencyExampleRewrite(r)?.line||null}:r.display==='proven'||r.display==='hidden'?{placeholderLength:Math.min(90,Math.max(30,r.evidence?.length||45))}:{uses:r.uses})}))};
 // Existing approved skills check plus route-term presence; no new keyword score.
 const ac={level:ats.needsWork?'WEAK':'OK',displayLevel:ats.needsWork?'LOW':'MEDIUM',line:ats.needsWork?'Your skills section needs clearer evidence.':'No issue found in the skills-evidence check.',checks:[{id:'hard_skills',label:'Skills evidence',status:ats.needsWork?'fail':'pass',detail:ats.needsWork?'Skills are claimed without supporting evidence. Show where you used them.':'Skills-evidence check passed.'}]};
 if(keywords.checked)ac.checks.push({id:'keywords',label:'Route terms',status:keywords.missing.length?'fail':'pass',detail:keywords.missing.length?keywords.missing.length+' of '+keywords.total+' route terms were not found in your CV.':'All '+keywords.total+' route terms appear in your CV.'});
 const identity=checkProfile(raw,{name:'',university:''}),fullName=identity.name||checkProfile(raw,profile).name||'',university=(identity.university||profile.university||'').replace(/(?:Sep|Sept|Oct|Jan|Jun|Jul|Aug|Dec)\s*\d{4}.*$/i,'').trim();
 let firstName=(checkProfile(raw,{name:''}).name||checkProfile(raw,profile).name||'').split(/\s+/)[0];if(!/^[\p{L}'’\-]{1,30}$/u.test(firstName)||/^(?:curriculum|vitae|cv|resume|education|personal|contact|profile|student|candidate)$/i.test(firstName))firstName='';else if(firstName===firstName.toUpperCase())firstName=firstName[0].toUpperCase()+firstName.slice(1).toLowerCase();else firstName=firstName[0].toUpperCase()+firstName.slice(1);
 const score=row.result?.overallScore??row.result?.cvEvidenceScore??0,max=row.result?.readinessComplete===false?80:100;
 return {journey:true,version:1,mode:f.mode,headings:f.headings,score,max,verdict:max===100?verdictFor(score).headline:'Your CV evidence, reviewed. Complete the tests for your full readiness score.',
  firstName,fullName:fullName===fullName.toUpperCase()?fullName.toLowerCase().replace(/(^|[\s'-])\p{L}/gu,c=>c.toUpperCase()):fullName,university,route:targetRoute(route)?.label||route,firms:f.firms,exampleFirms,screener:f.screener,lineCount,problemCount,
  teaser:f.teaserLine?{text:f.teaserLine.text,label:f.teaserLine.label,why:f.teaserLine.why,tier:f.teaserLine.tier}:null,
  placeholders:f.allFlaggedLines.filter(l=>l!==f.teaserLine&&l.text!==f.teaserLine?.text).slice(0,2).map(l=>({length:Math.min(120,Math.max(25,l.text.length))})),
  reason:f.reasons[0]?.text||null,reasonCount:f.reasons.length,applications,application,interview:interview.question,interviewEvidence:interview.evidence,interviewDemo:interviewStoryPreview(interview.evidence,f.allFlaggedLines),tests,testTopics:topics,testTopicsBySection:testReview?.topicsBySection||{},competencies,
  ats:{...ac,scope:'Skills evidence and route-term presence; no file-layout or vendor scoring.',keywordChecked:keywords.checked,termsTotal:keywords.total,missingTermCount:keywords.missing.length,keywordPreview:keywords.missing.slice(0,4).map(term=>({length:term.length})),needsWork:ats.needsWork||keywords.missing.length>0},unlocked:false};
}
