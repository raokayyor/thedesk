import {parseCv,roleLabel} from './cv-fault-framework.mjs';
import {evidenceSources} from './interview-evidence-guide.mjs';
import {whyFirmFor} from '../server/live-why-firm-data.mjs';
import {checkProfile} from './cv-data-minimisation.mjs';
const excerpt=(s,n=48)=>{const words=String(s||'').trim().split(/\s+/);return words.length>n?words.slice(0,n).join(' ')+'…':words.join(' ');};
export function freeBarclaysCrib(ctx){
 const cv=String(ctx.cv||''),profile=checkProfile(cv,ctx.profile||{}),sources=parseCv(cv).lines.filter(s=>['internship','experience','positions','projects'].includes(s.section)&&s.text.length>20&&/\b(?:helped|worked|responsible|did|built|analysed|analyzed|trained|flagged|recorded|researched|reconciled|organised|organized|presented|reduced|raised|led|managed|served|supported|created|checked|identified|assisted)\b/i.test(s.text)).map((s,i)=>({id:'cv-'+i,text:s.text,source:s.role?roleLabel(s.role):'Your CV evidence',kind:'cv'}));
 const ranked=sources.map((s,i)=>({...s,i,rank:Number(/\d/.test(s.text))*2+Number(/led|built|analysed|analyzed|trained|flagged|reconciled|organised|organized|presented|reduced|raised/i.test(s.text))*3})).sort((a,b)=>b.rank-a.rank||a.i-b.i);
 const selected=[],roles=new Set();for(const s of ranked){if(roles.has(s.source))continue;roles.add(s.source);selected.push(s);if(selected.length===3)break;}for(const s of ranked){if(selected.length>=3)break;if(!selected.some(x=>x.id===s.id))selected.push(s);}
 const name=profile.name||ctx.profile?.name||'',studies=evidenceSources(cv).find(s=>s.kind==='context')?.text;
 const pack=whyFirmFor('Barclays'),first=selected[0],intro=[name?'I’m '+name.split(/\s+/)[0]+'.':'[Add your name.]',studies?'I’m studying '+excerpt(studies,24).replace(/[.!?]$/,'')+'.':'[Add your course and year of study.]',first?( /^I\b/.test(first.text)?excerpt(first.text,38):'I '+excerpt(first.text,38)[0].toLowerCase()+excerpt(first.text,38).slice(1)):'[Add the experience most relevant to this role.]'].join(' ');
 const stories=selected.map(s=>({title:excerpt(s.source,12),text:excerpt(s.text),prompt:'Explain your own action, why you chose it and what changed. Add a number only if you can support it.'}));
 const gaps=[];if(!selected.some(s=>/\d/.test(s.text)))gaps.push('Add a true scale: how many, how often or how much.');if(!selected.some(s=>/led|managed|trained|organised|organized/i.test(s.text)))gaps.push('Prepare an example where you took responsibility.');if(!selected.some(s=>/reduced|increased|raised|saved|improved|won|adopted/i.test(s.text)))gaps.push('Confirm what happened after your work was handed over.');gaps.push('Add your own reason for this Barclays role, and a current firm story you can explain.');
 return {title:(name?name+' · ':'')+'Barclays crib sheet',firm:'Barclays',freeFull:true,downloadUrl:'/api/crib-pdf'+(ctx.row?.id?('?assessmentId='+encodeURIComponent(ctx.row.id)):''),sections:[
  {title:'Your 30-second introduction',text:intro,prompts:['Finish with why this role at Barclays appeals to you. The personal reason is yours to confirm.']},
  {title:'Your CV stories',...(stories.length?{stories}:{parts:[{text:'Add a real example: situation → your action → result.',gap:true}]})},
  {title:'What they’re really asking',text:'Separate your contribution from the team’s. Explain the decision you made, the evidence behind it and what changed. If an outcome is unknown, say so.'},
  {title:'Why Barclays · personalise this',text:pack.hooks.find(h=>!h.research)?.fact||'',prompts:['Connect that firm fact to the work you want to do. Use one of your CV examples above; add only a motivation you actually hold.']},
  {title:'Questions to ask',items:['What makes an intern’s work useful to this team?','How do junior colleagues receive feedback on their work?','Which skills should I develop before joining this role?']},
  {title:'Gaps to prepare',items:gaps.slice(0,4)}
 ],source:'Personal evidence: your saved CV. Firm facts: The Desk’s sourced Barclays research. Coaching prompts are not claims about your experience.'};
}

export function freeBarclaysCribWin(ctx){const document=freeBarclaysCrib(ctx);return {title:document.title,firm:'Barclays',tag:'Your full free sheet',before:'Your CV',after:document.sections[0].text,document,note:'Your complete Barclays sheet, built from your CV.'};}
