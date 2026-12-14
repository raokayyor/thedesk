import {checkoutTracking,trackingMetadata,serverFunnelEvent} from '../lib/anonymous-funnel.mjs';
import {siteOrigin} from '../lib/site-url.mjs';
import {localReturn,upgradedReturn} from '../lib/tier-journey.mjs';
import {randomBytes} from 'node:crypto';
import Stripe from 'stripe';
import {sameOrigin,sql,apiFailure} from '../lib/report-store.mjs';
import {currentAccount,entitlement,latestAssessment,allow} from '../lib/accounts.mjs';
import {initMemberships,redeemTesterCode,grantAccountPayment} from '../lib/account-memberships.mjs';
import {MEMBERSHIP_AMOUNT,MEMBERSHIP_VERSION,MEMBERSHIP_CHECKOUT_DESCRIPTION} from '../lib/membership-pricing.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 try{
 const account=await currentAccount(req);if(!account)return res.status(401).json({error:'Sign in to continue to payment.'});
 if(req.method==='GET'){const access=await entitlement(account.id),assessment=await latestAssessment(account.id);return res.json({member:access.active,until:access.until||null,hasAssessment:!!assessment,assessmentId:assessment?.id||null,email:account.email,demoAccount:account.email.endsWith('@access.thedesk.invalid'),testerCodes:process.env.VERCEL_ENV==='preview'});}
 if(req.method!=='POST')return res.status(405).end();if(!sameOrigin(req,res))return;
 const b=req.body||{},access=await entitlement(account.id);
 if(b.action==='redeem-student-test'){
  if(access.active)return res.json({success:true,next:'/my.html'});
  if(!await allow('student-test-code:'+account.id,5))return res.status(429).json({error:'Too many attempts. Try again in an hour.'});
  const {accountByEmail}=await import('../lib/accounts.mjs');if(!(await accountByEmail(account.email))?.verified_at)return res.status(403).json({error:'Verify your email before activating tester access.'});
  const {studentTestDigest,grantStudentTest}=await import('../lib/student-test-access.mjs');const digest=studentTestDigest(b.code);
  if(!digest||!await grantStudentTest(account.id,digest))return res.status(403).json({error:'This tester invitation is invalid, expired or fully used.'});res.setHeader('Set-Cookie',`desk_owner=${randomBytes(32).toString('hex')}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${process.env.VERCEL?'; Secure':''}`);return res.json({success:true,next:'/my.html?testing=1'});
 }
 if(b.action==='redeem'){
  if(access.active)return res.json({success:true,next:'/my.html'});
  if(!await allow('member-code:'+account.id,5))return res.status(429).json({error:'Too many attempts. Try again in an hour.'});
  if(!await redeemTesterCode(account.id,b.code))return res.status(400).json({error:'This tester code is invalid, expired or fully used. It only works on the testing Preview.'});
  return res.json({success:true,next:'/my.html'});
 }
 if(b.action==='verify'){
  if(typeof b.sessionId!=='string'||!/^cs_[A-Za-z0-9_]{8,250}$/.test(b.sessionId))return res.status(400).json({error:'Invalid checkout.'});
  await initMemberships();const own=await sql().query('SELECT 1 FROM desk_membership_checkouts WHERE session_id=$1 AND account_id=$2',[b.sessionId,account.id]);if(!own.length)return res.status(403).json({error:'Checkout does not belong to your account.'});
  const session=await new Stripe(process.env.STRIPE_SECRET_KEY).checkout.sessions.retrieve(b.sessionId);
  if(!await grantAccountPayment(session))return res.status(402).json({error:'Payment is not complete. No membership has been activated.'});return res.json({success:true,next:upgradedReturn(session.metadata?.returnTo)});
 }
 if(b.action==='checkout'){
  if(access.active&&b.renew!==true)return res.json({url:upgradedReturn(b.return)});
  if(access.active&&Date.parse(access.until)>Date.now()+14*86400000)return res.status(400).json({error:'Renewal opens two weeks before your access ends.'});
  if(!await allow('membership-checkout:'+account.id,5))return res.status(429).json({error:'Please try again later.'});
  if(!process.env.STRIPE_SECRET_KEY)return res.status(503).json({error:'Checkout is temporarily unavailable.'});
  const origin=siteOrigin(),tracking=checkoutTracking(req);
  const returnTo=localReturn(b.return);const session=await new Stripe(process.env.STRIPE_SECRET_KEY).checkout.sessions.create({mode:'payment',custom_text:{submit:{message:MEMBERSHIP_CHECKOUT_DESCRIPTION}},customer_email:account.email,client_reference_id:account.id,metadata:{...trackingMetadata(tracking),accountId:account.id,membershipKind:'account',productVersion:MEMBERSHIP_VERSION,returnTo},line_items:[{price_data:{currency:'gbp',unit_amount:MEMBERSHIP_AMOUNT,product_data:{name:'The Desk Membership',description:MEMBERSHIP_CHECKOUT_DESCRIPTION+' · Preparation tools, deep CV assessment, interview and application practice, and up to 12 rechecks.'}},quantity:1}],success_url:origin+'/upgrade-return.html?session_id={CHECKOUT_SESSION_ID}',cancel_url:origin+'/membership-start.html?checkout=cancelled'+(b.renew===true?'&renew=1':'')+'&return='+encodeURIComponent(returnTo),payment_intent_data:{metadata:{accountId:account.id,membershipKind:'account',productVersion:MEMBERSHIP_VERSION,returnTo}}});
  await serverFunnelEvent(tracking,'checkout_started').catch(()=>{});await initMemberships();await sql().query('INSERT INTO desk_membership_checkouts(session_id,account_id) VALUES($1,$2)',[session.id,account.id]);return res.json({url:session.url});
 }
 return res.status(400).json({error:'Unknown action.'});
 }catch(e){return apiFailure(res,e);}
}
