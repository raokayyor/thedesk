import {currentAccount,entitlement} from '../lib/accounts.mjs';
import {apiFailure} from '../lib/report-store.mjs';
import {insightsResponse} from '../server/practitioner-insights.mjs';
export default async function handler(req,res){res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');if(req.method!=='GET')return res.status(405).end();try{const account=await currentAccount(req),member=!!account&&(await entitlement(account.id)).active;return res.json(insightsResponse({member,view:String(req.query.view||'library'),id:String(req.query.id||''),competency:String(req.query.competency||'')}));}catch(e){return apiFailure(res,e);}}
