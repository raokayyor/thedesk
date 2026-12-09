const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function firmResultsHtml(card,{role}={}){
 if(!card)return'';
 const key=({ibd:'banking',ib:'banking',asset:'am',research:'markets',sales:'markets',trading:'markets',wealth:'am',corporate:'banking'})[role]||role,line=card.byRole?.[key]||card.forYourRole;
 const drivers=card.drivers.map(d=>`<div class="fp-driver"><div class="fp-driver-heading"><span class="fp-driver-arrow ${esc(d.dir)}" aria-label="${esc(d.dir)}">${esc(d.arrow)}</span><strong>${esc(d.label)}</strong><span class="fp-driver-figure">${esc(d.figure)}</span></div><p>${esc(d.why)}</p></div>`).join('');
 return `<section id="annualAccounts" class="fp-card fp-results" aria-label="Annual Accounts Understanding">
 <h3 class="fp-annual-title">Annual Accounts Understanding</h3><p class="fp-results-period">${esc(card.period)}</p>
 <p class="fp-results-headline">${esc(card.headline)}</p>
 ${card.meaning?`<p class="fp-annual-meaning">${esc(card.meaning)}</p>`:''}
 <details class="fp-annual-detail"><summary>Understand the figures</summary><div class="fp-result-drivers">${drivers}</div><div class="fp-results-catch"><h4>The catch</h4><p>${esc(card.catch)}</p></div>${card.scope?`<p class="dc-fine">Reporting scope: ${esc(card.scope)}</p>`:''}</details>
 <details class="fp-annual-detail"><summary>Use it in an interview</summary>
 ${card.framework?`<p class="fp-shape">${esc(card.framework.shape)}</p>`:''}
 <div class="fp-results-say"><div><h4>Say it in an interview</h4><button type="button" data-copy-results>Copy</button></div><p>${esc(card.say)}</p></div>
 ${line?`<div class="fp-results-role"><h4>For your role</h4><p>${esc(line)}</p></div>`:''}
 <details class="fp-results-push"><summary>If they push you: ${esc(card.push.q)}</summary><p>${esc(card.push.a)}</p></details></details>
 <footer class="dc-fine"><div class="fp-results-sources">${card.sources.map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} →</a>`).join('')}</div><p>${esc(card.footer)}</p></footer></section>`;
}
