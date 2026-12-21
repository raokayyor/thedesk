export function showCvExample(session, accountStatus){
 return accountStatus===401&&session?.signedIn===false&&!session.hasOwnAssessment&&!session.report;
}
if(typeof document!=='undefined'){
 let generation=0,first=true;
 const hide=()=>document.documentElement.classList.remove('home-cv-example');
 async function refresh(){
  const current=++generation;hide();
  try{
   const identity=first?window.DeskSession:fetch('/api/desk-home',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)}).then(r=>r.ok?r.json():null);first=false;
   const [session,response]=await Promise.all([identity,fetch('/api/membership',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)})]);
   if(current===generation&&showCvExample(session,response.status))document.documentElement.classList.add('home-cv-example');
  }catch{}
 }
 window.addEventListener('focus',refresh);
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh();});
 window.addEventListener('pagehide',()=>{++generation;hide();});
 document.addEventListener('desk:session',e=>{if(e.detail?.signedIn){++generation;hide();}});
 refresh();
}
