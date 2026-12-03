import member from '../server/member-assessment-api.js';
import current from '../server/free-assessment-api.js';
export const maxDuration=120;
export const config={api:{bodyParser:{sizeLimit:'200kb'}}};
export default async function handler(req,res){const b=req.body||{},free=req.query?.taster==='1'||b.taster===true,group=req.method==='GET'&&!['cases','inbox','crib'].includes(req.query?.view)||String(b.action||'').startsWith('group-')||['voice','crib'].includes(b.action);if(!group&&!free)return member(req,res);const original=res.json;res.json=function(data){if(!free&&Array.isArray(data?.scenarios))data={...data,scenarios:data.scenarios.filter(s=>['harbour','mendip','graduates'].includes(s.id))};return original.call(res,data)};try{return await current(req,res)}finally{res.json=original}}
