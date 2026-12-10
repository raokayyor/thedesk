import {crossCheckCv} from '../lib/cv-crosscheck.mjs';
// Production stays off until privacy disclosure and paid billing have been approved separately.
export const crossCheckEnabled=(env=process.env)=>env.VERCEL_ENV==='preview'&&env.CV_CROSSCHECK_ENABLED==='true';
export async function checkedScore(cv,score,{enabled=crossCheckEnabled(),check=crossCheckCv}={}){
 const [value,checkResult]=await Promise.all([Promise.resolve().then(score),enabled?Promise.resolve().then(()=>check(cv)).catch(()=>({status:'skipped',reason:'unavailable',missed:[]})):Promise.resolve({status:'skipped',reason:'disabled',missed:[]})]);
 return {value,check:checkResult};
}
export const pendingMessage="We're double-checking how we read your CV. Your score will be ready shortly.";
