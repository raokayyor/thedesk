import {accountFirstName} from '../lib/account-first-name.mjs';
import {siteOrigin} from '../lib/site-url.mjs';
import {randomBytes} from 'node:crypto';
import {checkProfile} from '../lib/cv-data-minimisation.mjs';
import {sameOrigin,ownedRecord,sql,apiFailure} from '../lib/report-store.mjs';
import {validEmail,normEmail,emailConfigured,createLoginLink,allow,initAccounts,currentAccount,linkAssessment} from '../lib/accounts.mjs';
import {funnelEvent} from '../lib/assessment-funnel.mjs';
import {resultEvent} from '../lib/result-events.mjs';
import {subscribeResult} from '../lib/result-emails.mjs';
import {summaryDeadline} from '../lib/result-deadline.mjs';
import {prepareAssessmentLines} from '../lib/assessment-line-fixes.mjs';
import {sendCheckEmail,emailTrigger,funnelDevice,CHECK_EMAIL_CONSENT} from '../lib/check-email.mjs';
export const maxDuration=300;
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');if(req.method==='GET')return res.json({emailReady:emailConfigured()});if(req.method!=='POST')return res.status(405).end();if(!sameOrigin(req,res))return;
 try{const b=req.body||{},email=normEmail(b.email);let firstName;try{firstName=accountFirstName(b.firstName)}catch(e){return res.status(400).json({error:e.message})}if(!validEmail(email))return res.status(400).json({error:'Enter a valid email address.'});const row=await ownedRecord(req,res,b.assessmentId);if(!row)return res.status(404).json({error:'Open your check in the browser where you completed it.'});if(!emailConfigured())return res.status(503).json({error:'Email delivery is temporarily unavailable. Your check is still here; please try again later.'});
 const ip=String(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0];if(!await allow('assessment-save:'+row.owner_hash,5)||!await allow('assessment-save-email:'+email,3)||!await allow('assessment-save-ip:'+ip,20))return res.status(429).json({error:'Please check your inbox, or try again in an hour.'});
 await initAccounts();const origin=siteOrigin(),returnTo='/result-final-design.html?id='+row.id,trigger=emailTrigger(b.trigger),device=funnelDevice(req,b),fixes=await prepareAssessmentLines(row,{firstOnly:true}),deadline=await summaryDeadline(row).catch(()=>null),subscription=await subscribeResult({row,email,origin,deadline,cvCheck:true}),link=await createLoginLink(email,origin,{assessmentId:row.id,purpose:'assessment',signupProfile:{firstName,returnTo,checkProfile:checkProfile(row.input.cvText,row.input.profile)}});
 // The email contains the same validated first fix that is revealed on the page.
 await sendCheckEmail({row,fixes,email,link,subscription,origin});
 const created=(await sql().query('INSERT INTO desk_accounts(id,email,first_name) VALUES($1,$2,$3) ON CONFLICT(email) DO NOTHING RETURNING id',[randomBytes(12).toString('hex'),email,firstName]))[0];if(created){await linkAssessment(created.id,row.id);await sql().query('INSERT INTO desk_account_profiles(account_id,data) VALUES($1,$2::jsonb) ON CONFLICT DO NOTHING',[created.id,JSON.stringify(checkProfile(row.input.cvText,row.input.profile))]);}
 await sql().query('INSERT INTO desk_result_unlocks(assessment_id,email) VALUES($1,$2) ON CONFLICT(assessment_id) DO NOTHING',[row.id,email]);await sql().query('UPDATE desk_assessments SET input=input || $1::jsonb WHERE id=$2',[JSON.stringify({resultEmail:email,consentRecordedAt:new Date().toISOString(),resultEmailConsent:CHECK_EMAIL_CONSENT}),row.id]);
 const session=await currentAccount(req);if(session?.email===email){await linkAssessment(session.id,row.id);const verified=(await sql().query('SELECT verified_at FROM desk_accounts WHERE id=$1',[session.id]))[0];if(verified?.verified_at)await sql().query('UPDATE desk_result_emails SET confirmed_at=now() WHERE id=$1',[subscription.id]);}
 // A typed email never signs this browser into an existing identity.
 await funnelEvent(row.owner_hash,'email_submitted',row.id,{device,source:trigger}).catch(()=>{});await resultEvent(row.id,'email_captured',{trigger,device,subscription:subscription.id}).catch(()=>{});
 return res.json({success:true,unlocked:true,emailSent:true,next:null,message:'Sent. Your result and first fix are ready. Use the email link to open them on another device.'});
 }catch(e){if(e.status)return res.status(e.status).json({error:e.message,...(e.code?{code:e.code}:{})});return apiFailure(res,e);}}
