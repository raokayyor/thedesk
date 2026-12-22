import {performance} from 'node:perf_hooks';
import {currentAccount,entitlement,latestAssessment} from '../lib/accounts.mjs';
import {latestOwnedCheck,checkUrl} from '../lib/check-destination.mjs';
import {sql,owner,hash} from '../lib/report-store.mjs';
import {latestCv} from '../lib/saved-cv.mjs';
import {currentCvText} from './cv-verdict.mjs';
import {initResultEvents} from '../lib/result-events.mjs';
import {buildFreeDesk} from './free-desk.mjs';
import {buildMemberDesk} from './member-desk.mjs';
import {exploreDesk} from '../lib/explore-desk.mjs';
import {cachedDeskSummary} from './desk-summary-cache.mjs';
import {readFile} from 'node:fs/promises';
const programmes=readFile(new URL('../data/explore-verified-deadlines.json',import.meta.url),'utf8').then(JSON.parse);
const optional=p=>p.catch(e=>{if(e.code==='42P01')return [];throw e;});
export async function deskHomeSummary(req,res){
 const start=performance.now(),account=await currentAccount(req,{readOnly:true}),guest=owner(req,res),forced=req.query?.explore==='1';
 const authEnd=performance.now();
 const accessPromise=account&&!forced?entitlement(account.id,{summaryOnly:true}):Promise.resolve({active:false});
 const p=account?'account:'+account.id:guest?'guest:'+guest:null;
 const scope=account?.ownerTestProfile?.assessmentId||'';
 // A fresh owned-data watermark also invalidates caches in other serverless instances.
 const revision=p?await optional(sql().query(`SELECT
 (SELECT max(s.updated_at)::text FROM desk_saved_cvs s JOIN desk_assessments d ON d.id=s.assessment_id WHERE ($4::text IS NOT NULL AND EXISTS(SELECT 1 FROM desk_account_assessments a WHERE a.assessment_id=d.id AND a.account_id=$4)) OR ($4::text IS NULL AND d.owner_hash=$2)) AS cv,
 (SELECT coalesce(max(created_at)::text,'')||':'||count(*) FROM desk_value_items WHERE principal=$1 AND coalesce(data->>'_ownerTestAssessmentId','')=$3) AS practice,
 (SELECT coalesce(max(d.created_at)::text,'')||':'||count(*) FROM desk_assessments d WHERE ($4::text IS NOT NULL AND EXISTS(SELECT 1 FROM desk_account_assessments a WHERE a.assessment_id=d.id AND a.account_id=$4)) OR ($4::text IS NULL AND d.owner_hash=$2)) AS assessments,
 (SELECT updated_at::text FROM desk_account_profiles WHERE account_id=$4) AS profile`,[p,guest,scope,account?.id||null])):[];
 const access=await accessPromise,member=!!access.active,accessEnd=performance.now();
 const key=JSON.stringify([p,scope,member,forced,revision]);
 const cached=await cachedDeskSummary(key,async()=>{
  // No claim/migration writes or historical reports on the first-paint path.
  const [row,records,profiles,base]=await Promise.all([
   account?latestAssessment(account.id,{readOnly:true}):latestOwnedCheck(req,res),p?optional(sql().query(`SELECT kind,data,created_at AS "createdAt" FROM desk_value_items WHERE principal=$1 AND kind=ANY($2) AND coalesce(data->>'_ownerTestAssessmentId','')=$3 ORDER BY created_at DESC LIMIT 1000`,[p,['test','interview','desk-mark','hub-completion','concept-test','markets-quiz','firm-quiz',...(member?['application','shortlist']:[])],scope])):[],
   account?optional(sql().query('SELECT data FROM desk_account_profiles WHERE account_id=$1',[account.id])):[],exploreDesk()
  ]);
  const [saved,events]=await Promise.all([row?latestCv(row.owner_hash,row.id,{readOnly:true}):null,!member&&row&&!row.input?.freeLineFix?.confirmed?initResultEvents().then(()=>optional(sql().query("SELECT 1 FROM desk_result_events WHERE assessment_id=$1 AND (event IN ('cv_fixes_opened','live_fix_used') OR (event='journey_card_viewed' AND detail->>'block'='1')) LIMIT 1",[row.id]))):[]]);
  const cvText=currentCvText(saved,row),route=row?.input?.profile?.targetSector||'',profile={...(profiles[0]?.data||{}),...(row?.input?.profile||{}),firstName:account?.first_name||''};
  const attempts=records.filter(r=>!['application','shortlist'].includes(r.kind));if(row?.input?.quiz&&!row.input.quiz.skipped)attempts.push({kind:'test',data:row.input.quiz,createdAt:row.created_at});
  const progs=(await programmes).programmes;
  const shortlist=records.find(r=>r.kind==='shortlist')?.data?.list||{},byKey=new Map(progs.map(x=>[x.firm+'|'+x.name,x]));
  const applications=member?[...records.filter(r=>r.kind==='application').map((r,i)=>({id:r.data.id||'saved:'+i,...r.data})),...Object.entries(shortlist).map(([key,data])=>{const x=byKey.get(key),[firm,...rest]=key.split('|');return {id:'t:'+key,firm,programme:rest.join('|'),stage:data.stage,deadline:x?.closes||''};})]:[];
  const freeDesk=buildFreeDesk({cvText,route,attempts,programmes:progs,resultHref:row?checkUrl(row.id):'',fixesOpened:!!row?.input?.freeLineFix?.confirmed||!!events.length,member});
  return {...base,summary:true,deferred:member?'/api/desk-home?view=details':null,explore:forced||!member,member,sample:false,savedCheck:!!row,hasOwnAssessment:!!row,signedIn:!!account,firstNamePrompt:!!account&&!account.first_name&&!account.first_name_asked_at,accountType:member?'member':account?'free':'guest',email:account?.email||'',until:access.until||null,ownerControls:account?.email?.toLowerCase()==='kayyor.rao@thedeskfinance.co.uk',ownerTestProfile:account?.ownerTestProfile||null,sessionKey:account?hash('desk-ui:'+account.id+(scope?':'+scope:'')).slice(0,24):null,profile:Object.fromEntries(['name','firstName','university','course','year','targetFirm','targetFirms','targetSector','targetDivision','programme'].map(key=>[key,profile[key]??(key==='targetFirms'?[]:'')])),testFixture:profiles[0]?.data?.testFixture===true,report:row?{assessmentId:row.id,url:member?'/cv.html?mode=deep':checkUrl(row.id),paid:member,fixes:[]}:null,applications,freeDesk,memberDesk:member?buildMemberDesk({assessmentId:row?.id,cvText,route,attempts,applications,includeQuestion:false}):undefined};
 },{fresh:req.query?.fresh==='1'});
 const total=performance.now()-start;
 res.setHeader('Server-Timing','auth;dur='+(authEnd-start).toFixed(1)+', access;dur='+(accessEnd-authEnd).toFixed(1)+', summary;dur='+(performance.now()-accessEnd).toFixed(1)+', total;dur='+total.toFixed(1));
 res.setHeader('X-Desk-Region',process.env.VERCEL_REGION||'local');
 res.setHeader('X-Desk-Summary-Cache',cached.hit?'hit':'miss');
 return res.json(cached.value);
}
