import {PEOPLE,PRACTITIONER_KEYS} from './practitioner-people.mjs';

// The Desk: firm logos shown next to practitioners' career history ("previously at").
// Reuses the bank logos we already hold; any firm without a logo falls back to its name as text.
// TODO (Rao/Codex): add official logo files for the firms marked null, from each firm's own brand/press page.
export const FIRM_LOGOS = {
  // The Barclays and JP Morgan images in bank-logos.mjs are small thumbnails that look worse than text here,
  // so every firm shows as its name until proper logo files are added (e.g. '/assets/logos/ubs.svg').
  'Barclays': '/assets/practitioner-firms/barclays.svg', 'J.P. Morgan': '/assets/practitioner-firms/jpm-im.svg',
  'UBS': '/assets/practitioner-firms/ubs.svg', 'Commerzbank': '/assets/practitioner-firms/commerzbank.svg', 'Aurel BGC': '/assets/practitioner-firms/bgc-mark.svg', 'BGC': '/assets/practitioner-firms/bgc-mark.svg', 'Société Générale': '/assets/practitioner-firms/socgen.svg',
  'Knight': '/assets/practitioner-firms/knight.svg', 'Stifel': '/assets/practitioner-firms/stifel.svg', 'EY': '/assets/practitioner-firms/ey.svg', 'Lancashire Insurance': '/assets/practitioner-firms/lancashire.png',
  'Nomura': '/assets/practitioner-firms/nomura.gif', '1OAK Capital': '/assets/practitioner-firms/1oak.png',
  'BMO': '/assets/practitioner-firms/bmo.svg', 'RBC': '/assets/practitioner-firms/rbc.svg', 'Standard Chartered': '/assets/practitioner-firms/standard-chartered.png', 'BDO': '/assets/practitioner-firms/bdo.png', 'HSBC':'/assets/practitioner-firms/hsbc.svg', 'Oppenheimer':'/assets/practitioner-firms/oppenheimer.png', 'Deutsche Bank':'/assets/practitioner-firms/deutsche.png', 'Goldman Sachs':'/assets/practitioner-firms/goldman.svg'
};
export const PRACTITIONERS=PRACTITIONER_KEYS.map(key=>{const p=PEOPLE[key];return {key,init:p.name.split(/\s+/).map(x=>x[0]).join(''),name:p.name,area:p.role,firms:p.firms||[],photo:p.photo,linkedin:p.linkedin};});
