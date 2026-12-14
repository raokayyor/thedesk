import {missingTruth} from './cv-template-check.mjs';
import {scoreStory} from './score-story.mjs';
import {buildCompetencyAnswer} from './competency-answer.mjs';
import {testsStory,screeningStory} from './tests-story.mjs';
import {questionsForRoute} from './question-banks.mjs';
import {runFramework,competencyCheck,atsCheck,roleLabel,overallScore,competencyStory,atsStory,homeTruths} from './cv-fault-framework.mjs';
import {buildWhyRoute} from './why-firm-answer.mjs';
import {cvQuestion} from './cv-questions.mjs';
import {assessmentFirms,targetRoute,chosenRouteLabel} from './assessment-targets.mjs';
import {assessmentTestReview} from './assessment-value-blocks.mjs';
import {checkProfile} from './cv-data-minimisation.mjs';
import {interviewStoryPreview} from './interview-story-preview.mjs';
import {competencyExampleRewrite} from './competency-example.mjs';
export const FREE_FRAMEWORK_VERSION='framework-home-truths-expanded-v6';
export function teaserFixQuestions(teaser){
 if(!teaser)return [];
 const [role,...rest]=roleLabel(teaser.role||teaser.label||'').split(' · '),employer=rest.join(' · ');
 return [role?`What did you personally do as ${role}${employer?' at '+employer:''}?`:'What did you personally do in this role?','Who relied on it?','What changed because you did it?'];
}
// No knowledge retrieval, AI judgement, legacy ATS scorer or independent fault selector.
export function freeJourneyEntry(row){
 const input=row.input||{},profile=input.profile||{},raw=input.cvText||'',route=profile.targetSector||profile.targetDivision||'General Finance',firms=assessmentFirms(profile);
 const f=runFramework(raw,{route,firms}),c=competencyCheck(raw),ats=atsCheck(raw,{route}),quiz=input.quiz||{};
 const tests=!quiz.skipped&&[quiz.numericalCorrect,quiz.commercialCorrect].every(n=>Number.isInteger(n)&&n>=0&&n<=5)?{numerical:quiz.numericalCorrect,commercial:quiz.commercialCorrect}:null;
 const overall=overallScore(raw,{route,tests:tests||{skipped:true}});
 const result=buildWhyRoute(raw,route),application={...result,script:result.answer||null,unavailable:!!result.unavailable,question:result.question||'Why this route?'};
 const cs=competencyStory(raw),as=atsStory(raw,{route}),ts=testsStory(questionsForRoute(route),input.answers||{skipped:true});
 const compStory={...cs,rows:cs.rows.map(({id,label,light,evidence,where,sameAs,next},i)=>({id,label,light,...(i<2?{evidence:evidence||null,where:where||null,sameAs:sameAs||null,next}:{locked:true})}))};
 const screening=screeningStory(as,ts),screeningDisplay={...screening,ats:{...screening.ats,open:null,words:screening.ats.words.map(w=>w.hit?w:{hit:false,open:false,length:w.term.length})}};
 const atsDisplay={...as,words:as.words.map(w=>w.hit||w.open?w:{hit:false,open:false,length:w.term.length})};
 const marked=new Set(f._all.filter(l=>l.tier!=='ready'&&!l.polish).map(l=>l.text));
 const visible=c.rows.find(r=>r.status==='shown'&&(!marked.has(r.evidence)||r.evidence===f.teaserLine?.text));
 const counts={proven:c.rows.filter(r=>r.status==='shown').length,hidden:c.rows.filter(r=>r.status==='weak').length,missing:c.rows.filter(r=>r.status==='missing').length};
 const competencies={shown:c.shown,total:c.total,counts,fixes:c.total-c.shown,headline:c.headline,question:c.question,rows:c.rows.map(r=>{
  const display={shown:'proven',weak:'hidden',missing:'missing'}[r.status];
  return {id:r.id,label:r.label,status:r.status,display,origin:r.where,where:r.where,...(r===visible?{exampleVisible:true,evidence:r.evidence,improved:competencyExampleRewrite({...r,display})?.line||null}:r.status!=='missing'?{placeholderLength:60}:{})};
 })};
 const identity=checkProfile(raw,{name:'',university:''}),fullName=identity.name||checkProfile(raw,profile).name||'',university=overall.academics.university||'';
 let firstName=fullName.split(/\s+/)[0];if(!/^[\p{L}'’\-]{1,30}$/u.test(firstName)||/^(?:curriculum|vitae|cv|resume|education|personal|contact|profile|student|candidate)$/i.test(firstName))firstName='';else if(firstName===firstName.toUpperCase())firstName=firstName[0].toUpperCase()+firstName.slice(1).toLowerCase();
 const teaser=f.teaserLine?{text:f.teaserLine.text,label:f.teaserLine.label,why:f.teaserLine.why,tier:f.teaserLine.tier,questions:teaserFixQuestions(f.teaserLine)}:null;
 const evidence=teaser?{text:teaser.text,label:teaser.label}:null,employer=roleLabel(f.teaserLine?.role||'').split(' · ').slice(1).join(' · ');
 const testReview=assessmentTestReview(input,true),total=tests?tests.numerical+tests.commercial:null;
 return {scoreStory:scoreStory(raw,{route,tests:tests||{skipped:true},name:firstName}),journey:true,version:2,frameworkVersion:FREE_FRAMEWORK_VERSION,mode:f.mode,headings:f.headings,score:overall.score,max:overall.outOf,band:overall.verdict.band,scoreParts:overall.parts,scorePartsMax:overall.partsMax,academics:overall.academics,homeTruths:(()=>{const t=homeTruths(raw,{route,tests:tests||{skipped:true}});return {...t,items:[...t.items,missingTruth(raw,{route})]}})(),experience:overall.experience,scoreTests:overall.tests,
  verdict:overall.verdict.headline,
  firstName,fullName,university,route:chosenRouteLabel(profile)||route,programme:profile.programme||'',firms:f.firms,exampleFirms:[],screener:f.screener,
  lineCount:f.markedCount,markedCount:f.markedCount,hurtingCount:f.hurtingCount,sharpenCount:f.sharpenCount,lineGroups:f.lineGroups,
  problemCount:Number(f.markedCount>0)+Number(!application.unavailable)+Number(c.shown<c.total)+Number(total!==null&&total<10)+Number(ats.level!=='STRONG'),
  teaser,placeholders:Array.from({length:Math.min(2,Math.max(0,f.markedCount-1))},()=>({length:60})),reason:f.reasons[0]?.text||null,reasonCount:f.reasons.length,
  applications:firms.map(firm=>({firm})),application,cvQuestion:{...cvQuestion(raw,route),plan:undefined},competencies,competencyStory:compStory,competencyAnswer:buildCompetencyAnswer(raw,route),atsStory:atsDisplay,testsStory:ts,screeningStory:screeningDisplay,
  interview:employer?`At ${employer}, what did you personally do, and what changed as a result?`:'In this role, what did you personally do, and what changed as a result?',interviewEvidence:evidence,interviewDemo:interviewStoryPreview(evidence),
  tests,testTopics:testReview?.topics||[],testTopicsBySection:testReview?.topicsBySection||{},
  ats:{level:ats.level,score:ats.score,displayLevel:{WEAK:'LOW',OK:'MEDIUM',STRONG:'HIGH'}[ats.level],checks:ats.checks,line:ats.line,keywordChecked:true,termsTotal:ats.termsTotal,missingTermCount:ats.missingTerms.length,keywordPreview:ats.missingTerms.slice(0,4).map(term=>({length:term.length})),needsWork:ats.level!=='STRONG'},unlocked:false};
}
