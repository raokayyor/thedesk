import {randomBytes,createHash} from 'node:crypto';
import Stripe from 'stripe';
import {sql} from '../lib/report-store.mjs';
import {sendEmail,emailReady} from '../lib/email.mjs';
import {siteOrigin} from '../lib/site-url.mjs';
import {PEOPLE,PRACTITIONER_KEYS} from '../data/practitioner-people.mjs';
import {CALLS,confirmationDeadline,calendarInvite} from './call-policy.mjs';
export {CALLS};
let ready;
export const digest=s=>createHash('sha256').update(s).digest('hex');
export const stripeClient=()=>new Stripe(process.env.STRIPE_SECRET_KEY);
export async function initCalls(){return ready??=(async()=>{
 await sql().query(`CREATE TABLE IF NOT EXISTS desk_member_calls(id text PRIMARY KEY,account_id text NOT NULL,email text NOT NULL,product text NOT NULL,state text NOT NULL DEFAULT 'checkout',preferences jsonb NOT NULL,snapshot jsonb NOT NULL,calendar jsonb NOT NULL DEFAULT '[]',stripe_session text UNIQUE,stripe_intent text UNIQUE,paid_at timestamptz,due_at timestamptz,reviewer text,start_at timestamptz,meeting_url text,share_hash text UNIQUE,share_until timestamptz,next_steps jsonb,refund_id text,created_at timestamptz NOT NULL DEFAULT now())`);
 await sql().query(`CREATE TABLE IF NOT EXISTS desk_call_mail(id text PRIMARY KEY,call_id text NOT NULL,message jsonb NOT NULL,sent_at timestamptz)`);
})().catch(e=>{ready=null;throw e;});}
export function callPeople(){let config={};try{config=JSON.parse(process.env.DESK_CALL_PRACTITIONERS||'{}');}catch{}return PRACTITIONER_KEYS.map(key=>({key,name:PEOPLE[key].name,photo:PEOPLE[key].photo||null,email:typeof config[key]?.email==='string'?config[key].email:'',optedIn:config[key]?.optedIn===true,bookingUrl:safeBookingUrl(config[key]?.bookingUrl)}));}
function safeBookingUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&['cal.com','calendly.com'].some(h=>u.hostname===h||u.hostname.endsWith('.'+h))?u.href:null;}catch{return null;}}
export function callsEnabled(){return process.env.MEMBER_CALLS_ENABLED==='true'&&!!process.env.STRIPE_SECRET_KEY&&emailReady()&&!!process.env.CRON_SECRET;}
export async function bankHolidays(){const r=await fetch('https://www.gov.uk/bank-holidays.json',{signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error('Working-day calendar unavailable.');const events=(await r.json())['england-and-wales']?.events;if(!Array.isArray(events))throw Error('Working-day calendar unavailable.');const dates=events.map(x=>x.date);if(!dates.some(d=>d.slice(0,4)===String(new Date().getUTCFullYear()+1)))throw Error('Working-day calendar needs updating.');return dates;}
async function queueMail(id,callId,message){await sql().query('INSERT INTO desk_call_mail(id,call_id,message) VALUES($1,$2,$3::jsonb) ON CONFLICT DO NOTHING',[id,callId,JSON.stringify(message)]);}
export async function paidCall(session){
 if(session.metadata?.journey!=='member-call-v1')return false;
 await initCalls();const [call]=await sql().query('SELECT * FROM desk_member_calls WHERE id=$1',[session.metadata.callId]);
 if(!call||session.payment_status!=='paid'||session.currency!=='gbp'||session.amount_total!==CALLS[call.product]?.pence||session.client_reference_id!==call.account_id||session.id!==call.stripe_session)throw Error('Call payment could not be verified.');
 const paidAt=new Date().toISOString(),due=confirmationDeadline(paidAt,call.calendar);
 await sql().query("UPDATE desk_member_calls SET state='pending',paid_at=$2,due_at=$3,stripe_intent=$4 WHERE id=$1 AND state='checkout'",[call.id,paidAt,due,typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent?.id]);
 await queueMail(call.id+':request',call.id,{to:call.email,subject:'Your desk review request',text:'Your payment is received. Kayyor will choose a reviewer and confirm one of your three preferred times. If it is not confirmed within 3 working days, we will refund you in full.'});
 await queueMail(call.id+':owner',call.id,{to:'kayyor.rao@thedeskfinance.co.uk',subject:'Desk review to assign',text:'A member has paid for a desk review. Assign a practitioner and confirm a slot: '+siteOrigin()+'/call-admin.html'});
 return true;
}
export async function confirmCall(id,{reviewer,slot,meetingUrl}){
 const person=callPeople().find(p=>p.key===reviewer);if(!person?.email)throw Error('Add the reviewer’s email before confirming.');
 const [call]=await sql().query('SELECT * FROM desk_member_calls WHERE id=$1',[id]);
 if(!call||!Number.isInteger(slot)||!call.preferences[slot]||Date.parse(call.preferences[slot])<=Date.now())throw Error('Choose one of the student’s future preferred slots.');
 let u;try{u=new URL(meetingUrl);}catch{throw Error('Add the video-call link.');}if(u.protocol!=='https:')throw Error('Use an HTTPS video-call link.');
 const token=randomBytes(32).toString('hex'),start=call.preferences[slot],end=new Date(Date.parse(start)+7*86400000).toISOString();
 const when=new Date(start).toLocaleString('en-GB',{timeZone:'Europe/London',dateStyle:'full',timeStyle:'short'})+' (UK time)',invite=calendarInvite({id,start,minutes:CALLS[call.product].minutes,reviewer:person.name,meetingUrl:u.href});
 const studentMail={to:call.email,subject:`Your desk review is with ${person.name}, ${when}`,text:`Your desk review is with ${person.name}, ${when}.\n\nJoin: ${u.href}`,attachments:[{filename:'desk-review.ics',content:Buffer.from(invite).toString('base64')}]};
 const reviewerMail={to:person.email,subject:'Your confirmed Desk review',text:`${when}\nJoin: ${u.href}\nRead-only student desk (expires seven days after the call): ${siteOrigin()}/call-desk.html?token=${token}\nAfter the call, sign in with this email to add three next steps at ${siteOrigin()}/call-admin.html`};
 // Assignment and both outbox entries commit together, including the only copy of the raw share token.
 const rows=await sql().query(`WITH confirmed AS (UPDATE desk_member_calls SET state='confirmed',reviewer=$2,start_at=$3,meeting_url=$4,share_hash=$5,share_until=$6 WHERE id=$1 AND state='pending' AND due_at>now() RETURNING id), mails AS (INSERT INTO desk_call_mail(id,call_id,message) SELECT id||':confirmed',id,$7::jsonb FROM confirmed UNION ALL SELECT id||':reviewer',id,$8::jsonb FROM confirmed ON CONFLICT DO NOTHING) SELECT id FROM confirmed`,[id,reviewer,start,u.href,digest(token),end,JSON.stringify(studentMail),JSON.stringify(reviewerMail)]);
 if(!rows.length)throw Error('This request is already confirmed or its refund deadline has passed.');
 return {confirmed:true};
}
export async function processCalls({db,client,deliver}={}){
 if(!db)await initCalls();const store=db||sql(),stripe=client||stripeClient(),send=deliver||sendEmail;let refunds=0,sent=0;
 // Atomically exclude confirmation before issuing the refund. Retries use the same Stripe key.
 await store.query("UPDATE desk_member_calls SET state='refund_pending' WHERE state='pending' AND product='review' AND due_at<=now()");
 for(const call of await store.query("SELECT * FROM desk_member_calls WHERE state='refund_pending' LIMIT 20")){
  try{const refund=call.refund_id?await stripe.refunds.retrieve(call.refund_id):await stripe.refunds.create({payment_intent:call.stripe_intent,metadata:{callId:call.id}},{idempotencyKey:'desk-call-timeout-'+call.id});
   await store.query("UPDATE desk_member_calls SET refund_id=$2 WHERE id=$1 AND state='refund_pending'",[call.id,refund.id]);
   if(refund.status==='succeeded'){const message={to:call.email,subject:'Your desk review has been refunded',text:'We’re sorry. We did not confirm your desk review within 3 working days, so we have issued a full refund. Your bank may take a few days to show it.'};await store.query(`WITH refunded AS (UPDATE desk_member_calls SET state='refunded',share_hash=NULL WHERE id=$1 AND state='refund_pending' RETURNING id) INSERT INTO desk_call_mail(id,call_id,message) SELECT id||':refund',id,$2::jsonb FROM refunded ON CONFLICT DO NOTHING`,[call.id,JSON.stringify(message)]);refunds++;}
  }catch{ /* Retain refund_pending for retry; never silently mark refunded. */ }
 }
 for(const mail of await store.query('SELECT * FROM desk_call_mail WHERE sent_at IS NULL LIMIT 30')){try{await send({...mail.message,idempotencyKey:'desk-call-'+mail.id});await store.query('UPDATE desk_call_mail SET sent_at=now() WHERE id=$1',[mail.id]);sent++;}catch{}}
 return {refunds,sent};
}
