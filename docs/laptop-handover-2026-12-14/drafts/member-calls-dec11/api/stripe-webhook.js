import {initMemberships} from '../lib/account-memberships.mjs';
import Stripe from 'stripe';
import {grantPayment} from '../lib/payment-verification.mjs';
import {paidCall} from '../server/member-calls.mjs';
import {sql,initStore} from '../lib/report-store.mjs';
export const config={api:{bodyParser:false}};
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).end();let event;
 try{const chunks=[];let size=0;for await(const c of req){size+=c.length;if(size>1048576)return res.status(413).end();chunks.push(c);}const body=Buffer.concat(chunks),stripe=new Stripe(process.env.STRIPE_SECRET_KEY);
 // Keep the old endpoint secret valid until the canonical endpoint is verified.
 for(const secret of [process.env.STRIPE_WEBHOOK_SECRET_NEW,process.env.STRIPE_WEBHOOK_SECRET].filter(Boolean)){try{event=stripe.webhooks.constructEvent(body,req.headers['stripe-signature'],secret);break;}catch{}}
 if(!event)throw new Error('Invalid signature');}catch{return res.status(400).json({error:'Invalid webhook signature.'});}
 try{if(['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type)){
 if(event.data.object.metadata?.journey==='member-call-v1'){if(event.data.object.payment_status==='paid')await paidCall(event.data.object);}
 else await grantPayment(event.data.object);}
 if(event.type==='charge.refunded'&&event.data.object.refunded){await initStore();await sql().query('UPDATE desk_assessments SET paid_at=NULL,refunded_at=now() WHERE stripe_intent=$1',[event.data.object.payment_intent]);await initMemberships();await sql().query('UPDATE desk_account_memberships SET revoked_at=now() WHERE stripe_intent=$1',[event.data.object.payment_intent]);}
 return res.json({received:true});}catch{ return res.status(503).end();}
}
