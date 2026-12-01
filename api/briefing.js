import {londonDay,validBriefingDate,loadBriefing,freeBriefing} from '../lib/daily-briefing.mjs';
import {principal,isPaidOwner} from '../lib/value-accounts.mjs';
const base='https://api.github.com/repos/raokayyor/thedesk/contents/data/briefings/';
const sourceCache=new Map();
async function github(path){
 const cached=sourceCache.get(path);if(cached&&cached.until>Date.now())return cached.data;
 const r=await fetch(base+path+'?ref=daily-briefing',{headers:{Accept:'application/vnd.github.raw+json',...(process.env.GITHUB_BRIEFING_TOKEN?{Authorization:'Bearer '+process.env.GITHUB_BRIEFING_TOKEN}:{})},signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error('Briefing source unavailable');const data=await r.json();if(sourceCache.size>=32)sourceCache.delete(sourceCache.keys().next().value);sourceCache.set(path,{data,until:Date.now()+900000});return data;
}
export default async function handler(req,res){
 if(req.method!=='GET')return res.status(405).end();
 const today=londonDay(),date=typeof req.query?.date==='string'?req.query.date:'';
 if(date&&(!validBriefingDate(date)||date>today))return res.status(400).json({error:'Choose a valid past or current date.'});
 try{
  const latest=await loadBriefing({today,read:key=>github(key+'.json')});
  if(req.query?.view==='member'||req.query?.archive==='1'||date&&date!==latest.date){
   res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
   if(!await isPaidOwner(await principal(req,res)))return res.status(402).json({locked:true,error:'Members get the full briefing archive.'});
   if(req.query?.archive==='1'){
    const rows=await github('');return res.json({dates:(Array.isArray(rows)?rows:[]).map(r=>r.name?.replace(/\.json$/,'')).filter(s=>validBriefingDate(s)&&s<=today).sort().reverse()});
   }
   return res.json({...await loadBriefing({today,date,read:key=>github(key+'.json')}),member:true});
  }
  res.setHeader('Cache-Control','public, s-maxage=900, stale-while-revalidate=3600');return res.json(freeBriefing(latest));
 }catch{return res.status(503).json({error:'The morning briefing is unavailable right now. Please try again later.'});}
}
