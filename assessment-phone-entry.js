// Phone starts with a CV; the existing profile and tests remain the same journey.
(()=>{if(!matchMedia('(max-width:900px)').matches)return;
 document.documentElement.classList.add('phone-cv-first');
 if(matchMedia('(max-width:767px)').matches&&!document.querySelector('script[src="/desk-nav.js"]')){const navigation=document.createElement('script');navigation.src='/desk-nav.js';document.head.append(navigation);}
 const cv=document.getElementById('cvText'),step=document.getElementById('s2');
 step.querySelector('h2').textContent='Add your CV';step.querySelector('.eyebrow').textContent='Step 2 of 4';
 const back=document.createElement('button');back.type='button';back.className='aims-back';back.textContent='← Your aims';back.onclick=()=>go(1);step.querySelector('h2').before(back);
 const upload=step.querySelector('.cv-dropzone');upload.replaceChildren(Object.assign(document.createElement('strong'),{textContent:'Upload my CV'}));upload.setAttribute('aria-label','Upload my CV');
 const methods=step.querySelector('.cv-methods');document.getElementById('cvUploadPanel').after(methods);document.getElementById('chooseCvPaste').textContent='Paste the text instead';
 function ready(){const hasCv=cv.value.trim().length>=100;step.classList.toggle('cv-ready',hasCv);step.classList.toggle('cv-selected',hasCv||!!document.getElementById('cvFile').files?.length);const next=document.getElementById('cvContinue');next.textContent=window.deskCvUploadBusy?'Reading your CV…':'Next: short tests →';next.disabled=!hasCv||window.deskCvUploadBusy===true||!document.getElementById('processingConsent').checked;next.setAttribute('aria-describedby','uploadStatus');}
 document.addEventListener('desk:cv-state',ready);document.getElementById('processingConsent').addEventListener('change',ready);cv.addEventListener('input',ready);document.getElementById('cvFile').addEventListener('change',ready);new MutationObserver(ready).observe(document.getElementById('uploadStatus'),{childList:true,subtree:true});
 step.querySelector('.actions .secondary').onclick=()=>go(1);
 document.documentElement.classList.add('phone-cv-ready');ready();
})();
