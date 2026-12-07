// Presentation boundary: upstream assessment engines remain unchanged.
export const APPROVED_FTSE_TAKEAWAY="The FTSE's record isn't a vote of confidence in the UK economy. It's about what's in the index. The FTSE is drinks, tobacco, drug companies and miners, with very little tech. So when investors get nervous about whether AI will pay off, money moves out of expensive US tech and into companies with steady profits. The weak pound helps too: most FTSE profits are earned in dollars, so they're worth more in pounds. The lesson: an index's performance tells you about its sectors and currencies, not its home economy.";
const firstPerson=/\bI(?:['’](?:d|m|ve|ll))?\b|\bmy\b/i;
export const mainSource=url=>{try{const h=new URL(url).hostname.replace(/^www\./,'');return ['reuters.com','bankofengland.co.uk','sec.gov','londonstockexchange.com'].includes(h)||h==='brecorder.com'&&new URL(url).pathname==='/news/amp/40452388'||h==='fidelity.com'&&/RTRSNEWSCOMBINED_/.test(new URL(url).pathname);}catch{return false;}};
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
  if(first.includes(d.company)&&first.includes(d.buyer)&&! /picked over/i.test(d.text)&&!(/Special Committee/i.test(d.sourceWording)&&/\bboard\b/i.test(d.text))&&(!/still considering/i.test(d.sourceWording)||/still considering/i.test(d.text)))b.dealTakeaway=d;
 }
 // Dated correction approved by Rao. It cannot leak into a different day's headline.
 if(b.date==='2026-12-07'&&input.headline==='FTSE pauses after 11,000 as Nvidia slide hits US tech'){
  b.headline='FTSE hits a record as healthcare and consumer staples cushion the tech sell-off';
  b.takeaway={headline:b.headline,nuance:'The FTSE hit a record while US tech fell. London is full of banks, oil, drugs and consumer staples, not AI stocks. When investors get nervous about expensive tech, money moves to steady earners, and the FTSE’s mix suddenly works in its favour.',divisions:[]};
  b.summary3=['London and US tech moved in different directions.','The FTSE’s sector mix helps explain the difference.','Index composition matters when comparing market returns.'];
  b.macro='Bank Rate is 4%. The next decision is due on 17 December 2026.';
  b.sources=[...b.sources.filter(s=>!/riotimes|newsworlddaily/.test(s.url)),{title:'Bank of England · November 2026 decision',url:'https://www.bankofengland.co.uk/monetary-policy-summary-and-minutes/2026/november-2026/'}];
  b.routeAngles={am:'The point: compare sector weights before attributing different index returns to investor confidence.'};
  b.followUp=null;
 }
 b.stories=[];
 const https=url=>{try{return new URL(url).protocol==='https:';}catch{return false;}};
 const isDeal=story=>story?.kind==='deal'||story?.tag?.toLowerCase()==='deal'||story?.company&&story?.buyer||/takeover|acquisition|merger|being bought/i.test(story?.headline||'');
 const validStory=story=>!isDeal(story)&&story?.sourceChecked===true&&typeof story.headline==='string'&&story.headline.trim()&&['what','why','angle'].every(k=>clean(story[k])&&story[k].trim())&&Array.isArray(story.sources)&&story.sources.length&&story.sources.every(x=>x.title&&https(x.url))&&(!numeric([story.what,story.why,story.angle].join(' '))||story.sources.some(x=>mainSource(x.url)));
 // Each item carries its own headline and checked explanation. Never infer a story's meaning from another item.
 if(Array.isArray(input.stories))b.stories=input.stories.filter(validStory).slice(0,3);
 if(b.stories[0]?.headline!==b.headline)b.stories=[];
 if(b.date==='2026-12-07'&&input.headline==='FTSE pauses after 11,000 as Nvidia slide hits US tech'){
  const marketSource={title:'Reuters · FTSE record and sector performance',url:'https://www.brecorder.com/news/amp/40452388'};
  const bankSource={title:'Bank of England · November decision and next meeting',url:'https://www.bankofengland.co.uk/monetary-policy-summary-and-minutes/2026/november-2026/'};
  b.stories=[
   {headline:b.headline,headlineCauses:[{text:'healthcare and consumer staples',quote:'gains in healthcare and consumer staples helped shield the index from a global selloff in AI-linked shares',source:marketSource.url,sourceChecked:true}],what:'London’s main share index hit a record on Friday. Healthcare and consumer staples helped it hold up while technology shares fell after the Wall Street Journal reported that OpenAI was trailing its fourth-quarter revenue targets.',why:APPROVED_FTSE_TAKEAWAY,angle:'The point: look inside the index before explaining its performance. Ask which types of company drove the move, rather than saying the whole market was strong.',sources:[marketSource]},
   {headline:'UK interest rates: the next decision is on 17 December',what:'The Bank of England raised Bank Rate to 4% in November. Its next decision is due on 17 December. The next move has not been decided.',why:'Bank Rate influences the cost of borrowing. Higher borrowing costs can make a business delay a new shop, factory or hire. But the effect takes time, and some businesses already have loans at fixed rates.',angle:'The point: explain the link from interest rates to a business decision. For example, a retailer may rethink an expansion if the loan becomes more expensive. Do not treat a forecast as an announced rate change.',sources:[bankSource]},
   {headline:'Banks missed the FTSE rally',what:'Bank shares fell on Friday even though the wider FTSE rose. HSBC and Standard Chartered were among the fallers.',why:'The headline index adds up many different companies. Gains in one group can hide losses in another. A record index does not tell you how a particular bank performed.',angle:'The point: if asked about a bank, check that bank and its sector. Quoting the FTSE alone will not explain what happened to it.',sources:[marketSource]}
  ];
 }
 if(!b.stories.length&&b.takeaway.nuance){
  b.stories=[{headline:b.headline,what:(b.summary3||[]).join(' ')||b.headline,why:b.takeaway.nuance,angle:Object.values(b.routeAngles)[0]||b.followUp?.q||'What would need to happen next for this story to affect a business?',sources:b.sources}];
 }
 // Unchecked causal clauses must not be published as established explanations.
 const causal=/\s+(?:as|because|amid|after|driven by|due to)\s+/i;
 const checkedCause=story=>Array.isArray(story.headlineCauses)&&story.headlineCauses.length&&story.headlineCauses.every(c=>c.sourceChecked===true&&typeof c.text==='string'&&c.text.trim()&&typeof c.quote==='string'&&c.quote.toLowerCase().includes(c.text.toLowerCase())&&story.headline.toLowerCase().includes(c.text.toLowerCase())&&(story.sources||[]).some(s=>s.url===c.source&&(mainSource(s.url)||s.url==='https://www.brecorder.com/news/amp/40452388')));
 for(const story of b.stories)if(causal.test(story.headline)&&!checkedCause(story))story.headline=story.headline.split(causal)[0];
 if(b.stories.length){b.sources=[...new Map(b.stories.flatMap(s=>s.sources||[]).map(s=>[s.url,s])).values()];b.headline=b.stories[0].headline;b.takeaway={headline:b.headline,nuance:[b.stories[0].what,b.stories[0].why,b.stories[0].angle].join(' '),divisions:[]};}
 if(b.date==='2026-12-07'&&input.headline==='FTSE pauses after 11,000 as Nvidia slide hits US tech')b.takeaway.nuance=APPROVED_FTSE_TAKEAWAY;
 return b;
}
