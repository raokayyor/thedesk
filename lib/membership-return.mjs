import {localReturn} from './tier-journey.mjs';
const key='desk-membership-return';
export function rememberMembershipReturn(value,storage,now=Date.now(),renew=false){try{storage.setItem(key,JSON.stringify({returnTo:localReturn(value),at:now,renew}));}catch{}}
export function takeMembershipReturn(storage,now=Date.now()){try{const raw=storage.getItem(key);storage.removeItem(key);const v=JSON.parse(raw||'null');if(!v||!Number.isFinite(v.at)||now-v.at>30*60*1000||now<v.at)return null;return '/membership-start.html?'+new URLSearchParams({return:localReturn(v.returnTo),...(v.renew?{renew:'1'}:{})});}catch{return null;}}
