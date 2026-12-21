import {kayyorNoteMarkup} from './kayyor-note-ui.mjs';
export function numericalIntro(main){if(!main)return false;if(main.querySelector('#startTestSample'))return main.querySelector('input[name="testSection"]:checked')?.value==='numerical';return !!main.querySelector('#go')&&main.querySelector('[data-section][aria-pressed="true"]')?.dataset.section==='numerical'&&!main.querySelector('#conceptPicker')?.value;}
if(typeof document!=='undefined'){
 let note=null;const render=()=>{const main=document.querySelector('main'),existing=document.querySelector('[data-numerical-start-note]');if(!numericalIntro(main)){existing?.remove();return;}if(!note||existing)return;const slot=document.createElement('div');slot.dataset.numericalStartNote='';slot.innerHTML=kayyorNoteMarkup(note);main.querySelector('h1')?.after(slot);};
 fetch('/api/practitioner-insights?view=test-start',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(12000)}).then(r=>r.ok?r.json():null).then(d=>{note=d?.note;render();}).catch(()=>{});
 document.addEventListener('change',render);new MutationObserver(render).observe(document.body,{childList:true,subtree:true});render();
}
