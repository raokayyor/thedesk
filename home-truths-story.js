import {teamTipMarkup} from './team-tip.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function homeTruthsMarkup(truths,firstName=''){
 if(!truths?.items?.length)return '';
 const removed=new Set(['Could my interests trigger questions I cannot answer?','Does a strong CV mean I will pass the interview?','Would a different first role trap me there?','Could a rolling programme fill before its closing date?']);
 const missing=truths.items.find(i=>i.q==='Is anything missing from my CV?');
 const regular=truths.items.filter(i=>i!==missing&&!removed.has(i.q)).sort((a,b)=>Number(/university/i.test(b.q))-Number(/university/i.test(a.q))).slice(0,missing?7:8);
 const items=[...regular,...(missing?[missing]:[])].map(item=>'<details class="home-truths-item"><summary class="home-truths-question"><h4>'+esc(item.q)+'</h4><strong>'+esc(item.a)+'</strong></summary><p class="home-truths-truth">'+esc(item.truth)+'</p><p class="home-truths-you"><b>You:</b> '+esc(item.you)+'</p><p class="home-truths-help">→ '+esc(item.help)+'</p>'+(item.layout||[]).slice(0,2).map(n=>'<div class="layout-note"><p>'+esc(n.say)+'</p><p class="fix">'+esc(n.fix)+'</p></div>').join('')+(item.tips||[]).slice(0,2).map(teamTipMarkup).join('')+'</details>').join('');
 return '<article class="swipe-card home-truths-story" aria-label="Your home truths"><p class="home-truths-kicker">'+esc(truths.kicker)+'</p><h3 class="home-truths-title">'+esc(firstName?firstName+', your home truths.':truths.title)+'</h3><div class="home-truths-intro"><img src="/assets/kayyor-rao.jpg" alt="Kayyor Rao" width="40" height="40"><p class="home-truths-subtitle">Questions we’ve been asked, answered honestly for your profile.</p></div><div class="home-truths-items">'+items+'</div></article>';
}
