import {timingSafeEqual} from 'node:crypto';
import {processCalls} from '../server/member-calls.mjs';
export default async function handler(req,res){res.setHeader('Cache-Control','no-store');const expected=process.env.CRON_SECRET,got=String(req.headers.authorization||'');if(!expected||got.length!==('Bearer '+expected).length||!timingSafeEqual(Buffer.from(got),Buffer.from('Bearer '+expected)))return res.status(401).end();if(req.method!=='GET')return res.status(405).end();try{return res.json(await processCalls());}catch{return res.status(503).json({error:'Call jobs will retry.'});}}
