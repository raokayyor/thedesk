import {safeCvText} from './cv-output-guard.mjs';
import {routeAnswerMarkup} from './route-answer-story.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function changedLineMarkup(original,line){
 const old=String(original).toLowerCase().match(/[\p{L}\p{N}’'-]+/gu)||[],parts=String(line).split(/(\[[^\]]+\]|[\p{L}\p{N}’'-]+)/gu),words=parts.filter(p=>/^[\p{L}\p{N}’'-]+$/u.test(p));
 const dp=Array.from({length:old.length+1},()=>new Uint16Array(words.length+1));
 for(let i=old.length-1;i>=0;i--)for(let j=words.length-1;j>=0;j--)dp[i][j]=old[i]===words[j].toLowerCase()?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
 const same=new Set();let i=0,j=0;while(i<old.length&&j<words.length){if(old[i]===words[j].toLowerCase()){same.add(j++);i++;}else if(dp[i+1][j]>=dp[i][j+1])i++;else j++;}
 let index=0;return parts.map(p=>/^\[/.test(p)?'<span class="first-fix-gap">'+esc(p)+'</span>':/^[\p{L}\p{N}’'-]+$/u.test(p)?(same.has(index++)?esc(p):'<mark>'+esc(p)+'</mark>'):esc(p)).join('');
}
export function firstFixMarkup(){return '<section class="free-first-fix" aria-label="Your free first fix"><p role="status">Loading your free first fix…</p></section>';}
const api=async(id,body)=>{
 const r=await fetch('/api/free-first-fix'+(body?'':'?id='+encodeURIComponent(id)),body?{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({assessmentId:id,...body})}:{credentials:'same-origin'});
 const d=await r.json();if(!r.ok)throw Error(d.error||'Your fix could not save. Please retry.');return d;
};
function confirmedEvidence(root,entry,line){
 const checked=safeCvText(line,'');if(!checked)return;
 if(entry.application?.parts?.proof){const a=entry.application,old=a.parts.proof;entry.application={...a,answer:a.answer.replace(old,checked),parts:{...a.parts,proof:checked}};const box=root.querySelector('[data-firm-answer]');if(box)box.innerHTML=routeAnswerMarkup(entry.application);root.dispatchEvent(new Event('confirmed-line-updated'));}
 const card=root.querySelector('.interview-card');if(card){let example=card.querySelector('.confirmed-interview-example');if(!example){example=document.createElement('section');example.className='confirmed-interview-example';card.querySelector('h3')?.after(example);}example.innerHTML='<b>Your confirmed example</b><p>'+esc(checked)+'</p><small>Practise explaining your action and result in your own words.</small>';}
}
export async function mountFirstFix(root,entry,id){
 const host=root.querySelector('.free-first-fix');if(!host)return;
 const groups=root.querySelector('.lines-groups');if(groups){const details=document.createElement('details');details.className='first-fix-roles';details.innerHTML='<summary>'+esc(entry.lineCount)+' lines across your CV</summary>';groups.before(details);details.append(groups);}
 let state,answers={},preview;
 const status=message=>{let p=host.querySelector('[role=status]');if(p)p.textContent=message;};
 const done=confirmed=>{
  const line=safeCvText(confirmed.line,'');
  const source=root.querySelector('.lines-opened'),note=root.querySelector('.lines-note'),tag=root.querySelector('.lines-teaser-top>b');if(source)source.textContent=confirmed.original;if(note)note.textContent='Your confirmed wording is saved and used in your answers.';if(tag)tag.textContent='YOUR FREE FIRST FIX · CONFIRMED';
  host.innerHTML='<h5>✓ Your confirmed line</h5><p class="first-fix-new">'+changedLineMarkup(confirmed.original,line)+'</p><p class="first-fix-payoff">One line fixed. '+esc(state.remaining)+' to go.</p><a class="first-fix-membership" href="'+esc('/signup.html?'+new URLSearchParams({plan:'member',from:'first-fix',assessmentId:id,return:'/result-final-design.html?id='+id+'#proof'}))+'">Finish your CV, build your '+esc(entry.firms?.[0]||'chosen firm')+' answers and practise defending them · £89 for the year · no auto-renewal →</a>';
  confirmedEvidence(root,entry,line);
 };
 const form=()=>{
  host.innerHTML='<form class="first-fix-form"><h5>'+(state.mode==='fix'?'Fix this line, free':'Sharpen this line, free')+'</h5>'+state.questions.map(q=>'<label>'+esc(q.ask)+'<textarea name="'+esc(q.key)+'" maxlength="1200" rows="2" placeholder="'+esc(q.hint||'')+'">'+esc(answers[q.key]||'')+'</textarea></label>').join('')+'<button type="submit">Show my stronger line →</button><p role="status" aria-live="polite"></p></form>';
  host.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const button=host.querySelector('button');answers=Object.fromEntries(new FormData(ev.currentTarget));button.disabled=true;status('Building from your answers…');try{preview=await api(id,{action:'preview',answers,revision:state.revision});review();}catch(e){status(e.message);button.disabled=false;}};
 };
 const review=()=>{
  const line=safeCvText(preview.line,'');if(!line){form();status('Check your answers before rebuilding this line.');return;}
  host.innerHTML='<div class="first-fix-review"><h5>Before</h5><p class="first-fix-before">'+esc(state.original)+'</p><h5>Your stronger line</h5><p class="first-fix-new">'+changedLineMarkup(state.original,line)+'</p>'+(preview.hasGaps?'<p class="first-fix-gap-note">Amber gaps need your facts. Edit your answers to fill them.</p>':'')+'<p class="first-fix-accuracy">Is this accurate?</p><div class="first-fix-actions"><button type="button" data-confirm '+(preview.hasGaps?'disabled':'')+'>Yes, use it</button><button type="button" data-edit>Edit</button></div><p role="status" aria-live="polite"></p></div>';
  host.querySelector('[data-edit]').onclick=form;
  host.querySelector('[data-confirm]').onclick=async()=>{const button=host.querySelector('[data-confirm]');button.disabled=true;status('Saving your confirmed line…');try{const d=await api(id,{action:'confirm',answers,revision:state.revision});done(d.confirmed);}catch(e){status(e.message);button.disabled=false;}};
 };
 const load=async()=>{try{state=await api(id);if(state.confirmed)return done(state.confirmed);if(!state.original){host.innerHTML='<p>No weak line was flagged. Keep your existing evidence.</p>';return;}form();}catch(e){host.innerHTML='<p role="status">'+esc(e.message)+'</p><button type="button">Retry free fix</button>';host.querySelector('button').onclick=load;}};
 await load();
}
export function mountUniversityConfirmation(root,entry,id){
 const form=root.querySelector('.university-confirm');if(!form)return;
 form.onsubmit=async ev=>{ev.preventDefault();const button=form.querySelector('button'),status=form.querySelector('[role=status]');button.disabled=true;try{const d=await api(id,{action:'university',university:new FormData(form).get('university')});entry.university=d.university;const identity=root.querySelector('.result-identity');if(identity)identity.textContent=[entry.fullName,d.university].filter(Boolean).join(' · ');const advice=root.querySelector('.home-truths-story');if(advice){for(const el of advice.querySelectorAll('p'))if(/Confirm your university above/.test(el.textContent))el.textContent='University confirmed: '+d.university+'. Your experience and answers still need clear evidence.';}form.innerHTML='<p role="status">✓ '+esc(d.university)+' confirmed</p>';}catch(e){status.textContent=e.message;button.disabled=false;}};
}
