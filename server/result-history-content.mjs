import {profileChecks} from '../lib/full-cycle-contract.mjs';
import {reportRead} from '../lib/report-read.mjs';
export function resultHistoryContent(row,tone,{member=false}={}){
 const p=member?Object.assign({},row.report?.verdict||{},row.report?.repair||{},row.report?.plan||{}):{},warnings=p.profileWarnings||profileChecks(row.input?.scoredText||row.input?.cvText||'',row.input?.profile||{}).warnings;
 const read=member&&p.executiveVerdict?reportRead({},p.executiveVerdict):null;
 return {profileWarnings:warnings.filter(w=>w?.message),deskRead:{gaps:read?.gaps?.length?read.gaps:[...new Set((tone?.focus||[]).map(f=>f.why).filter(Boolean))],route:p.targetRouteMeaning||null}};
}
