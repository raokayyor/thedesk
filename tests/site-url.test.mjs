import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {siteOrigin,siteUrl,DEFAULT_SITE_URL} from '../lib/site-url.mjs';
test('public URLs use SITE_URL, discard paths, and reject external destinations',()=>{
 const old=process.env.SITE_URL;
 try{
  delete process.env.SITE_URL;assert.equal(siteOrigin(),DEFAULT_SITE_URL);
  process.env.SITE_URL='https://canonical.example/base/';
  assert.equal(siteUrl('/signin.html?token=test'),'https://canonical.example/signin.html?token=test');
  assert.throws(()=>siteUrl('//evil.example/token'));
  process.env.SITE_URL='http://unsafe.example';assert.throws(()=>siteOrigin());
 }finally{if(old===undefined)delete process.env.SITE_URL;else process.env.SITE_URL=old;}
});
test('every served root HTML page has one matching canonical and OG URL',()=>{
 for(const page of readdirSync(new URL('../',import.meta.url)).filter(p=>p.endsWith('.html'))){
  const html=readFileSync(new URL('../'+page,import.meta.url),'utf8');if(!/<head\b/i.test(html))continue;
  const expected=DEFAULT_SITE_URL+(page==='index.html'?'/':'/'+page);
  assert.equal((html.match(/rel="canonical"/g)||[]).length,1,page);
  assert.ok(html.includes('rel="canonical" href="'+expected+'"'),page);
  assert.ok(html.includes('property="og:url" content="'+expected+'"'),page);
 }
});
test('legacy webhook stays reachable while website hosts redirect',()=>{
 const v=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url)));
 const r=v.redirects.find(r=>r.has?.some(h=>h.value==='thedesk.vercel.app'));
 assert.ok(r);assert.match(r.source,/stripe-webhook/);assert.equal(r.destination,DEFAULT_SITE_URL+'/:path*');
});
