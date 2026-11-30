import{LINE_FAULTS}from'./cv-fault-framework.mjs';
export function interviewStoryPreview(evidence,flagged=[]){
 if(!evidence?.text)return {answer:'',why:null,weakPhrase:null};
 const source=evidence.text.replace(/^[-•*]\s*/,'').trim();let answer=/^(?:I|we|our)\b/i.test(source)?source:/^responsible for\b/i.test(source)?'I was '+source[0].toLowerCase()+source.slice(1):/^(?:selected|awarded|promoted) (?:for|to)\b/i.test(source)?'I was '+source[0].toLowerCase()+source.slice(1):'I '+source[0].toLowerCase()+source.slice(1);
 const words=answer.split(/\s+/);if(words.length>26)answer=words.slice(0,26).join(' ').replace(/[.,;]+$/,'')+'…';
 const fault=LINE_FAULTS.find(f=>f.test(source)),why=flagged.find(l=>l.text===source)?.why||fault?.why||null,weakPhrase=answer.match(/\b(?:responsible for|helped|did|shadowed|assisted|supported|worked on|observed|attended)\b/i)?.[0]||null;
 return {answer,why,weakPhrase};
}
