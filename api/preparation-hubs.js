import {currentCvText} from '../server/cv-verdict.mjs';
import {currentAccount,entitlement} from '../lib/accounts.mjs';
import {latestOwnedCheck} from '../lib/check-destination.mjs';
import {owner,sql,hash,apiFailure} from '../lib/report-store.mjs';
import {latestCv} from '../lib/saved-cv.mjs';
import {ownerItemScope} from '../server/owner-test-profiles.mjs';
import {preparationHubs} from '../server/preparation-hubs.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');if(req.method!=='GET')return res.status(405).end();
 try{
  const account=await currentAccount(req),guest=owner(req,res),row=await latestOwnedCheck(req,res),p=account?'account:'+account.id:guest?'guest:'+guest:null;
  const member=req.query?.explore!=='1'&&!!account&&(await entitlement(account.id)).active,saved=row?await latestCv(row.owner_hash,row.id):null,input=row?.input||{},cv=currentCvText(saved,row);
  let records=[];if(p){try{records=await sql().query('SELECT kind,data,created_at AS "createdAt" FROM desk_value_items WHERE principal=$1 AND kind=ANY($2) AND coalesce(data->>\'_ownerTestAssessmentId\',\'\')=$3 ORDER BY created_at DESC LIMIT 1000',[p,['test','interview','desk-mark','hub-completion','concept-test','markets-quiz','firm-quiz','ac-group','ac-case','ac-inbox',...(member?['application-parts','competency-draft']:[])],await ownerItemScope(p)]);}catch(e){if(e.code!=='42P01')throw e;}}
  const current=kind=>records.filter(r=>r.kind===kind&&r.data?.assessmentId===row?.id&&r.data?.cvHash===hash(cv)).map(r=>r.data);
  const unique=(rows,key)=>[...new Map(rows.slice().reverse().map(r=>[key(r),r])).values()];
  if(input.quiz&&!input.quiz.skipped)records.push({kind:'test',data:input.quiz,createdAt:row.created_at});
  return res.json(preparationHubs({cv,route:input.profile?.targetSector||'',firm:input.profile?.targetFirms?.[0]||input.profile?.targetFirm||'Barclays',confirmedReasons:input.confirmedReasons,attempts:records,member,applicationStates:unique(current('application-parts'),r=>[r.firm,r.route,r.theme].join('|')),competencyStates:unique(current('competency-draft'),r=>r.competency)}));
 }catch(e){return apiFailure(res,e);}
}
