// Process-local, bounded, short-lived. Authentication and entitlement are checked before lookup.
const entries=new Map();
export function invalidateDeskSummaries(){entries.clear();}
export async function cachedDeskSummary(key,load,{fresh=false,now=Date.now()}={}){
 let item=entries.get(key);
 if(fresh||!item||now-item.at>15000){
  item={at:now};item.promise=Promise.resolve().then(load).catch(e=>{if(entries.get(key)===item)entries.delete(key);throw e;});
  entries.set(key,item);if(entries.size>200)entries.delete(entries.keys().next().value);
  return {value:await item.promise,hit:false};
 }
 return {value:await item.promise,hit:true};
}
