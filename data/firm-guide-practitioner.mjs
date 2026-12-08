import {PEOPLE,PRACTITIONER_KEYS} from './practitioner-people.mjs';
const normal=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const workedAt=(key,firm)=>(PEOPLE[key].firms||[]).some(f=>normal(f)===normal(firm));
export function firmGuidePractitioners(firmLabel,role){
 const matches=PRACTITIONER_KEYS.filter(key=>workedAt(key,firmLabel));
 const keys=role==='audit'?['vikram','chris']:matches.length?matches:[role==='asset'?'peter':'rao'];
 return keys.map(key=>{const person=PEOPLE[key],matchedFirm=workedAt(key,firmLabel);return {key,...person,matchedFirm,context:matchedFirm?'Previously worked at '+firmLabel:role==='audit'?'Accounting and audit experience':role==='asset'?'Asset management experience':'Banking and interview preparation',href:'/one-to-one.html?'+new URLSearchParams({from:'firm-guide',firm:firmLabel,route:role,practitioner:key})};});
}
export function firmGuidePractitioner(firmLabel,role,selected){const choices=firmGuidePractitioners(firmLabel,role);return choices.find(p=>p.key===selected)||choices[0];}
