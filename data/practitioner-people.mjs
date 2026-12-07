import {PEOPLE as BASE} from '../lib/practitioners.mjs';
export * from '../lib/practitioners.mjs';
// Presentation-only, owner-supplied profiles/photos. Assessment engines remain exact upstream copies.
export const PEOPLE={...BASE,darren:{...BASE.darren,photo:'/assets/people/darren-weston.jpg'},vikram:{name:'Vikram Ravi',role:'Audit, Risk & Accountancy · CFO · 20+ years’ experience',specialties:['Audit','Risk','Accountancy'],firms:[],photo:'/assets/people/vikram-ravi.jpg',linkedin:'https://uk.linkedin.com/in/vravi29'}};
