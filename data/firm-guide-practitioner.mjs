import {PEOPLE,PRACTITIONER_KEYS} from './practitioner-people.mjs';
const normal=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
export function firmGuidePractitioner(firmLabel,role){
 const match=PRACTITIONER_KEYS.find(key=>(PEOPLE[key].firms||[]).some(f=>normal(f)===normal(firmLabel)));
 const key=match||(role==='asset'?'peter':'rao'),person=PEOPLE[key];
 return {key,...person,matchedFirm:!!match,context:match?'Previously worked at '+firmLabel:role==='asset'?'Asset management experience':'Banking and interview preparation',href:'/one-to-one.html?'+new URLSearchParams({from:'firm-guide',firm:firmLabel,route:role,practitioner:key})};
}
