import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const html=fs.readFileSync(new URL('../my.html',import.meta.url),'utf8');
test('a background failure retains existing dashboard and retry clears failed reads',()=>{
 const nodes={retryDesk:{}},app={innerHTML:'YOUR EXISTING DESK',prepend(n){nodes[n.id]=n;}},window={DeskReadCache:{clear(){this.cleared=true;}}};let loaded=0;
 const fn=html.slice(html.indexOf('function deskLoadFailure()'),html.indexOf('async function syncTracker'));
 vm.runInNewContext(fn+';deskLoadFailure();',{D:{member:true},app,window,load:()=>loaded++,document:{getElementById:id=>nodes[id],createElement:()=>({setAttribute(){}})}});
 assert.equal(app.innerHTML,'YOUR EXISTING DESK');assert.match(nodes.deskRefreshNotice.innerHTML,/still here/);nodes.retryDesk.onclick();assert.equal(loaded,1);assert.equal(window.DeskReadCache.cleared,true);
});
test('dashboard has no destructive minute poll and bounds both parallel reads',()=>{
 assert.ok(!html.includes('setInterval(refreshDesk'));assert.match(html,/Promise.all\(\[read\('\/api\/desk-home'/);assert.match(html,/if\(request!==deskLoadVersion\)return/);assert.match(html,/catch\{if\(request===deskLoadVersion\)deskLoadFailure/);
});
test('failed HTTP and rejected reads are not cached, concurrent success is shared',async()=>{
 let calls=0;const replies=[()=>Promise.resolve(new Response('fail',{status:503})),()=>Promise.reject(Error('network')),()=>Promise.resolve(new Response('ok'))];
 const native=()=>{calls++;return replies.shift()();},window={fetch:native},listeners={};
 vm.runInNewContext(fs.readFileSync(new URL('../desk-read-cache.js',import.meta.url),'utf8'),{window,location:{origin:'https://example.com',href:'https://example.com/my.html'},URL,AbortSignal,Date,document:{addEventListener:(k,v)=>listeners[k]=v}});
 assert.equal((await window.fetch('/api/desk-home')).status,503);await assert.rejects(window.fetch('/api/desk-home'),/network/);
 const [a,b]=await Promise.all([window.fetch('/api/desk-home'),window.fetch('/api/desk-home')]);assert.equal(await a.text(),'ok');assert.equal(await b.text(),'ok');assert.equal(calls,3);
});
