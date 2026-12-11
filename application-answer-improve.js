import {improveApplicationAnswer} from './lib/improve-answer.mjs';
import {mountAnswerImprovement} from './member-answer-improve.js';
// The pinned engine has no aboutYou shape-off option. Keep this adapter to plain
// speech tidying and word counting, rather than adding a motivation/STAR shape.
export function applicationImprovement(answer,options){
 if(options.theme!=='aboutYou')return improveApplicationAnswer(answer,options);
 const improved=String(answer).replace(/\b(um+|uh+|er+|basically|literally|you know|kind of|sort of)\b[,]?\s*/gi,'').replace(/\bi\b/g,'I').replace(/[ \t]+/g,' ').trim();
 const words=(improved.replace(/\[[^\]]*\]/g,'').match(/\S+/g)||[]).length,wordLimit=options.wordLimit;
 return {improved,gaps:[],changes:improved===answer?[]:['Tidied the spoken bits'],cut:[],note:words+' words. Your introduction, in your own words. Check it before using it.',...(wordLimit?{limit:{words,wordLimit,over:Math.max(0,words-wordLimit),note:words>wordLimit?(words-wordLimit)+' words over the '+wordLimit+'-word limit.':words+' of '+wordLimit+' words.'}}:{})};
}
export function bindApplicationImprovements(root,questions,route){
 const stops=[];
 for(const box of root.querySelectorAll('[data-answer-input]')){
  const card=box.closest('[data-question-index]'),q=questions[Number(card.dataset.questionIndex)];
  const controls=document.createElement('div');controls.className='actions';controls.innerHTML='<button type="button" data-improve-application>Improve my answer</button><button type="button" data-undo-improvement hidden>Undo</button>';box.closest('label').after(controls);
  const panel=document.createElement('div');panel.className='application-improvement';controls.after(panel);let original=null,stop=()=>{};stops.push(()=>stop());
  controls.querySelector('[data-improve-application]').onclick=()=>{stop();original=box.value;stop=mountAnswerImprovement({root:panel,result:applicationImprovement(original,{theme:q.theme,route:route==='ibd'?'ib':route,wordLimit:q.wordLimit}),onUse:value=>{box.value=value;box.dispatchEvent(new Event('input',{bubbles:true}));stop();panel.replaceChildren();controls.querySelector('[data-undo-improvement]').hidden=false;box.focus();}});};
  controls.querySelector('[data-undo-improvement]').onclick=()=>{if(original===null)return;box.value=original;box.dispatchEvent(new Event('input',{bubbles:true}));controls.querySelector('[data-undo-improvement]').hidden=true;box.focus();};
 }
 return ()=>stops.forEach(stop=>stop());
}
