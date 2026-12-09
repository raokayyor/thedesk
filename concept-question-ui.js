const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function questionAnswerHtml(x,{practice=null,conceptId,freePreview=false}={}){
 if(x.locked)return '';
 const parts={
  answer:()=>'<h4>What to say</h4><p>'+esc(x.answer)+'</p>',
  why:()=>'<h4>Why it works</h4><p>'+esc(x.why)+'</p>',
  example:()=>'<h4>Worked example</h4><p class="question-worked-example">'+esc(x.example)+'</p>',
  testing:()=>'<p class="question-testing"><strong>What they’re testing:</strong> '+esc(x.testing)+'</p>',
  mistakes:()=>'<h4>Watch out</h4><ul class="question-mistakes question-watch-out">'+(x.mistakes||[]).map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul>',
  follow:()=>(x.follow||[]).map(f=>'<details class="question-follow"><summary>They might ask next: '+esc(f.q)+'</summary><p>'+esc(f.a)+'</p></details>').join('')
 };
 return (x.show||[]).map(k=>parts[k]?.()||'').join('')+'<div class="question-actions"><a href="/interview.html?concept='+encodeURIComponent(x.id)+(freePreview?'&amp;trial=1':'')+'">Say it out loud →</a>'+(practice?'<a href="/tests.html?term='+encodeURIComponent(conceptId)+'">Try the numbers →</a>':'')+'</div>';
}
export function conceptGradeHtml(d){return '<h2>'+esc(d.score)+'/'+esc(d.outOf)+'</h2><p class="concept-verdict">'+esc(d.verdict)+'</p>'+['fix','good','add'].flatMap(kind=>(d.feedback||[]).filter(f=>f.kind===kind).map(f=>'<div class="concept-feedback '+kind+'">'+(kind==='fix'&&f.said?'<blockquote>“'+esc(f.said)+'”</blockquote>':'')+(kind==='add'&&f.key?'<small>Key point</small>':'')+'<p>'+(kind==='good'?'✓ ':'')+esc(f.text)+'</p>'+(kind==='good'&&f.said?'<small>“'+esc(f.said)+'”</small>':'')+'</div>')).join('')+'<h3>Say it like this</h3><p>'+esc(d.model)+'</p><p class="question-trap"><strong>The trap:</strong> '+esc(d.trap)+'</p>'+(d.followUp?'<div class="follow-up-invitation"><h3>They might ask next:</h3><p>'+esc(d.followUp.q)+'</p><button id="tryFollowUp">Try it →</button></div>':'');}
