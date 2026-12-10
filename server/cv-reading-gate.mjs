import {readAndScore} from '../lib/cv-reading.mjs';import {crossCheckEnabled} from './cv-crosscheck-gate.mjs';
export async function readAssessmentCv(cv,options={},read=readAndScore){
 const opts=crossCheckEnabled()?options:{...options,apiKey:'',pdfBase64:null};
 try{return await read(cv,opts);}catch{return {show:false,status:'unreadable',source:'ours',scoredText:cv,result:null,review:{missed:[],form:null}};}
}
