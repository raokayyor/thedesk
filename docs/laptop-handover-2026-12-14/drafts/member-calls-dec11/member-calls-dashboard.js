let loading=false,data,member=false;
async function render(){if(!member||document.querySelector('#memberCallsCard'))return;if(loading)return;loading=true;try{if(!data){const r=await fetch('/api/member-calls',{cache:'no-store'});if(!r.ok)return;data=await r.json();}if(!data.member)return;
 const host=document.querySelector('.dashboard-workspace');if(!host)return;
 const card=document.createElement('section');card.id='memberCallsCard';card.className='card member-call-dashboard';card.innerHTML='<div class="k">1:1 · Member</div><h2>Talk it through with a practitioner</h2><p>Desk review · 30 min · £99</p><p>30 minutes with Kayyor or a practitioner he picks for you, going through your score, fixes and plan.</p><p>1:1 session · 60 min · £199</p><p>Mock interview, superday prep or CV rework.</p><a href="/member-calls.html" class="btn">See call options →</a>';
 const plan=document.querySelector('#weeklyPlan, .dashboard-weekly-plan, [data-weekly-plan]');if(plan)plan.after(card);else host.prepend(card);
 for(const b of data.bookings||[]){if(!b.next_steps)continue;const section=document.createElement('section');section.className='card';const h=document.createElement('h2');h.textContent='Your next steps';section.append(h);const ul=document.createElement('ul');for(const text of b.next_steps){const li=document.createElement('li');li.textContent=text;ul.append(li);}section.append(ul);card.after(section);}
 }finally{loading=false;}}
document.addEventListener('desk:render',e=>{member=e.detail?.member===true;if(!member){data=null;return;}render().catch(()=>{});});
