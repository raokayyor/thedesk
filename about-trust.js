import {PEOPLE,ABOUT_PANEL_KEYS} from './data/practitioner-people.mjs';
const stats=document.querySelector('.stats'),panel=ABOUT_PANEL_KEYS.map(k=>PEOPLE[k]).filter(Boolean);
if(stats){const items=stats.children,years=panel.reduce((n,p)=>n+Number(p.role.match(/(\d+)\+? years/)?.[1]||0),0);items[0].querySelector('b').textContent=panel.length;items[1].querySelector('b').textContent=Math.floor(years/10)*10+'+';const named=['Goldman Sachs','J.P. Morgan','Citi','UBS','HSBC','Deutsche Bank','EY'].filter(f=>panel.some(p=>p.firms?.includes(f)));items[2].textContent=named.length?'Ex-'+named.join(', ')+' and more':'';}
for(const a of document.querySelectorAll('.find a')){const href=(a.getAttribute('href')||'').trim();if(!href||href==='#'||/[\[\]<>]/.test(href)||href.startsWith('mailto:')&&!/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(href))a.remove();}
const find=document.querySelector('section[aria-labelledby=fu]');if(find&&!find.querySelector('.find a'))find.remove();
