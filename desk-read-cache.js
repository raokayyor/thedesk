// Coalesce concurrent home reads briefly. Failed reads must always be retryable.
(()=>{if(window.DeskReadCache)return;const native=window.fetch.bind(window),reads=new Map();
 const eligible=u=>u.origin===location.origin&&['/api/desk-home','/api/home-summary'].includes(u.pathname);
 window.DeskReadCache={clear(){reads.clear();},refresh(){reads.clear();return window.DeskNavigation?.refresh();}};
 window.fetch=(input,options={})=>{let u;try{u=new URL(typeof input==='string'?input:input.url,location.href);}catch{return native(input,options);}
 const method=String(options.method||input?.method||'GET').toUpperCase();if(!eligible(u))return native(input,options);
 if(method!=='GET')return native(input,options).then(r=>{if(r.ok)reads.clear();return r;});
 if(new URLSearchParams(location.search).get('explore')==='1'&&u.pathname==='/api/desk-home'){
  u.searchParams.set('explore','1');input=u.pathname+u.search;
 }
 const key=u.pathname+u.search;let entry=reads.get(key);if(!entry||Date.now()-entry.at>10000){entry={at:Date.now()};entry.promise=native(input,{...options,signal:options.signal?AbortSignal.any([options.signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)}).then(r=>{if(!r.ok&&reads.get(key)===entry)reads.delete(key);return r;},error=>{if(reads.get(key)===entry)reads.delete(key);throw error;});reads.set(key,entry);}return entry.promise.then(r=>r.clone());};
 for(const e of ['desk:login','desk:purchase','desk:saved'])document.addEventListener(e,()=>reads.clear());
})();
