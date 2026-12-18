import {competencySet} from '../lib/competency-set.mjs';
import {buildCompetencyAnswer} from '../lib/competency-answer.mjs';

export function competencyAnswers(cv,route='',states=[]) {
 const set=competencySet(cv,route),saved=new Map(states.map(s=>[s.competency,s]));
 const items=set.items.map(base=>{
  const state=saved.get(base.id);if(!state)return base;
  let item={...base};
  if(state.useLine&&[base.line,...(base.otherLines||[])].includes(state.useLine)){
   const built=buildCompetencyAnswer(cv,route,{competency:base.id,useLine:state.useLine});
   if(!built.unavailable)item={...item,line:built.proofLine,answer:built.answer,complete:built.complete,gap:built.parts?.gap,otherLines:[base.line,...(base.otherLines||[])].filter(l=>l&&l!==built.proofLine)};
  }
  if(state.story){
   const own=state.story.replace(/^I\s+/i,'');
   const built=buildCompetencyAnswer('WORK EXPERIENCE\n- '+own,route,{competency:base.id,useLine:own});
   item={...item,line:null,ownExample:true,answer:built.unavailable?state.story:built.answer,complete:!built.unavailable&&built.complete,gap:built.parts?.gap||'What happened as a result?'};
  }
  if(state.detail&&item.answer){
   const hasGap=/\[[^\]]+\]/.test(item.answer);
   item.answer=hasGap?item.answer.replace(/\[[^\]]+\]/,()=>state.detail):item.answer+' '+state.detail;
   item.complete=!/\[[^\]]+\]/.test(item.answer);item.gap=item.complete?null:item.gap;
  }
  if(state.editedAnswer){item.answer=state.editedAnswer;item.complete=!/\[[^\]]+\]/.test(item.answer);item.gap=item.complete?null:item.answer.match(/\[([^\]]+)\]/)?.[1]||item.gap;}
  return item;
 });
 items.sort((a,b)=>Number(!!a.complete)-Number(!!b.complete));
 return {items,ready:items.filter(i=>i.answer&&i.complete).length,total:6};
}

export function competencyChange(cv,route,states,input) {
 const current=competencyAnswers(cv,route,states).items.find(i=>i.id===input.competency);
 if(!current)throw Error('Choose one of the six competencies.');
 const old=states.find(s=>s.competency===current.id)||{},next={...old,competency:current.id};
 const short=v=>typeof v==='string'?v.trim().replace(/\s+/g,' '):'';
 if(input.action==='line'){
  if(![current.line,...(current.otherLines||[])].includes(input.useLine))throw Error('Choose a line from your CV.');
  next.useLine=input.useLine;delete next.detail;delete next.story;delete next.editedAnswer;
 }else if(input.action==='edit'){const text=short(input.text);if(!text||text.length>12000)throw Error('Use your own answer, up to 12,000 characters.');next.editedAnswer=text;
 }else if(input.action==='gap'||input.action==='story'){
  const text=short(input.text);if(!text||text.length>2000)throw Error('Use your own words, up to 2,000 characters.');
  if(input.action==='story'){next.story=text;delete next.detail;delete next.useLine;delete next.editedAnswer;}else next.detail=text;
 }else throw Error('Choose an answer action.');
 return next;
}
