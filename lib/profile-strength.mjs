// Profile strength: what banks screen on before they read a bullet point.
// Scored openly and deterministically (no model judgement) so the same profile always gets the same points.
// University groups are a DRAFT for practitioner sign-off — edit the lists below, not the scoring logic.

export const PROFILE_MAX={university:10,grade:8,experience:12};

const UNI_GROUPS=[
 {group:'A',points:10,names:['oxford','cambridge','london school of economics','lse','imperial']},
 {group:'B',points:8,names:['university college london','ucl','warwick',"king's college london",'kings college london','kcl','durham','st andrews','edinburgh','bath','bristol']},
 {group:'C',points:6,names:['nottingham','manchester','exeter','leeds','birmingham','glasgow','lancaster','loughborough','southampton','york','queen mary','bayes','city, university of london','city university','sheffield','cardiff','surrey','liverpool','newcastle','reading','royal holloway','aston','strathclyde','aberdeen']}
];

const TIER_A_FIRMS=['goldman sachs','j.p. morgan','jp morgan','jpmorgan','morgan stanley','bank of america','bofa','citi','citigroup','barclays','deutsche bank','ubs','bnp paribas','hsbc','nomura','evercore','lazard','rothschild','centerview','pjt','moelis','perella','jefferies','blackrock','fidelity','schroders','vanguard','pimco','blackstone','kkr','carlyle'];
const TIER_B_FIRMS=['deloitte','pwc','pricewaterhousecoopers','ernst & young','ey ','kpmg','investec','numis','peel hunt','stifel','canaccord','panmure','liberum','houlihan lokey','lincoln international','bdo','grant thornton','rbc','santander','lloyds','natwest','m&g','aviva investors','legal & general','lgim','abrdn','jupiter','baillie gifford','mizuho','smbc','mufg','macquarie','societe generale','société générale','credit agricole','ing ','wells fargo'];

const has=(text,names)=>names.find(n=>text.includes(n));
const SPRING=/\b(spring|insight|discovery|open day|virtual experience|forage)\b/i;
const INTERN=/\b(intern(ship)?|summer analyst|off[- ]cycle|placement|industrial|analyst|associate|year in industry)\b/i;

export function scoreUniversity(profile={},cvText=''){
 const stated=String(profile.university||'').trim();
 const text=' '+(stated||String(cvText).split(/\n/).slice(0,25).join(' ')).toLowerCase()+' ';
 for(const g of UNI_GROUPS){const hit=g.names.find(n=>n.length<=4?new RegExp(`\\b${n}\\b`).test(text):text.includes(n));if(hit)return {points:g.points,max:PROFILE_MAX.university,group:g.group,name:stated||hit,note:g.group==='A'?'Banks recruit heavily from your university. This is a real advantage at CV screen.':g.group==='B'?'Banks recruit regularly from your university. You start in a good position at CV screen.':'Banks hire from your university, but less heavily than from a small group of target universities. Expect to lean harder on networking, spring weeks and a sharper CV to get noticed.'};}
 if(!stated)return {points:4,max:PROFILE_MAX.university,group:null,name:'',note:'Add your university so we can tell you honestly how banks will view it.'};
 return {points:4,max:PROFILE_MAX.university,group:'D',name:stated,note:'Your university is not one banks recruit from heavily, or is not on our list yet. You can still get in, but networking and experience will carry more of the weight.'};
}

export function scoreGrade(profile={}){
 const g=String(profile.grade||'').toLowerCase();
 if(/2\s*[:.]\s*1|upper second/.test(g))return {points:6,max:PROFILE_MAX.grade,label:'2:1',note:'A 2:1 meets the bar at almost every bank.'};
 if(/2\s*[:.]\s*2|lower second/.test(g))return {points:2,max:PROFILE_MAX.grade,label:'2:2',note:'Most banks screen out below a 2:1. Target firms that accept a 2:2, and lean on A-levels and experience.'};
 if(/\b(first|1st)\b|^\s*1\s*$/.test(g))return {points:8,max:PROFILE_MAX.grade,label:'First',note:'A first clears every academic screen.'};
 if(/third|3rd/.test(g))return {points:0,max:PROFILE_MAX.grade,label:'Third',note:'Most bank programmes require a 2:1. Expect most online applications to screen this out; networking and experience routes matter most for you.'};
 return {points:3,max:PROFILE_MAX.grade,label:'',note:'Add your predicted or achieved grade. Banks screen on it, usually at 2:1 or above.'};
}

export function scoreExperience(cvText=''){
 const lines=String(cvText).split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
 let best={points:0,max:PROFILE_MAX.experience,level:'none',firm:'',note:'No finance internship or spring week shows on your CV yet. This is the single biggest thing banks screen on after university and grades.'};
 const take=(points,level,firm,note)=>{if(points>best.points)best={points,max:PROFILE_MAX.experience,level,firm,note};};
 for(let i=0;i<lines.length;i++){
  const win=(' '+lines[i]+' '+(lines[i+1]||'')+' ').toLowerCase();
  const a=has(win,TIER_A_FIRMS),b=has(win,TIER_B_FIRMS);
  if(a&&INTERN.test(win)&&!SPRING.test(win))take(12,'top-tier internship',a.trim(),'A top-tier bank or fund internship is the strongest signal banks look for.');
  else if(a&&SPRING.test(win))take(8,'top-tier spring week',a.trim(),'A spring week at a top-tier firm puts you ahead of most applicants. Converting it into an internship is the next step.');
  else if(b&&INTERN.test(win)&&!SPRING.test(win))take(8,'finance internship',b.trim(),'A relevant finance internship gets you through CV screens. Frame it for the bank role you want.');
  else if(b&&SPRING.test(win))take(5,'spring week',b.trim(),'A spring week shows early commitment. Banks will want to see an internship next.');
  else if(/\b(intern(ship)?|placement|summer analyst|off[- ]cycle)\b/i.test(lines[i]))take(4,'other internship','','You have work experience, but not at a firm banks recognise as finance. Show the transferable skills clearly and aim for a spring week or finance internship.');
 }
 return best;
}

export function assessProfileStrength(profile={},cvText=''){
 const university=scoreUniversity(profile,cvText),grade=scoreGrade(profile),experience=scoreExperience(cvText);
 const score=university.points+grade.points+experience.points,max=PROFILE_MAX.university+PROFILE_MAX.grade+PROFILE_MAX.experience;
 return {score,max,university,grade,experience,
  headline:'Banks screen on your university, your grades and your previous internships before they read a single bullet point. We score these openly, so you know where you start.',
  caveat:'A lower start is not a no. It means the rest of your application has to work harder, and we will show you where.'};
}
