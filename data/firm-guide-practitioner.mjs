import {PEOPLE,PRACTITIONER_KEYS} from './practitioner-people.mjs';
const normal=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const workedAt=(key,firm)=>(PEOPLE[key].firms||[]).some(f=>normal(f)===normal(firm));
export function firmGuidePractitioners(firmLabel,role){
 const matches=[...PRACTITIONER_KEYS,'jim'].filter(key=>workedAt(key,firmLabel));
 const pool=role==='asset'?['peter','darren','rao']:['rao','neil','michael','tareq','darren','peter'];
 const lead=normal(firmLabel)==='stifel'?'neil':matches[0]||pool[0];
 let keys=role==='audit'?['vikram','chris']:normal(firmLabel)==='stifel'?['neil','rao','michael']:[...new Set([lead,...matches])];
 if(role!=='audit')for(const key of pool){if(keys.length>=3)break;if(!keys.includes(key))keys.push(key);}
 return keys.map(key=>{const person=PEOPLE[key],matchedFirm=workedAt(key,firmLabel);return {key,...person,lead:key===keys[0],matchedFirm,context:matchedFirm?'Previously worked at '+firmLabel:role==='audit'?'Accounting and audit experience':role==='asset'?'Asset management experience':'Banking and interview preparation',href:'/one-to-one.html?'+new URLSearchParams({from:'firm-guide',firm:firmLabel,route:role,practitioner:key})};});
}
export function firmGuidePractitioner(firmLabel,role,selected){const choices=firmGuidePractitioners(firmLabel,role);return choices.find(p=>p.key===selected)||choices[0];}
