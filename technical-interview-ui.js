const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function technicalPicker(bank,topic='all'){return '<label for="technicalTopic">Practise a concept</label><select id="technicalTopic"><option value="all" '+(topic==='all'?'selected':'')+'>Mixed core concepts</option>'+(bank.topics||[]).map(t=>'<option value="'+esc(t.id)+'" '+(t.id===topic?'selected':'')+'>'+esc(t.label)+' · '+t.count+' questions</option>').join('')+'</select><p class="muted">'+bank.questions.length+' questions from Learn · up to 6 per session · marked out of 5</p>';}
export function selectTechnicalQuestions(bank,topic='all',previous=[],random=Math.random){
 const pool=bank.questions.filter(q=>topic==='all'||q.conceptKey===topic);const old=new Set(previous),fresh=pool.filter(q=>!old.has(q.conceptId)),repeat=pool.filter(q=>old.has(q.conceptId));
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const ranked=[...shuffle(fresh),...shuffle(repeat)],picked=[],seen=new Set();
 for(const q of ranked)if(!seen.has(q.conceptKey)&&picked.length<6){picked.push(q);seen.add(q.conceptKey)}
 for(const q of ranked)if(picked.length<6&&!picked.includes(q))picked.push(q);
 if(picked.length>1&&picked.every((q,i)=>q.conceptId===previous[i]))picked.push(picked.shift());
 return picked.map((q,i)=>({...q,question:q.q,label:(i+1)+'. '+q.conceptName,answerSeconds:120}));
}
export function technicalConceptHelp(q,{real=false,after=false}={}){
 if(!q.conceptAnswer||real&&!after)return'';const a=q.conceptAnswer;
 return (after?'<details><summary>Understand the concept ▾</summary>':'')+'<section class="technical-guide"><p class="kicker">'+esc(q.conceptName)+'</p><h2>Understand the concept</h2><p>'+esc(a.explain)+'</p><details><summary>Worked example ▾</summary><p>'+esc(a.example)+'</p></details><details><summary>A way to answer it ▾</summary><h3>Short version</h3><p>'+esc(a.short)+'</p><h3>Full answer</h3><p>'+esc(a.say)+'</p><p class="question-trap"><strong>The trap:</strong> '+esc(a.trap)+'</p></details><a href="/learn.html#concept-'+esc(q.conceptKey)+'" target="_blank" rel="noopener">Watch and learn this concept →</a><p class="muted">Written by The Desk team · not yet reviewed by a practitioner</p></section>'+(after?'</details>':'');
}
