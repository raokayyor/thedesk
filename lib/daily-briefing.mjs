export const londonDay=(now=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
export const briefingRoute=route=>/big.?four|big4|audit|account/i.test(route)?'big4':/consult/i.test(route)?'consulting':/market|trading/i.test(route)?'markets':/asset|investing|investment management/i.test(route)?'am':'ib';
const words=s=>String(s||'').trim().split(/\s+/).filter(Boolean).length;
export function validBriefingDate(s){return /^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;}
const https=s=>{try{return new URL(s).protocol==='https:';}catch{return false;}};
export function validateBriefing(b,today=londonDay()){
 const fail=message=>{throw Error('Invalid briefing: '+message);};
 if(!b||typeof b!=='object'||!validBriefingDate(b.date)||b.date>today)fail('date');
 if(!Number.isFinite(Date.parse(b.generatedAt))||new Date(b.generatedAt).toISOString().slice(0,10)>today)fail('generation date');
 if(typeof b.headline!=='string'||!b.headline.trim()||b.headline.length>240)fail('headline');
 if(b.summary3!==undefined&&(!Array.isArray(b.summary3)||b.summary3.length!==3||b.summary3.some(s=>typeof s!=='string'||!s.trim()||s.length>320)))fail('summary');
 if(b.macro!==undefined&&(typeof b.macro!=='string'||words(b.macro)>45))fail('macro');
 for(const field of ['firmMentions','concepts','sectors'])if(b[field]!==undefined&&(!Array.isArray(b[field])||b[field].length>100||b[field].some(r=>typeof r.line!=='string'||r.line.length>1200||field==='firmMentions'&&(typeof r.firm!=='string'||!https(r.source))||field!=='firmMentions'&&(!Array.isArray(r.keys)||!r.keys.length||r.keys.some(k=>typeof k!=='string'||!k.trim()||k.length>100)))))fail(field);
 if(!Array.isArray(b.roundup)||b.roundup.length!==5||b.roundup.some(r=>typeof r.tag!=='string'||typeof r.text!=='string'||!r.text.trim()||!Array.isArray(r.sources)||!r.sources.length||r.sources.some(s=>!https(s)))||words(b.roundup.map(r=>r.text).join(' '))>250)fail('roundup');
 if(!b.deal||!['announced','reported','speculation'].includes(b.deal.status)||typeof b.deal.name!=='string'||typeof b.deal.value!=='string'||!Array.isArray(b.deal.advisers)||b.deal.advisers.some(a=>typeof a!=='string')||!https(b.deal.source))fail('deal');
 if(typeof b.pitch!=='string'||words(b.pitch)<120||words(b.pitch)>160)fail('pitch');
 if(b.deal.status!=='announced'&&b.deal.name.split(/\s*\/\s*/).some(n=>n.length>3&&b.pitch.toLowerCase().includes(n.toLowerCase())))fail('unannounced deal in pitch');
 if(!b.takeaway||typeof b.takeaway.everyday!=='string'||typeof b.takeaway.nuance!=='string'||!Array.isArray(b.takeaway.divisions)||!b.takeaway.divisions.length||b.takeaway.divisions.some(d=>typeof d.division!=='string'||typeof d.why!=='string'))fail('takeaway');
 if(!b.routeAngles||['ib','markets','am','big4','consulting'].some(k=>typeof b.routeAngles[k]!=='string'||!b.routeAngles[k].trim()))fail('route angles');
 if(!b.followUp||typeof b.followUp.q!=='string'||typeof b.followUp.a!=='string'||!b.followUp.q.trim()||!b.followUp.a.trim())fail('follow-up');
 if(!Array.isArray(b.sources)||!b.sources.length||b.sources.some(s=>typeof s.title!=='string'||!https(s.url)))fail('sources');
 return b;
}
export async function loadBriefing({date='',today=londonDay(),read}={}){
 let latest;try{latest=validateBriefing(await read('latest'),today);}catch{}
 if(date){const b=validateBriefing(await read(date),today);return {...b,stale:b.date<today};}
 if(latest)return {...latest,stale:latest.date<today};
 for(let offset=1;offset<=7;offset++){
  const day=new Date(Date.parse(today+'T12:00:00Z')-offset*86400000).toISOString().slice(0,10);
  try{const b=validateBriefing(await read(day),today);return {...b,stale:true};}catch{}
 }
 throw Error('The morning briefing is not available yet.');
}
export function freeBriefing(b){
 return {date:b.date,headline:b.headline,stale:!!b.stale,summary3:Array.isArray(b.summary3)&&b.summary3.length===3?b.summary3:[b.roundup[0].text,b.roundup[1].text,b.roundup[4].text],
  macro:b.macro||'',takeaway:{nuance:b.takeaway.nuance},routeAngles:b.routeAngles,pitchPreview:b.pitch.match(/^.*?[.!?](?:\s|$)/)?.[0]?.trim()||'',dealStatus:b.deal.status,sources:b.sources,member:false};
}
