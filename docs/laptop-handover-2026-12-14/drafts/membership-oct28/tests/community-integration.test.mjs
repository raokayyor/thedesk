import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();await db.waitReady;
globalThis.__communityQuery=async(q,p=[]) => (await db.query(q,p)).rows;
registerHooks({resolve(s,c,n){return s==='@neondatabase/serverless'?{url:'community-test:db',shortCircuit:true}:n(s,c)},load(u,c,n){return u==='community-test:db'?{format:'module',shortCircuit:true,source:'export const neon=()=>({query:(q,p)=>globalThis.__communityQuery(q,p)});'}:n(u,c)}});
process.env.APP_ORIGIN='http://127.0.0.1:4334';
delete process.env.RESEND_API_KEY;delete process.env.EMAIL_FROM;
globalThis.fetch=()=>{throw Error('No external calls permitted in integration tests')};
const A=await import('../lib/accounts.mjs'),C=await import('../lib/community.mjs');
const {default:handler}=await import('../api/community.js');
function res(){return {headers:{},statusCode:200,setHeader(k,v){this.headers[k]=v},getHeader(k){return this.headers[k]},status(c){this.statusCode=c;return this},json(v){this.body=v;return this},end(){return this}}}
const request=(cookie,body)=>({method:'POST',headers:{host:'127.0.0.1:4334',origin:process.env.APP_ORIGIN,cookie},body,query:{}});
try{
 const a=await A.upsertAccount('fictional-a@example.com'),b=await A.upsertAccount('fictional-b@example.com'),c=await A.upsertAccount('fictional-c@example.com');
 let r=res();await A.startSession(r,a.id);const cookie=r.headers['Set-Cookie'].split(';')[0];
 r=res();await handler(request(cookie,{action:'join',firstName:'Alex',lastName:'A',adult:false,guidelines:true,visibility:'all'}),r);assert.equal(r.statusCode,400);
 for(const [account,name] of [[a,'Alex A.'],[b,'Beth B.'],[c,'Chris C.']])assert(!(await C.saveProfile(account.id,{displayName:name,university:'Test University',visibility:'all',adult:true,guidelines:true})).error);
 const ma=await C.getProfile(a.id),mb=await C.getProfile(b.id),mc=await C.getProfile(c.id);
 const created=await C.createPeer(ma,{firm:'Barclays',mode:'first',division:'Investment Banking'},{visibility:'invite'});assert(created.invite);
 assert.equal(await C.getPeer(mc,created.id,'wrong'),null);
 assert((await C.acceptPeer(mb,created.id,created.invite,{firm:'Barclays',mode:'first',division:'Investment Banking'},process.env.APP_ORIGIN)).success);
 assert.equal(await C.getPeer(mc,created.id,created.invite),null,'Third party cannot view a matched mock');
 assert((await C.updatePeer(mc,created.id,{callUrl:'https://meet.google.com/abc-defg-hij'})).error);
 assert((await C.updatePeer(ma,created.id,{callUrl:'https://evil.example/call'})).error);
 assert(!(await C.updatePeer(ma,created.id,{callUrl:'https://meet.google.com/abc-defg-hij'})).error);
 await C.recordActivity(a.id,'interview',{firm:'Barclays',mode:'first'},'unique-practice');
 await C.recordActivity(a.id,'interview',{firm:'Barclays',mode:'first'},'unique-practice');
 assert.equal((await db.query("SELECT count(*)::int AS n FROM desk_activity WHERE dedupe='unique-practice'")).rows[0].n,1);
 r=res();await handler(request('',{action:'peer-create'}),r);assert.equal(r.statusCode,401);
 r=res();await handler({...request(cookie,{action:'leave'}),headers:{host:'127.0.0.1:4334',origin:'https://wrong.example',cookie}},r);assert.equal(r.statusCode,403);
 await C.leaveCommunity(a.id);assert.equal(await C.getProfile(a.id),null);assert.equal((await db.query('SELECT status FROM desk_peer WHERE id=$1',[created.id])).rows[0].status,'cancelled');
 console.log('PASS community PostgreSQL: adult gate, private invites, participant isolation, safe call links, deduped effort, authentication, origin checks and leaving. No real email or model calls.');
}finally{await db.close()}
