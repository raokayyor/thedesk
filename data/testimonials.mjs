// Add approved quotes here. Choose slot: 'pricing' or 'one-to-one'.
// Cydney appears once in each location; homeQuote is the approved homepage wording.
const cydney = {
 quote: 'Kayyor showed me what my CV and applications looked like from the inside. Then The Desk helped me improve them. I’m now at J.P. Morgan.',
 name: 'Cydney',
 uni: 'University of Exeter',
 outcome: 'Offer: J.P. Morgan'
};
export const TESTIMONIALS = [
 {...cydney, slot: 'pricing',homeQuote:'The Desk showed me what my CV and applications looked like from the inside and helped me improve them. I’m now at J.P. Morgan.'},
 {quote:'The maths practice helped me breeze through those early stages',name:'James',uni:'University of Bristol',slot:'pricing',homeOnly:true},
 {quote:'I feel more prepared now and that my answers are what they are looking for.',name:'Julia',uni:'University of Leeds',slot:'pricing',homeOnly:true},
 {...cydney, slot: 'one-to-one'}
];

// Append a new approved pricing quote to replace the current pricing card.
export function testimonialsForSlot(slot,items=TESTIMONIALS,{all=false}={}){const matches=items.filter(t=>t.slot===slot&&t.quote&&t.name&&(!t.homeOnly||all));return slot==='pricing'&&!all?matches.slice(-1):all?matches.map(t=>t.homeQuote?{...t,quote:t.homeQuote}:t):matches;}
