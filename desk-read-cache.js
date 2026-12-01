// Share identical home reads for this document, including failed reads. No timers.
(()=>{if(window.DeskReadCache)return;const native=window.fetch.bind(window),reads=new Map();
 const eligible=u=>u.origin===location.origin&&['/api/desk-home','/api/home-summary'].includes(u.pathname);
 window.DeskReadCache={clear(){reads.clear();},refresh(){reads.clear();return window.DeskNavigation?.refresh();}};
 window.fetch=(input,options={})=>{let u;try{u=new URL(typeof input==='string'?input:input.url,location.href);}catch{return native(input,options);}
 const method=String(options.method||input?.method||'GET').toUpperCase();if(!eligible(u))return native(input,options);
 if(method!=='GET')return native(input,options).then(r=>{if(r.ok)reads.clear();return r;});
 const key=u.pathname+u.search;if(!reads.has(key))reads.set(key,native(input,{...options,signal:AbortSignal.timeout(15000)}));return reads.get(key).then(r=>r.clone());};
 for(const e of ['desk:login','desk:purchase','desk:saved'])document.addEventListener(e,()=>reads.clear());
})();
