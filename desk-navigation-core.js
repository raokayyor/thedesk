(function(root){
 if(typeof document!=='undefined')import('/lib/tool-links.mjs');
 const sections=[
  {id:'desk',label:'Desk',icon:'desk',items:[]},
  {id:'practise',label:'Practise',icon:'prac',items:[['firms','Firm packs','Research the firm and its process','case'],['interview','Interview coach','Your CV, your firm, on camera','cam'],['tests','Numerical & commercial tests','Build your knowledge with fresh questions','calc'],['library','Learning hub','Concepts, skills, guides and practice','sheet'],['aptitude','Reasoning & judgement tests','Choose your firm and practise its formats','calc'],['assessment','Assessment centre hub','Prepare for the whole day','group'],['group','Group exercise','Discuss a case with three AI candidates','group'],['case','Case study','Read, recommend and present','case'],['inbox','Inbox exercise','Prioritise messages and explain your decisions','mail'],['crib','Crib sheet','Your one-page brief for the day','sheet']]},
  {id:'cv',label:'CV',icon:'sheet',items:[['lines','Your lines','Your priorities, progress and small polishes','sheet'],['cv','Your CV & assessment','Your evidence, rewrites and preparation plan','sheet']]},
  {id:'community',label:'Community',icon:'comm',items:[['forum','Ask & answer','Prepare together and share questions','comm'],['trading','Trading league · Coming soon','Coming soon','calc'],['cup','Society Cup · Coming soon','Coming soon','group'],['events','Live sessions','Practitioner Q&As and firm-focused events','cam']]},
  {id:'more',label:'More',icon:'more',items:[['tracker','Application tracker','Your shortlist, stages and deadlines','apps'],['application','Applications','Your tracked firms, drafted from your CV','sheet'],['news','News','Develop your commercial awareness','case'],['answers','Saved answers','Keep your best drafts together','sheet'],['story','Story bank','Your personal facts, reused across answers','sheet'],['account','Account','Your profile, membership and sign-in','comm']]}
 ];
 function href(key,d={}){if(key==='competency')return '/competency-answers.html';if(key==='lines')return '/your-lines.html';if(key==='library')return '/learn.html';if(key==='cv'&&!d.member)key='report';return root.DeskToolLinks?.toolHref(key,d)||'/my.html';}


 const groups=[
 {id:'desk',label:'Desk',icon:'desk',url:'/my.html',items:[]},
 {id:'apply',label:'Apply',icon:'apps',url:'/apply.html',items:[]},
 {id:'interview',label:'Interview',icon:'cam',url:'/interview-hub.html',items:[]},
 {id:'learn',label:'Learn',icon:'sheet',url:'/learn.html',items:[]},
 {id:'more',label:'More',icon:'more',url:'/desk-section.html?view=more',items:[]}
 ];
 function groupFor(path){
  const u=new URL(path,'https://desk.invalid'),file=u.pathname.split('/').pop()||'',view=u.searchParams.get('view');
  if(file==='my.html')return 'desk';
  if(file==='desk-section.html')return view==='cv'?'apply':'more';
  if(/^(?:apply|application[^/]*|competenc[^/]*|cv[^/]*|format-check|deep-assessment|tests|test-hub|practice-tests|your-lines|assessment(?:-start)?|result-[^/]*|fullcycle)\.html$/.test(file))return 'apply';
  if(/^(?:interview[^/]*|hirevue[^/]*|concept-interview|assessment-centre[^/]*|ac-start|ac-crib|crib-sheet|group-exercise|free-group-exercise|case-study|inbox-exercise|firm-interview-guides|firm-packs|one-to-one|booking[^/]*)\.html$/.test(file))return 'interview';
  if(/^learn[^/]*\.html$/.test(file)||file==='library.html')return 'learn';
  return 'more';
 }
 function sectionsFor(data){return sections.map(g=>({...g,items:data?.member?g.items.filter(item=>!item.some(s=>/coming soon/i.test(s))):g.items}));}
 // Legacy section pages remain reachable from More; navigation has one shared set of five links.
 const more=sections.find(g=>g.id==='more');more.items.push(['all-tools','All tools','Browse every practice tool','apps'],['community','Community','Questions, events and preparation together','comm']);
 const oldHref=href;function sectionHref(key,d){if(!d?.member&&['cv','report'].includes(key))return '/desk-section.html?view=cv';if(key==='all-tools')return '/desk-section.html?view=practise';if(key==='community')return '/desk-section.html?view=community';return oldHref(key,d);}
 root.DeskNavigationCore={groups,groupsFor:()=>groups,sectionsFor,href:sectionHref,groupFor,memberOnly:key=>['case','inbox','answers','story','tests','news'].includes(key)};

})(globalThis);
