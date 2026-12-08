const fs=require('node:fs'),assert=require('node:assert/strict');
const banks=['numerical','technical'].map(name=>({name,questions:JSON.parse(fs.readFileSync('data/'+name+'.json','utf8'))}));
let checked=0;
for(const {name,questions} of banks){assert(questions.length>=1032);const ids=new Set();for(const q of questions){assert(!ids.has(q.id));ids.add(q.id);assert.equal(new Set(q.options).size,4);assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);assert(q.working.length||q.concept.length);if(name==='technical'&&q.source!=='computed')continue;
 const n=[...q.question.replaceAll(',','').matchAll(/\d+(?:\.\d+)?/g)].map(m=>Number(m[0]));let expected;
 const up=/\b(rise|rises)\b/.test(q.question)?1:-1;
 switch(q.conceptKey?('C:'+q.conceptKey+':'+(q.question.match(/^\S+\s+\S+/)||[''])[0]):q.topic){
 // 8 Dec concept questions (conceptKey), recalculated from the question text
 case 'C:dcf:What is':expected=/discount factor/.test(q.question)?1/Math.pow(1+n[1]/100,n[0]):n[0]/Math.pow(1+n[2]/100,n[1]);break;
 case 'C:dcf:A business':expected=n[0]/(1+n[3]/100)+n[1]/Math.pow(1+n[3]/100,2)+n[2]/Math.pow(1+n[3]/100,3);break;
 case 'C:wacc:A company':expected=/interest/.test(q.question)?n[0]*(1-n[1]/100):(n[0]*n[2]+n[1]*n[3])/100;break;
 case 'C:wacc:Equity is':expected=(n[0]*n[1]+n[2]*n[3])/(n[0]+n[2]);break;
 case 'C:terminal:Final-year free':expected=n[0]*(1+n[1]/100)/((n[2]-n[1])/100);break;
 case 'C:terminal:Final-year EBITDA':expected=n[0]*n[1];break;
 case 'C:terminal:In a':expected=n[1]/(n[0]+n[1])*100;break;
 case 'C:bonds:A bond':expected=up*-1*n[0]*n[1];break;
 case 'C:ebitda:Net profit':expected=n[0]+n[1]+n[2]+n[3];break;
 case 'C:ebitda:Operating profit':expected=n[0]+n[1];break;
 case 'C:ebitda:EBITDA is':expected=n[0]*n[1]-n[2];break;
 case 'C:pe:A share':expected=n[0]/n[1];break;
 case 'C:pe:Peers trade':expected=n[0]*n[1];break;
 case 'C:pe:A company':expected=n[1]/n[0];break;
 case 'C:statements:Depreciation rises':expected=/cash change/.test(q.question)?n[0]*n[1]/100:-n[0]*(1-n[1]/100);break;
 case 'C:ev:Equity value':expected=n[0]+n[1]-n[2];break;
 case 'C:ev:EV is':expected=n[0]-n[1]-n[2]+n[3];break;
 case 'Percentage change':expected=(n[1]/n[0]-1)*100;break;
 case 'Margin change in percentage points':expected=(n[3]/n[1]-n[2]/n[0])*100;break;
 case 'Compound annual growth rate':expected=Math.round((Math.pow(n[1]/n[0],1/n[2])-1)*100);break;
 case 'Enterprise value vs equity value':expected=n[0]+n[1]-n[2];break;
 case 'EV / EBITDA valuation':expected=n[0]*n[1]-n[2];break;
 case 'Currency conversion':expected=/in GBP/.test(q.question)?n[3]/n[0]:n[3]*n[0];break;
 case 'Share of total':{const region=q.question.match(/comes from (.+)\?/)[1];expected=q.table.rows.find(r=>r[0]===region)[1]/q.table.rows.reduce((a,r)=>a+r[1],0)*100;break;}
 case 'Comparing growth rates':{const sorted=[...q.table.rows].sort((a,b)=>(b[2]/b[1])-(a[2]/a[1]));assert.equal(q.options[q.answer],sorted[0][0],q.id);checked++;continue;}
 case 'Weighted average return':expected=(n[0]*n[1]+n[2]*n[3]+n[4]*n[5])/100;break;
 case 'Compound interest':expected=n[0]*Math.pow(1+n[1]/100,n[2]);break;
 case 'Break-even volume':expected=n[0]/(n[1]-n[2]);break;
 case 'Reverse percentage':expected=n[1]/(1+n[0]/100);break;
 case 'P/E ratio':expected=n[0]/n[1];break;
 case 'Equity dilution':expected=n[0]*n[1]/(n[1]+n[2]);break;
 // 7 Dec computed commercial (source:'computed'): EV, multiples, margins, break-even, leverage, dilution, NPV.
 case 'EV to share price':expected=(n[0]-n[1]+n[2])/n[3];break;
 case 'EV/EBITDA to share price':expected=(n[1]*n[0]-n[2])/n[3];break;
 case 'Margin change in basis points':expected=(n[2]/n[3]-n[0]/n[1])*10000;break;
 case 'Break-even revenue':expected=n[0]/(n[2]/100);break;
 case 'Leverage after an acquisition':expected=(n[0]+n[2])/(n[1]+n[3]);break;
 case 'Dilution':expected=n[0]/100*n[1]/(n[1]+n[2])*100;break;
 case 'Net present value':expected=n[1]/(1+n[4]/100)+n[2]/Math.pow(1+n[4]/100,2)+n[3]/Math.pow(1+n[4]/100,3)-n[0];break;
 // 7 Dec hard set (N1033+): recalculated independently from the question text.
 case 'Weighted growth':expected=(n[0]*n[1]+n[2]*n[3])/(n[0]+n[2]);break;
 case 'Translating overseas profit':expected=(n[2]/n[4]-1)*100;break;
 case 'Percentage points vs per cent':expected=(n[1]-n[0])/n[0]*100;break;
 case 'Successive changes':expected=((1+n[0]/100)*(1-n[1]/100)-1)*100;break;
 case 'Time-weighted rate':expected=n[0]*(n[1]*n[2]+n[3]*(12-n[2]))/1200;break;
 case 'Projecting forward':expected=n[0]*Math.pow(1+n[1]/100,n[2]);break;
 case 'Rate and time':expected=n[3]/(n[0]*n[1])/n[2];break;
 case 'Percentage of a percentage':expected=n[0]*n[1]*n[2]*n[3]/1e6;break;
 case 'Weighted average':expected=(n[0]*n[1]+n[2]*n[3]+n[4]*n[5])/(n[0]+n[2]+n[4]);break;
 case 'Reading a pie chart':expected=n[0]*(n[1]-n[2])/100;break;
 case 'Margin from a table':{const m=[0,1,2].map(i=>n[7+2*i]/n[1+2*i]);assert.equal(q.options[q.answer],String(2023+m.indexOf(Math.max(...m))),q.id);checked++;continue;}
 case 'Change in share of total':{const v=[...q.question.matchAll(/(North|South|East|West) (\d+)/g)].map(m=>+m[2]);const reg=q.question.match(/did (\w+)’s share/)[1];const k=['North','South','East','West'].indexOf(reg);const s1=v.slice(0,4),s2=v.slice(4);expected=(s2[k]/s2.reduce((a,b)=>a+b)-s1[k]/s1.reduce((a,b)=>a+b))*100;break;}
 case 'Comparing prices across currencies':{const [pg,pu,pe,usd,eur]=[n[0],n[1],n[2],n[4],n[5]];const c=[['UK supplier',pg],['US supplier',pu/usd],['German supplier',pe/eur]].sort((a,b)=>a[1]-b[1]);const ans=q.options[q.answer];assert(ans.startsWith(c[0][0]),q.id);expected=c[1][1]-c[0][1];break;}
 default:throw Error('Unchecked topic '+q.topic);
 }
 const answer=q.options[q.answer].replaceAll(',','').replace(/^[A-Za-z ]+, by /,'').replace(/([−-])£/,'$1'),match=answer.match(/[-+−]?\d+(?:\.\d+)?/);assert(match,q.id);const value=Number(match[0].replace('−','-')),dp=(match[0].split('.')[1]||'').length;assert(Math.abs(expected-value)<=0.50001*Math.pow(10,-dp),q.id+' '+q.topic+': '+expected+' vs '+value);checked++;
 }}console.log(JSON.stringify({structurallyValid:banks.reduce((s,b)=>s+b.questions.length,0),numericalAnswersRecalculated:checked}));
