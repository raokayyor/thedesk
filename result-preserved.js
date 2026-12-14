import {safeCvText} from './cv-output-guard.mjs';
import {strengthsMarkup,toneLinesMarkup,nextStepsMarkup,targetMarkup,beyondMarkup,lastPointsMarkup} from './result-band-ui.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),text=s=>esc(safeCvText(s,'Check the details in your CV.'));
export function profileWarningsMarkup(warnings=[]){return warnings.length?'<aside class="result-profile-warnings" data-preserved="profile-warnings"><h2>Check this first</h2>'+warnings.map(w=>'<p>'+text(w.message||w)+'</p>').join('')+'</aside>':'';}
export function deskReadMarkup(read={}){const gaps=read.gaps||[],r=read.route;return '<section class="result-desk-read" data-preserved="desk-read"><h2>The Desk’s read</h2>'+(gaps.length?'<h3>What needs attention</h3><ul>'+gaps.map(g=>'<li>'+text(g)+'</li>').join('')+'</ul>':'<p>No further gaps are flagged in this review.</p>')+(r?'<details><summary>Your route and alternatives</summary>'+(r.isRouteRealistic?'<h3>Is this route realistic?</h3><p>'+text(r.isRouteRealistic)+'</p>':'')+(r.routeGap?'<p>'+text(r.routeGap)+'</p>':'')+(r.whatWouldMakeItCredible?'<p>'+text(r.whatWouldMakeItCredible)+'</p>':'')+(r.steppingStoneRoute?'<h3>If this cycle does not work out</h3><p>'+text(r.steppingStoneRoute)+'</p>':'')+'</details>':'')+'</section>';}
export function targetFirmsMarkup(firms=[]){return '<section class="result-target-firms" data-preserved="target-firms"><h2>Target firms</h2>'+(firms.length?'<ul>'+firms.map(f=>'<li><b>'+text(f)+'</b> · <a href="/firm-interview-guides.html?firm='+encodeURIComponent(f)+'">Firm pack →</a></li>').join('')+'</ul>':'<p>Choose your target firms in the tracker.</p>')+'<a href="/tracker.html">Your deadlines →</a><div data-result-deadlines></div></section>';}
export function singleReportOpening(e){const t=e.tone;return '<section class="result-report-score" data-preserved="score"><h1>'+text(t?.headline||e.verdict)+'</h1><p>'+text(t?.sub||'')+'</p><div class="member-score-number">'+esc(t?.score??e.score)+'<small>/100</small></div>'+(t?targetMarkup(t)+'<details><summary>Score breakdown</summary><div class="result-parts-list">'+t.parts.map(p=>'<p>'+esc(p.label||({academics:'Academics',experience:'Experience',lines:'Lines',competencies:'Competencies',ats:'ATS',tests:'Tests',complete:'Completeness'})[p.part]||p.part)+': '+esc(p.score)+'/'+esc(p.max)+'</p>').join('')+'</div></details>'+(t.sharpen?lastPointsMarkup(t):''):'')+'</section>'+profileWarningsMarkup(e.restored?.profileWarnings)+(t?strengthsMarkup(t)+toneLinesMarkup(t)+nextStepsMarkup(t):'')+deskReadMarkup(e.restored?.deskRead)+targetFirmsMarkup(e.firms);}
export function fullResultHref(id){return '/result-final-design.html?'+new URLSearchParams({id,view:'report'});}
export function prepareThreeScreens(root,e,id){
 const warnings=profileWarningsMarkup(e.restored?.profileWarnings);if(warnings)root.querySelector('#reveal .score').insertAdjacentHTML('beforebegin',warnings);
 for(const [selector,label]of [['#reveal','Your score'],['#score_2','Score breakdown'],['#proof .story-header','Your result'],['#ask .final-story-controls','Your next step']])root.querySelector(selector)?.insertAdjacentHTML('afterbegin','<p class="result-page-count" data-result-page>'+label+'</p>');
 root.querySelectorAll('#score_2 .cv-strengths,#score_2 .cv-last-points,#score_2 .cv-beyond,#score_2 .cv-tone-lines,#score_2 .cv-next-three').forEach(n=>n.remove());
 const href=fullResultHref(id);for(const parent of [root.querySelector('#score_2 .score-page-buttons'),root.querySelector('#ask .final-purchase')])parent.insertAdjacentHTML('beforebegin','<p class="result-report-link"><a href="'+esc(href)+'">See full report →</a></p>');

 const next=root.querySelector('[data-score-start]');next.textContent='Continue →';next.href='#proof';
}
export function prepareSingleReport(root,e,id){
 const proof=root.querySelector('#proof'),rail=proof.querySelector('.rail'),ask=root.querySelector('#ask'),truth=root.querySelector('.home-truths-story');
 const opening=document.createElement('div');opening.className='result-report-opening';opening.innerHTML='<p><a href="/result-final-design.html?id='+encodeURIComponent(id)+'">← Back to your result</a></p>'+singleReportOpening(e);
 const lines=rail.querySelector('.lines-e2');if(lines){const details=document.createElement('details');details.className='result-original-line-review';details.innerHTML='<summary>Your original line review</summary>';details.append(lines);opening.querySelector('.cv-tone-lines')?.append(details);}
 rail.querySelector('.home-truths-story')?.remove();if(e.tone)rail.querySelector('.screening-story')?.insertAdjacentHTML('beforeend',beyondMarkup(e.tone));
 proof.querySelector('.story-header')?.remove();proof.querySelector('.proof-foot')?.remove();proof.removeAttribute('role');proof.removeAttribute('aria-modal');
 for(const c of rail.children){c.inert=false;c.classList.add('story-card-active');}proof.inert=false;
 root.replaceChildren(opening,proof,...(truth?[truth]:[]),ask);
 ask.classList.remove('result-screen-three');document.body.classList.remove('story-final','score-detail-open');document.body.classList.add('stories-open','result-full-report');
 root.querySelectorAll('.story-close,.final-story-back,.card-top,.demo-title-row>span').forEach(n=>n.hidden=true);
 root.querySelectorAll('.result-report-link').forEach(n=>n.remove());
}
