import {protectCvJson} from '../server/cv-output-guard.mjs';
import {sameOrigin,ownedRecord,apiFailure} from '../lib/report-store.mjs';
import {resultUnlocked} from '../lib/accounts.mjs';
import {prepareAssessmentLines} from '../lib/assessment-line-fixes.mjs';
export const maxDuration=120;
export default async function handler(req,res){protectCvJson(res,{page:'/result-final-design.html'});res.setHeader('Cache-Control','no-store');if(req.method!=='POST')return res.status(405).end();if(!sameOrigin(req,res))return;try{const row=await ownedRecord(req,res,req.body?.assessmentId);if(!row)return res.status(404).json({error:'Open your own saved check.'});const preparing=req.body?.prepare===true;if(!preparing&&!await resultUnlocked(row))return res.status(403).json({error:'Email your result to reveal the first fix.'});const lines=await prepareAssessmentLines(row);return res.json(preparing?{success:true,prepared:true}:{success:true,lines});}catch(error){if(error.status)return res.status(error.status).json({error:error.message,...(error.code?{code:error.code}:{})});return apiFailure(res,error)}}
