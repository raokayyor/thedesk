let briefing;
const load=()=>briefing??=fetch('/api/briefing?view=member').then(async r=>{if(r.status===402)r=await fetch('/api/briefing');if(!r.ok)throw Error();return r.json()}).catch(()=>null);
async function mount(){for(const card of document.querySelectorAll('[data-daily-briefing]:not([data-loaded])')){
 card.dataset.loaded='1';const b=await load();if(!card.isConnected)continue;
 if(!b){card.querySelector('p').textContent='The latest briefing will appear here when it’s available.';continue;}
 const date=new Date(b.date+'T12:00:00Z');card.querySelector('.briefing-date').textContent=date.toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'Europe/London'});
 card.querySelector('strong').textContent=b.stale?'Latest market briefing':'Today’s market story, for your interview';card.querySelector('p').textContent=(b.personal?.firm?.label||b.personal?.concept?.label||b.personal?.cv?.label||b.headline)+' →';
 let route=b.personal?.route?.key||'';try{route=route||JSON.parse(localStorage.getItem('desk-assessment-targets-v1')||'{}').route||'';}catch{}
 card.href='/briefing.html?'+new URLSearchParams({route,from:'mydesk'});
}}
new MutationObserver(mount).observe(document.body,{subtree:true,childList:true});void mount();
