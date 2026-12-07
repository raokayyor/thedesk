/* One shared wordmark treatment, including headers mounted during loading. */
(()=>{
 const label='Finance career coach';
 function brand(link){
  link.setAttribute('href','/');
  if(link.classList.contains('desk-wordmark'))return;
  const name=document.createElement('span');name.className='desk-wordmark-name';
  while(link.firstChild)name.append(link.firstChild);
  const tagline=document.createElement('span');tagline.className='desk-brand-tagline';tagline.textContent=label;
  link.append(name,tagline);link.classList.add('desk-wordmark');link.href='/';
 }
 function refresh(){
  document.querySelectorAll('a.desk-wordmark,a.desk-side-logo').forEach(link=>link.setAttribute('href','/'));
  document.querySelectorAll('header a,.top>a.logo,.top>a.brand').forEach(link=>{if(/^The\s+Desk$/i.test(link.textContent.trim()))brand(link);});
  document.querySelectorAll('.loading-brand').forEach(header=>{
   let link=header.querySelector('a.desk-wordmark');if(link)return;
   const name=[...header.children].find(e=>e.tagName==='SPAN'&&/^The\s+Desk$/i.test(e.textContent.trim()));
   if(name){link=document.createElement('a');link.href='/';link.textContent=name.textContent;name.replaceWith(link);brand(link);}
  });
 }
 let pending=false;const observer=new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1))&&!pending){pending=true;requestAnimationFrame(()=>{pending=false;refresh();});}});
 refresh();observer.observe(document.body,{childList:true,subtree:true});
})();
