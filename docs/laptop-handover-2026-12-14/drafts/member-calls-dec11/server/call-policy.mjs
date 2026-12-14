// Booking policy only. Assessment engines in lib/ remain unchanged.
export const CALLS={review:{label:'Desk review',minutes:30,pence:9900,detail:'30 minutes with Kayyor or a practitioner he picks for you, going through your score, fixes and plan.'},session:{label:'1:1 session',minutes:60,pence:19900,detail:'Choose mock interview, superday prep or CV rework.'}};
export const FOCUSES=['mock interview','superday prep','CV rework'];
export function preferredSlots(values,now=Date.now()){
 if(!Array.isArray(values)||values.length!==3)throw Error('Choose three preferred time slots.');
 const slots=values.map(v=>{if(typeof v!=='string'||!/(Z|[+-]\d\d:\d\d)$/.test(v))throw Error('Choose a time with a timezone.');const n=Date.parse(v);if(!Number.isFinite(n)||n<now+86400000||n>now+90*86400000)throw Error('Choose times from tomorrow to 90 days ahead.');return new Date(n).toISOString();});
 if(new Set(slots).size!==3)throw Error('Choose three different time slots.');return slots;
}
const londonDay=at=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(at));
export function confirmationDeadline(paidAt,holidays){
 if(!Array.isArray(holidays))throw Error('Working-day calendar unavailable.');
 const day=londonDay(paidAt);let d=new Date(day+'T12:00:00Z'),n=0;
 while(n<3){d.setUTCDate(d.getUTCDate()+1);if(![0,6].includes(d.getUTCDay())&&!holidays.includes(d.toISOString().slice(0,10)))n++;}
 // End of the third working day in London, including BST.
 const stamp=d.toISOString().slice(0,10),summer=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'numeric',hourCycle:'h23'}).format(d)==='13';
 return stamp+(summer?'T16:00:00Z':'T17:00:00Z');
}
export function deskSnapshot(row){
 const profile=row?.input?.profile||{},report=row?.report||{};
 const score=row?.result?.overallScore;
 const fixes=report.fixes||report.priorityFixes,plan=report.plan;
 return {score:Number.isFinite(score)?score:null,route:String(profile.targetSector||profile.targetDivision||'').slice(0,100),targetFirm:String(profile.targetFirm||profile.targetFirms?.[0]||'').slice(0,150),fixes:(Array.isArray(fixes)?fixes:[]).slice(0,10).map(x=>String(typeof x==='string'?x:x.text||x.title||'').slice(0,500)).filter(Boolean),plan:(Array.isArray(plan)?plan:[]).slice(0,5).map(x=>String(typeof x==='string'?x:x.text||x.title||'').slice(0,500)).filter(Boolean)};
}
export function nextSteps(values){if(!Array.isArray(values)||values.length!==3||values.some(x=>typeof x!=='string'||x.trim().length<3||x.length>500))throw Error('Write three next steps, each up to 500 characters.');return values.map(x=>x.trim());}
const icsText=s=>String(s).replace(/\\/g,'\\\\').replace(/[\r\n]+/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
const icsDate=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z/,'Z');
export function calendarInvite({id,start,minutes,reviewer,meetingUrl}){return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Desk//Member Calls//EN','METHOD:PUBLISH','BEGIN:VEVENT',`UID:${id}@thedeskfinance.co.uk`,`DTSTAMP:${icsDate(Date.now())}`,`DTSTART:${icsDate(start)}`,`DTEND:${icsDate(Date.parse(start)+minutes*60000)}`,`SUMMARY:${icsText('The Desk review with '+reviewer)}`,`DESCRIPTION:${icsText(meetingUrl||'Meeting details will follow.')}`,'END:VEVENT','END:VCALENDAR',''].join('\r\n');}
