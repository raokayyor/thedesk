import {PEOPLE,PRACTITIONER_KEYS,ABOUT_PANEL_KEYS} from './data/practitioner-people.mjs';
import {practitionerCardContent} from './practitioner-card.mjs';
for(const root of document.querySelectorAll('[data-practitioner-person]')){const p=PEOPLE[root.dataset.practitionerPerson];if(p)root.innerHTML=practitionerCardContent(p);}
for(const root of document.querySelectorAll('[data-practitioner-roster]'))root.innerHTML=(root.dataset.practitionerRoster==='about'?ABOUT_PANEL_KEYS:PRACTITIONER_KEYS).map(key=>'<article class="p">'+practitionerCardContent(PEOPLE[key])+'</article>').join('');
