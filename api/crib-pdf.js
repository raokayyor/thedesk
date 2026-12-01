import {tasterContext,tasterError} from '../lib/free-tasters.mjs';
import {freeBarclaysCrib} from '../lib/free-barclays-crib.mjs';
import {cribPdf} from '../lib/crib-pdf.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
 if(req.method!=='GET')return res.status(405).end();
 try{if(req.query?.firm&&!/^barclays$/i.test(req.query.firm))return res.status(403).json({error:'The free full sheet is for Barclays. Membership opens other firms.'});
  const ctx=await tasterContext(req,res);if(ctx.sample)return res.status(404).json({error:'Complete your free assessment to download your own sheet.'});
  const doc=freeBarclaysCrib(ctx),bytes=await cribPdf(doc);res.setHeader('Content-Type','application/pdf');res.setHeader('Content-Disposition','attachment; filename="My-Barclays-crib-sheet.pdf"');return res.send(Buffer.from(bytes));
 }catch(error){return tasterError(res,error);}
}
