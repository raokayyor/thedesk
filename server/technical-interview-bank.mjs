import {conceptQuestions,conceptsWithQuestions} from '../lib/concept-questions.mjs';
export function technicalInterviewBank(){
 const topics=conceptsWithQuestions().map(id=>{const block=conceptQuestions(id,{member:true});return {id,label:block.name,count:block.items.length};});
 const questions=topics.flatMap(topic=>{const block=conceptQuestions(topic.id,{member:true});return block.items.map(item=>({kind:'technical',conceptId:item.id,conceptKey:topic.id,conceptName:topic.label,q:item.q,conceptAnswer:item,provenance:block.provenance}));});
 return {source:'learning-hub',topics,questions,sessionSize:6};
}
