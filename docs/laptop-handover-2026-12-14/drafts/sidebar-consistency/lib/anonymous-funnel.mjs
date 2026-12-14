import {sql} from './report-store.mjs';
export const FUNNEL_CHAIN=['landing','assessment_start','route_picked','cv_added','tests_started','tests_done','result_seen',...Array.from({length:7},(_,i)=>'story_'+(i+1)),'final_screen','tap_89','checkout_started','paid'];
export const FUNNEL_EVENTS=new Set([...FUNNEL_CHAIN,'tap_249','tap_tools_free','tap_today_tile','tool_open','tool_start','tool_complete']);
export const ROUTES=new Set(['ib','markets','am','big4','consulting','unsure','corporate','unknown']);
export const TOOLS=new Set(['interview','application','assessment']);
export const visitId=v=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
const bounded=(v,max)=>Number.isFinite(v)?Math.min(max,Math.max(0,Math.round(v))):0;
export function funnelContext(value){if(!visitId(value?.visit))return null;return{visit:value.visit,route:ROUTES.has(value.route)?value.route:'unknown',device:['phone','desktop'].includes(value.device)?value.device:'desktop'};}
export function cleanFunnelBatch(value){
 const context=funnelContext(value);if(value?.version!==2||!context)throw Error('Invalid visit');
 const label=typeof value.testing==='string'&&/^[a-z0-9_-]{1,40}$/i.test(value.testing)?value.testing:'';
 const clean=(e,journey=false)=>{
  if(!e||(!FUNNEL_EVENTS.has(e.event)&&!(journey&&e.event==='story_time')))return null;
  if(['paid','checkout_started'].includes(e.event))return null; // Server-verified events only.
  const tool=TOOLS.has(e.tool)?e.tool:'';if(e.event.startsWith('tool_')&&!tool)return null;
  return {event:e.event,tool,story:bounded(e.story,7),seconds:bounded(e.seconds,14400)};
 };
 return {...context,testing:label,events:(Array.isArray(value.events)?value.events:[]).slice(0,40).map(e=>clean(e)).filter(Boolean),journey:label?(Array.isArray(value.journey)?value.journey:[]).slice(0,80).map(e=>clean(e,true)).filter(Boolean):[]};
}
let ready;
export function initAnonymousFunnel(){return ready??=(async()=>{
 await sql().query(`CREATE TABLE IF NOT EXISTS desk_funnel_visits(visit text PRIMARY KEY,route text NOT NULL,device text NOT NULL,testing text NOT NULL DEFAULT '',first_seen timestamptz NOT NULL DEFAULT now(),last_seen timestamptz NOT NULL DEFAULT now())`);
 await sql().query(`CREATE TABLE IF NOT EXISTS desk_funnel_steps(visit text NOT NULL REFERENCES desk_funnel_visits(visit) ON DELETE CASCADE,event text NOT NULL,tool text NOT NULL DEFAULT '',day date NOT NULL DEFAULT (now() AT TIME ZONE 'Europe/London')::date,created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(visit,event,tool))`);
 await sql().query(`CREATE TABLE IF NOT EXISTS desk_tester_journey(id bigserial PRIMARY KEY,visit text NOT NULL REFERENCES desk_funnel_visits(visit) ON DELETE CASCADE,event text NOT NULL,tool text NOT NULL DEFAULT '',story integer NOT NULL DEFAULT 0,seconds integer NOT NULL DEFAULT 0,created_at timestamptz NOT NULL DEFAULT now())`);
 await sql().query('CREATE INDEX IF NOT EXISTS desk_funnel_steps_day ON desk_funnel_steps(day,event)');
 await sql().query("DELETE FROM desk_funnel_visits WHERE last_seen<now()-interval '90 days'");
 })().catch(e=>{ready=null;throw e;});}
async function saveVisit(context,testing=''){
 await sql().query(`INSERT INTO desk_funnel_visits(visit,route,device,testing) VALUES($1,$2,$3,$4) ON CONFLICT(visit) DO UPDATE SET last_seen=now(),route=CASE WHEN EXCLUDED.route='unknown' THEN desk_funnel_visits.route ELSE EXCLUDED.route END,testing=CASE WHEN desk_funnel_visits.testing='' THEN EXCLUDED.testing ELSE desk_funnel_visits.testing END`,[context.visit,context.route,context.device,testing]);
}
export async function ingestFunnel(batch){await initAnonymousFunnel();await saveVisit(batch,batch.testing);
 if(batch.events.length)await sql().query(`INSERT INTO desk_funnel_steps(visit,event,tool) SELECT $1,x.event,x.tool FROM jsonb_to_recordset($2::jsonb) AS x(event text,tool text) ON CONFLICT DO NOTHING`,[batch.visit,JSON.stringify(batch.events.map(({event,tool})=>({event,tool})))]);
 if(batch.testing&&batch.journey.length)await sql().query(`INSERT INTO desk_tester_journey(visit,event,tool,story,seconds) SELECT $1,x.event,x.tool,x.story,x.seconds FROM jsonb_to_recordset($2::jsonb) AS x(event text,tool text,story integer,seconds integer)`,[batch.visit,JSON.stringify(batch.journey)]);
}
export function checkoutTracking(req){return String(req.headers?.dnt||'')==='1'?null:funnelContext(req.body?.tracking);}
export function trackingMetadata(context){return context?{funnelVisit:context.visit,funnelRoute:context.route,funnelDevice:context.device}:{};}
export async function serverFunnelEvent(context,event){if(!context||!['checkout_started','paid'].includes(event))return;await initAnonymousFunnel();await saveVisit(context);await sql().query('INSERT INTO desk_funnel_steps(visit,event) VALUES($1,$2) ON CONFLICT DO NOTHING',[context.visit,event]);
 await sql().query(`INSERT INTO desk_tester_journey(visit,event) SELECT $1,$2 WHERE EXISTS(SELECT 1 FROM desk_funnel_visits WHERE visit=$1 AND testing<>'') AND NOT EXISTS(SELECT 1 FROM desk_tester_journey WHERE visit=$1 AND event=$2)`,[context.visit,event]);}
export async function recordPaidFunnel(session){return serverFunnelEvent(funnelContext({visit:session.metadata?.funnelVisit,route:session.metadata?.funnelRoute,device:session.metadata?.funnelDevice}),'paid');}
export function analyticsRange(query={}){
 const end=/^\d{4}-\d{2}-\d{2}$/.test(query.to||'')?query.to:new Date().toISOString().slice(0,10);
 const start=/^\d{4}-\d{2}-\d{2}$/.test(query.from||'')?query.from:new Date(Date.parse(end)-29*86400000).toISOString().slice(0,10);
 if(!Number.isFinite(Date.parse(start))||!Number.isFinite(Date.parse(end))||start>end||Date.parse(end)-Date.parse(start)>90*86400000)throw Error('Choose a valid range of up to 90 days.');
 return {from:start,to:end,route:ROUTES.has(query.route)?query.route:'',device:['phone','desktop'].includes(query.device)?query.device:''};
}
export function funnelCounts(rows){const counts=Object.fromEntries(rows.filter(r=>!r.tool).map(r=>[r.event,Number(r.count)]));return FUNNEL_CHAIN.map((event,i)=>{const count=counts[event]||0,previous=i?counts[FUNNEL_CHAIN[i-1]]||0:null;return{event,count,drop:previous===null?null:Math.max(0,previous-count),dropPercent:previous?Math.round(Math.max(0,previous-count)/previous*1000)/10:null,extraPrevious:previous===null?0:Math.max(0,count-previous)};});}
export async function readAnonymousFunnel(query){await initAnonymousFunnel();const range=analyticsRange(query),args=[range.from,range.to,range.route,range.device];
 const rows=await sql().query(`SELECT s.event,s.tool,count(*)::int AS count FROM desk_funnel_steps s JOIN desk_funnel_visits v USING(visit) WHERE s.day BETWEEN $1::date AND $2::date AND ($3='' OR v.route=$3) AND ($4='' OR v.device=$4) GROUP BY s.event,s.tool`,args);
 const split=await sql().query(`SELECT v.route,v.device,s.event,count(*)::int AS count FROM desk_funnel_steps s JOIN desk_funnel_visits v USING(visit) WHERE s.day BETWEEN $1::date AND $2::date AND ($3='' OR v.route=$3) AND ($4='' OR v.device=$4) GROUP BY v.route,v.device,s.event`,args);
 const daily=await sql().query(`SELECT s.day,s.event,count(*)::int AS count FROM desk_funnel_steps s JOIN desk_funnel_visits v USING(visit) WHERE s.day BETWEEN $1::date AND $2::date AND ($3='' OR v.route=$3) AND ($4='' OR v.device=$4) GROUP BY s.day,s.event ORDER BY s.day,s.event`,args);
 return{range,steps:funnelCounts(rows),counts:rows,split,daily};}
export async function readTesterJourneys(query){await initAnonymousFunnel();const range=analyticsRange(query),args=[range.from,range.to];
 if(query.session){if(!visitId(query.session))throw Error('Invalid session');const sessions=await sql().query(`SELECT visit,testing,route,device,first_seen,last_seen FROM desk_funnel_visits WHERE visit=$1 AND testing<>''`,[query.session]);if(!sessions.length)return{session:null,events:[]};const events=await sql().query('SELECT event,tool,story,seconds,created_at FROM desk_tester_journey WHERE visit=$1 ORDER BY created_at,id LIMIT 1500',[query.session]);return{session:sessions[0],events};}
 const sessions=await sql().query(`SELECT v.visit,v.testing,v.route,v.device,v.first_seen,v.last_seen,(SELECT e.event FROM desk_tester_journey e WHERE e.visit=v.visit ORDER BY e.created_at DESC,e.id DESC LIMIT 1) AS ended_at,(SELECT coalesce(sum(seconds),0)::int FROM desk_tester_journey e WHERE e.visit=v.visit AND e.event='story_time') AS story_seconds FROM desk_funnel_visits v WHERE testing<>'' AND (first_seen AT TIME ZONE 'Europe/London')::date BETWEEN $1::date AND $2::date ORDER BY last_seen DESC LIMIT 300`,args);return{range,sessions};}
