import{assessmentFirms,targetRoute}from'./assessment-targets.mjs';
const EXAMPLES={ib:['Barclays','J.P. Morgan','Goldman Sachs'],markets:['Goldman Sachs','J.P. Morgan','Citi'],am:['BlackRock','Vanguard','Schroders'],big4:['EY','Deloitte','KPMG'],consulting:['EY','Deloitte','PwC'],unsure:['Barclays','BlackRock','EY']};
// Display examples only: never persist these as the student's chosen targets.
export function applicationExampleFirms(profile={}){if(assessmentFirms(profile).length)return [];const route=targetRoute(profile.targetSector||profile.targetDivision||'General Finance');return [...(EXAMPLES[route?.key]||EXAMPLES.unsure)];}
