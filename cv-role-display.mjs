import {displayRole,cleanName} from './lib/garble-guard.mjs';
import {exportCv} from './lib/cv-template.mjs';
import {parseCv,roleLabel} from './lib/cv-fault-framework.mjs';
import {safeCvText,safeCvRole} from './cv-output-guard.mjs';
export const cleanRolePart=value=>{const r=safeCvRole({org:value});return r.employer==='your most recent role'?'':r.employer;};
export function roleFields(raw='',entry={}){const parts=String(raw).split(' · ');if(parts.length===2){const norm=s=>cleanName(s).toLowerCase().replace(/[^a-z0-9]/g,''),known=norm(entry.org||'');const [a,b]=parts;return known&&known.startsWith(norm(b))&&!known.startsWith(norm(a))?{org:b,title:a}:{org:a,title:b};}if(entry.org||entry.title)return entry;const [title='',...org]=roleLabel(String(raw)).split(' · ');return {org:org.join(' · '),title};}
export function cleanRoleLabel(role=''){return safeCvRole(roleFields(role)).label;}
export function cvRoleLabel(cv,line,role=''){
 if(cv&&line){const entry=exportCv(cv).sections.flatMap(s=>s.entries||[]).find(e=>(e.bullets||[]).some(b=>b.replace(/\s+/g,' ').trim()===String(line).replace(/\s+/g,' ').trim()));role=role||parseCv(cv).lines.find(l=>l.text.replace(/\s+/g,' ').trim()===String(line).replace(/\s+/g,' ').trim())?.role||'';if(entry)return safeCvRole(roleFields(role,entry)).label;}
 return role?cleanRoleLabel(role):'Your example';
}
