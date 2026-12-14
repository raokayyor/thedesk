import {accountTestMarks,quizWithMarks} from '../server/current-cv-tests.mjs';
import {protectCvJson} from '../server/cv-output-guard.mjs';
import {currentAccount,latestAssessment,entitlement} from '../lib/accounts.mjs';
import {latestCv} from '../lib/saved-cv.mjs';
import {sameOrigin,apiFailure} from '../lib/report-store.mjs';
import {minimiseCv} from '../lib/cv-data-minimisation.mjs';
import {workingCv} from '../lib/cv-session.mjs';
import {exportCv} from '../lib/cv-template.mjs';
import {cvDocument} from '../server/member-cv-document.mjs';
import {loadFix,persistFix,removeFix} from '../server/cv-fix-store.mjs';
import {freshFix,modelFix,unpackFix,changeFix} from '../server/cv-fix-session.mjs';
import {withAssessmentTests} from '../server/cv-fix-score.mjs';
export const config={api:{bodyParser:{sizeLimit:'750kb'}}};
export default async function handler(req,res){protectCvJson(res,{page:'/cv.html'});res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');if(!['GET','POST'].includes(req.method))return res.status(405).end();if(req.method==='POST'&&!sameOrigin(req,res))return;
 try{const account=await currentAccount(req);if(!account)return res.status(401).json({error:'Sign in to open your CV review.'});if(!(await entitlement(account.id)).active)return res.status(402).json({error:'CV deep review is part of membership.'});const row=await latestAssessment(account.id);if(!row)return res.status(404).json({error:'Upload your CV through the assessment first.'});
 row.input.quiz=quizWithMarks(row.input.quiz,await accountTestMarks(account.id,row.input.quiz,row.created_at));
 if(req.method==='GET'){const stored=await loadFix(account.id,row.id),resumable=!!stored?.data?.session;const cv=await latestCv(row.owner_hash,row.id);const data=resumable?{...stored.data,accountId:account.id,assessmentId:row.id,revision:stored.revision,consent:true}:freshFix(account.id,row,minimiseCv(cv.text||row.input?.cvText||''),stored?.revision||0);return res.json({...withAssessmentTests(modelFix(data),row),resumable,canChangeCv:account.email?.toLowerCase()==='kayyor.rao@thedeskfinance.co.uk'});}
 const b=req.body||{};let data=unpackFix(b.token,account.id,row.id);
 if(b.action==='export'){if(!['docx','pdf'].includes(b.format))return res.status(400).json({error:'Choose Word or PDF.'});const out=await cvDocument(exportCv(workingCv(data.session)),b.format);res.setHeader('Content-Type',out.type);res.setHeader('Content-Disposition','attachment; filename="My-CV.'+b.format+'"');return res.send(out.bytes);}
 if(b.action==='restart'){data=freshFix(account.id,row,data.session.originalCv,data.revision,data.consent);if(data.consent)data.revision=await persistFix(account.id,row,data,data.revision);return res.json(withAssessmentTests(modelFix(data),row));}
 if(b.action==='delete'){data={...data,revision:await removeFix(account.id,row),consent:false};return res.json(withAssessmentTests(modelFix(data),row));}
 const out=changeFix(data,b.action,b);if(b.action==='preview')return res.json(out);data=out.data;if(data.consent)data.revision=await persistFix(account.id,row,data,data.revision);return res.json({...withAssessmentTests(modelFix(data),row),result:out.result});
 }catch(e){if(e.status)return res.status(e.status).json({error:e.message});return apiFailure(res,e);}}
