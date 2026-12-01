import {assessmentFirms} from './assessment-targets.mjs';
import {applicationExampleFirms} from './application-examples.mjs';
import {whyFirmKey} from '../data/why-firm.mjs';
import {buildWhyFirm,gradeWhyFirm} from './why-firm-answer.mjs';
export const STRUCTURED_WHY_VERSION='why-structured-rules-v1';
export function structuredWhy(row, answer='', firm){
 const chosen=assessmentFirms(row.input?.profile), firms=chosen.length?chosen:applicationExampleFirms(row.input?.profile);
 const selected=firm||firms[0];
 if(!selected||!firms.includes(selected))throw Error('Choose a firm from this assessment first.');
 const own=String(answer||'').trim().slice(0,1800), cv=row.input?.cvText||'';
 const built=buildWhyFirm(cv,whyFirmKey(selected));
 if(built.unavailable)return {unavailable:true,errors:built.errors,firm:selected,version:STRUCTURED_WHY_VERSION};
 const draft={...built,script:built.answer,version:STRUCTURED_WHY_VERSION};
 return {draft,answer:built.answer,parts:built.parts,...(own?{originalGrade:gradeWhyFirm(own,whyFirmKey(selected),cv)}:{})};
}
