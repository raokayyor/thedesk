import {cvDial,bandOf,BANDS} from '../lib/desk-ready.mjs';
import {overallScore,runFramework} from '../lib/cv-fault-framework.mjs';
// One adapter for both summaries: the pinned CV-only dial, never the overall assessment.
export function cvVerdict(cv='',route=''){
 const value=cv.trim()?cvDial(overallScore(cv,{route})):null,band=bandOf(value);
 const fixes=cv.trim()?(runFramework(cv,{route}).focus?.length||0):0;
 return {value,band,colour:band?BANDS[band].colour:'#e2ddd5',fixes,line:value===null?'Not started':band==='green'?'Ready':fixes+' '+(fixes===1?'line':'lines')+' to sharpen'};
}
export const currentCvText=(saved,row)=>saved?.source==='saved'?saved.text:row?.input?.scoredText||row?.input?.cvText||'';

