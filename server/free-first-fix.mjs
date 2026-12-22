import {compactCvLines} from './locked-cv.mjs';
import {insightForLine,insightById,PRACTITIONER_INSIGHTS} from '../data/practitioner-insights.mjs';
import {reasonFor,applyReason} from './answer-reason.mjs';
import {runFramework} from '../lib/cv-fault-framework.mjs';
import {probeFor,rebuildFromProbe} from '../lib/line-rebuild.mjs';
import {safe} from '../lib/garble-guard.mjs';
import {createHash} from 'node:crypto';
import {sourceSpan} from './deep-line-session.mjs';
export const cvRevision=cv=>createHash('sha256').update(cv).digest('hex');
const tidy=v=>String(v||'').replace(/\s+/g,' ').trim();
export function firstFixState(row,cv){
 const confirmed=row.input?.freeLineFix;
 const originalCv=row.input.scoredText||row.input.cvText,fw=runFramework(originalCv,{route:row.input.profile?.targetSector||''});
 const line=fw.teaserLine;
 return {original:confirmed?.original||(line?sourceSpan(originalCv,line.text)||line.text:''),faults:line?.faults||[],questions:line?probeFor(line.faults).questions:[],mode:line?probeFor(line.faults).mode:null,revision:cvRevision(cv),confirmed:confirmed?.confirmed===true?confirmed:null,remaining:Math.max(0,fw.markedCount-1)};
}
export function previewFirstFix(state,answers={}){
 const keys=new Set(state.questions.map(q=>q.key));
 if(!answers||typeof answers!=='object'||Array.isArray(answers)||Object.entries(answers).some(([k,v])=>!keys.has(k)||typeof v!=='string'||v.length>1200))throw Error('Keep each answer under 1,200 characters.');
 const clean=Object.fromEntries(state.questions.map(q=>[q.key,tidy(answers[q.key])]));
 if(!Object.values(clean).some(Boolean))throw Error('Add what you did or what happened first.');
 const missing=state.questions.filter(q=>!clean[q.key]);
 const supplied={...clean};
 for(const q of missing)supplied[q.key]='['+(q.key==='did'?'Add what you personally did':q.key==='size'?'Add how many or how much':'Add what happened')+']';
 const built=rebuildFromProbe(state.original,state.faults,supplied);
 const line=safe(built.line.replace(/\bi\b/g,'I'),'');
 if(!line||!built.changed||line.replace(/[\W_]/g,'').toLowerCase()===state.original.replace(/[\W_]/g,'').toLowerCase())throw Error('Add a specific action or result so this improves your original line.');
 return {original:state.original,line,answers:clean,hasGaps:/\[[^\]]+\]/.test(line),remaining:state.remaining,revision:state.revision};
}
export function withConfirmedFirstFix(entry,row,{member=false}={}){
 const confirmed=row.input?.freeLineFix;
 const university=safe(tidy(row.input?.profile?.confirmedUniversity||entry.university),'');
 entry={...entry,university:/^(?:your university|university not (?:found|stated|identified))$/i.test(university)?'':university};
 entry.universityRequired=!entry.university;const fw=runFramework(row.input.scoredText||row.input.cvText,{route:row.input.profile?.targetSector||''});entry.lockedLines=compactCvLines(row.input.scoredText||row.input.cvText,{route:row.input.profile?.targetSector||'',first:confirmed?.original||fw.teaserLine?.text||'',member});entry.keep=fw.keep||[];entry.lineInsight=insightForLine(confirmed?.confirmed?{text:confirmed.original,faults:confirmed.faults||[]}:fw.teaserLine);entry.practitionerInsightCount=PRACTITIONER_INSIGHTS.length;entry.testInsight=insightById('kr-online-tests');if(entry.teaser)entry.teaser={...entry.teaser,faults:fw.teaserLine?.faults||[]};const choice=reasonFor(row.input.scoredText||row.input.cvText,{route:row.input.profile?.targetSector||''});if(entry.application)entry.application=applyReason(entry.application,choice,row.input.confirmedReasons?.[choice?.key]);
 if(entry.universityRequired&&entry.homeTruths)entry.homeTruths={...entry.homeTruths,items:entry.homeTruths.items.map(i=>i.q==='Does the university I go to count?'?{...i,you:'Confirm your university above so we can give you the right guidance.',help:'We will not guess which university you attend.'}:i)};
 if(!confirmed?.confirmed)return entry;
 const line=safe(confirmed.line,'');if(!line)return entry;
 const app=entry.application;
 if(app?.answer&&app.parts?.proof){const old=app.parts.proof;entry.application={...app,answer:app.answer.includes(old)?app.answer.replace(old,line):app.answer,parts:{...app.parts,proof:line},confirmedProof:line};}
 return {...entry,teaser:{...entry.teaser,text:confirmed.original,label:confirmed.label||entry.teaser?.label||'',tier:'confirmed',why:'Your confirmed wording is saved and used in your answers.'},confirmedLine:{...confirmed,line},interviewEvidence:{text:line,label:confirmed.label||entry.teaser?.label||''},interviewExample:line};
}
