// Presentation boundary: upstream assessment engines remain unchanged.
const firstPerson=/\bI(?:['’](?:d|m|ve|ll))?\b|\bmy\b/i;
export const mainSource=url=>{try{const h=new URL(url).hostname.replace(/^www\./,'');return ['reuters.com','bankofengland.co.uk'].includes(h);}catch{return false;}};
const clean=text=>typeof text==='string'&&!firstPerson.test(text);
const numeric=text=>/\d|\b(?:rate|yield|payroll|Pill|Fed)\b/i.test(text);
export function editorialBriefing(input){
 const b=structuredClone(input);
 // Every macro claim needs its own main-source provenance, not a page-wide citation.
 const sourced=(text,sources)=>clean(text)&&(!numeric(text)||Array.isArray(sources)&&sources.some(mainSource));
 b.roundup=b.roundup.filter(r=>sourced(r.text,r.sources)&&r.tag.toLowerCase()!=='deal');
 b.macro=sourced(b.macro,b.macroSources)?b.macro:'';
 b.summary3=(b.summary3||[]).filter((s,i)=>sourced(s,b.summarySources?.[i])&&!/fadel|mosaic/i.test(s));
 b.takeaway=b.takeaway?.headline===b.headline&&clean(b.takeaway.nuance)?b.takeaway:{nuance:'',divisions:[]};
 b.takeaway.divisions=(b.takeaway.divisions||[]).filter(d=>sourced(d.why,d.sources));
 b.routeAngles=Object.fromEntries(Object.entries(b.routeAngles||{}).filter(([k,v])=>sourced(v,b.routeSources?.[k])));
 b.pitch=clean(b.pitch)&&sourced(b.pitch,b.pitchSources)?b.pitch:'';
 b.firmMentions=(b.firmMentions||[]).filter(r=>sourced(r.line,[r.source]));
 b.concepts=(b.concepts||[]).filter(r=>sourced(r.line,r.sources));b.sectors=(b.sectors||[]).filter(r=>sourced(r.line,r.sources));
 b.followUp=clean(b.followUp?.q)&&clean(b.followUp?.a)?b.followUp:null;
 b.dealTakeaway=null;
 const d=input.dealTakeaway;
 // A separate, source-checked member story; retain the source wording verbatim.
 if(d?.sourceChecked===true&&d.company&&d.buyer&&d.heading&&clean(d.text)&&d.source&&d.sourceWording&&d.text.includes(d.sourceWording)){
  const first=d.text.split(/[.!?](?:\s|$)/)[0];
  if(first.includes(d.company)&&first.includes(d.buyer))b.dealTakeaway=d;
 }
 // Dated correction approved by Rao. It cannot leak into a different day's headline.
 if(b.date==='2026-12-07'&&b.headline==='FTSE pauses after 11,000 as Nvidia slide hits US tech'){
  b.takeaway={headline:b.headline,nuance:'The FTSE hit a record while US tech fell. London is full of banks, oil, drugs and consumer staples, not AI stocks. When investors get nervous about expensive tech, money moves to steady earners, and the FTSE’s mix suddenly works in its favour.',divisions:[]};
  b.summary3=['London and US tech moved in different directions.','The FTSE’s sector mix helps explain the difference.','Index composition matters when comparing market returns.'];
  b.macro='Bank Rate is 4%. The next decision is due on 17 December 2026.';
  b.sources=[...b.sources.filter(s=>!/riotimes|newsworlddaily/.test(s.url)),{title:'Bank of England · November 2026 decision',url:'https://www.bankofengland.co.uk/monetary-policy-summary-and-minutes/2026/november-2026/'}];
  b.routeAngles={am:'The point: compare sector weights before attributing different index returns to investor confidence.'};
  b.followUp=null;
 }
 return b;
}
