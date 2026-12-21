import {applicationSet,markApplicationAnswer} from '../lib/member-applications.mjs';
import {readFile} from 'node:fs/promises';
export async function freeApplicationDemo({research=''}={}){
 const sample=JSON.parse(await readFile(new URL('../samples/amelia-report.json',import.meta.url),'utf8'));
 return {...freeApplication(sample.cv.text,{firm:'Barclays',route:'ibd',research}),demo:true};
}
export function freeApplication(cv,{firm,route='',research=''}={}){
 const model=applicationSet(cv,{firm,route}),q=model.questions.find(q=>q.theme==='whyFirm');
 const base=String(q?.draft?.text||'').replace(/\[[^\]]+\]/g,'').replace(/\s+/g,' ').trim();
 const answer=[base,research.trim()].filter(Boolean).join(' '),mark=markApplicationAnswer(answer,'whyFirm',{firm,cvText:cv});
 const own=(mark.checks||[]).find(c=>c.id==='own_research');
 return {firm:model.firm||firm,answer,base,research,score:mark.score??null,outOf:10,marksLeft:own?Math.max(0,own.max-own.got):0,more:Math.max(0,model.questions.length-1)};
}
