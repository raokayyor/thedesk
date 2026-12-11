import {improveAnswer} from './lib/improve-answer.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function improvementMarkup(result,{speak=true}={}){
 return '<section class="answer-improvement"><h2>Your answer, improved</h2><p class="muted">Your words, with gaps for the details only you can add. Tap a bracket to fill it.</p><div class="improved-editor" role="textbox" aria-label="Your answer, improved" aria-multiline="true" contenteditable="true">'+esc(result.improved).replace(/\[([^\]]+)\]/g,'<mark tabindex="0" data-answer-gap>[$1]</mark>')+'</div><button class="quiet" data-improve-dictate>Dictate into my answer</button><p role="status" data-improve-status></p>'+(result.changes.length?'<h3>What changed</h3><ul>'+result.changes.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+(result.cut.length?'<details><summary>What we cut</summary><ul>'+result.cut.map(t=>'<li><s>'+esc(t)+'</s></li>').join('')+'</ul></details>':'')+'<p class="muted">'+esc(result.note)+'</p>'+(result.limit?'<p class="improve-limit '+(result.limit.over?'over':'')+'">'+esc(result.limit.note)+'</p>':'')+'<div class="actions"><button class="primary" data-improve-use>Use this as my answer</button>'+(speak?'<button data-improve-speak>Say it out loud · 90s</button>':'')+'</div></section>';
}
export function mountAnswerImprovement({root,answer,competency,route,onUse,onSpeak,result=improveAnswer(answer,competency,{route})}){
 root.innerHTML=improvementMarkup(result,{speak:!!onSpeak});
 const editor=root.querySelector('.improved-editor'),status=root.querySelector('[data-improve-status]'),button=root.querySelector('[data-improve-dictate]');
 let range=null,stream=null,capture=null,closed=false;
 const remember=()=>{const selection=window.getSelection();if(selection.rangeCount&&editor.contains(selection.anchorNode))range=selection.getRangeAt(0).cloneRange();};
 function selectGap(gap){editor.focus();range=document.createRange();range.selectNode(gap);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);}
 editor.addEventListener('click',e=>{const gap=e.target.closest('[data-answer-gap]');if(gap)selectGap(gap);else remember();});
 editor.addEventListener('keydown',e=>{if(e.target.matches('[data-answer-gap]')&&['Enter',' '].includes(e.key)){e.preventDefault();selectGap(e.target);}});
 editor.addEventListener('keyup',remember);editor.addEventListener('input',remember);
 const text=()=>editor.innerText.trim();
 function stop(){capture?.stop();capture=null;stream?.getTracks().forEach(t=>t.stop());stream=null;button.textContent='Dictate into my answer';}
 button.onmousedown=e=>{e.preventDefault();remember();};
 button.onclick=async()=>{
  if(capture){stop();return;}remember();status.textContent='Opening microphone…';
  try{stream=await navigator.mediaDevices.getUserMedia({audio:true});if(closed){stop();return;}if(!window.DeskTeaserTranscript)throw Error('Dictation is unavailable. Type into your answer instead.');
   let inserted=null;const target=range?.cloneRange()||document.createRange();if(!range){target.selectNodeContents(editor);target.collapse(false);}
   capture=window.DeskTeaserTranscript.start(stream,words=>{if(closed||!words)return;if(!inserted){target.deleteContents();inserted=document.createTextNode(words);target.insertNode(inserted);}else inserted.textContent=words;range=document.createRange();range.setStartAfter(inserted);range.collapse(true);},message=>{status.textContent=message;});
   button.textContent='Stop dictation';status.textContent='Listening…';
  }catch(e){stop();status.textContent=e.message||'Allow your microphone, or type into your answer.';}
 };
 root.querySelector('[data-improve-use]').onclick=()=>{const value=text();stop();onUse(value);};
 root.querySelector('[data-improve-speak]')?.addEventListener('click',()=>{const value=text();stop();onSpeak(value);});
 return ()=>{closed=true;stop();};
}
