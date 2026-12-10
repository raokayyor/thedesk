const button=document.getElementById('checkPending'),status=document.getElementById('pendingStatus');
async function check(){button.disabled=true;try{const r=await fetch('/api/cv-review-status?id='+encodeURIComponent(new URLSearchParams(location.search).get('id')||''),{cache:'no-store'}),d=await r.json();if(!r.ok)throw Error(d.error);if(d.ready){location.replace(d.next);return;}status.textContent=d.message;}catch(e){status.textContent=e.message||'Please try again shortly.';}finally{button.disabled=false;}}
button.onclick=check;check();
