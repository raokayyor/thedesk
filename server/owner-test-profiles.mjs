import {readExisting} from '../lib/read-existing.mjs';
import {sql} from '../lib/report-store.mjs';
export const OWNER_EMAIL='kayyor.rao@thedeskfinance.co.uk';
export const isDeskOwner=account=>String(account?.email||'').toLowerCase()===OWNER_EMAIL;
let ready;
export function initOwnerTestProfiles(){return ready??=sql().query('CREATE TABLE IF NOT EXISTS desk_owner_test_profiles(account_id text PRIMARY KEY,active_assessment_id text NOT NULL,name text NOT NULL,first_name text NOT NULL,updated_at timestamptz NOT NULL DEFAULT now())').catch(e=>{ready=null;throw e;});}
export async function activeOwnerAssessment(accountId,{readOnly=false}={}){
 if(!accountId)return null;if(!readOnly)await initOwnerTestProfiles();
 return (await readExisting(()=>sql().query(`SELECT d.* FROM desk_owner_test_profiles p JOIN desk_accounts a ON a.id=p.account_id JOIN desk_account_assessments l ON l.account_id=a.id AND l.assessment_id=p.active_assessment_id JOIN desk_assessments d ON d.id=l.assessment_id WHERE p.account_id=$1 AND lower(a.email)=$2 AND d.input->>'ownerTestProfile'='true'`,[accountId,OWNER_EMAIL]),initOwnerTestProfiles))[0]||null;
}
export async function ownerTestProfiles(accountId){await initOwnerTestProfiles();return sql().query(`SELECT d.id,d.input->'profile' AS profile,d.created_at AS "createdAt" FROM desk_accounts a JOIN desk_account_assessments l ON l.account_id=a.id JOIN desk_assessments d ON d.id=l.assessment_id WHERE a.id=$1 AND lower(a.email)=$2 AND d.input->>'ownerTestProfile'='true' ORDER BY d.created_at DESC LIMIT 30`,[accountId,OWNER_EMAIL]);}
export async function selectOwnerTestProfile(accountId,id){await initOwnerTestProfiles();const rows=await sql().query(`INSERT INTO desk_owner_test_profiles(account_id,active_assessment_id,name,first_name) SELECT a.id,d.id,d.input->'profile'->>'name',d.input->'profile'->>'firstName' FROM desk_accounts a JOIN desk_account_assessments l ON l.account_id=a.id JOIN desk_assessments d ON d.id=l.assessment_id WHERE a.id=$1 AND lower(a.email)=$2 AND d.id=$3 AND d.input->>'ownerTestProfile'='true' ON CONFLICT(account_id) DO UPDATE SET active_assessment_id=EXCLUDED.active_assessment_id,name=EXCLUDED.name,first_name=EXCLUDED.first_name,updated_at=now() RETURNING active_assessment_id`,[accountId,OWNER_EMAIL,id]);return !!rows[0];}
export async function clearOwnerTestProfile(accountId){await initOwnerTestProfiles();await sql().query('DELETE FROM desk_owner_test_profiles p USING desk_accounts a WHERE p.account_id=a.id AND p.account_id=$1 AND lower(a.email)=$2',[accountId,OWNER_EMAIL]);}
export async function ownerItemScope(principal){if(!principal?.startsWith('account:'))return '';return (await activeOwnerAssessment(principal.slice(8)))?.id||'';}
export async function ownerScopedData(principal,data){const scope=await ownerItemScope(principal);return scope?{...data,_ownerTestAssessmentId:scope}:data;}
