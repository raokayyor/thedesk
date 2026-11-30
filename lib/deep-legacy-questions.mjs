import {getEvidenceCatalog} from './full-cycle-contract.mjs';
export function legacyDeepQuestions(row){
 const cv=row.input.cvText,catalog=getEvidenceCatalog(cv),first=row.result?.cvPreview?.original;
 const usable=catalog.filter(x=>x.quote.split(/\s+/).length>=9&&!/@|https?:/.test(x.quote));
 const ranked=usable.map(x=>({quote:x.quote,rank:(x.quote===first?100:0)+(/^[\s•-]/.test(x.quote)?5:0)+(row.result?.priorities||[]).filter(p=>x.quote.includes(p.detail)).length*8})).sort((a,b)=>b.rank-a.rank);
 const weak=(row.result?.weakLines||[]).filter(w=>typeof w.original==='string'&&cv.includes(w.original));
 const lines=[...new Set([...weak.map(w=>w.original),first,...ranked.map(x=>x.quote)].filter(x=>typeof x==='string'&&cv.includes(x)))].slice(0,3);
 const qs=[];lines.forEach((source,i)=>{
  const issue=weak.find(w=>w.original===source)?.issue||row.result?.cvPreview?.issue||'Make your personal contribution and the result clearer.';
  const text=source+' '+issue;
  const analytical=/analys|compar|valuation|DCF|model|research|margin|dissertation|project|finding|conclusion/i.test(text);
  const people=/train|team|lead|society|captain|colleagues|volunteer|customer|barista/i.test(text);
  const labels=analytical?[
   ['action','What did you personally analyse, and how did you do it?','Name the information, tools or comparison you used. Explain one assumption or decision you made yourself.'],
   ['finding','What was your actual finding or conclusion?','What did you learn from the analysis? Explain the comparison or reasoning. Include figures only if you remember and can support them.'],
   ['outcome','How was your work used, and what happened next?','Who saw the output? What decision, feedback or next step followed? If you do not know, say so.']
  ]:people?[
   ['action','What were you personally trusted to do?','Separate your responsibilities from the team’s. Describe a specific shift, task or situation and the judgement you used.'],
   ['finding','Tell us about one challenge and what you did about it.','What made it difficult? What did you decide or change? A concrete example is more useful than a list of skills.'],
   ['outcome','What happened as a result, and what did you learn?','Describe an observable result or feedback. It need not be a financial figure. Do not claim an outcome you cannot verify.']
  ]:[
   ['action','What did you personally do, and how did you approach it?','Explain your own part, the method you used and one decision you made. Avoid describing only what the whole team did.'],
   ['finding','What did this work show, change or produce?','Give the actual finding, output or problem you solved. What would be missing if you had not done your part?'],
   ['outcome','Who used the work, or what happened next?','Describe feedback, a decision or a result you can support. If the later outcome is unknown, tell us that.']
  ];
  labels.push(analytical?
   ['decision','Which assumption or conclusion would you defend if a recruiter challenged it?','Explain why you chose that approach, one alternative you considered, and what would change your conclusion. If you did not make that decision, say who did.']:
   ['decision','What decision did you make yourself, rather than follow an instruction?','Describe your options, why you chose one, and the trade-off. Be clear about what your manager or teammates decided instead.']);
  labels.push(['verification','What could you honestly prove about this claim, and what would you do differently?','Explain how any figure or result was measured, who could confirm your contribution, and one limitation or lesson. If you cannot support a number, say so. Do not add a result just to make the CV sound stronger.']);
  for(const [key,label,hint]of labels)qs.push({id:`experience-${i}-${key}`,group:`CV line ${i+1}`,source,issue,label,hint});
 });
 qs.push({id:'motivation',group:'Your direction',source:row.input.profile?.targetFirm||row.input.profile?.targetSector||'Your target role',label:'Why this kind of work, and what in your experience convinced you?',hint:'Connect a specific experience to the work you want to do. If you named a firm, explain what you have learned about it; a generic reputation claim is not enough.'});return qs;
}
