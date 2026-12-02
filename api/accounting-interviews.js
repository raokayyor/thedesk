import {approvedAccountingQuestions} from '../lib/accounting-interviews.mjs';
export default function handler(req,res){
 if(req.method!=='GET')return res.status(405).end();
 res.setHeader('Cache-Control','no-store');return res.json({questions:approvedAccountingQuestions()});
}
