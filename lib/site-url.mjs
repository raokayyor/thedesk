// Public links always use the canonical site, never a request Host header.
export const DEFAULT_SITE_URL='https://www.thedeskfinance.co.uk';
export function siteOrigin(){
 const configured=typeof process!=='undefined'?process.env?.SITE_URL:null;
 const url=new URL(configured||DEFAULT_SITE_URL);
 if(url.protocol!=='https:'||url.username||url.password)throw new Error('Invalid SITE_URL');
 return url.origin;
}
export function siteUrl(path='/'){
 const base=siteOrigin(),url=new URL(path,base);
 if(url.origin!==base)throw new Error('Site links must stay on SITE_URL');
 return url.href;
}
