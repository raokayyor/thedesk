import {sql} from '../lib/report-store.mjs';
import {saveItem} from '../lib/value-accounts.mjs';
import {CONCEPT_KEYS} from '../lib/concept-practice.mjs';
import {coreConcepts} from './hub-access.mjs';
export async function learningProgress(account){if(!account)return {signedIn:false,available:true,completed:[]};const rows=await sql().query("SELECT kind,data FROM desk_value_items WHERE principal=$1 AND kind IN ('hub-completion','concept-test')",['account:'+account.id]);const allowed=new Set(coreConcepts({member:true}).map(t=>t.id)),done=new Set();for(const row of rows){const id=row.kind==='hub-completion'?row.data?.id:Object.keys(CONCEPT_KEYS).find(id=>CONCEPT_KEYS[id]===row.data?.key);if(allowed.has(id))done.add(id);}return {signedIn:true,available:true,completed:[...done]};}
export async function recordLearningCompletion(account,id,mark){if(!account)return;await saveItem('account:'+account.id,'hub-completion',{id,score:mark.score,max:mark.max});}
