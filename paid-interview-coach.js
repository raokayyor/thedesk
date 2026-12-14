import {cvRoleLabel} from './cv-role-display.mjs';
import {parseCv,runFramework,roleLabel} from './lib/cv-fault-framework.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Coaching themes and ranking from Claude's bafaa12 coach layer. Scores/marks are unchanged.
  const THEMES = [
    { key: 'teamwork', label: 'teamwork', test: /team|together|colleague|group|collaborat|work with others|conflict|disagree/i,
      words: /\b(team|together|colleagues?|group|society|committee|collaborat\w*|alongside|with (?:the|a|my) \w+|seminar)\b/gi, why: 'shows you working with other people' },
    { key: 'leadership', label: 'leadership', test: /lead|leader|took charge|initiative|motivat|organis|organiz/i,
      words: /\b(led|lead|leading|president|head|captain|chair|organi[sz]ed|founded|set up|trained|mentored|managed|coordinated|ran)\b/gi, why: 'shows you taking the lead or helping others improve' },
    { key: 'pressure', label: 'handling pressure', test: /pressure|deadline|stress|busy|several|prioriti|juggl|time management|difficult|challenge|resilien|setback|fail/i,
      words: /\b(deadline|pressure|busy|alongside|while|despite|hours per week|full university timetable|exams?|part-time|juggl\w*|prioriti[sz]\w*)\b/gi, why: 'shows you delivering while stretched' },
    { key: 'mistake', label: 'spotting and fixing problems', test: /mistake|error|went wrong|problem|issue|improve|differently|learn/i,
      words: /\b(identified|spotted|noticed|flagged|escalated|corrected|fixed|resolved|error|duplicate|issue|problem|tested|checked)\b/gi, why: 'shows you noticing a problem and acting on it' },
    { key: 'analysis', label: 'analysis and numbers', test: /analy|technical|model|valu|numbers|data|excel|research|deal|transaction|company you|stock|pitch/i,
      words: /\b(dcf|valuation|model\w*|excel|analysis|analy[sz]ed|research\w*|comparables?|comps|ebitda|revenue|sensitivity|data|screen\w*|benchmark\w*|python|forecast\w*)\b/gi, why: 'shows real analytical work you can talk through' },
    { key: 'communication', label: 'communication', test: /communicat|present(?:ation|ed|ing)?\b|persuad|convinc|influenc|client|customer|explain (?:a|something) (?:complex|technical|difficult)/i,
      words: /\b(presented|presentation|pitched|explained|wrote|report\w*|persuad\w*|customer-facing|clients?|customers?|seminar)\b/gi, why: 'shows you explaining or persuading' },
    { key: 'motivation', label: 'why this role', test: /why (?:do you|this|us|the|investment|banking|our|are you)|motivat|interest(?:ed)? in|attract|career|introduc|tell me about yourself|walk me through/i,
      words: /\b(corporate finance|investment|transactions?|acquisition|deal|valuation|banking|markets?|intern\w*|analyst|equity|m&a|finance)\b/gi, why: 'links your experience to the job you want' }
  ];
  const NUM = /(£|\$|€)?\b\d[\d,.]*(%|k|m|bn)?\b/gi;
  const ACTION = /^(built|led|created|founded|managed|organi[sz]ed|presented|analy[sz]ed|identified|trained|applied|designed|developed|launched|raised|wrote|ran|delivered|negotiated|improved|reduced|increased|maintained|supported)\b/i;


  function themesFor(q, type) {
    const t = (type + ' ' + q).toLowerCase();
    const hits = THEMES.filter(th => th.test.test(t));
    // An introduction or "why" question is about motivation first, whatever else it mentions.
    const mi = hits.findIndex(h => h.key === 'motivation'); if (mi > 0) hits.unshift(...hits.splice(mi, 1));
    if (!hits.length) hits.push(THEMES.find(x => x.key === 'motivation'), THEMES.find(x => x.key === 'analysis'));
    return hits;
  }
  function score(pt, themes) {
    let s = 0; const why = [];
    for (const th of themes) { const m = pt.text.match(th.words); if (m) { s += 3 * Math.min(m.length, 2); why.push(th.why); } }
    if ((pt.text.match(NUM) || []).length) { s += 2; why.push('has a number you can quote'); }
    if (ACTION.test(pt.text)) s += 1;
    if (pt.confirm) s -= 0.5;
    return { s, why: [...new Set(why)] };
  }

  const LISTEN = {
    teamwork: ['Your part, not the team’s: say “I”, not “we”.', 'How you handled a disagreement or a weak link.', 'What the team achieved because of what you did.'],
    leadership: ['A moment you took responsibility nobody gave you.', 'How you got others to follow, not just your title.', 'A result you can measure.'],
    pressure: ['How you decided what to do first, and why.', 'What you dropped or delegated.', 'Proof it got done, and what you’d do differently.'],
    mistake: ['That you own it quickly and specifically.', 'What you did to fix it.', 'What you changed afterwards, so it doesn’t happen again.'],
    analysis: ['Walk through one piece of work: the question, your method, the answer.', 'One number you can defend.', 'What the analysis changed or recommended.'],
    communication: ['Who the audience was and what they needed.', 'How you adapted the message.', 'What happened as a result.'],
    motivation: ['Where you are now, in one line.', 'One or two experiences that point to this job.', 'Why this firm, specifically, as the next step.']
  };
export function coachFor(cvText,q){
 const detected=themesFor(q.question||'',q.competency||q.theme||q.kind||''),map={drive:'pressure',analytical:'analysis',commercial:'analysis'},key=map[q.competency]||q.competency,primary=THEMES.find(t=>t.key===key),themes=primary?[primary,...detected.filter(t=>t.key!==primary.key)]:detected;
 const parsed=parseCv(cvText||'').lines,points=runFramework(cvText||'')._all.map(l=>{const p=parsed.find(p=>p.text===l.text)||{};return {text:l.text,source:p.role?cvRoleLabel(cvText,p.text,p.role):'',section:p.section,confirm:/\[CONFIRM:/i.test(l.text)}}).filter(p=>!['skills','interests','profile','contact','languages'].includes(p.section)&&p.text.split(/\s+/).length>=5&&!/^(?:relevant )?modules?[:\s]|^predicted |^expected |^a-levels/i.test(p.text));
 const ranked=points.map(p=>({...p,...score(p,themes)})).filter(p=>p.why.some(w=>w!=='has a number you can quote')).sort((a,b)=>b.s-a.s),top=[],seen=new Set();
 for(const p of ranked){if(top.length===3)break;if(!seen.has(p.source)){top.push(p);seen.add(p.source)}}for(const p of ranked){if(top.length===3)break;if(!top.includes(p))top.push(p)}
 return {points:top,themes,label:q.competency?String(q.label||q.competency).toLowerCase():themes.slice(0,2).map(t=>t.label).join(' and '),listening:LISTEN[themes[0]?.key]||LISTEN.motivation};
}
export function highlightCoach(text,themes){const spans=[];for(const rx of [...themes.map(t=>t.words),NUM])for(const m of text.matchAll(new RegExp(rx.source,'gi')))spans.push([m.index,m.index+m[0].length]);spans.sort((a,b)=>a[0]-b[0]);const merged=[];for(const s of spans){const last=merged.at(-1);if(last&&s[0]<=last[1])last[1]=Math.max(last[1],s[1]);else merged.push([...s])}let out='',at=0;for(const [a,b]of merged){out+=esc(text.slice(at,a))+'<mark>'+esc(text.slice(a,b))+'</mark>';at=b}return out+esc(text.slice(at))}
export function coachFullCvMarkup(cv,coach){return String(cv||'').split('\n').map(line=>{const clean=line.replace(/^[\s•*-]+/,'').trim(),match=coach.points.some(p=>line.includes(p.text)||(clean.split(/\s+/).length>=5&&p.text.includes(clean)));return '<div class="'+(match?'coach-full-match':'')+'">'+(match?highlightCoach(line,coach.themes):esc(line))+'</div>'}).join('')}
export function coachMarkup(cv,q,canChoose=true,formatted=''){const c=coachFor(cv,q),person=q.really?.person;return '<section class="coach-evidence"><p class="coach-label">YOUR CV FOR THIS QUESTION</p><h2>'+(c.points.length?'The '+(c.points.length===1?'point':c.points.length+' points')+' that answer this best':'Find an example you can defend')+'</h2><p class="coach-intro">This question is testing '+esc(c.label)+'.</p><div class="coach-points">'+c.points.map((p,i)=>'<article class="coach-point"><span class="coach-number">'+(i+1)+'</span>'+(p.source?'<p class="coach-source">'+esc(p.source)+'</p>':'')+'<p>'+highlightCoach(p.text,c.themes)+'</p><p class="coach-why">✓ '+esc(p.why.slice(0,2).join(' · '))+'</p>'+(p.confirm?'<p>Check the detail before you say it.</p>':'')+(canChoose&&q.competency?'<button class="coach-use" data-coach-example="'+i+'">Use this example</button>':'')+'</article>').join('')+'</div>'+(!c.points.length?'<p class="coach-empty">No clear example on your CV fits this yet. Use the framework to build a real example from your experience.</p>':'')+'<details class="coach-full"><summary>Show my full CV, highlighted</summary><div class="coach-full-paper">'+(formatted||coachFullCvMarkup(cv,c))+'</div></details><p class="coach-error" role="status"></p></section><section class="coach-listening">'+(person?'<img src="'+esc(person.photo)+'" alt="'+esc(person.name)+'">':'')+'<div><p class="kicker">WHAT THE INTERVIEWER IS LISTENING FOR</p>'+(q.really?.text?'<p class="coach-really">'+esc(q.really.text)+'</p>':'')+'<ul>'+c.listening.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><small>'+esc(person?person.name+' · '+person.role:'From the team')+'</small></div></section>'}
