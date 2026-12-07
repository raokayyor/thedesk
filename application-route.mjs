const professionalServices=/^(?:ey|ernst\s*(?:&|and)\s*young|pwc|pricewaterhousecoopers|deloitte|kpmg|bdo|grant thornton|rsm|forvis mazars|mazars)$/i;
export const applicationRouteKeys=firm=>professionalServices.test(String(firm||'').trim())?['big4','consulting']:null;
export function applicationRoute(firm,route=''){const allowed=applicationRouteKeys(firm);return allowed?(/consult/i.test(route)?'consulting':'big4'):route;}
