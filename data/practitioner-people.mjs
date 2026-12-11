import {PEOPLE as BASE} from '../lib/practitioners.mjs';
export * from '../lib/practitioners.mjs';
// Public presentation details from Rao and the existing site. Never infer a firm's name.
export const PEOPLE={
 ...BASE,
 rao:{...BASE.rao,role:'Banking & Markets · 20+ years’ experience',firms:['UBS','Commerzbank','Aurel BGC','Knight','Stifel'],photo:'/assets/kayyor-rao.jpg',linkedin:'https://www.linkedin.com/in/kayyor-rao-b46141409/',about:'Founder of The Desk. Leads the readiness framework and the investment banking route.'},
 peter:{...BASE.peter,photo:'/assets/people/peter-cheley.png',firms:['Société Générale','J.P. Morgan','BGC'],about:'30 years in banking and asset management. Leads The Desk’s framework for those routes.'},
 neil:{...BASE.neil,role:'Banking & Markets · 30 years’ experience',firms:['UBS','Knight','Stifel'],about:'30 years across banking and markets, including roles at UBS, Knight and Stifel.'},
 chris:{...BASE.chris,firms:['EY','Lancashire Insurance'],photo:'/assets/people/chris-sharkey.jpg',about:'More than 20 years working across audit, accounting and insurance.'},
 darren:{...BASE.darren,role:'Banking, Markets & Asset Management · 20 years’ experience',photo:'/assets/people/darren-weston.jpg',about:'Portfolio manager at 1OAK Capital, with previous credit-trading experience at Nomura.'},
 vikram:{name:'Vikram Ravi',role:'Audit, Risk & Accountancy · CFO · 20+ years’ experience',specialties:['Audit','Risk','Accountancy'],firms:['BMO','RBC','Standard Chartered','EY','BDO'],photo:'/assets/people/vikram-ravi.jpg',linkedin:'https://uk.linkedin.com/in/vravi29',about:'A CFO with more than 20 years’ experience, covering audit, risk and accountancy.'},
 michael:{name:'Michael Levy',role:'Investment Banking, Markets & Trading · 25 years’ experience',firms:['HSBC','UBS','Stifel','Oppenheimer'],photo:'/assets/people/michael-levy.jpg',linkedin:'https://www.linkedin.com/in/michael-levy-ab098b97/',about:'25 years across investment banking, markets and trading, with experience at HSBC, UBS, Stifel and Oppenheimer.'},
 jim:{name:'Jim Staples',role:'Banking, Markets & Insurance · 30+ years’ experience',firms:['Barclays','Société Générale','BGC'],specialties:['Banking','Markets','Insurance']},
 tareq:{name:'Tareq Islam',role:'Investment Banking, Hedge Funds & Markets · 30 years’ experience',firms:['Deutsche Bank','Goldman Sachs','UBS'],photo:'/assets/people/tareq-islam.jpg',about:'30 years across investment banking, hedge funds and markets, with experience at Deutsche Bank, Goldman Sachs and UBS.'}
};
export const PRACTITIONER_KEYS=['rao','peter','neil','chris','darren','vikram','michael','tareq'];

// John is approved for the About panel only; no routing or quote assignment.
export const ABOUT_PANEL_KEYS=[...PRACTITIONER_KEYS,'john','jim'];
