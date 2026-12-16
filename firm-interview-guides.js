import {mountPractitionerInsight} from './practitioner-insights-ui.js';
import {firmResultsHtml} from './firm-results-ui.js';
import {firmGuidePractitioner,firmGuidePractitioners} from './data/firm-guide-practitioner.mjs';
(async()=>{
const $=id=>document.getElementById(id);let data;try{const r=await fetch('/api/firm-guides'+(new URLSearchParams(location.search).get('preview')==='1'?'?preview=1&role='+encodeURIComponent(new URLSearchParams(location.search).get('role')||''):''),{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error();data=await r.json();}catch{$('firmLoading').innerHTML='<h1>Your firm pack could not load.</h1><p>Please try again.</p><button class="dc-btn" id="retryFirmPack">Try again →</button>';$('retryFirmPack').onclick=()=>location.reload();return;}const bank={...data,resolveFirm:value=>Object.keys(data.firms).find(k=>[k,data.firms[k].label,...(data.firms[k].aliases||[])].some(x=>x.toLowerCase()===String(value).toLowerCase()))};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const params=new URLSearchParams(location.search);
const firmKeys=Object.keys(bank.firms);
let firm=bank.resolveFirm(params.get('firm')||'')||firmKeys[0];
if(!bank.firms[firm])firm=firmKeys[0];
let role=params.get('role'),chosenPractitioner=null;
const kinds={cv:'Your experience',technical:'Technical',motivation:'Motivation',commercial:'Commercial',case:'Case',competency:'Competency'};
const techLink=q=>{const t=window.DeskTechnicalExamples?.find?.(q);return t?` <a class="dc-link" href="/learn.html?topic=${esc(t.id)}#technicals">How to answer: ${esc(t.title)} →</a>`:'';};
function chips(host,items,current,onPick){
 host.replaceChildren(...items.map(([key,label])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(key===current));b.onclick=()=>onPick(key);return b;}));
}
function sync(){const u=new URL(location.href);u.searchParams.set('firm',firm);u.searchParams.set('role',role);history.replaceState(null,'',u);}
function pickFirm(key){chosenPractitioner=null;firm=key;const roles=bank.firms[firm].roles;if(!roles.includes(role))role=roles[0];draw();}
function pickRole(key){chosenPractitioner=null;role=key;if(bank.preview){sync();location.reload();return;}draw();}
function draw(){
 const f=bank.firms[firm],pack=bank.firmPacks[firm],review=bank.reviewPacks?.[firm],roles=f.roles;
 if(!roles.includes(role))role=roles[0];
 const r=bank.roles[role]||{label:role},people=firmGuidePractitioners(f.label,role),person=firmGuidePractitioner(f.label,role,chosenPractitioner);
 chips($('firmChips'),firmKeys.map(k=>[k,bank.firms[k].label+(bank.member?'':bank.free.includes(k)?' · Free':' 🔒')]),firm,pickFirm);
 chips($('roleChips'),roles.map(k=>[k,bank.roles[k]?.label||k]),role,pickRole);
 sync();document.title=f.label+' firm pack | The Desk';if(!pack){$('firmGuide').innerHTML='<section class="fp-card fp-locked"><div aria-hidden="true" class="fp-blur"><h2>'+esc(f.label)+'</h2><p>What they look for · Know before you go</p><p>Interview preparation and practice questions</p></div><div class="fp-unlock"><h2>'+esc(f.label)+' firm pack</h2><p>Members get every firm pack, role-specific practice and 1:1 practitioner options.</p><a class="dc-btn" href="/signup.html?plan=member">Unlock every firm pack →</a><p>Try BlackRock, UBS or EY free.</p></div></section>'+firmResultsHtml(bank.resultsReviews?.[firm],{role});return;}
 const firmQs=(pack.qs||[]).filter(q=>!q.roles||q.roles.includes(role));
 const roleQs=[['Technical',r.technical],['Case',r.case],['Stretch',r.stretch]].filter(([,q])=>q);
 let shownAnswers=0;const qItem=(kind,q,body,locked=false)=>{const open=bank.preview&&!locked&&shownAnswers++<3;if(bank.preview&&(locked||!open))return `<a class="fp-preview-lock" href="/signup.html?plan=member"><b>${esc(q)}</b><span>🔒</span></a>`;return `<details ${open?'open':''}><summary><span><span class="fp-kind">${esc(kind)}</span>${esc(q)}</span></summary>${body}</details>`;};
 const practise=`/interview-start.html?firm=${encodeURIComponent(firm)}&libraryRole=${encodeURIComponent(role)}`;
 $('firmGuide').innerHTML=`<div class="fp-layout"><div>
 <section class="fp-card"><div class="fp-head"><div><div class="dc-k">Firm pack</div><h2>${esc(f.label)}</h2><span class="fp-role">${esc(r.label)}</span></div><a class="dc-btn" href="${practise}">Practise ${esc(f.label)} on camera →</a></div>
 <p class="fp-focus">${esc(f.focus)}</p>
 <section class="fp-practitioner" aria-label="Practitioner help">${person.photo?`<img src="${esc(person.photo)}" alt="${esc(person.name)}" width="80" height="80">`:`<span class="fp-person-initials" aria-hidden="true">${esc(person.name.split(/\s+/).map(n=>n[0]).join(''))}</span>`}<div><div class="dc-k">${person.lead?'Lead practitioner':'Speak with a practitioner'}</div><h3>${esc(person.name)}</h3><p>${esc(person.context)}</p><p class="dc-fine">${esc(person.role)}</p><a class="dc-link" href="${esc(person.href)}">Get 1:1 interview help →</a>${people.length>1?`<div class="fp-person-picker"><p>Choose another</p><div role="group" aria-label="Choose a practitioner">${people.map(p=>`<button type="button" data-practitioner="${esc(p.key)}" aria-label="${esc(p.name)}" aria-pressed="${p.key===person.key}" title="${esc(p.name)}">${p.photo?`<img src="${esc(p.photo)}" alt="" width="32" height="32">`:`<span aria-hidden="true">${esc(p.name.split(/\s+/).map(n=>n[0]).join(''))}</span>`}<small>${esc(p.name.split(' ')[0])}</small></button>`).join('')}</div></div>`:''}</div></section>
 <div class="fp-cols"><div><h3>What they look for</h3><ul class="fp-ticks">${(pack.tests||[]).map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>
 <div><h3>Know before you go</h3><ul class="fp-ticks">${(pack.know||[]).map(t=>`<li>${esc(t)}</li>`).join('')||'<li>Check the firm’s current business lines, clients and recent results.</li>'}</ul></div></div>
 <div class="fp-why"><div class="dc-k">Be ready for</div><p><b>${esc(review?.why||pack.why)}</b></p><p>If your answer would still work with another firm’s name in it, it isn’t specific enough.</p></div>
 </section>
 ${firmResultsHtml(bank.resultsReviews?.[firm],{role})}
 <section class="dc-section" style="padding-top:32px"><div class="fp-qhead"><div><div class="dc-k">Practise aloud</div><h2>${esc(f.label)} questions</h2></div><span class="dc-fine">${firmQs.length+roleQs.length} questions · tap for the shape of a good answer</span></div>
 <div class="dc-list fp-list">
 ${firmQs.map(q=>qItem(kinds[q.kind]||'Firm question',q.q,`<p class="fp-shape">${esc(q.guide?.shape||'')}</p><ol>${(q.guide?.points||[]).map(t=>`<li>${esc(t)}</li>`).join('')}</ol>${q.kind==='technical'?`<p>${techLink(q.q)}</p>`:''}`,q.locked)).join('')}
 ${roleQs.map(([kind,q])=>qItem(r.label+' · '+kind,q,kind==='Technical'?`<p class="fp-shape">Define it → walk through the mechanics → give a quick example.</p><p>${techLink(q)||'<a class="dc-link" href="/learn.html#concepts">See the technicals in Learn →</a>'}</p>`:`<p class="fp-shape">Clarify the objective → what you’d need to know → options → a reasoned recommendation.</p>`)).join('')}
 </div></section>
 ${pack.cases?.[role]?`<section class="fp-case"><div class="dc-k">Apply your judgement · ${esc(r.label)}</div><h3>${esc(pack.cases[role])}</h3><p>Clarify the objective, identify missing information, compare options and give a reasoned recommendation.</p></section>`:''}
 </div>
 <aside class="fp-side">
 <section class="fp-card fp-cta"><div class="dc-k">Practise this pack</div><h3>${esc(f.label)} · ${esc(r.label)}</h3><p>Answer these on camera. The interview coach uses this pack and your CV, then pushes back like a real interviewer.</p><a class="dc-btn" href="${practise}">Start a ${esc(f.label)} interview →</a><small>Not a member yet? <a href="/interview.html?ready=1&amp;taster=interview&amp;trial=1">Try one free question →</a></small></section>
 <section class="fp-card"><div class="dc-k">Before the interview</div><h3>A 20-minute prep</h3><ol><li><a href="#annualAccounts">Open Annual Accounts Understanding</a>: choose one figure and explain what drove it.</li><li>Write one sentence for “why ${esc(f.label)}” that only works for this firm.</li><li>Say two of these questions out loud, timed.</li></ol><a class="dc-btn ghost" href="/learn.html">Open Learn</a></section>
 </aside></div>`;

 if(bank.preview){const note=document.createElement('p');note.innerHTML='Members get this for every firm. <a href="/signup.html?plan=member">Unlock every firm · £89</a>';document.querySelector('.fp-list').after(note);}
 mountPractitionerInsight($('firmGuide').querySelector('h2'),{view:'context',id:'kr-research'});
 for(const b of document.querySelectorAll('[data-practitioner]'))b.onclick=()=>{chosenPractitioner=b.dataset.practitioner;draw();};
}
$('firmGuide').addEventListener('click',async e=>{const b=e.target.closest('[data-copy-results]');if(!b)return;try{await navigator.clipboard.writeText(bank.resultsReviews[firm].say);b.textContent='Copied ✓';}catch{b.textContent='Select the interview line to copy';}});
draw();await Promise.race([Promise.resolve(window.DeskSession).catch(()=>null),new Promise(resolve=>setTimeout(resolve,1500))]);$('firmLoading').hidden=true;$('firmPage').hidden=false;
})();
