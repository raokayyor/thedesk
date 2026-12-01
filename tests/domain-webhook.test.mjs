import test from 'node:test';import assert from 'node:assert/strict';import Stripe from 'stripe';
import handler from '../api/stripe-webhook.js';
test('old and new webhook secrets coexist; unsigned requests fail',async()=>{
 const keys=['STRIPE_SECRET_KEY','STRIPE_WEBHOOK_SECRET','STRIPE_WEBHOOK_SECRET_NEW'],saved=keys.map(k=>process.env[k]);
 try{
  process.env.STRIPE_SECRET_KEY='sk_test_dummy';process.env.STRIPE_WEBHOOK_SECRET='whsec_old_dummy';process.env.STRIPE_WEBHOOK_SECRET_NEW='whsec_new_dummy';
  const body=JSON.stringify({id:'evt_domain_test',type:'ping',data:{object:{}}});
  for(const secret of ['whsec_old_dummy','whsec_new_dummy','whsec_invalid']){
   const signature=Stripe.webhooks.generateTestHeaderString({payload:body,secret});
   const req={method:'POST',headers:{'stripe-signature':signature},async *[Symbol.asyncIterator](){yield Buffer.from(body)}};
   const res={code:200,status(n){this.code=n;return this},json(v){this.body=v;return this},end(){return this}};
   await handler(req,res);assert.equal(res.code,secret==='whsec_invalid'?400:200);
  }
 }finally{keys.forEach((k,i)=>{if(saved[i]===undefined)delete process.env[k];else process.env[k]=saved[i]});}
});
