import {withConfirmedFirstFix} from '../server/free-first-fix.mjs';
import {resultHistoryContent} from '../server/result-history-content.mjs';
import {freeStepAccess} from '../server/next-step-access.mjs';
import {publicResult} from '../server/public-result.mjs';
import {toneForCv} from '../server/result-tone.mjs';
import {accountTestMarks,quizWithMarks} from '../server/current-cv-tests.mjs';
import {latestCv} from '../lib/saved-cv.mjs';
import {protectCvJson} from '../server/cv-output-guard.mjs';
import {stableScoreCache} from '../lib/stable-assessment-score.mjs';
import {questionsForRoute} from '../lib/question-banks.mjs';
import {frameworkResult,frameworkReport,frameworkEvaluation} from '../lib/cv-framework-result.mjs';
import {funnelEvent} from '../lib/assessment-funnel.mjs';
import {assessmentEntry} from '../lib/assessment-entry.mjs';
import {conversionFacts,freeConversionResult} from '../lib/result-conversion.mjs';
import {resultDeadline,summaryDeadline} from '../lib/result-deadline.mjs';
import {deepFor,evidenceText} from '../lib/deep-assessment.mjs';
import {currentAccount,entitlement,resultUnlocked,emailConfigured} from '../lib/accounts.mjs';
import {FULL_CYCLE_REVIEW_MODE,fullCycleAccess} from '../lib/full-cycle-access.mjs';
import {ownedRecord,hasAccess,apiFailure,sql} from '../lib/report-store.mjs';
import {parsePart} from '../lib/full-cycle-contract.mjs';
import {publicAssessment} from '../server/live-assessment-scoring.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');if(req.method!=='GET')return res.status(405).end();
 try{const row=await ownedRecord(req,res,req.query.id);if(!row){const id=String(req.query.id||'');if(!/^[a-f0-9]{48}$/.test(id))return res.status(404).json({error:'Result unavailable.'});const shared=(await sql().query('SELECT id,input,owner_hash,created_at FROM desk_assessments WHERE id=$1',[id]))[0];if(shared){const linked=(await sql().query('SELECT account_id FROM desk_account_assessments WHERE assessment_id=$1 ORDER BY linked_at DESC LIMIT 1',[shared.id]))[0];if(linked)shared.input.quiz=quizWithMarks(shared.input.quiz,await accountTestMarks(linked.account_id,shared.input.quiz,shared.created_at));const cv=await latestCv(shared.owner_hash,shared.id);if(cv.source==='saved')shared.input={...shared.input,cvText:cv.text,scoredText:cv.text};}return shared?res.json(publicResult(shared)):res.status(404).json({error:'Result unavailable.'});}
 const originalAssessmentCv=row.input.scoredText||row.input.cvText;protectCvJson(res,{page:'/result-final-design.html',cvId:row.id});const paid=await hasAccess(row);const signed=paid?await currentAccount(req):null;if(signed)row.input.quiz=quizWithMarks(row.input.quiz,await accountTestMarks(signed.id,row.input.quiz,row.created_at));{const saved=await latestCv(row.owner_hash,row.id);if(saved.source==='saved'){row.input.cvText=saved.text;row.input.scoredText=saved.text;}}row.input.cvText=row.input.scoredText||row.input.cvText;const q=row.input.quiz||{},tone=await freeStepAccess(toneForCv(row.input.scoredText||row.input.cvText,{route:row.input.profile?.targetSector,tests:q.skipped?{skipped:true}:{numerical:q.numericalCorrect,commercial:q.commercialCorrect},firm:row.input.profile?.targetFirm,assessmentId:row.id,member:paid}),row,originalAssessmentCv);const restoreEntry=(...args)=>({...withConfirmedFirstFix(assessmentEntry(...args),row,{member:paid}),restored:resultHistoryContent(row,tone,{member:paid})});if(req.query.view==='free'){await funnelEvent(row.owner_hash,'assessment_completed',row.id).catch(()=>{});return res.json({success:true,id:row.id,paid,entry:{...restoreEntry(row,false,false),member:paid,tone}});}if(!paid){await funnelEvent(row.owner_hash,'assessment_completed',row.id).catch(()=>{});return res.json({success:true,id:row.id,paid:false,emailReady:false,entry:{...restoreEntry(row,false,false),tone}});}
 const beforeStable=row.result;row.result=await stableScoreCache.freeze(row.result,row.input.cvText,questionsForRoute(row.input.profile?.targetSector||'General Finance').id,row.input.answers,row.input.quiz);if(row.result!==beforeStable)await sql().query('UPDATE desk_assessments SET result=$1::jsonb WHERE id=$2 AND owner_hash=$3',[JSON.stringify(row.result),row.id,row.owner_hash]);
 row.result=frameworkResult(row.result,row.input.cvText,row.input.profile,row.input.quiz);
 const unlocked=await fullCycleAccess(row);const root=row.root_id?(await sql().query('SELECT id,paid_at,rechecks_used FROM desk_assessments WHERE id=$1 AND owner_hash=$2',[row.root_id,row.owner_hash]))[0]:row;
 const account=await currentAccount(req);const access=account?await entitlement(account.id):null;const expiresAt=access?.active?access.until:root?.paid_at?new Date(new Date(root.paid_at).getTime()+365*86400000).toISOString():null;
 const recheck=paid?{rootId:root.id,remaining:Date.now()<new Date(expiresAt).getTime()?Math.max(0,12-root.rechecks_used):0,expiresAt}:null;
 const deep=unlocked?await deepFor(row):null;const deepReady=deep?.status==='complete';
 if(deepReady && row.report?.repair){try{row.report.repair=parsePart(JSON.stringify(row.report.repair),'repair',evidenceText(row,deep));}catch{row.report={...row.report,repair:undefined};}}
 await funnelEvent(row.owner_hash,'assessment_completed',row.id).catch(()=>{});
 if(!paid)return res.json({success:true,id:row.id,paid:false,emailReady:false,entry:assessmentEntry(row,false,false)});
 const claimed=unlocked||await resultUnlocked(row);
 if(!claimed)return res.json({success:true,id:row.id,emailReady:emailConfigured(),entry:{...restoreEntry(row,false),deadline:await summaryDeadline(row).catch(()=>null)}});
 const publicData=publicAssessment(row.result,row.input.quiz,row.input.cvText);const conversion=conversionFacts(row.result,row.input.quiz,row.input.cvText,row.report);if(!unlocked){publicData.result=freeConversionResult(publicData.result);delete publicData.result.cvFramework;if(publicData.result.cvPreview)delete publicData.result.cvPreview.structure;publicData.result.weakLines=row.result.weakLines.slice(0,3);}
 const deadline=await resultDeadline(row,account).catch(()=>null);
 return res.json({success:true,id:row.id,entry:{...restoreEntry(row,true,paid),score:tone?.score,tone},profile:row.input.profile,...publicData,conversion,deadline,email:account?.email||row.input.resultEmail||null,freeLineFix:row.input.freeLineFix?{line:row.input.freeLineFix.line}:null,paid,fullCycleReview:FULL_CYCLE_REVIEW_MODE,recheck,deep:unlocked?{status:deepReady?'complete':'draft',evaluation:{...frameworkEvaluation(deep?.evaluation,row.result.cvFramework),...(tone?{score:tone.score}:{})},partial:deep?.partial,unanswered:deep?.unanswered,testChoice:deep?.testChoice,testsDate:row.created_at}:undefined,report:deepReady?{...row.report,verdict:frameworkReport(row.report?.verdict,'verdict',row.result.cvFramework),repair:frameworkReport(row.report?.repair,'repair',row.result.cvFramework)}:undefined});}catch(e){return apiFailure(res,e);}
}

