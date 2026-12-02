import bank from '../data/interview-accounting.json' with {type:'json'};
export function approvedAccountingQuestions(items=bank){
 return items.filter(q=>q.approved===true).map(({id,topic,question,answer,testing,commonMistake,level,divisions})=>({id,topic,question,answer,testing,commonMistake,level,divisions}));
}
