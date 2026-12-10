import {sql} from '../lib/report-store.mjs';
let ready;
export function initReviewQueue(){return ready??=(async()=>{await sql().query(`CREATE TABLE IF NOT EXISTS desk_cv_read_reviews(id text PRIMARY KEY,owner_hash text NOT NULL,account_id text,fingerprint text NOT NULL,status text NOT NULL,missed jsonb NOT NULL,payload jsonb,created_at timestamptz NOT NULL DEFAULT now(),resolved_at timestamptz,UNIQUE(owner_hash,fingerprint))`);await sql().query("ALTER TABLE desk_cv_read_reviews ADD COLUMN IF NOT EXISTS review jsonb NOT NULL DEFAULT '{}'::jsonb");await sql().query('CREATE TABLE IF NOT EXISTS desk_cv_reading_events(id bigserial PRIMARY KEY,assessment_id text NOT NULL,status text NOT NULL,created_at timestamptz NOT NULL DEFAULT now())');})().catch(e=>{ready=null;throw e});}
export async function queueCvRead({id,ownerHash,accountId,fingerprint,check,payload}){
 await initReviewQueue();
 const [row]=await sql().query(`INSERT INTO desk_cv_read_reviews(id,owner_hash,account_id,fingerprint,status,missed,payload,review) VALUES($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8::jsonb) ON CONFLICT(owner_hash,fingerprint) DO UPDATE SET missed=EXCLUDED.missed,review=EXCLUDED.review RETURNING id`,[id,ownerHash,accountId||null,fingerprint,check.status,JSON.stringify(check.missed||[]),payload?JSON.stringify(payload):null,JSON.stringify(check.review||{})]);return row.id;
}
export async function logCvReading(id,status){await initReviewQueue();await sql().query('INSERT INTO desk_cv_reading_events(assessment_id,status) VALUES($1,$2)',[id,status]);}
