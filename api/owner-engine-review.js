import {readFile} from 'node:fs/promises';import {currentAccount,linkAssessment} from '../lib/accounts.mjs';import {isDeskOwner} from '../server/owner-test-profiles.mjs';import {sql,sameOrigin,initStore} from '../lib/report-store.mjs';import {initReviewQueue} from '../server/cv-review-queue.mjs';import {answersToReview,reviewAnswer} from '../lib/answer-review.mjs';
import {readingStats,readAndScore} from '../lib/cv-reading.mjs';import {freeJourneyEntry,FREE_FRAMEWORK_VERSION} from '../lib/free-journey.mjs';
export const maxDuration=300;
let ready;async function initAnswers(){return ready??=sql().query(`CREATE TABLE IF NOT EXISTS desk_model_answer_reviews(id text PRIMARY KEY,data jsonb NOT NULL,updated_at timestamptz NOT NULL DEFAULT now())`).catch(e=>{ready=null;throw e});}
async function bank(){return answersToReview({bankSrc:await readFile(new URL('../interview-bank.js',import.meta.url),'utf8')});}
export default async function handler(req,res){res.setHeader('Cache-Control','private, no-store');if(!['GET','POST'].includes(req.method))return res.status(405).end();if(req.method==='POST'&&!sameOrigin(req,res))return;try{
 const account=await currentAccount(req);if(!isDeskOwner(account))return res.status(403).json({error:'Owner access required.'});
 await Promise.all([initReviewQueue(),initAnswers()]);
 if(req.method==='GET'){
  if(req.query.view==='answers'){const items=(await sql().query('SELECT data FROM desk_model_answer_reviews ORDER BY id')).map(r=>r.data);res.setHeader('Content-Disposition','attachment; filename="gemini-answers.json"');return res.json({at:new Date().toISOString(),count:items.length,failed:items.filter(i=>!i.ok).length,items});}
  const queue=await sql().query("SELECT id,status,missed,review,created_at,payload->'input'->>'cvText' AS cv FROM desk_cv_read_reviews WHERE resolved_at IS NULL ORDER BY created_at DESC LIMIT 50");const reviewed=await sql().query('SELECT id,data->\'ok\' ok FROM desk_model_answer_reviews');const records=await sql().query("SELECT status,created_at AS at FROM desk_cv_reading_events WHERE created_at>now()-interval '7 days'");return res.json({queue,readingStats:readingStats(records),reviewed:reviewed.filter(r=>r.ok===true).length,total:(await bank()).length});
 }
 const b=req.body||{};
 if(b.action==='review-answers'){
  const items=await bank(),existing=new Set((await sql().query("SELECT id FROM desk_model_answer_reviews WHERE data->>'ok'='true'")).map(r=>r.id)),batch=items.filter(i=>!existing.has(i.id)).slice(0,6);
  // Only our editorial content goes to this path, never a request-supplied answer or CV.
  for(let i=0;i<batch.length;i+=3)await Promise.all(batch.slice(i,i+3).map(async item=>{const r=await reviewAnswer(item),data={...r,question:item.question,current:item.answer};await sql().query('INSERT INTO desk_model_answer_reviews(id,data) VALUES($1,$2::jsonb) ON CONFLICT(id) DO UPDATE SET data=EXCLUDED.data,updated_at=now()',[item.id,JSON.stringify(data)]);}));
  const rows=await sql().query("SELECT count(*)::int n FROM desk_model_answer_reviews WHERE data->>'ok'='true'");return res.json({reviewed:rows[0].n,total:items.length,done:rows[0].n===items.length});
 }
 if(b.action==='release'&&/^[a-f0-9]{48}$/.test(b.id||'')){
  await initStore();const [review]=await sql().query("SELECT * FROM desk_cv_read_reviews WHERE id=$1 AND status IN ('hold','unreadable') AND resolved_at IS NULL",[b.id]);if(!review?.payload)return res.status(404).json({error:'Pending check not found.'});if(review.payload.parentId)return res.status(409).json({error:'This is a recheck. Review the original membership allowance before releasing.'});
  const input=review.payload.input,q=input.quiz||{},cv=typeof b.scoredText==='string'?b.scoredText:input.cvText;if(cv.length<100||cv.length>40000)return res.status(400).json({error:'Check the CV text first.'});const r=await readAndScore(cv,{route:input.profile?.targetSector,tests:q.skipped?{skipped:true}:{numerical:q.numericalCorrect,commercial:q.commercialCorrect},apiKey:''});if(!r.show)return res.status(409).json({error:'The corrected text still cannot be read. Check its sections and role headings.'});input.cvText=r.scoredText;input.scoredText=r.scoredText;const view=freeJourneyEntry({input}),result={frameworkVersion:FREE_FRAMEWORK_VERSION,frameworkMode:view.mode,readinessComplete:!q.skipped,overallScore:r.result.score,frameworkScoreParts:r.result.parts,weakLines:[],candidateName:input.profile?.name,targetFirm:input.profile?.targetFirm};
  await sql().query('INSERT INTO desk_assessments(id,owner_hash,input,result) VALUES($1,$2,$3::jsonb,$4::jsonb) ON CONFLICT(id) DO NOTHING',[review.id,review.owner_hash,JSON.stringify(input),JSON.stringify(result)]);if(review.account_id)await linkAssessment(review.account_id,review.id);
  await sql().query("UPDATE desk_cv_read_reviews SET status='released',resolved_at=now(),payload=NULL WHERE id=$1",[review.id]);return res.json({released:true});
 }
 return res.status(400).json({error:'Choose a review action.'});
 }catch{return res.status(503).json({error:'The review could not complete. Retry shortly.'});}}
