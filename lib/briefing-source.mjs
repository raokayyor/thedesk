import {loadBriefing,londonDay} from './daily-briefing.mjs';
const base='https://api.github.com/repos/raokayyor/thedesk/contents/data/briefings/',cache=new Map();
export async function readBriefingFile(path){
 const cached=cache.get(path);if(cached&&cached.until>Date.now())return cached.data;
 const r=await fetch(base+path+'?ref=daily-briefing',{headers:{Accept:'application/vnd.github.raw+json',...(process.env.GITHUB_BRIEFING_TOKEN?{Authorization:'Bearer '+process.env.GITHUB_BRIEFING_TOKEN}:{})},signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error('Briefing source unavailable');const data=await r.json();if(cache.size>=32)cache.delete(cache.keys().next().value);cache.set(path,{data,until:Date.now()+900000});return data;
}
export const latestBriefing=(date='',today=londonDay())=>loadBriefing({date,today,read:key=>readBriefingFile(key+'.json')});
