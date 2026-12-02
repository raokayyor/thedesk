const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function homeTruthsMarkup(truths,firstName=''){
 if(!truths?.items?.length)return '';
 const items=truths.items.map((item,index)=>'<details class="home-truths-item"'+(index<2?' open':'')+'><summary class="home-truths-question"><h4>'+esc(item.q)+'</h4><strong>'+esc(item.a)+'</strong></summary><p class="home-truths-truth">'+esc(item.truth)+'</p><p class="home-truths-you"><b>You:</b> '+esc(item.you)+'</p><p class="home-truths-help">→ '+esc(item.help)+'</p></details>').join('');
 return '<article class="swipe-card home-truths-story" aria-label="Your home truths"><p class="home-truths-kicker">'+esc(truths.kicker)+'</p><h3 class="home-truths-title">'+esc(firstName?firstName+', your home truths.':truths.title)+'</h3><div class="home-truths-items">'+items+'</div><div class="home-truths-close"><p>'+esc(truths.close)+'</p><button type="button" data-home-next>Continue to interview practice →</button></div></article>';
}
