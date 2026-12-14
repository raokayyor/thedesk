import {protectCvJson} from '../server/cv-output-guard.mjs';
import {currentAccount,latestAssessment,entitlement} from '../lib/accounts.mjs';
import {latestCv} from '../lib/saved-cv.mjs';
import {sameOrigin,apiFailure} from '../lib/report-store.mjs';
import {LENSES,tailorCv,compareTailors,resolveLens} from '../lib/cv-tailor.mjs';
import {exportCv,renderCvHtml} from '../lib/cv-template.mjs';
import {workingCv} from '../lib/cv-session.mjs';
import {unpackFix} from '../server/cv-fix-session.mjs';
import {cvDocument} from '../server/member-cv-document.mjs';
export const config={api:{bodyParser:{sizeLimit:'750kb'}}};
export default async function handler(req,res){protectCvJson(res,{page:'/cv-tailor.html'});res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');if(!['GET','POST'].includes(req.method))return res.status(405).end();if(req.method==='POST'&&!sameOrigin(req,res))return;
 try{const account=await currentAccount(req);if(!account)return res.status(401).json({error:'Sign in to tailor your CV.'});if(!(await entitlement(account.id)).active)return res.status(402).json({error:'Tailoring your CV is part of membership.'});const row=await latestAssessment(account.id);if(!row)return res.status(404).json({error:'Upload your CV through the assessment first.'});const b=req.method==='POST'?req.body||{}:req.query||{},cv=b.token?workingCv(unpackFix(b.token,account.id,row.id).session):(await latestCv(row.owner_hash,row.id)).text||row.input?.cvText||'',firms=Object.entries(LENSES).map(([key,v])=>({key,name:v.name}));
 if(b.action==='compare'){if(!resolveLens(b.firm)||!resolveLens(b.other)||resolveLens(b.firm)===resolveLens(b.other))return res.status(400).json({error:'Choose two different firms.'});return res.json({compare:compareTailors(cv,b.firm,b.other)});}
 if(!b.firm)return res.json({firms});const tailored=tailorCv(cv,{firm:b.firm});if(tailored.unavailable)return res.status(400).json({error:tailored.reason});const document=exportCv(tailored.cv);
 if(b.action==='export'){if(!['docx','pdf'].includes(b.format))return res.status(400).json({error:'Choose Word or PDF.'});const output=await cvDocument(document,b.format),name=(document.name+' CV - '+tailored.firm).replace(/[\r\n\\/<>:"|?*]/g,' ').trim();res.setHeader('Content-Type',output.type);res.setHeader('Content-Disposition',`attachment; filename="${name.replace(/[^\x20-\x7e]/g,'')}.${b.format}"; filename*=UTF-8''${encodeURIComponent(name+'.'+b.format)}`);return res.send(output.bytes);}
 return res.json({firms,...tailored,cvHtml:renderCvHtml(document),fileName:document.name+' CV - '+tailored.firm});
 }catch(e){if(e.status)return res.status(e.status).json({error:e.message});return apiFailure(res,e);}}
