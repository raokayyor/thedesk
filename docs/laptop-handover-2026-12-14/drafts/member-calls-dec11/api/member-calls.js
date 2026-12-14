import {randomBytes} from 'node:crypto';
import {currentAccount,latestAssessment,allow} from '../lib/accounts.mjs';
import {isPaidOwner} from '../lib/value-accounts.mjs';
import {sql,sameOrigin} from '../lib/report-store.mjs';
import {isDeskOwner} from '../server/owner-test-profiles.mjs';
import {siteOrigin} from '../lib/site-url.mjs';
import {deepReview} from '../lib/deep-review.mjs';
import {CALLS,preferredSlots,deskSnapshot,nextSteps} from '../server/call-policy.mjs';
import {initCalls,callsEnabled,callPeople,bankHolidays,stripeClient,confirmCall,digest} from '../server/member-calls.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Referrer-Policy','no-referrer');
 if(!['GET','POST'].includes(req.method))return res.status(405).end();if(req.method==='POST'&&!sameOrigin(req,res))return;
 try{
  // This bearer link exposes only the deliberately restricted snapshot; no account or assessment endpoint.
  if(req.method==='GET'&&req.query?.view==='shared'){
   const token=String(req.query.token||'');if(!/^[a-f0-9]{64}$/.test(token))return res.status(404).json({error:'This desk link has expired.'});
   await initCalls();const [r]=await sql().query("SELECT snapshot,start_at FROM desk_member_calls WHERE share_hash=$1 AND share_until>now() AND state='confirmed'",[digest(token)]);return r?res.json({desk:r.snapshot,start:r.start_at}):res.status(404).json({error:'This desk link has expired.'});
  }
  const account=await currentAccount(req);if(!account)return res.status(401).json({error:'Calls are for members',unlock:'/signup.html?plan=member'});
  const owner=isDeskOwner(account),reviewer=callPeople().find(p=>p.email.toLowerCase()===account.email.toLowerCase());
  if(!owner&&!reviewer&&!await isPaidOwner('account:'+account.id))return res.status(402).json({error:'Calls are for members',unlock:'/signup.html?plan=member'});
  await initCalls();
  if(req.method==='GET'){
   if(req.query?.view==='admin'){
    if(!owner&&!reviewer)return res.status(403).json({error:'Practitioner access required.'});
    const rows=owner?await sql().query("SELECT id,email,product,state,preferences,snapshot,due_at,reviewer,start_at,next_steps FROM desk_member_calls WHERE state<>'checkout' ORDER BY created_at DESC LIMIT 100"):await sql().query("SELECT id,product,state,snapshot,start_at,next_steps FROM desk_member_calls WHERE reviewer=$1 AND state='confirmed' ORDER BY start_at DESC LIMIT 50",[reviewer.key]);
    return res.json({owner,requests:rows,people:owner?callPeople().map(({email,...p})=>({...p,canAssign:!!email})):[]});
   }
   const bookings=await sql().query('SELECT id,product,state,start_at,reviewer,next_steps FROM desk_member_calls WHERE account_id=$1 ORDER BY created_at DESC LIMIT 10',[account.id]);
   return res.json({member:true,enabled:callsEnabled(),products:CALLS,bookings,people:callPeople().filter(p=>p.optedIn&&p.bookingUrl).map(({email,...p})=>p)});
  }
  const b=req.body||{};
  if(b.action==='confirm'){if(!owner)return res.status(403).json({error:'Only Kayyor can assign reviews.'});return res.json(await confirmCall(b.id,b));}
  if(b.action==='next-steps'){
   const steps=nextSteps(b.steps);const rows=await sql().query("UPDATE desk_member_calls SET next_steps=$2::jsonb WHERE id=$1 AND state='confirmed' AND start_at<=now() AND ($3::boolean OR reviewer=$4) RETURNING id",[b.id,JSON.stringify(steps),owner,reviewer?.key||'']);return rows.length?res.json({saved:true}):res.status(403).json({error:'Only the assigned practitioner can add next steps after the call.'});
  }
  if(b.action!=='checkout')return res.status(400).json({error:'Choose a booking action.'});
  if(!await isPaidOwner('account:'+account.id))return res.status(402).json({error:'Calls are for members',unlock:'/signup.html?plan=member'});
  if(!callsEnabled())return res.status(503).json({error:'Booking is not open yet. No payment has been taken.'});
  if(b.product!=='review')return res.status(503).json({error:'60-minute booking is not open until practitioner calendars are connected.'});
  const preferences=preferredSlots(b.slots);if(!await allow('member-call:'+account.id,5))return res.status(429).json({error:'Please try again later.'});
  const calendar=await bankHolidays(),row=await latestAssessment(account.id),snapshot=deskSnapshot(row);
  if(row?.input?.cvText){const review=deepReview(row.input.cvText,{route:snapshot.route});snapshot.fixes=(review.lines||[]).slice(0,5).map(l=>({line:l.text,needs:l.needs||''}));}
  const id=randomBytes(24).toString('hex');await sql().query('INSERT INTO desk_member_calls(id,account_id,email,product,preferences,snapshot,calendar) VALUES($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7::jsonb)',[id,account.id,account.email,'review',JSON.stringify(preferences),JSON.stringify(snapshot),JSON.stringify(calendar)]);
  const metadata={journey:'member-call-v1',callId:id},session=await stripeClient().checkout.sessions.create({mode:'payment',payment_method_types:['card'],customer_email:account.email,client_reference_id:account.id,metadata,payment_intent_data:{metadata},line_items:[{price_data:{currency:'gbp',unit_amount:9900,product_data:{name:'The Desk · Desk review · 30 min',description:CALLS.review.detail}},quantity:1}],success_url:siteOrigin()+'/member-calls.html?paid=1',cancel_url:siteOrigin()+'/member-calls.html?cancel=1'},{idempotencyKey:'desk-call-'+id});
  await sql().query('UPDATE desk_member_calls SET stripe_session=$2 WHERE id=$1',[id,session.id]);return res.json({url:session.url});
 }catch(e){const message=e?.message||'';if(/Choose |Write |Add |Use |This request|calendar|reviewer/.test(message))return res.status(400).json({error:message});return res.status(503).json({error:'We could not complete that. Please try again. No booking is confirmed until you receive an email.'});}
}
