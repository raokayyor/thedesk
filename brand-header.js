/* One shared wordmark treatment, including headers mounted during loading. */
(()=>{
 const label='Finance career coach';let member=false;const target=()=>member&&!['/','/index.html'].includes(location.pathname)?'/my.html':'/';
 function brand(link){
  link.setAttribute('href',target());
  if(link.classList.contains('desk-wordmark'))return;
  const name=document.createElement('span');name.className='desk-wordmark-name';
  while(link.firstChild)name.append(link.firstChild);
  const tagline=document.createElement('span');tagline.className='desk-brand-tagline';tagline.textContent=label;
  link.append(name);if(!link.hasAttribute('data-brand-no-tagline'))link.append(tagline);link.classList.add('desk-wordmark');link.href=target();
 }
 function refresh(){
  document.querySelectorAll('a.desk-wordmark,a.desk-side-logo').forEach(link=>link.setAttribute('href',target()));
  document.querySelectorAll('header a,.top>a.logo,.top>a.brand').forEach(link=>{if(/^The\s+Desk$/i.test(link.textContent.trim()))brand(link);});
  document.querySelectorAll('.loading-brand').forEach(header=>{
   let link=header.querySelector('a.desk-wordmark');if(link)return;
   const name=[...header.children].find(e=>e.tagName==='SPAN'&&/^The\s+Desk$/i.test(e.textContent.trim()));
   if(name){link=document.createElement('a');link.href=target();link.textContent=name.textContent;name.replaceWith(link);brand(link);}
  });
 }
 let pending=false;const observer=new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1))&&!pending){pending=true;requestAnimationFrame(()=>{pending=false;refresh();});}});
 document.addEventListener('desk:session',e=>{member=!!e.detail?.signedIn&&!!e.detail?.member;refresh();});const session=window.DeskSession||fetch('/api/membership',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>d?{signedIn:true,member:d.member}:null).catch(()=>null);Promise.resolve(session).then(d=>{member=!!d?.signedIn&&!!d?.member;refresh();});
 refresh();observer.observe(document.body,{childList:true,subtree:true});
})();
