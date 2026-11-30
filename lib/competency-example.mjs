import{validateFreeLineRewrite}from'./free-line-rewrite.mjs';
// Narrow, source-bound editorial templates; missing decisions/outcomes remain questions.
export function competencyExampleRewrite(row){
 if(!row||row.display!=='proven'||!row.evidence)return null;
 const original=String(row.evidence).trim(),event=original.match(/^Managed (.+?) budget and organi[sz]ed (\d[\d,]*) speaker events with ([\d,+]+) attendees in total[.]?$/i);
 if(event){const line=`Coordinated ${event[2]} speaker events with total attendance of ${event[3]}, while overseeing ${event[1]} budget. [Add: one decision you made and what it changed.]`;return {...validateFreeLineRewrite({line,factsUsed:[original]},original,original),needsFacts:true,method:'budget-events-source-template'};}
 const alternatives={Managed:'Oversaw',Organised:'Coordinated',Organized:'Coordinated',Founded:'Established',Built:'Developed',Wrote:'Produced',Trained:'Coached'};
 const word=original.match(/^\w+/)?.[0],verb=alternatives[word];
 if(verb){const line=verb+original.slice(word.length).replace(/[.]$/,'')+'. [Add: your personal decision and the result.]';try{return {...validateFreeLineRewrite({line,factsUsed:[original]},original,original),needsFacts:true,method:'source-synonym-template'};}catch{}}
 return {line:original.replace(/[.]$/,'')+'. [Add: your personal decision and what changed.]',needsFacts:true,method:'confirmed-evidence-scaffold'};
}
