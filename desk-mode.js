(()=>{
 if(window.DeskMode)return;
 let free=new URLSearchParams(location.search).get('explore')==='1';
 const applicable=u=>u.origin===location.origin&&/\.html$/.test(u.pathname)&&!/^\/(?:signup|login|membership|assessment-start|assessment|result-)/.test(u.pathname);
 const href=value=>{const u=new URL(value,location.href);if(free&&applicable(u))u.searchParams.set('explore','1');return u.origin===location.origin?u.pathname+u.search+u.hash:u.href;};
 const apply=root=>{if(!free)return;root.querySelectorAll('a[href]').forEach(a=>{const next=href(a.getAttribute('href'));if(next!==a.getAttribute('href'))a.setAttribute('href',next);});};
 window.DeskMode={href,get free(){return free;},update(data){if(data&&typeof data.member==='boolean')free=free||!data.member;apply(document);}};
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&free)a.href=href(a.href);},true);
 document.addEventListener('desk:navigationready',e=>window.DeskMode.update(e.detail));
 document.addEventListener('DOMContentLoaded',()=>{apply(document);new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1){if(n.matches('a[href]'))n.setAttribute('href',href(n.getAttribute('href')));apply(n);}}).observe(document.body,{childList:true,subtree:true});});
})();
