const sections=[['[data-preserved="score"]','report-score','Your score'],['[data-preserved="profile-warnings"]','report-warnings','Check this first'],['.cv-strengths','report-strengths','Strengths'],['.cv-tone-lines','report-lines','Your lines'],['.cv-next-three','report-next','Next three steps'],['[data-preserved="desk-read"]','report-read','The Desk’s read'],['[data-preserved="target-firms"]','report-firms','Target firms'],['.application-card','report-applications','Applications'],['.interview-card','report-interviews','Interviews'],['.cv-question-card','report-cv-questions','CV questions'],['.competency-v7,.competency-card','report-competencies','Competencies'],['.screening-story','report-screening','Screening and tests'],['.home-truths-story','report-truths','Home truths'],['#ask','ask','Your next step']];
export function desktopSectionList(root){return sections.filter(([selector])=>root.querySelector(selector));}
export function prepareDesktopReport(root,{member=false}={}){
 const content=document.createElement('div');content.className='result-report-body';while(root.firstChild)content.append(root.firstChild);
 const nav=document.createElement('nav');nav.className='result-report-navigation';nav.setAttribute('aria-label','Your result sections');nav.innerHTML='<p>Your result</p>';
 for(const [selector,id,label]of desktopSectionList(content)){const section=content.querySelector(selector);section.id=id;const link=document.createElement('a');link.href='#'+id;link.textContent=id==='ask'&&!member?'Membership':label;nav.append(link);}
 root.append(nav,content);document.body.classList.add('result-desktop-report');
 const back=content.querySelector('.result-report-opening>p>a');if(back){back.href='/my.html';back.textContent='← My Desk';}
 if(location.hash==='#score_2'){const breakdown=content.querySelector('[data-preserved="score"] details');if(breakdown)breakdown.open=true;history.replaceState(null,'',location.pathname+location.search+'#report-score');}
}
