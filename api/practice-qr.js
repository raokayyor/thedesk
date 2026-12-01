import {siteOrigin} from '../lib/site-url.mjs';
import QRCode from 'qrcode';
export default async function handler(req,res){if(req.method!=='GET')return res.status(405).end();const origin=siteOrigin(),page=req.query?.page==='story'?'/your-story.html':'/interview-start.html?full=1';res.setHeader('Content-Type','image/svg+xml');res.setHeader('Cache-Control','private,max-age=300');res.setHeader('X-Content-Type-Options','nosniff');return res.send(await QRCode.toString(new URL(page,origin).href,{type:'svg',width:220,margin:2,color:{dark:'#1f2a2e',light:'#fffdf9'}}));}
