import {currentCvText} from '../server/cv-verdict.mjs';
import {initResultEvents} from '../lib/result-events.mjs';
import {readFile} from 'node:fs/promises';
import {currentAccount,entitlement} from '../lib/accounts.mjs';
import {latestOwnedCheck,checkUrl} from '../lib/check-destination.mjs';
import {owner,sql,apiFailure} from '../lib/report-store.mjs';
import {latestCv} from '../lib/saved-cv.mjs';
import {ownerItemScope} from '../server/owner-test-profiles.mjs';
import {buildFreeDesk} from '../server/free-desk.mjs';
const programmes=readFile(new URL('../data/explore-verified-deadlines.json',import.meta.url),'utf8').then(JSON.parse);
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
 if(req.method!=='GET')return res.status(405).end();
 try{
  const account=await currentAccount(req),guest=owner(req,res),row=await latestOwnedCheck(req,res);
  const p=account?'account:'+account.id:guest?'guest:'+guest:null;
  let attempts=[];
  if(p){try{attempts=await sql().query("SELECT kind,data,created_at AS \"createdAt\" FROM desk_value_items WHERE principal=$1 AND kind=ANY($2) AND coalesce(data->>'_ownerTestAssessmentId','')=$3 ORDER BY created_at DESC LIMIT 500",[p,['test','interview','desk-mark','hub-completion','concept-test','markets-quiz','firm-quiz'],await ownerItemScope(p)]);}catch(e){if(e.code!=='42P01')throw e;}}
  if(row?.input?.quiz&&!row.input.quiz.skipped)attempts.push({kind:'test',data:row.input.quiz,createdAt:row.created_at});
  const saved=row?await latestCv(row.owner_hash,row.id):null;
  const cvText=currentCvText(saved,row);
  let fixesOpened=!!row?.input?.freeLineFix?.confirmed;
  if(row&&!fixesOpened){await initResultEvents();fixesOpened=!!(await sql().query("SELECT 1 FROM desk_result_events WHERE assessment_id=$1 AND (event IN ('cv_fixes_opened','live_fix_used') OR (event='journey_card_viewed' AND detail->>'block'='1')) LIMIT 1",[row.id])).length;}
  const member=req.query?.explore!=='1'&&!!account&&(await entitlement(account.id)).active;
  return res.json(buildFreeDesk({cvText,fixesOpened,member,route:row?.input?.profile?.targetSector||'',attempts,programmes:(await programmes).programmes,resultHref:row?checkUrl(row.id):''}));
 }catch(e){return apiFailure(res,e);}
}
