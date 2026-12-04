import {tipFor} from './lib/cv-tips.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function teamTipMarkup(tip){return tip?.text?'<aside class="team-tip"><small>'+(tip.person?esc(tip.from):'From the team')+'</small><p>'+esc(tip.text)+'</p></aside>':''}
export function triggerTipMarkup(trigger){return teamTipMarkup(tipFor(trigger))}
