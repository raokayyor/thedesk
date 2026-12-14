// A fresh device must get a usable sample, even if account lookup stalls.
(()=>{
 const root=document.getElementById('featureTour');if(!root)return;
 const sample='/application-help.html?trial=1&sample=amelia&cv=sample';let navigating=false;
 const go=url=>{if(navigating)return;navigating=true;location.replace(url);};
 const fallback=setTimeout(()=>go(sample),3000);
 setTimeout(()=>{root.innerHTML='<h1>Your application preview</h1><p>Couldn’t load your preview.</p><a class="btn hot" href="'+sample+'">Try the sample →</a>';},8000);
 if(new URLSearchParams(location.search).get('sample')==='amelia'){clearTimeout(fallback);go(sample);return;}
 fetch('/api/desk-home',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(3000)}).then(r=>r.ok?r.json():null).then(d=>{clearTimeout(fallback);go(d?.member?'/application-help.html':d?.report?.url?'/application-help.html?trial=1':sample);}).catch(()=>{clearTimeout(fallback);go(sample);});
})();
