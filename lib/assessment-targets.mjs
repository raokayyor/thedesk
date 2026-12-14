export const TARGET_ROUTES=[
 {key:'ib',label:'Investment banking',sector:'Investment Banking / IBD',firms:['Barclays','J.P. Morgan','Goldman Sachs','Morgan Stanley','Rothschild & Co','Lazard','Evercore','Bank of America','Citi','Deutsche Bank','UBS','HSBC','Jefferies','Houlihan Lokey','Moelis','RBC','BNP Paribas','Nomura','Macquarie']},
 {key:'markets',label:'Sales & trading',sector:'Sales & Trading / Markets',firms:['Barclays','J.P. Morgan','Goldman Sachs','UBS','HSBC','Deutsche Bank','Morgan Stanley','Citi','Bank of America','BNP Paribas','Nomura','RBC','Macquarie']},
 {key:'am',label:'Asset management',sector:'Asset Management / Investing',firms:['BlackRock','Fidelity International','Schroders','Vanguard','PIMCO','J.P. Morgan','Wellington Management','Capital Group','M&G','Invesco']},
 {key:'pe',label:'Private equity',sector:'Investment Banking / IBD',firms:[]},
 {key:'corporate',label:'Corporate banking',sector:'Investment Banking / IBD',firms:['Barclays','J.P. Morgan','Goldman Sachs','Morgan Stanley','Rothschild & Co','Lazard','Evercore','Bank of America','Citi','Deutsche Bank','UBS','HSBC','Jefferies','Houlihan Lokey','Moelis','RBC','BNP Paribas','Nomura','Macquarie']},
 {key:'big4',label:'Big Four & accounting',sector:'Accounting / Audit',firms:['Deloitte','EY','KPMG','PwC']},
 {key:'insurance',label:'Insurance',sector:'Accounting / Audit',firms:[]},
 {key:'unsure',label:'Not sure yet',sector:'General Finance',firms:['Barclays','J.P. Morgan','BlackRock','Deloitte','EY','KPMG','PwC']}
];
export const TARGET_KEY='desk-assessment-targets-v1';
export function targetRoute(value){const v=String(value||'').toLowerCase();return TARGET_ROUTES.find(r=>[r.key,r.label,r.sector].some(x=>x.toLowerCase()===v));}
export function firmName(value){if(typeof value!=='string')return '';const name=value.trim().replace(/\s+/g,' ');if(!name||name.length>100||/[<>@\x00-\x1f\x7f]/.test(value)||!/\p{L}/u.test(name)||/https?:\/\//i.test(name))return '';const v=name.toLowerCase().replace(/[^a-z0-9]/g,'');return [...new Set(TARGET_ROUTES.flatMap(r=>r.firms))].find(f=>f.toLowerCase().replace(/[^a-z0-9]/g,'')===v)||name;}
export function cleanTargets(value={}){const r=targetRoute(value.route||value.targetSector),seen=new Set(),firms=[];for(const valueFirm of Array.isArray(value.firms)?value.firms:[]){const name=firmName(valueFirm),key=name.toLocaleLowerCase('en-GB');if(name&&!seen.has(key)){seen.add(key);firms.push(name);}if(firms.length===3)break;}return {route:r?.key||'',sector:r?.sector||'',firms};}
export function readTargets(storage=globalThis.localStorage){try{return cleanTargets(JSON.parse(storage.getItem(TARGET_KEY)||'{}'));}catch{return cleanTargets();}}
export function saveTargets(value,storage=globalThis.localStorage){const target=cleanTargets(value);try{storage.setItem(TARGET_KEY,JSON.stringify(target));}catch{}return target;}
export function entryTargets(search,saved={}){const q=new URLSearchParams(search);if(q.get('fresh')==='1')return cleanTargets();let back;try{back=new URL(q.get('return')||'/', 'https://desk.invalid');}catch{}const firm=firmName(q.get('firm')||q.get('targetFirm')||back?.searchParams.get('firm')),route=targetRoute(q.get('route'));if(route)return cleanTargets({route:route.key,firms:firm?[firm]:(targetRoute(saved.route)?.key===route.key?saved.firms:[])});if(firm){const previous=targetRoute(saved.route),r=previous?.firms.includes(firm)?previous:TARGET_ROUTES.find(r=>r.firms.includes(firm))||previous;return cleanTargets({route:r?.key,firms:[firm]});}return cleanTargets(saved);}

export function assessmentFirms(profile={},result={}){const raw=Array.isArray(profile.targetFirms)?profile.targetFirms:[Object.hasOwn(profile,'targetFirm')?profile.targetFirm:result.targetFirm];return [...new Set(raw.map(firmName).filter(Boolean))].slice(0,3);}
export function assessmentFirm(profile={},result={}){if(Array.isArray(profile.targetFirms))return firmName(profile.targetFirms[0]);return firmName(Object.hasOwn(profile,'targetFirm')?profile.targetFirm:result.targetFirm);}
export const ASSESSMENT_RESTART_KEYS=['desk-free-assessment-v2','desk-assessment-targets-v1','desk-pending-result','desk-free-result-id','desk-report-url'];
export function clearAssessmentStorage(...stores){for(const store of stores)for(const key of ASSESSMENT_RESTART_KEYS){try{store?.removeItem(key)}catch{}}}

// A completed check must not turn yesterday’s firm choices into today’s defaults.
export function initialAssessmentTargets(search,storage=globalThis.localStorage){
 let completed=false;try{completed=!!JSON.parse(storage.getItem('desk-pending-result')||'null')?.id;}catch{}
 const fresh=new URLSearchParams(search).get('fresh')==='1'||completed;
 if(fresh){try{storage.removeItem(TARGET_KEY);storage.removeItem('desk-free-assessment-v2');}catch{}}
 return {fresh,state:entryTargets(search,fresh?{}:readTargets(storage))};
}

export function chosenRouteLabel(profile={}){return targetRoute(profile.targetRoute)?.label||profile.targetRouteLabel||targetRoute(profile.targetSector||profile.targetDivision)?.label||profile.targetSector||profile.targetDivision||'';}
