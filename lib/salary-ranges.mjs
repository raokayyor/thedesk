import {targetRoute} from './assessment-targets.mjs';
// London annual base salary only. Editorial figures supplied by Rao; never an offer prediction.
export const SALARY_CHECKED='2026-12-01';
export const SALARY_RANGES={
 ib:{headline:'~£60k',range:'£60k–£65k',role:'first-year analyst roles at London banks',box:'starting salary, IB analyst, London',source:'Canary Wharfian IB salary guide, May 2026',url:'https://www.canarywharfian.co.uk/investment-banking/634/investment-banking-salary-guide-2026-londoneurope'},
 markets:{headline:'~£50k',range:'£49k–£71k',role:'trading analyst roles in London',box:'starting salary, trading analyst, London',source:'Payscale, early-career trading analyst, London 2026'},
 am:{headline:'~£40k',range:'£36k–£50k',role:'asset and wealth management graduate schemes in London',box:'starting salary, asset management, London',source:'Advertised London graduate schemes 2026–27 (St. James’s Place, Rathbones, Schroders/Cazenove)',url:'https://www.grb.uk.com/graduate-jobs/rathbones-group-graduate-wealth-manager-programme-london-37926/'},
 big4:{headline:'~£35k',range:'£30k–£36k',role:'Big Four graduate roles in London',box:'typical starting salary, Big Four, London',source:'City AM, London graduate salaries 2026',url:'https://www.cityam.com/grant-thornton-takes-on-big-four-giants-with-new-40k-salary-for-london-grads/'},
 consulting:{headline:'~£50k',range:'£49.5k–£52k',role:'graduate roles at London strategy consulting firms',box:'starting salary, London strategy firms',source:'PrepLounge / Whali, strategy consulting graduate salaries 2026',url:'https://www.preplounge.com/en/blog/consulting/salary/uk'}
};
export function salaryForRoute(route){return SALARY_RANGES[targetRoute(route)?.key]||null;}
