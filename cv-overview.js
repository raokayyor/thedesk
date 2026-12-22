import {fullLockedCvMarkup,bindLockedCvCheckout} from './locked-cv-ui.mjs';
import {memberCvBreakdownMarkup} from './result-band-ui.js';
import {safeCvText} from './cv-output-guard.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=s=>esc(safeCvText(s,'Open your CV assessment for the detail.'));
let revision=0;

export function cvOverviewMarkup(d,model){
 if(model?.lockedView)return fullLockedCvMarkup(model,{returnTo:typeof location==='undefined'?'':location.pathname+location.search+'#lines'});
 const id=d.report?.assessmentId||d.cvTone?.assessmentId||'',suffix=id?'?id='+encodeURIComponent(id):'';
 const score=model?.progress?.score??d.cvTone?.score??d.readiness?.score;
 const p=model?.progress,hasCv=!!d.report||!!model;
 const stage=!hasCv?'No CV uploaded yet':d.deep?.status==='complete'?'Your saved CV':'Your saved CV · edits saved as you go';
 const progress=p?'<div class="cv-overview-progress"><div><b>'+p.linesDone+' of '+p.linesTotal+'</b><span>lines fixed</span></div><div><b>'+p.slotsDone+' of '+p.slotsTotal+'</b><span>missing details added</span></div></div>'
  +(p.linesTotal?'<progress aria-label="CV lines fixed" value="'+p.linesDone+'" max="'+p.linesTotal+'"></progress>':'<p>No lines waiting for review.</p>')
  +'<p class="cv-overview-note">'+(model.consent?'Saved changes are included in your downloads.':'Downloads contain your current CV. Changes made during a review stay in that visit unless you choose to save them.')+'</p>':'';
 const downloads=model?'<div class="cv-overview-downloads"><button type="button" data-cv-download="docx">Download Word</button><button type="button" data-cv-download="pdf">Download PDF</button></div>':'';
 return '<div class="desk-section-kicker">Your CV</div><h1>Your CV</h1><section class="cv-overview-summary"><div class="cv-overview-heading"><div><h2>'+esc(d.profile?.name?d.profile.name+'’s CV':'Your current CV')+'</h2><p>'+stage+'</p></div>'
  +(Number.isFinite(score)?'<div class="cv-overview-score" aria-label="CV score '+score+' out of 100">'+score+'<small>/100</small></div>':'')+'</div>'
  +(hasCv?'<p>'+safe(model?.tone?.headline||d.cvTone?.headline||'Your saved CV and assessment are ready to review.')+'</p>':'<p>Upload your CV to get your score, review your lines and build a version you can download.</p><a class="desk-ink-button" href="/assessment-start.html">Start my assessment →</a>')
  +progress+downloads+'<p id="cvOverviewStatus" role="status"></p>'
  +(model?'<details class="cv-overview-document"><summary>View current CV</summary><pre>'+esc(model.session.cv)+'</pre></details>':'')+'</section>'
  +'<div class="cv-overview-options"><section><h2>Your lines</h2><p>See the lines to work on, what you’ve fixed and what to leave alone.</p><a class="desk-ink-button" href="/your-lines.html'+suffix+'">Open Your lines →</a></section>'
  +'<section><h2>Fix it line by line</h2><p>Work through your CV review, add missing details and update your CV.</p><a class="desk-ink-button" href="'+esc(d.member?'/cv.html?mode=deep':hasCv?d.report?.url||'/assessment-start.html':'/assessment-start.html')+'">'+(d.member?'Open CV review':'Open assessment')+' →</a>'
  +(hasCv&&d.report?.url?'<p><a href="'+esc(d.report.url)+'">Read my assessment →</a></p>':'')
  +(d.member&&hasCv&&d.deep?.status!=='complete'?'<p><a href="/deep-assessment.html'+suffix+'">Continue editing →</a></p>':'')+'</section></div>'+(d.member&&d.cvTone?'<section class="cv-overview-summary cv-overview-breakdown"><h2>CV breakdown</h2>'+memberCvBreakdownMarkup(d)+'</section>':'');
}

export async function renderCvOverview(root,d){
 const run=++revision;
 document.title='Your CV | The Desk';
 if(!document.querySelector('link[href="/result-band.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/result-band.css';document.head.append(css);}
 if(!document.querySelector('link[data-cv-overview]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/cv-overview.css';css.dataset.cvOverview='';document.head.append(css);}
 const overviewCss=document.querySelector('link[data-cv-overview]');
 if(overviewCss&&!overviewCss.sheet)await new Promise(resolve=>{overviewCss.addEventListener('load',resolve,{once:true});overviewCss.addEventListener('error',resolve,{once:true});setTimeout(resolve,2000);});
 if(run!==revision||!root.isConnected)return;
 root.innerHTML=cvOverviewMarkup(d);
 if(!d.member||new URLSearchParams(location.search).has('upgraded')){
  if(!document.querySelector('link[href="/locked-cv.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/locked-cv.css';document.head.append(css);}
  const id=d.report?.assessmentId;
  if(id){try{const query=new URLSearchParams({view:'locked',id,...(new URLSearchParams(location.search).get('explore')==='1'?{explore:'1'}:{})});const response=await fetch('/api/your-lines?'+query,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(20000)}),model=await response.json();if(!response.ok)throw Error(model.error||'Your lines could not load.');if(run!==revision||!root.isConnected)return;root.innerHTML=fullLockedCvMarkup(model,{returnTo:location.pathname+location.search+'#lines'});bindLockedCvCheckout(root,id);return;}catch(e){if(run!==revision||!root.isConnected)return;root.querySelector('#cvOverviewStatus').textContent=e.message;return;}}
 }
 if(!d.signedIn){root.querySelector('#cvOverviewStatus').innerHTML='<a href="/signin.html?next=%2Fdesk-section.html%3Fview%3Dcv">Sign in to open your saved CV →</a>';return;}
 if(!d.member){root.querySelector('#cvOverviewStatus').textContent='Your free assessment is saved here. CV editing and Word/PDF downloads are included with membership.';return;}
 if(!d.report)return;
 const status=root.querySelector('#cvOverviewStatus');status.textContent='Opening your saved progress…';
 try{
  const response=await fetch('/api/cv-fix',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(30000)});
  const model=await response.json();if(!response.ok)throw Error(model.error||'Your CV could not load.');
  if(run!==revision||!root.isConnected)return;
  root.innerHTML=cvOverviewMarkup(d,model);
  for(const button of root.querySelectorAll('[data-cv-download]'))button.onclick=async()=>{
   const status=root.querySelector('#cvOverviewStatus'),format=button.dataset.cvDownload;button.disabled=true;status.textContent='Preparing your '+(format==='pdf'?'PDF':'Word document')+'…';
   try{
    const r=await fetch('/api/cv-fix',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'export',token:model.token,format}),signal:AbortSignal.timeout(30000)});
    if(!r.ok)throw Error((await r.json()).error||'Your download could not finish.');
    const url=URL.createObjectURL(await r.blob()),a=document.createElement('a');a.href=url;a.download='My-CV.'+format;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Your download is ready.';
   }catch(e){status.textContent=e.message;}finally{button.disabled=false;}
  };
 }catch(e){if(run!==revision||!root.isConnected)return;status.textContent=e.message+' ';const retry=document.createElement('button');retry.type='button';retry.textContent='Try again';retry.onclick=()=>renderCvOverview(root,d);status.append(retry);}
}
