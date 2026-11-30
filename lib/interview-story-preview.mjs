import{LINE_FAULTS}from'./cv-fault-framework.mjs';
// A deliberately weak, hypothetical practice answer, not the student's response.
export function interviewStoryPreview(evidence){
 if(!evidence?.text)return {answer:'',why:null,weakPhrase:null,generic:true};
 const source=evidence.text.replace(/^[-•*]\s*/,'').trim(),employer=String(evidence.label||'').split(' · ').slice(1).join(' · ').trim();
 const tasks=[[/bookkeeping/i,'bookkeeping'],[/\bpitch\b/i,'the pitch'],[/client meetings/i,'client meetings'],[/data entry/i,'data entry'],[/revenue transactions|transactions/i,'transaction checks'],[/\bbudget\b/i,'the budget'],[/\bresearch|researched/i,'research'],[/\breports?\b/i,'reports'],[/\bstock\b/i,'stock'],[/Instagram/i,'the Instagram account'],[/\bExcel\b/i,'Excel work']];
 const task=tasks.find(([pattern])=>pattern.test(source))?.[1]||'the work in this role';
 const answer=(employer?'At '+employer+', ':'')+'I helped the team with '+task+' and learned a lot about how the business works.';
 const why=LINE_FAULTS.find(f=>f.test('Helped the team with '+task))?.why||null;
 return {answer,why,weakPhrase:'helped',generic:true};
}
