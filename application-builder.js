import {safeCvText,setCvOutputContext} from './cv-output-guard.mjs';
import {partsStatus} from './answer-parts.mjs';
import {esc,reallyMarkup,howMarkup,markMarkup} from './application-answer-view.mjs';
import {practitionerInsightMarkup} from './practitioner-insights-ui.js';
import {bindReasonControl,reasonControlMarkup,copyWithReasonMarker} from './answer-reason.js';
import {applicationImprovement} from './application-answer-improve.js';
import {mountAnswerImprovement} from './member-answer-improve.js';
import {applicationRoute,applicationRouteKeys} from './application-route.mjs';

export function applicationDeadline(applications,firm,now=new Date()){
 const closed=/^(rejected|unsuccessful|withdrawn|offer|accepted|closed)$/i;
 const today=new Date(now);today.setHours(0,0,0,0);
 const matches=(applications||[]).filter(a=>String(a.firm).toLowerCase()===String(firm).toLowerCase()&&!closed.test(a.stage||''));
 const days=matches.map(a=>a.deadline&&/^\d{4}-\d{2}-\d{2}/.test(a.deadline)?Math.round((new Date(a.deadline.slice(0,10)+'T00:00:00')-today)/86400000):null).filter(n=>n!==null&&Number.isFinite(n)&&n>=0).sort((a,b)=>a-b);
 return days.length?days[0]===0?'closes today':'closes in '+days[0]+' days':matches.some(a=>a.rolling)?'Rolling applications':null;
}

export async function mountApplicationBuilder(root,initial){
 document.body.classList.add('application-builder-page');
 let model,desk={},theme=null,busy=false,request=0,previewStop=()=>{},notice='',firm=initial.firm||'',route=initial.route||'';
 const cache=new Map(),dirty=new Set(),params=new URLSearchParams(location.search);
 const nav=document.querySelector('.desk-group-nav'),syncFooter=()=>{if(nav)document.body.style.setProperty('--ab-nav-clearance',nav.getBoundingClientRect().height+'px');};syncFooter();const navObserver=nav&&typeof ResizeObserver!=='undefined'?new ResizeObserver(syncFooter):null;navObserver?.observe(nav);
 const safe=value=>safeCvText(value,'Check the details before using this.',{page:'/applications.html',cvId:model?.assessmentId});
 const html=value=>value==null||String(value)===''?'':esc(safe(value));
 const key=()=>firm+'|'+route;
 const question=()=>model.questions.find(q=>q.theme===theme);
 const status=q=>partsStatus(q.parts,q.wordLimit);
 const errorText=e=>e.name==='TimeoutError'?'This took too long. Your edits are still here; try again.':e.message;
 async function api(change){
  const query=new URLSearchParams({firm,route,...(model?.assessmentId?{assessmentId:model.assessmentId}:{})});
  const r=await fetch('/api/application-builder'+(change?'':'?'+query),{method:change?'POST':'GET',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(20000),...(change?{headers:{'Content-Type':'application/json'},body:JSON.stringify({assessmentId:model?.assessmentId,firm,route,...change})}:{})});
  const result=await r.json();if(!r.ok)throw Object.assign(Error(result.error||'Your answers could not load.'),{status:r.status,needsCv:result.needsCv});return result;
 }
 function adopt(next,savedTheme){
  if(model&&savedTheme)next.questions=next.questions.map(q=>q.theme!==savedTheme&&dirty.has(key()+'|'+q.theme)?model.questions.find(old=>old.theme===q.theme)||q:q);
  model=next;firm=next.firm;route=next.route;cache.set(key(),model);setCvOutputContext(root,model.assessmentId);
 }
 async function choose(nextFirm,nextRoute){
  const run=++request;firm=nextFirm;route=applicationRoute(nextFirm,nextRoute||route);theme=null;notice='';
  root.setAttribute('aria-busy','true');
  try{const hit=cache.get(key());const next=hit||await api();if(run!==request)return;adopt(next);draw();}catch(e){if(run===request)showError(e);}finally{if(run===request)root.removeAttribute('aria-busy');}
 }
 function chips(){
  const choices=model.firmChoices||[],known=new Set(choices.map(f=>f.label)),tracked=(desk.applications||[]).map(a=>a.firm);
  const firms=[...new Set([...tracked,firm])].filter(f=>known.has(f));
  return '<nav class="ab-firms" aria-label="Your firms">'+firms.map(f=>'<button type="button" data-firm="'+esc(f)+'" aria-pressed="'+(f===firm)+'">'+esc(f)+'</button>').join('')+'<button type="button" data-add-firm>+ Add</button></nav>';
 }
 function list(){
  const ready=model.questions.filter(q=>status(q).ready).length,deadline=applicationDeadline(desk.applications,firm),total=model.questions.length;
  return '<a class="ab-back" href="/my.html">← My Desk</a><p class="kicker">Apply</p><h1>Application answers</h1>'+chips()+'<div class="ab-progress"><p>'+ready+' of '+total+' ready for '+esc(firm)+(deadline?' · '+esc(deadline):'')+'</p><progress value="'+ready+'" max="'+total+'" aria-label="Answers ready"></progress></div><p class="ab-practice-note">Practice questions. Check the wording and word limits on the live form.</p>'+(!model.hasCv?'<p class="ab-practice-note">Add your CV for a starting point from your experience. You can use the guides below now.</p>':'')+'<div class="ab-question-list">'+model.questions.map(q=>{const s=status(q),guide=q.planOnly&&!q.parts.some(p=>p.text.trim()),label=s.ready?'Ready':guide?'Write it with our guide':s.missing+' part'+(s.missing===1?'':'s')+' to add'+(s.over?' · over word limit':'');return '<button type="button" class="ab-question" data-open="'+esc(q.theme)+'"><span>'+html(q.question)+'</span><small class="'+(s.ready?'ready':guide?'guide':'missing')+'">'+esc(label)+'</small><span aria-hidden="true">›</span></button>';}).join('')+'</div>'+(notice?'<p role="status">'+esc(notice)+'</p>':'');
 }
 function editor(){
  const q=question(),s=status(q);
  return '<button type="button" class="ab-back" data-back>← '+esc(firm)+' questions</button><p class="kicker">'+esc(firm)+'</p><h1 class="ab-question-title">'+html(q.question)+'</h1><p class="ab-limit">'+(q.wordLimit?q.wordLimit+' words':'No word limit given · aim for 150 to 250 words')+'</p>'+reallyMarkup(q.really)+'<div class="ab-parts">'+q.parts.map((part,index)=>partCard(part,index)).join('')+'</div>'+(q.draft?.note?'<p class="ab-practice-note">'+html(q.draft.note)+'</p>':'')+reasonControlMarkup(q.draft?.reasonChoice).replace('Amber underline: suggested reason, not confirmed by you.','Suggested reason: confirm it before using.')+((q.how||q.practitionerInsight)?'<details class="ab-extra"><summary>More guidance</summary>'+howMarkup(q.how)+practitionerInsightMarkup(q.practitionerInsight)+'</details>':'')+'<footer class="ab-footer"><div><b data-builder-count class="'+(s.over?'over':'')+'">'+countLine(s)+'</b><small data-builder-message role="status">'+esc(notice||'Save your edits before leaving.')+'</small></div><button type="button" data-preview>Preview</button><button type="button" class="ab-primary" data-save>Save</button></footer>';
 }
 function countLine(s){return !s.missing&&!s.over?s.words+" words · Yours. Ready to submit.":s.words+" words · "+s.missing+" parts to go before it's yours"+(s.over?' · '+s.over+' over the limit':'');}
 function partCard(part,index){
  const filled=!!part.text.trim()&&!/\[[^\]]+\]/.test(part.text);
  return '<section class="ab-part '+(filled?'filled':'missing')+'" data-part-card="'+esc(part.id)+'"><div class="ab-part-heading"><span class="ab-part-number">'+(index+1)+'</span><label for="ab-'+esc(part.id)+'">'+esc(part.label)+(filled?' <span class="ab-tick" aria-label="Filled">✓</span>':'')+'</label><small>'+esc(part.onlyYou?'Only you can write this':part.source)+'</small></div><textarea id="ab-'+esc(part.id)+'" data-part="'+esc(part.id)+'" maxlength="5000" aria-label="Part '+(index+1)+': '+esc(part.label)+'" placeholder="'+esc(safe(part.prompt||'Edit this part in your own words.'))+'">'+html(part.text)+'</textarea></section>';
 }
 function draw(){previewStop();root.innerHTML=theme?editor():list();
  if(theme){const q=question();if(q.draft?.reasonChoice)bindReasonControl(root,q.draft.reasonChoice,{assessmentId:model.assessmentId,onConfirm:reason=>{const old=q.draft.reasonChoice.suggested;for(const p of q.parts)p.text=p.text.replace(old,reason);q.draft.reasonChoice={...q.draft.reasonChoice,suggested:reason,confirmed:true};dirty.add(key()+'|'+theme);notice='Reason updated. Save your answer.';draw();}});}
 }
 function refreshCounts(){const q=question(),s=status(q),el=root.querySelector('[data-builder-count]');if(el){el.textContent=countLine(s);el.classList.toggle('over',!!s.over);}root.querySelector('[data-builder-message]').textContent='Unsaved changes';}
 async function saveAnswer(extra={}){
  if(busy)return false;busy=true;const q=question(),buttons=root.querySelectorAll('[data-save],[data-preview]');buttons.forEach(b=>b.disabled=true);
  try{const next=await api({theme:q.theme,parts:q.parts.map(p=>({id:p.id,text:p.text})),...extra});dirty.delete(key()+'|'+q.theme);adopt(next,q.theme);notice='Saved to your account.';draw();return true;}catch(e){const target=root.querySelector('[data-builder-message]');if(target)target.textContent=errorText(e);return false;}finally{busy=false;buttons.forEach(b=>b.disabled=false);}
 }
 function openPreview(){
  const q=question(),s=status(q);document.getElementById('applicationPreview')?.remove();
  const dialog=document.createElement('dialog');dialog.id='applicationPreview';dialog.className='ab-preview';dialog.innerHTML='<button type="button" class="ab-close" aria-label="Close preview">×</button><h2>Your answer preview</h2><p>'+s.words+' words'+(q.wordLimit?' · limit '+q.wordLimit:'')+'</p>'+(s.missing?'<p class="ab-missing-note">'+s.missing+' parts still need your words.</p>':'')+'<div class="ab-preview-answer"></div><div class="ab-preview-tools"><button type="button" data-builder-check>Check my answer</button><button type="button" data-builder-copy>Copy my answer</button><button type="button" data-builder-improve>Improve my answer</button></div><p data-preview-message role="status"></p><div data-preview-mark></div><div data-preview-improvement></div>';
  dialog.querySelector('.ab-preview-answer').textContent=s.text||'Your answer will appear as you fill the parts.';document.body.append(dialog);dialog.showModal();const close=()=>dialog.close();dialog.querySelector('.ab-close').onclick=close;dialog.addEventListener('close',()=>{previewStop();dialog.remove();});
  const message=dialog.querySelector('[data-preview-message]');
  dialog.querySelector('[data-builder-copy]').onclick=async()=>{try{await navigator.clipboard.writeText(copyWithReasonMarker(s.text,q.draft?.reasonChoice));message.textContent='Copied. Check the firm’s live form before submitting.';}catch{message.textContent='Copy is unavailable in this browser. Select the preview text to copy it.';}};
  dialog.querySelector('[data-builder-check]').onclick=async e=>{if(!s.text){message.textContent='Add your own words first.';return;}e.target.disabled=true;message.textContent='Checking your answer…';try{const r=await fetch('/api/member-tools',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'mark-application',theme:q.theme,text:s.text,firm,route}),signal:AbortSignal.timeout(30000)}),mark=await r.json();if(!r.ok)throw Error(mark.error||'Your answer could not be checked.');if(!dialog.isConnected)return;dialog.querySelector('[data-preview-mark]').innerHTML=markMarkup(mark);message.textContent='Checked. Nothing has been submitted to the firm.';}catch(e){message.textContent=errorText(e);}finally{e.target.disabled=false;}};
  dialog.querySelector('[data-builder-improve]').onclick=()=>{if(!s.text){message.textContent='Add your own words first.';return;}previewStop();previewStop=mountAnswerImprovement({root:dialog.querySelector('[data-preview-improvement]'),result:applicationImprovement(s.text,{theme:q.theme,route,wordLimit:q.wordLimit}),onUse:async value=>{dialog.close();await saveAnswer({action:'replace',text:value});}});};
 }
 function picker(){
  const dialog=document.createElement('dialog');dialog.className='ab-picker';dialog.innerHTML='<form><h2>Add a firm</h2><label>Firm<select name="firm">'+model.firmChoices.map(f=>'<option '+(f.label===firm?'selected':'')+'>'+esc(f.label)+'</option>').join('')+'</select></label><label>Route<select name="route"></select></label><p>Choose a firm to prepare its answers. Track deadlines on My Desk.</p><div class="ab-picker-actions"><button type="button" data-cancel>Cancel</button><button class="ab-primary">Open questions</button></div></form>';document.body.append(dialog);
  const form=dialog.querySelector('form'),select=form.elements.firm,routeSelect=form.elements.route,refresh=()=>{const allowed=applicationRouteKeys(select.value),next=applicationRoute(select.value,route);routeSelect.innerHTML=Object.entries({ibd:'Investment banking',markets:'Markets',am:'Asset management',big4:'Audit and accounting',consulting:'Consulting',unsure:'Not sure yet'}).filter(([k])=>!allowed||allowed.includes(k)).map(([k,v])=>'<option value="'+k+'" '+(k===next?'selected':'')+'>'+v+'</option>').join('');};refresh();select.onchange=refresh;dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();dialog.addEventListener('close',()=>dialog.remove());form.onsubmit=e=>{e.preventDefault();const f=select.value,r=routeSelect.value;dialog.close();choose(f,r);};dialog.showModal();
 }
 function showError(e){root.innerHTML='<h1>Application answers</h1><p role="alert">'+esc(errorText(e))+'</p>'+(e.status===401?'<a href="/signin.html?next=%2Fapplications.html">Sign in →</a>':e.status===402?'<a href="/membership-start.html">Unlock membership →</a>':'<button type="button" data-retry>Try again</button>');}
 root.addEventListener('input',e=>{const box=e.target.closest('[data-part]');if(!box||!theme)return;const part=question().parts.find(p=>p.id===box.dataset.part);part.text=box.value;dirty.add(key()+'|'+theme);const filled=!!part.text.trim()&&!/\[[^\]]+\]/.test(part.text),card=box.closest('.ab-part');card.classList.toggle('filled',filled);card.classList.toggle('missing',!filled);refreshCounts();});
 root.addEventListener('click',e=>{if(busy)return;const chip=e.target.closest('[data-firm]'),open=e.target.closest('[data-open]');if(chip)choose(chip.dataset.firm,route);else if(open){theme=open.dataset.open;notice='';draw();window.scrollTo(0,0);}else if(e.target.closest('[data-add-firm]'))picker();else if(e.target.closest('[data-back]')){theme=null;notice=dirty.size?'Your unsaved edits are kept in this visit.':'';draw();window.scrollTo(0,0);}else if(e.target.closest('[data-save]'))saveAnswer();else if(e.target.closest('[data-preview]'))openPreview();else if(e.target.closest('[data-retry]'))choose(firm,route);});
 const deskPromise=fetch('/api/desk-home',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(12000)}).then(r=>r.ok?r.json():{}).catch(()=>({}));
 try{adopt(await api());if(params.get('question')&&model.questions.some(q=>q.theme===params.get('question')))theme=params.get('question');draw();deskPromise.then(value=>{desk=value;if(!theme)draw();});}catch(e){showError(e);}
 window.addEventListener('pagehide',()=>{previewStop();navObserver?.disconnect();},{once:true});
}
