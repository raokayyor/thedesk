import {insightById} from '../data/practitioner-insights.mjs';
// The private library stays server-only. The free result needs one approved sentence.
export function publicInterviewInsightPlugin(){
 const source=insightById('kr-we'),note=source?{id:source.id,by:source.by,role:source.role,note:source.note.match(/^.*?[.!?](?:["”])?(?=\s|$)/s)?.[0]||source.note}:null;
 return {name:'single-public-interview-insight',setup(build){build.onLoad({filter:/[\\/]data[\\/]practitioner-insights\.mjs$/},()=>({contents:'const note='+JSON.stringify(note)+';export const insightById=id=>id===\'kr-we\'?note:null;',loader:'js'}));}};
}
