import {hubMarkup} from './preparation-hubs.mjs';
const root=document.getElementById('preparationHub'),page=location.pathname.includes('format-check')?'format':location.pathname.includes('interview-hub')?'interview':'apply';
async function load(){
 try{root.setAttribute('aria-busy','true');const response=await fetch('/api/preparation-hubs'+(new URLSearchParams(location.search).get('explore')==='1'?'?explore=1':''),{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error();const model=await response.json();root.innerHTML=hubMarkup(model,page);window.DeskMode?.update(model);}
 catch{root.innerHTML='<h1>'+({apply:'Apply',interview:'Interview',format:'Format check'}[page])+'</h1><p role="status">Your saved checks could not load.</p><button type="button" id="hubRetry">Try again →</button>';root.querySelector('#hubRetry').onclick=load;}
 finally{root.setAttribute('aria-busy','false');}
}
load();
window.addEventListener('pageshow',event=>{if(event.persisted)load();});
