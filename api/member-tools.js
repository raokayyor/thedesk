import {currentAccount,latestAssessment} from '../lib/accounts.mjs';
import {principal,isPaidOwner,useQuota} from '../lib/value-accounts.mjs';
import {latestCv} from '../lib/saved-cv.mjs';
import {memberInterview,markMemberAnswer} from '../lib/member-interview.mjs';
import {deepReview,applyAnswers,exportCv} from '../lib/deep-review.mjs';
import {minimiseCv} from '../lib/cv-data-minimisation.mjs';
import {PAID_PER_DAY} from '../lib/interview-feedback.mjs';
import {sql,sameOrigin,apiFailure} from '../lib/report-store.mjs';
import {cvDocument} from '../server/member-cv-document.mjs';
import '../interview-bank.js';
export const config={api:{bodyParser:{sizeLimit:'200kb'}}};
export default async function handler(req,res){res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');if(!['GET','POST'].includes(req.method))return res.status(405).end();if(req.method==='POST'&&!sameOrigin(req,res))return;try{const account=await currentAccount(req),p=await principal(req,res),paid=!!account&&await isPaidOwner(p);if(!paid)return res.status(402).json({error:'Part of membership. See membership',upgrade:true});const row=await latestAssessment(account.id);const saved=row?await latestCv(row.owner_hash,row.id):null;const original=minimiseCv(saved?.text||row?.input?.cvText||''),route=row?.input?.profile?.targetSector||row?.input?.profile?.targetDivision||'';
if(req.method==='GET'){if(req.query.tool==='cv')return res.json({cv:original,route,review:deepReview(original,{route})});const model=memberInterview(original,route),bank=globalThis.DeskInterviewBank;model.technical.questions=bank.buildSession({roleKey:bank.resolveRole(route),includeLogic:false}).filter(q=>q.kind==='technical');return res.json({...model,route,assessmentId:row?.id||null});}
const b=req.body||{};if(!await useQuota('member-tools:'+p,120))return res.status(429).json({error:'Please try again tomorrow.'});
if(b.action==='mark'){if(typeof b.transcript!=='string'||b.transcript.length>18000||!['teamwork','leadership','communication','commercial','analytical','drive'].includes(b.competency))return res.status(400).json({error:'Choose a competency and record your answer.'});if(!await useQuota('fb:'+p,PAID_PER_DAY))return res.status(429).json({error:'You have reached today’s interview practice limit.'});return res.json(markMemberAnswer(b.transcript,b.competency));}
if(b.action==='feedback'){const text=k=>String(b[k]||'').slice(0,k==='comment'?2000:3000);if(!/^l\d{1,5}$/.test(text('lineId'))||!text('comment').trim())return res.status(400).json({error:'Add a short comment.'});await sql().query('CREATE TABLE IF NOT EXISTS deep_review_feedback(id bigserial PRIMARY KEY,line_id text NOT NULL,before_text text NOT NULL,after_text text NOT NULL,comment text NOT NULL,user_id text NOT NULL,ts timestamptz NOT NULL DEFAULT now())');await sql().query('INSERT INTO deep_review_feedback(line_id,before_text,after_text,comment,user_id) VALUES($1,$2,$3,$4,$5)',[text('lineId'),text('before'),text('after'),text('comment'),account.id]);return res.json({success:true});}
const cv=typeof b.cv==='string'&&b.cv.length<=90000?minimiseCv(b.cv):original;
if(b.action==='review')return res.json({cv,route,review:deepReview(cv,{route})});
if(b.action==='apply'){if(!b.answers||typeof b.answers!=='object'||Array.isArray(b.answers)||JSON.stringify(b.answers).length>90000)return res.status(400).json({error:'Your answers are too long.'});return res.json(applyAnswers(cv,b.answers,{route}));}
if(b.action==='export'){if(!['pdf','docx'].includes(b.format))return res.status(400).end();const model=exportCv(cv),out=await cvDocument(model,b.format);res.setHeader('Content-Type',out.type);res.setHeader('Content-Disposition','attachment; filename="My-CV.'+b.format+'"');return res.send(out.bytes);}
return res.status(400).json({error:'Unknown action.'});}catch(e){if(e.status)return res.status(e.status).json({error:e.message});return apiFailure(res,e);}}
