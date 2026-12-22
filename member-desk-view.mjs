import {interviewParts} from './desk-parts.mjs';
import {safeCvText} from './cv-output-guard.mjs';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const DIAL_LINKS = {cv:'/desk-section.html?view=cv',numeracy:'/tests.html?section=numerical',commercial:'/tests.html?section=commercial',hirevue:'/interview.html?mode=member&format=hirevue',general:'/interview.html?mode=member&format=competency',interview:'/interview.html?mode=member&format=competency',technical:'/interview.html?mode=member&format=technical'};
const arrow = '<span aria-hidden="true">→</span>';
function dial(p,assessmentId='',verdict=null) {
  return `<a class="md-bar-row${p.weakest?' md-weakest':''}" href="${DIAL_LINKS[p.key]+(p.key==='general'&&assessmentId?'&id='+encodeURIComponent(assessmentId):'')}"><span class="md-bar-label"><strong>${esc(p.label)}</strong>${p.weakest?'<small>Weakest</small>':''}${p.key==='cv'&&verdict?'<em>'+esc(verdict.line)+'</em>':p.value==null?'<em>Not started</em>':''}</span><span class="md-bar-track${p.value==null?' md-bar-unstarted':''}" aria-label="${esc(p.label)}${p.value==null?' not started':' '+p.value+'/100'}"><span style="width:${p.value??0}%;background:${p.colour}"></span></span></a>`;
}
function scoreBreakdown(r,label) {
 const rows=(r.stage==='interview'?interviewParts(r.parts):r.parts).map(p=>`<tr><th scope="row">${esc(p.label)}</th><td>${p.value==null?'Not started':p.value+'/100'}</td><td>${Math.round(p.weight*100)}%</td><td>${Math.round((p.value??0)*p.weight*10)/10}</td></tr>`).join('');
 return `<dialog class="md-breakdown" id="md-score-breakdown" aria-labelledby="md-breakdown-title"><button type="button" class="md-close-breakdown" data-close-score aria-label="Close score breakdown">×</button><div class="md-breakdown-heading"><img src="/assets/kayyor-rao.jpg" alt="Kayyor Rao" width="48" height="48"><h2 id="md-breakdown-title">${esc(label)} breakdown</h2></div><p class="md-breakdown-human">We bring ${r.stage==='interview'?'your interview practice results':'your CV and test results'} together using our framework. This breakdown shows where to focus next.</p><p class="md-breakdown-total">${r.score}/100 <small>Target ${r.target}</small></p><div class="md-breakdown-table"><table><thead><tr><th>Part</th><th>Score</th><th>Weight</th><th>Points</th></tr></thead><tbody>${rows}</tbody></table></div><button type="button" class="md-breakdown-done" data-close-score>Back to My Desk</button></dialog>`;

}
function questionCard(q) { return q ? `<section class="md-question"><span class="md-eyebrow">Question of the day</span><h2>${esc(q.text)}</h2><p>Two minutes. Then see how a practitioner would answer.</p><a class="md-orange" href="${esc(q.href)}">Answer it ${arrow}</a></section>` : ''; }
function learning(m) {
  return `<p class="md-learning-intro">The markets, firm and interview knowledge that carries you through every stage.</p><section class="md-black md-read"><div class="md-brief-top"><span class="md-eyebrow">Read today</span><img src="/assets/kayyor-rao.jpg" alt="Kayyor Rao" width="40" height="40"></div><h2>Today's market briefing</h2><p>What moved, and what an interviewer might ask you about it.</p><a class="md-orange" href="/briefing.html">Read ${arrow}</a></section><div class="md-learning-grid">${[
    ['/learn.html','Concepts explained','Understand it, then say it out loud','Learning hub'],
    ['/insights.html','From the desk','Practitioner insights',m.insights+' notes'],
    ['/firm-interview-guides.html','Firm packs','Know the firm before you go','By firm'],
    ['/tests.html?section=commercial','Commercial check','10 quick questions','5 min'],
  ].map(([href,title,copy,meta])=>`<a class="md-learning-row" href="${href}"><span><strong>${title}</strong><small>${copy}</small></span><span class="md-row-meta">${esc(meta)} ${arrow}</span></a>`).join('')}</div>`;
}
function interviewHelpCard(large=false) {
  const tag=large?'h2':'h3';
  return '<section class="md-card md-help-card '+(large?'md-bank-card':'')+'"><img class="md-help-photo" src="/assets/kayyor-rao.jpg" alt="Kayyor Rao" width="42" height="42"><'+tag+'>Got an interview coming up?</'+tag+'><p>Practise your answers, or talk them through with a practitioner.</p><div class="md-help-actions"><a href="/interview.html?mode=member&amp;format=competency">Practise my interview '+arrow+'</a><a href="/one-to-one.html">Get 1:1 help '+arrow+'</a></div></section>';
}
function learningCard() {
  return '<a class="md-card md-bank-card" href="/learn.html"><svg class="md-book" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M12 5c-3-2-7-2-10-1v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1Zm0 0v15"/></svg><h2>Learning hub</h2><p>Understand financial concepts.</p><span class="md-text-link">Open the hub '+arrow+'</span></a>';
}
function applyingGuideCards(){return [['/firm-interview-guides.html','Firm guides','Know the firm before you apply.','Explore firm guides']].map(([href,title,copy,cta])=>'<a class="md-card md-bank-card" href="'+href+'"><h2>'+title+'</h2><p>'+copy+'</p><span class="md-text-link">'+cta+' '+arrow+'</span></a>').join('');}
function applyingSupportRow() { return '<div class="md-applying-row md-applying-guides">'+applyingGuideCards()+learningCard()+'</div>'; }
function cvActionCard(m,linesData=null) {
 const id=linesData?.assessmentId||m.assessmentId||'',context={page:'/my.html',cvId:id};
 const line=linesData?.focus?.find(l=>!l.locked&&typeof l.text==='string'&&/^[a-f0-9]{64}$/.test(l.lineHash));
 if(line){const text=safeCvText(line.text,'Check this line in your CV.',context),why=safeCvText(line.why||'Explain what you did and what changed.','Explain what you did and what changed.',context);return '<section class="md-card md-cv-card md-next-cv" data-cv-action-card><h3>Your CV</h3><span class="md-eyebrow">Next line to improve</span><blockquote>“'+esc(text)+'”</blockquote><p>'+esc(why)+'</p><div class="md-cv-actions"><a class="md-cv-primary" href="/deep-assessment.html?id='+encodeURIComponent(id)+'&amp;line='+encodeURIComponent(line.lineHash)+'">Improve this line '+arrow+'</a><a href="/your-lines.html?id='+encodeURIComponent(id)+'">See all your lines '+arrow+'</a></div></section>';}
 if(linesData)return '<section class="md-card md-cv-card md-next-cv" data-cv-action-card><h3>Your CV</h3><p>No priority lines left. Review your changes or download your updated CV.</p><div class="md-cv-actions"><a class="md-cv-primary" href="/desk-section.html?view=cv">Open your CV '+arrow+'</a><a href="/your-lines.html?id='+encodeURIComponent(id)+'">See all your lines '+arrow+'</a></div></section>';
 return '<a class="md-card md-cv-card" data-cv-action-card href="'+(m.dials.cv==null?'/assessment.html':'/your-lines.html')+'"><h3>Your CV</h3><p>'+(m.dials.cv==null?'Upload your CV to see what needs work.':'Work through your flagged lines using your own facts.')+'</p><span class="md-text-link">'+(m.dials.cv==null?'Check my CV':'Open your lines')+' '+arrow+'</span></a>';
}
function interviewCards({practiceOnly=false}={}) {
 const items=[['/interview.html?mode=member&format=hirevue','HireVue','Practise timed video questions.','Practise HireVue'],['/interview.html?mode=member&format=technical','Technical','Explain concepts and work through the numbers.','Practise technicals'],['/interview.html?mode=member&format=competency','General','Build and practise answers from your own experience.','Build my answers'],['/interview-questions.html','Interview question bank','Browse questions and understand a good answer.','Open question bank']];
 return '<div class="'+(practiceOnly?'md-interview-quick':'md-desktop-cards md-interview-cards')+'">'+(practiceOnly?items.slice(0,3):items).map(([href,title,text,cta])=>'<a class="md-card" href="'+esc(href)+'"><h3>'+title+'</h3><p>'+text+'</p><span class="md-text-link">'+cta+' '+arrow+'</span></a>').join('')+'</div>';
}
export function memberDeskMarkup(data, {tab, firstVisit=false, initials='', desktop=false, wide=false, cvLines=null} = {}) {
  const m=data.memberDesk; if(!m)return '<p role="status">Your desk is refreshing. <button data-member-desk-retry>Try again</button></p>';
  tab=['applying','interview','learning'].includes(tab)?tab:m.stage;
  const r=m[tab]||m.applying, interviews=tab==='interview';
  const readinessLabel=r.label;
  const rows=interviews?m.interviews:m.deadlines;
  const tracker='/tracker.html';
  const todayLine=!interviews&&r.today.key!=='numeracy'?`<div class="md-today"><strong>${esc(r.today.title)}</strong><a href="${DIAL_LINKS[r.today.key]}">${esc(r.today.cta)} ${arrow}</a></div>`:'';
  const interviewExtras=interviews?'<a class="md-card md-arrange-interview" href="/one-to-one.html"><svg class="md-book" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 15h8"/></svg><h3>Arrange a 1:1 interview</h3><span class="md-text-link">Choose a practitioner '+arrow+'</span></a>':'';
  const cards=interviews?interviewCards():`<div class="md-desktop-cards"><a class="md-card md-cv-card" href="/your-lines.html"><span class="md-eyebrow">Your CV</span><b class="md-cv-number">${m.dials.cv??'–'}</b><span class="md-progress" style="--value:${m.dials.cv??0}"></span><p>${m.lines} lines to sharpen</p><span class="md-text-link">Open your lines ${arrow}</span></a><a class="md-card md-application-card" href="/applications.html"><svg class="md-book" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5"/></svg><h3>Application answers</h3><p>Build firm-specific answers from your own experience.</p><span class="md-text-link">Work on an answer ${arrow}</span></a><a class="md-card md-tests-card" href="/tests.html"><svg class="md-book" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2M8 18h2M14 18h2"/></svg><h3>Test practice</h3><p><span class="md-test-desktop-copy">Practise numerical and commercial tests, then review the working.</span><span class="md-test-phone-copy">Numeracy and commercial testing.</span></p><span class="md-text-link">Practise tests ${arrow}</span></a></div>`;
  const bank='<a class="md-card md-bank-card" href="/interview-questions.html"><span class="md-eyebrow">Prepare your answers</span><h2>Interview question bank</h2><p>Browse the questions, understand a good answer, then say it out loud.</p><span class="md-text-link">Open question bank '+arrow+'</span></a>';
  const competencyCard='<a class="md-card md-competency-card" href="/competency-answers.html"><svg class="md-book" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M4 4h16v12H9l-5 4V4Z"/><path d="M8 8h8M8 12h5"/></svg><h3>Competency answers</h3><p>Build answers from your own experience.</p><span class="md-text-link">Build my answers '+arrow+'</span></a>';
  const screenerCard='<a class="md-card md-screener-card" href="/insights.html"><span class="md-practitioner-faces"><img src="/assets/kayyor-rao.jpg" alt="Kayyor Rao" width="36" height="36"><img src="/assets/people/peter-cheley.png" alt="Peter Cheley" width="36" height="36"><img src="/assets/people/darren-weston.jpg" alt="Darren Weston" width="36" height="36"><img src="/assets/people/michael-levy.jpg" alt="Michael Levy" width="36" height="36"><img src="/assets/people/vikram-ravi.jpg" alt="Vikram Ravi" width="36" height="36"><img src="/assets/people/chris-sharkey.jpg" alt="Chris Sharkey" width="36" height="36"></span><h3>What screeners really look for</h3><span class="md-text-link">Read our practitioners’ take '+arrow+'</span></a>';
  const phoneCards=cards.replace('</div>',competencyCard+screenerCard+'</div>');
  const supportRow=interviews?'':applyingSupportRow();
  const below=interviews?cards+interviewExtras:desktop?cards+supportRow+todayLine:phoneCards+todayLine+supportRow;
  const readiness=`<section class="md-readiness" aria-label="${esc(readinessLabel)}"><h1>${esc(readinessLabel)}</h1><button type="button" class="md-score-ring" data-score-breakdown aria-haspopup="dialog" aria-label="See ${esc(readinessLabel.toLowerCase())} score breakdown" style="--value:${r.score};--ring-ink:${r.colour}"><div><b>${r.score}</b><span>target ${r.target}</span></div></button><button class="md-breakdown-link" type="button" data-score-breakdown>See score breakdown</button><p class="md-score-gap">${interviews&&firstVisit?'<span class="md-stage-note">New stage, new score.</span>':''}${esc(r.ready?r.line:r.gap+' points to go')}</p><div class="md-bars">${(interviews?interviewParts(r.parts):r.parts).map(p=>dial(p,m.assessmentId,m.cvVerdict)).join('')}</div>${interviews?'<a class="md-hub-link" href="/interview-hub.html">Open Interview →</a>':''}</section>`;
  const trackerCard=`<section class="md-black"><div class="md-black-heading"><h2>${interviews?'Your interviews':'Deadlines'}</h2><a href="${tracker}" aria-label="Open application tracker">${arrow}</a></div>${rows.length?rows.map(a=>`<a class="md-application" href="${tracker}"><span><strong>${esc(a.firm)}</strong><small>${esc(wide?a.programme:interviews?a.stage:a.programme)}</small>${wide&&a.stage?`<small class="md-tracker-status">${esc(a.stage)}</small>`:''}</span><b class="${!interviews&&a.days<=7?'md-urgent':''}">${interviews?(a.date?esc(new Date(a.date).toLocaleDateString('en-GB',{day:'numeric',month:'short'})):'Waiting'):(a.days===0?'Today':a.days+' days')}</b></a>`).join(''):`<a class="md-empty" href="${tracker}">${interviews?'No interviews tracked yet':'No deadlines tracked yet'} · Add a firm ${arrow}</a>`}</section>`;
  const wideLearning=learningCard().replace('<span class="md-text-link">','<div class="md-concept-chips"><span>DCF</span><span>EV vs equity</span><span>Rates</span></div><span class="md-text-link">');
  const retainedTools=interviews?cards.replace(interviewHelpCard(),'').replace('</div>',bank+'</div>'):cards;
  const desktopCv=interviews?'':cvActionCard(m,cvLines);
  const desktopTests=interviews?'':(cards.match(/<a class="md-card md-tests-card"[\s\S]*?<\/a>/)?.[0]||'').replace('<h3>Test practice</h3>','<h3>Tests</h3>');
  const desktopApplication=interviews?'':(cards.match(/<a class="md-card md-application-card"[\s\S]*?<\/a>/)?.[0]||'').replace('<h3>Application answers</h3>','<h3>Application help</h3>');
  const interviewResources='<div class="md-wide-actions md-interview-resources">'+[
 ['/interview-questions.html','Interview question bank','Browse questions and understand a good answer.','Open question bank'],
 ['/firm-interview-guides.html','Firm guides','Know the firm and prepare for its interviews.','Open firm guides'],
 ['/one-to-one.html','Arrange a 1:1 interview','Practise your interview with a practitioner.','Choose a practitioner']
 ].map(([href,title,text,cta])=>'<a class="md-card" href="'+href+'"><h3>'+title+'</h3><p>'+text+'</p><span class="md-text-link">'+cta+' '+arrow+'</span></a>').join('')+'</div>';
  const wideContent=interviews?'<div class="md-wide-top md-interview-top">'+readiness+'<div class="md-wide-tracker">'+trackerCard+interviewCards({practiceOnly:true})+'</div></div>'+interviewResources:'<div class="md-wide-top">'+readiness+'<div class="md-wide-tracker">'+trackerCard+desktopCv+screenerCard+'</div></div><div class="md-wide-actions">'+desktopTests+desktopApplication+competencyCard+'</div><div class="md-wide-bottom md-applying-guides">'+applyingGuideCards()+wideLearning+'</div>';
  const content=tab==='learning'?learning(m):(wide?wideContent:readiness+trackerCard+below)+scoreBreakdown(r,readinessLabel);
  return `<div class="md-page"><div class="md-tabs" role="tablist" aria-label="Your preparation stage">${[['applying','Apply'],['interview','Interview'],['learning','Learn']].map(([key,label])=>`<button type="button" role="tab" id="md-tab-${key}" aria-controls="md-panel" aria-selected="${tab===key}" tabindex="${tab===key?0:-1}" data-desk-tab="${key}">${label}</button>`).join('')}</div><div id="md-panel" role="tabpanel" aria-labelledby="md-tab-${tab}">${content}</div></div>`;
}
export function mountMemberDesk(root, data, {firstName=''} = {}) {
  let tab=data.memberDesk?.stage||'applying',cvLines=null,cvRequest=null,disposed=false;
  const desktopMedia=matchMedia('(min-width:768px)');
  const wideMedia=matchMedia('(min-width:1024px)');
  const initials=firstName?firstName.slice(0,1).toUpperCase():'';
  const seenKey='desk-interview-stage-seen:'+data.sessionKey;
  let seen=false;try{seen=!!localStorage.getItem(seenKey);}catch{}
  function draw(focusTab=false){
    const firstVisit=data.memberDesk?.stage==='interview'&&tab==='interview'&&!seen;
    root.innerHTML=memberDeskMarkup(data,{tab,firstVisit,initials,desktop:desktopMedia.matches,wide:wideMedia.matches,cvLines});
    if(firstVisit){try{localStorage.setItem(seenKey,'1');}catch{}seen=true;}
    if(focusTab)root.querySelector('[aria-selected="true"]')?.focus();
    loadCvAction();
  }
  function loadCvAction(){
   const id=data.memberDesk?.assessmentId;if(disposed||cvLines||cvRequest||!wideMedia.matches||tab!=='applying'||!id||data.memberDesk?.dials.cv==null)return;
   cvRequest=fetch('/api/your-lines?id='+encodeURIComponent(id),{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(8000)}).then(async response=>{if(!response.ok)return;const result=await response.json();if(disposed||result.member!==true||result.assessmentId!==id||!Array.isArray(result.focus))return;cvLines=result;const card=root.querySelector('[data-cv-action-card]');if(card&&tab==='applying'&&wideMedia.matches)card.outerHTML=cvActionCard(data.memberDesk,cvLines);}).catch(()=>{});
  }
  root.addEventListener('click',onClick);
  root.addEventListener('keydown',onKey);
  function onClick(e){if(e.target.closest('[data-score-breakdown]'))root.querySelector('#md-score-breakdown')?.showModal();if(e.target.closest('[data-close-score]'))root.querySelector('#md-score-breakdown')?.close();const button=e.target.closest('[data-desk-tab]');if(button){tab=button.dataset.deskTab;draw(true);}if(e.target.closest('[data-member-desk-retry]'))location.reload();}
  function onKey(e){if(!e.target.matches('[data-desk-tab]')||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const tabs=['applying','interview','learning'];tab=e.key==='Home'?tabs[0]:e.key==='End'?tabs[2]:tabs[(tabs.indexOf(tab)+(e.key==='ArrowRight'?1:2))%3];draw(true);}
  const onResize=()=>draw();desktopMedia.addEventListener('change',onResize);wideMedia.addEventListener('change',onResize);
  draw(); return ()=>{disposed=true;desktopMedia.removeEventListener('change',onResize);wideMedia.removeEventListener('change',onResize);root.removeEventListener('click',onClick);root.removeEventListener('keydown',onKey);};
}
