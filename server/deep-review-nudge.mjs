export function lineReviewNudge(record,now=Date.now()){
 const s=record?.data;if(!s||s.status!=='draft'||!Array.isArray(s.items))return null;
 const started=Date.parse(s.startedAt||record.updated_at||'');if(!Number.isFinite(started)||now-started<2*86400000)return null;
 const remaining=Math.max(0,s.items.length-(Number.isInteger(s.position)?s.position:0));if(!remaining)return null;
 return {remaining,minutes:remaining*2,label:remaining+' '+(remaining===1?'line':'lines')+' left · about '+remaining*2+' minutes'};
}
