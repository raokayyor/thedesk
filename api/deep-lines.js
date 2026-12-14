import {accountTestMarks} from '../server/current-cv-tests.mjs';
import {overallScore} from '../lib/cv-fault-framework.mjs';
import {protectCvJson} from '../server/cv-output-guard.mjs';
import {currentAccount,latestAssessment} from '../lib/accounts.mjs';
import {isPaidOwner} from '../lib/value-accounts.mjs';
import {sql,sameOrigin,ownedRecord} from '../lib/report-store.mjs';
import {latestCv,initCvStore} from '../lib/saved-cv.mjs';
import {exportCv} from '../lib/cv-template.mjs';
import {cvDocument} from '../server/member-cv-document.mjs';
import {startLineReview,changeLineReview,reviewCvChoices,upgradeReviewFocus} from '../server/deep-line-session.mjs';
import {initLineReviews,lineReviewFor} from '../server/deep-line-store.mjs';
export const config={api:{bodyParser:{sizeLimit:'25kb'}}};
export default async function handler(req,res){protectCvJson(res,{page:'/deep-assessment.html'});res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');if(!['GET','POST'].includes(req.method))return res.status(405).end();if(req.method==='POST'&&!sameOrigin(req,res))return;
 try{const account=await currentAccount(req);if(!account||!await isPaidOwner('account:'+account.id))return res.status(account?402:401).json({error:'Your deep review is for members.',next:'/signup.html?plan=member'});
 const id=req.method==='GET'?req.query?.id:req.body?.assessmentId,row=id?await ownedRecord(req,res,id):await latestAssessment(account.id);if(!row)return res.status(404).json({error:'Add your CV first.',next:'/assessment-start.html'});
 const currentTests=await accountTestMarks(account.id,row.input.quiz);
 await initLineReviews();let saved=await lineReviewFor(row.id);
 if(!saved){const cv=await latestCv(row.owner_hash,row.id),q=row.input.quiz||{},tests=q.skipped||!Number.isInteger(q.numericalCorrect)||!Number.isInteger(q.commercialCorrect)?{skipped:true}:{numerical:q.numericalCorrect,commercial:q.commercialCorrect},data=startLineReview(cv.source==='saved'?cv.text:row.input.scoredText||row.input.cvText,{route:row.input.profile?.targetSector||row.input.profile?.targetDivision||'',tests});await sql().query('INSERT INTO desk_deep_line_sessions(assessment_id,account_id,data) VALUES($1,$2,$3::jsonb) ON CONFLICT DO NOTHING',[row.id,account.id,JSON.stringify(data)]);saved=await lineReviewFor(row.id);}
 if(req.method==='GET'&&req.query?.format){if(!['docx','pdf'].includes(req.query.format))return res.status(400).end();const doc=await cvDocument(exportCv(saved.data.workingCv),req.query.format,{checkPage:false});res.setHeader('Content-Type',doc.type);res.setHeader('Content-Disposition','attachment; filename="My updated CV.'+req.query.format+'"');return res.send(doc.bytes);}
 saved.data=upgradeReviewFocus(saved.data);saved.data.tests=currentTests;saved.data.score=overallScore(saved.data.workingCv,{route:saved.data.route,tests:currentTests}).score;
 const payload=record=>({assessmentId:row.id,revision:record.revision,session:record.data,choices:reviewCvChoices(record.data.workingCv)});
 if(req.method==='GET')return res.json(payload(saved));
 if(!Number.isInteger(req.body.revision)||saved.revision!==req.body.revision)return res.status(409).json({error:'Your review changed in another tab. Refresh to carry on.'});
 const active=await latestAssessment(account.id);if(active&&active.id!==row.id)return res.status(409).json({error:'Your current assessment changed. Return to My Desk to open your current CV.'});
 const current=await latestCv(row.owner_hash,row.id);if(current.source==='saved'&&current.text!==saved.data.workingCv)return res.status(409).json({error:'Your saved CV changed in another tool. Finish that review before continuing here.'});
 const data=changeLineReview(saved.data,{action:req.body.action,id:req.body.id,answers:req.body.answers});let rows;
 if(req.body.action==='use'){
  await initCvStore();rows=await sql().query(`WITH guarded AS (SELECT assessment_id FROM desk_deep_line_sessions WHERE assessment_id=$2 AND account_id=$3 AND revision=$4 FOR UPDATE), cv AS (INSERT INTO desk_saved_cvs(owner_hash,assessment_id,cv_text) SELECT $5,$2,$6 FROM guarded ON CONFLICT(owner_hash) DO UPDATE SET assessment_id=EXCLUDED.assessment_id,cv_text=EXCLUDED.cv_text,updated_at=clock_timestamp() WHERE desk_saved_cvs.assessment_id<>$2 OR desk_saved_cvs.cv_text=$7 RETURNING owner_hash), changed AS (UPDATE desk_deep_line_sessions SET data=$1::jsonb,revision=revision+1,updated_at=clock_timestamp() WHERE assessment_id=$2 AND account_id=$3 AND revision=$4 AND EXISTS(SELECT 1 FROM guarded) AND EXISTS(SELECT 1 FROM cv) RETURNING data,revision) SELECT data,revision FROM changed`,[JSON.stringify(data),row.id,account.id,saved.revision,row.owner_hash,data.workingCv,saved.data.workingCv]);
 }else rows=await sql().query('UPDATE desk_deep_line_sessions SET data=$1::jsonb,revision=revision+1,updated_at=clock_timestamp() WHERE assessment_id=$2 AND account_id=$3 AND revision=$4 RETURNING data,revision',[JSON.stringify(data),row.id,account.id,saved.revision]);
 if(!rows.length)return res.status(409).json({error:'Your review changed in another tab. Refresh to carry on.'});return res.json(payload(rows[0]));
 }catch(e){if(e.status===422)return res.status(422).json({error:e.message+' You can still download Word with all your text.'});if(/Keep each|line has changed|Add what|Add your own|Choose a review/.test(e.message||''))return res.status(400).json({error:e.message});return res.status(503).json({error:'Your review could not be saved. Your text is still on this screen; please try again.'});}}
