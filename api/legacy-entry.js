import {siteOrigin} from '../lib/site-url.mjs';
import toolEntry from './tool-entry.js';
import {currentAccount} from '../lib/accounts.mjs';
import {legacyEntry} from '../lib/legacy-entry.mjs';
export default async function handler(req,res){res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');if(!['GET','HEAD'].includes(req.method))return res.status(405).end();if(req.query?.taster==='group'&&[req.query?.path,req.query?.page,new URL(req.url||'/', siteOrigin()).pathname.replace(/^\//,'')].includes('group-exercise.html')){req.query={...req.query,file:'group-exercise.html'};return toolEntry(req,res);}const account=await currentAccount(req);res.setHeader('Location',legacyEntry({signedIn:!!account,taster:String(req.query?.taster||'')}));return res.status(302).end();}
