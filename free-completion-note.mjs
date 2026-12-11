export function freeCompletionNote(host,kind='question'){
 if(!host||host.querySelector('[data-free-completion]'))return;
 const p=document.createElement('p');p.dataset.freeCompletion='';p.className='muted';p.append(document.createTextNode('Members get this for every '+kind+'. '));const a=document.createElement('a');a.href='/signup.html?plan=member';a.textContent='Unlock · £89';p.append(a);host.append(p);
}
