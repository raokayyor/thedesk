import {sql} from '../lib/report-store.mjs';
let ready;
export function initReviewQueue(){return ready??=sql().query(`CREATE TABLE IF NOT EXISTS desk_cv_read_reviews(id text PRIMARY KEY,owner_hash text NOT NULL,account_id text,fingerprint text NOT NULL,status text NOT NULL,missed jsonb NOT NULL,payload jsonb,created_at timestamptz NOT NULL DEFAULT now(),resolved_at timestamptz,UNIQUE(owner_hash,fingerprint))`).catch(e=>{ready=null;throw e});}
export async function queueCvRead({id,ownerHash,accountId,fingerprint,check,payload}){
 await initReviewQueue();
 const [row]=await sql().query(`INSERT INTO desk_cv_read_reviews(id,owner_hash,account_id,fingerprint,status,missed,payload) VALUES($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb) ON CONFLICT(owner_hash,fingerprint) DO UPDATE SET missed=EXCLUDED.missed RETURNING id`,[id,ownerHash,accountId||null,fingerprint,check.status,JSON.stringify(check.missed||[]),payload?JSON.stringify(payload):null]);return row.id;
}
