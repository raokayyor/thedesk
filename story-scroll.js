/* Keep every story readable at short heights and enlarged text sizes. */
(()=>{
 let rail,foot,hint,queued=false;
 function update(){queued=false;const current=document.querySelector('#proof .rail');if(!current)return;
  if(rail!==current){rail=current;foot=document.querySelector('#proof .proof-foot');hint=document.createElement('span');hint.className='story-scroll-hint';hint.textContent='Scroll for more ↓';hint.hidden=true;foot?.append(hint);rail.addEventListener('scroll',schedule,{capture:true,passive:true});}
  const card=rail.querySelector('.story-card-active');if(hint)hint.hidden=!document.body.classList.contains('stories-open')||document.body.classList.contains('story-final')||!card||card.scrollHeight<=card.clientHeight+3||card.scrollTop+card.clientHeight>=card.scrollHeight-8;
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(update);}}
 new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','open']});
 window.addEventListener('resize',schedule);document.fonts?.ready.then(schedule);schedule();
})();
