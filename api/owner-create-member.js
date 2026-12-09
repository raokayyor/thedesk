import {randomBytes} from 'node:crypto';
import {currentAccount,accountByEmail,entitlement,allow,initAccounts,normEmail,validEmail} from '../lib/accounts.mjs';
import {initMemberships} from '../lib/account-memberships.mjs';
import {passwordHash} from '../lib/member-password.mjs';
import {isDeskOwner} from '../server/owner-test-profiles.mjs';
import {sameOrigin,sql,apiFailure} from '../lib/report-store.mjs';
export const config={api:{bodyParser:{sizeLimit:'4kb'}}};
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
 if(req.method!=='POST')return res.status(405).end();if(!sameOrigin(req,res))return;
 try{
  const owner=await currentAccount(req);
  if(!isDeskOwner(owner))return res.status(403).json({error:'Only the Desk owner can create members.'});
  if(!(await accountByEmail(owner.email))?.verified_at||!(await entitlement(owner.id)).active)return res.status(403).json({error:'Open this from your verified owner member account.'});
  if(!await allow('owner-create-member:'+owner.id,5))return res.status(429).json({error:'Please try again later.'});
  const b=req.body||{},email=normEmail(b.email),firstName=typeof b.firstName==='string'?b.firstName.trim():'';
  if(!validEmail(email)||!firstName||firstName.length>20||!/^\p{L}[\p{L}'’-]*$/u.test(firstName))return res.status(400).json({error:'Add a valid email and first name (up to 20 characters).'});
  if(b.confirmAccess!==true)return res.status(400).json({error:'Confirm that you want to grant one year of full member access.'});
  if(await accountByEmail(email))return res.status(409).json({error:'This email already has an account. Its password and access have not been changed.'});
  const hash=await passwordHash(b.password);await initAccounts();await initMemberships();
  await sql().query('CREATE TABLE IF NOT EXISTS desk_member_passwords(account_id text PRIMARY KEY,password_hash text NOT NULL,updated_at timestamptz NOT NULL DEFAULT now())');
  // Single atomic statement. Existing accounts, credentials, and memberships are never overwritten.
  // The verified owner explicitly approves this administrative account; no email verification is claimed.
  const id=randomBytes(12).toString('hex');
  const rows=await sql().query(`WITH made AS (
   INSERT INTO desk_accounts(id,email,first_name,verified_at) VALUES($1,$2,$3,now()) ON CONFLICT(email) DO NOTHING RETURNING id,email
  ), password AS (
   INSERT INTO desk_member_passwords(account_id,password_hash) SELECT id,$4 FROM made RETURNING account_id
  ), granted AS (
   INSERT INTO desk_account_memberships(source,account_id,kind,until) SELECT $5,id,'owner-invite',now()+interval '1 year' FROM made RETURNING account_id,until
  ) SELECT made.email,granted.until FROM made JOIN granted ON granted.account_id=made.id JOIN password ON password.account_id=made.id`,[id,email,firstName,hash,'owner-invite:'+owner.id+':'+id]);
  if(!rows.length)return res.status(409).json({error:'This email already has an account. Nothing was changed.'});
  return res.status(201).json({success:true,email:rows[0].email,until:rows[0].until,login:'/signin.html'});
 }catch(error){if(error.message?.startsWith('Use a password'))return res.status(400).json({error:error.message});return apiFailure(res,error)}
}
