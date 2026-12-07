import {briefingMarkup,routeKey} from './briefing-view.mjs?v=20261207-free-stories';
const params=new URLSearchParams(location.search),root=document.getElementById('briefingContent'),id=params.get('id')||'',route=params.get('route')||'',date=params.get('date')||'';
const track=(event,block)=>{if(id)fetch('/api/result-event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({assessmentId:id,event,block,device:matchMedia('(max-width:767px)').matches?'phone':'laptop'}),keepalive:true}).catch(()=>{});};
const returnPath='/result-final-design.html?id='+encodeURIComponent(id)+'#ask',join='/signup.html?'+new URLSearchParams({from:'briefing',assessmentId:id,return:id?returnPath:'/my.html'});
if(id){document.querySelector('[data-close]').href=returnPath;const back=document.querySelector('[data-return]');back.hidden=false;back.href='/result-final-design.html?id='+encodeURIComponent(id)+'#proof';back.textContent='← Back to your result';}
try{
 let r=await fetch('/api/briefing?'+new URLSearchParams({view:'member',...(id?{assessmentId:id}:{}),...(date?{date}:{})}));
 if(r.status===402)r=await fetch('/api/briefing?'+new URLSearchParams({...date?{date}:{},...id?{assessmentId:id}:{}}));
 const b=await r.json();if(!r.ok)throw Error(b.error||'Briefing unavailable');root.innerHTML=briefingMarkup(b,{route,id});
 if(!b.member&&b.access!=='free'){const cta=document.querySelector('[data-briefing-cta]');cta.hidden=false;cta.querySelector('a').textContent='Members get this every weekday morning · £89 →';cta.querySelector('a').href=join;cta.querySelector('a').onclick=()=>track('unlock_clicked','briefing');}
 track('briefing_opened','briefing');
 root.querySelectorAll('[data-division]').forEach(button=>button.onclick=()=>{root.querySelectorAll('[data-division]').forEach(x=>x.setAttribute('aria-pressed',String(x===button)));const detail=root.querySelector('[data-division-detail]');detail.hidden=false;detail.textContent=b.takeaway.divisions[Number(button.dataset.division)].why;});
 root.querySelector('[data-pitch-expand]')?.addEventListener('toggle',e=>{if(e.target.open)track('briefing_pitch_expanded','briefing');});
 root.querySelector('.briefing-archive')?.addEventListener('toggle',async e=>{if(!e.target.open||e.target.dataset.loaded)return;e.target.dataset.loaded='1';const box=root.querySelector('[data-archive]');try{const r=await fetch('/api/briefing?archive=1'),data=await r.json();if(!r.ok)throw Error();box.textContent='';for(const day of data.dates){const a=document.createElement('a');a.href='/briefing.html?'+new URLSearchParams({date:day,route:routeKey(route)});a.textContent=day;box.append(a);}}catch{box.textContent='The archive is unavailable right now.';}});
}catch(e){root.textContent=e.message;const a=document.createElement('a');a.href=join;a.textContent=' Explore membership →';root.append(a);}
