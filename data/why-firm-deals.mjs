// Curated official announcements, not a live market-price feed. Checked 1 Dec 2026.
// Never infer adviser roles from a trading disclosure or import sample networking names.
const prologis='https://ir.prologis.com/financials/sec-filings/content/0001104659-26-089980/tm2621154d2_ex2-1.htm';
const beazley='https://www.londonstockexchange.com/en/news/article/BEZ/scheme-of-arrangement-becomes-effective/17813823';
const metro='https://www.metrobankonline.co.uk/globalassets/documents/investor_documents/2026/announcement-november-2026.pdf';
export const WHY_FIRM_DEALS=[
 {id:'altria-imperial-possible-2026',title:'Altria / Imperial Brands',announced:'2026-11-26',checked:'2026-12-01',reviewAfter:'2026-12-23',status:'Possible offer · no firm bid',source:'https://www.imperialbrandsplc.com/news/key-announcements/2026/response-to-possible-offer-for-imperial-brands',statusSource:'https://investor.altria.com/press-releases/news-details/2026/Altria-Response-to-Media-Speculation-on-Possible-Offer-for-Imperial-Brands-plc/default.aspx',roles:{gs:{client:'Imperial Brands',side:'target',role:'financial adviser'},ms:{client:'Imperial Brands',side:'target',role:'financial adviser and corporate broker'}},kind:'possible'},
 {id:'metro-bank-fsp-2026',title:'Metro Bank strategic review',announced:'2026-11-12',checked:'2026-12-01',reviewAfter:'2026-12-31',status:'Formal sale process · no firm offer',source:metro,roles:{ms:{client:'Metro Bank',side:'target',role:'lead financial adviser'},citi:{client:'Metro Bank',side:'target',role:'joint financial adviser and corporate broker'},rbc:{client:'Metro Bank',side:'target',role:'joint financial adviser and corporate broker'}},kind:'sale-process'},
 {id:'prologis-segro-2026',title:'Prologis / SEGRO',announced:'2026-08-04',checked:'2026-12-01',reviewAfter:'2026-12-31',status:'Proposed acquisition · shareholder-approved',source:prologis,statusSource:'https://ir.prologis.com/financials/sec-filings/content/0001193125-26-436160/pld-20260930.htm',roles:{gs:{client:'SEGRO',side:'target',role:'financial adviser'},ms:{client:'SEGRO',side:'target',role:'joint lead financial adviser and joint corporate broker'},ubs:{client:'SEGRO',side:'target',role:'financial adviser and joint corporate broker'},evercore:{client:'SEGRO',side:'target',role:'joint lead financial adviser'},jpm:{client:'Prologis',side:'bidder',role:'joint lead financial adviser'},rothschild:{client:'Prologis',side:'bidder',role:'joint lead financial adviser'},bofa:{client:'Prologis',side:'bidder',role:'financial adviser'},citi:{client:'Prologis',side:'bidder',role:'financial adviser'}},kind:'proposed'},
 {id:'zurich-beazley-2026',title:'Zurich / Beazley',announced:'2026-03-02',completed:'2026-10-01',checked:'2026-12-01',reviewAfter:'2026-12-31',status:'Completed · 1 Oct 2026',source:beazley,statusSource:'https://www.zurich.com/media/news-releases/2026/2026-1002-01',owner:'Zurich',target:'Beazley',roles:{gs:{client:'Zurich',side:'bidder',role:'financial adviser'},lazard:{client:'Zurich',side:'bidder',role:'financial adviser'},ubs:{client:'Zurich',side:'bidder',role:'financial adviser'},jpm:{client:'Beazley',side:'target',role:'financial adviser and corporate broker'},barclays:{client:'Beazley',side:'target',role:'financial adviser and corporate broker'},evercore:{client:'Beazley',side:'target',role:'financial adviser'}},kind:'completed'},
 {id:'nuveen-schroders-2026',title:'Nuveen / Schroders',announced:'2026-02-12',completed:'2026-10-01',checked:'2026-12-01',reviewAfter:'2026-12-31',status:'Completed · 1 Oct 2026',source:'https://www.londonstockexchange.com/en/news/article/BR23/de-listing-and-cancellation-of-trading-of-shares/17817524',roles:{barclays:{client:'Schroders',side:'target',role:'joint financial adviser and corporate broker'}},kind:'completed'}
];
export function whyFirmDeal(firmKey,route='',asOf=new Date()){
 if(/markets|trading|asset management|investing|audit|account|consult/i.test(route))return null;
 const day=new Date(asOf).toISOString().slice(0,10),deal=WHY_FIRM_DEALS.find(d=>d.roles[firmKey]&&d.checked<=day&&d.reviewAfter>=day);
 if(!deal)return null;const assignment=deal.roles[firmKey];
 return {id:deal.id,title:deal.title,status:deal.status,checked:deal.checked,source:deal.source,statusSource:deal.statusSource||deal.source,...assignment,kind:deal.kind};
}
export function dealPlatformSentence(label,deal){
 if(deal.kind==='possible')return label+' is '+deal.role+' to Imperial Brands regarding Altria’s possible offer.';
 if(deal.kind==='sale-process')return label+' is acting as '+deal.role+' to Metro Bank in its formal sale process.';
 if(deal.id==='prologis-segro-2026')return label+' is acting as '+deal.role+' to '+deal.client+' on Prologis’ proposed acquisition of SEGRO.';
 if(deal.id==='zurich-beazley-2026')return label+' acted as '+deal.role+' to '+deal.client+' on Zurich’s completed acquisition of Beazley.';
 return label+' acted as '+deal.role+' to Schroders on Nuveen’s completed acquisition.';
}
