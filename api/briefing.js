import {checkedBriefing} from '../server/briefing-checked.mjs';
import {editorialBriefing} from '../server/briefing-editorial.mjs';
import {londonDay,validBriefingDate} from '../lib/daily-briefing.mjs';
import {principal,isPaidOwner} from '../lib/value-accounts.mjs';
import {latestBriefing,readBriefingFile} from '../lib/briefing-source.mjs';
import {personaliseBriefing,briefingStudent} from '../server/live-briefing-personal.mjs';
import {ownedRecord} from '../lib/report-store.mjs';
import {currentAccount,latestAssessment} from '../lib/accounts.mjs';
export default async function handler(req,res){
 if(req.method!=='GET')return res.status(405).end();
 const today=londonDay(),date=typeof req.query?.date==='string'?req.query.date:'';
 if(date&&(!validBriefingDate(date)||date>today))return res.status(400).json({error:'Choose a valid past or current date.'});
 try{
  const latest=await checkedBriefing({today});
  let row=null;if(req.query?.assessmentId){res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');row=await ownedRecord(req,res,req.query.assessmentId);if(!row)return res.status(404).json({error:'Open your briefing from your saved result.'});}
  const personal=briefing=>row?personaliseBriefing(briefing,briefingStudent(row)):null;
  if(req.query?.archive==='1'||date&&date!==latest.date){
   res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
   if(!await isPaidOwner(await principal(req,res)))return res.status(402).json({locked:true,error:'Members get the full briefing archive.'});
   if(req.query?.archive==='1'){
    const rows=await readBriefingFile('');return res.json({dates:(Array.isArray(rows)?rows:[]).map(r=>r.name?.replace(/\.json$/,'')).filter(s=>validBriefingDate(s)&&s<=today).sort().reverse()});
   }
   const account=await currentAccount(req);if(!row&&account)row=await latestAssessment(account.id);const briefing=editorialBriefing(await latestBriefing(date,today));return res.json({...briefing,personal:personal(briefing),member:true});
  }
  const member=req.query?.view==='member'&&await isPaidOwner(await principal(req,res));
  if(member||req.query?.view==='member'){res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');}
  else if(!row)res.setHeader('Cache-Control','public, s-maxage=900, stale-while-revalidate=3600');
  // Current daily edition is free for now. Private assessment context stays ownership-checked.
  return res.json({date:latest.date,headline:latest.headline,stale:!!latest.stale,stories:latest.stories,summary3:latest.summary3,macro:latest.macro,takeaway:{nuance:latest.takeaway.nuance},routeAngles:latest.routeAngles,sources:latest.sources,access:'free',member:!!member,...(member&&latest.dealTakeaway?{dealTakeaway:latest.dealTakeaway}:{}),personal:row?personal(latest):null});
 }catch{return res.status(503).json({error:'The morning briefing is unavailable right now. Please try again later.'});}
}
