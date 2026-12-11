const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function practitionerCardContent(p){
 const initials=p.name.split(/\s+/).map(x=>x[0]).join('').slice(0,2);
 const photo=p.photo?'<img src="'+esc(p.photo)+'" alt="'+esc(p.name)+'" width="72" height="72">':esc(initials);
 const firms=p.firms?.length?'<div class="firms"><b>Firms</b><span>'+p.firms.map(esc).join(' · ')+'</span></div>':'';
 return '<div class="av practitioner-avatar">'+photo+'</div><div class="practitioner-copy"><h3>'+esc(p.name)+'</h3><div class="yrs">'+esc(p.role)+'</div>'+firms+(p.about?'<div class="looks"><b>About</b><span>'+esc(p.about)+'</span></div>':'')+(p.linkedin?'<a class="li" href="'+esc(p.linkedin)+'" target="_blank" rel="noopener">LinkedIn →</a>':'')+'</div>';
}
