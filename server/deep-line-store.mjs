import {sql} from '../lib/report-store.mjs';
let ready;
export function initLineReviews(){return ready??=sql().query(`CREATE TABLE IF NOT EXISTS desk_deep_line_sessions(assessment_id text PRIMARY KEY,account_id text NOT NULL,data jsonb NOT NULL,revision integer NOT NULL DEFAULT 0,updated_at timestamptz NOT NULL DEFAULT clock_timestamp())`).catch(e=>{ready=null;throw e;});}
export async function lineReviewFor(assessmentId){await initLineReviews();return (await sql().query('SELECT data,revision,updated_at FROM desk_deep_line_sessions WHERE assessment_id=$1',[assessmentId]))[0]||null;}
