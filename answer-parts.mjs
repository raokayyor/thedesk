export const answerWords=text=>(String(text||'').match(/\S+/g)||[]).length;
export function replacementParts(q,previous,text){
 const missing=previous.filter(p=>!p.text.trim()).map(p=>p.prompt).filter(Boolean);
 const parts=answerParts({...q,draft:{text,builtFromCv:false,toAdd:[]}});
 const prompts=new Set(parts.filter(p=>!p.text).map(p=>p.prompt));
 for(const prompt of missing)if(!prompts.has(prompt)){parts.push({id:'part-'+(parts.length+1),text:'',prompt,source:'Only you',label:gapLabel(prompt),onlyYou:true});prompts.add(prompt);}
 return parts;
}
export function partsStatus(parts,limit){const text=parts.map(p=>p.text.trim()).filter(Boolean).join(' '),words=answerWords(text),missing=parts.filter(p=>!p.text.trim()||/\[[^\]]+\]/.test(p.text)).length;return{text,words,missing,over:limit?Math.max(0,words-limit):0,ready:!!parts.length&&!missing&&(!limit||words<=limit)};}
function gapLabel(prompt){return /number|how many|how much/i.test(prompt)?'A number or scale':/result|what changed|happened/i.test(prompt)?'The result':/spoke|event|research|found out/i.test(prompt)?'Your research':/why|reason/i.test(prompt)?'Your reason':'Your detail';}
export function answerParts(q){
 const parts=[];let n=0;const add=(text,prompt,source,label)=>parts.push({id:'part-'+(++n),text,prompt,source,label,onlyYou:!text});
 if(!q.draft){for(const step of q.plan||[])add('',step,'Only you',gapLabel(step));return parts;}
 for(const chunk of String(q.draft.text||'').split(/(\[[^\]]+\])/g).filter(s=>s.trim())){
  if(/^\[/.test(chunk)){const prompt=chunk.slice(1,-1);add('',prompt,'Only you',gapLabel(prompt));continue;}
  for(const sentence of chunk.trim().split(/(?<=[.!?])\s+(?=[A-ZI“])/).filter(Boolean)){
   const suggested=/^I (want to|would like to|hope to|am drawn)/i.test(sentence),structure=/^(That taught|On (a|an|the) |That.s what|I would (like to build|bring))/i.test(sentence),research=q.theme==='whyFirm'&&!/\b(I|my)\b/i.test(sentence),source=suggested?'Suggested reason':structure?'Answer structure':research?'Firm research':q.draft.builtFromCv?'Your CV':'Your edits';
   add(sentence,'',source,suggested?'Your reason':structure?'Link to the role':research?'Why this firm':/studying|degree/i.test(sentence)?'Your studies':'Your experience');
  }
 }
 for(const prompt of q.draft.toAdd||[])add('',prompt,'Only you',gapLabel(prompt));return parts;
}
