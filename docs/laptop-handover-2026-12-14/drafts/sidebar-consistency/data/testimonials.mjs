// Add approved quotes here. Choose slot: 'pricing' or 'one-to-one'.
// Cydney appears once in each location; the wording is shared.
const cydney = {
 approved:true, firms:['J.P. Morgan'], routes:[],
 quote: 'Kayyor showed me what my CV and applications looked like from the inside. Then The Desk helped me improve them. I’m now at J.P. Morgan.',
 name: 'Cydney',
 uni: 'University of Exeter',
 outcome: 'Offer: J.P. Morgan'
};
export const TESTIMONIALS = [
 {...cydney, slot: 'pricing'},
 {...cydney, slot: 'one-to-one'},
 {approved:true,slot:'journey',name:'Rachel',uni:'Durham University',outcome:'Now at KPMG',firms:['KPMG'],routes:['big4'],quote:'Chris helped me with a super insight into EY, he really helped me with understanding the interview process, I’m now at KPMG.'},
 {approved:true,slot:'journey',name:'Alaistar',uni:'Loughborough University',outcome:'Now at Sarasin',firms:['Sarasin'],routes:['am'],quote:'Darren advised me on routes for asset management, I’m now at Sarasin.'}
];

// Append a new approved pricing quote to replace the current pricing card.
export function testimonialsForSlot(slot,items=TESTIMONIALS){const matches=items.filter(t=>t.slot===slot&&t.quote&&t.name);return slot==='pricing'?matches.slice(-1):matches;}

const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const routeKey=s=>/big.?four|big4|audit|account/i.test(s)?'big4':/asset|investing|^am$/i.test(s)?'am':/market|trading/i.test(s)?'markets':/consult/i.test(s)?'consulting':/bank|ibd|^ib$/i.test(s)?'ib':'';
export function approvedTestimonials(items=TESTIMONIALS){const seen=new Set();return items.filter(t=>t.approved===true&&t.quote&&t.name&&t.uni&&t.outcome&&!seen.has(t.quote)&&seen.add(t.quote));}
export function testimonialForStudent(student={},items=TESTIMONIALS){const eligible=approvedTestimonials(items),firms=student.firms||student.targetFirms||[],route=routeKey(student.route||student.targetSector||''),uni=norm(student.university);return eligible.map((q,i)=>({q,i,rank:(q.firms||[]).some(f=>firms.some(v=>norm(v)===norm(f)))?4:route&&(q.routes||[]).includes(route)?3:uni&&norm(q.uni)===uni?2:student.universityType&&q.universityType===student.universityType?1:0})).sort((a,b)=>b.rank-a.rank||a.i-b.i)[0]?.q||null;}
