import {PEOPLE as BASE} from '../lib/practitioners.mjs';
export * from '../lib/practitioners.mjs';
// Presentation-only, user-supplied photo. Assessment engines remain exact upstream copies.
export const PEOPLE={...BASE,darren:{...BASE.darren,photo:'/assets/people/darren-weston.jpg'}};
