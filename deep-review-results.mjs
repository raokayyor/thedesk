const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function rewriteMarkup(r){
 const before='<p class="kicker">Before</p><p>'+esc(r.before)+'</p>';
 if(!r.kept){const issue=r.quality?.issues?.[0]?.text||r.issues?.[0]?.text;return before+'<p class="kicker">After</p><p>We’ve kept your original line.</p>'+(issue?'<p>'+esc(issue)+'</p>':'')+'<button class="quiet" data-retry="'+esc(r.id)+'">Try again →</button>';}
 return before+'<p class="kicker">After</p><p class="after">'+esc(r.display||r.after).replace(/\[[^\]]+\]/g,m=>'<span class="gap">'+m+'</span>')+'</p>'+(r.quality?.ok?'<span class="tier">Ready ✓</span>':'');
}
export function addedDetailsMarkup(slots={},applied=[],reviewSlots=[]){
 const rows=[...new Set(applied)].filter(key=>typeof slots[key]==='string'&&slots[key].trim()).map(key=>{const [kind,...rest]=key.split(':'),org=rest.join(':'),label=kind==='roleDates'?'Dates':kind==='roleTitle'?'Role':reviewSlots.find(s=>s.id==='slot:'+key)?.label||({languages:'Languages',modules:'Relevant modules',linkedin:'LinkedIn',certs:'Certifications',tech:'Technical skills',interests:'Interests',eduDates:'Graduation dates',grade:'Degree grade',degree:'Degree',school:'School qualifications',extra:'Activities'})[kind]||kind;return '<li>'+esc(label)+': '+(org?esc(org)+', ':'')+esc(slots[key].trim())+'</li>';});
 return rows.length?'<section class="also-added"><h2>Also added</h2><ul>'+rows.join('')+'</ul><p class="note">These details are included in your Word and PDF downloads.</p></section>':'';
}
