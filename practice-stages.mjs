const GROUPS=[['cv','Your CV',['cv','application']],['tests','Tests',['tests','aptitude']],['video','Video interview',['interview','competency','firms']],['assessment','Assessment centre',['assessment','group','case','inbox','crib']],['learn','Learn',['library']]];
export function practiceStages(items,d={}){
 const byKey=new Map(items.map(i=>[i[0],i]));
 if(d.member)byKey.set('competency',['competency','Competency answers','','comm']);
 if(!byKey.has('cv'))byKey.set('cv',['cv','Your CV & assessment','Fix your evidence and preparation plan','sheet']);
 if(!byKey.has('application'))byKey.set('application',['application','Application help','Build an answer from your CV','sheet']);
 const task=d.prep?.next||{},hint=[task.href,task.title,...(d.actions||[]).filter(a=>a.tag==='Your next task').map(a=>a.href)].join(' ');
 const current=d.deep?.status!=='complete'?'cv':/tests|numerical|commercial|judgement/i.test(hint)?'tests':/group|assessment-centre|inbox|case-study|crib/i.test(hint)?'assessment':/interview/i.test(hint)?'video':/learn|concept/i.test(hint)?'learn':'cv';
 return GROUPS.map(([key,title,keys])=>({key,title,current:key===current,items:keys.map(k=>byKey.get(k)).filter(Boolean)})).filter(g=>g.items.length);
}
