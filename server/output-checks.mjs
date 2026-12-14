import {sql} from '../lib/report-store.mjs';
let ready;
export function initOutputChecks(){return ready??=sql().query('CREATE TABLE IF NOT EXISTS desk_output_checks(id bigserial PRIMARY KEY,page text NOT NULL,check_name text NOT NULL,cv_id text,created_at timestamptz NOT NULL DEFAULT now())').catch(e=>{ready=null;throw e;});}
export async function recordOutputChecks(events){if(!events.length)return;await initOutputChecks();const batch=events.slice(0,24);await sql().query('INSERT INTO desk_output_checks(page,check_name,cv_id) SELECT * FROM unnest($1::text[],$2::text[],$3::text[])',[batch.map(e=>e.page),batch.map(e=>e.check),batch.map(e=>e.cvId||null)]);}
export async function recentOutputChecks(){await initOutputChecks();return sql().query('SELECT page,check_name AS check,cv_id AS "cvId",created_at AS at FROM desk_output_checks ORDER BY created_at DESC LIMIT 200');}
