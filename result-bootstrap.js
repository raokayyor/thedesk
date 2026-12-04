// Catch module-load failures as well as API failures: never leave a permanent spinner.
import('/result-free.js?v=20261204-modules').catch(()=>{
 const status=document.getElementById('resultStatus');if(!status)return;
 status.textContent='Your saved result could not open. Please reload to try again.';
 const retry=document.createElement('button');retry.type='button';retry.className='ink';retry.textContent='Reload my result →';retry.onclick=()=>location.reload();status.append(document.createElement('br'),retry);
});
