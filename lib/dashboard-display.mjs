export function dashboardIdentity(data,account){if(!data||!account?.signedIn||data.signedIn)return data;return {...data,signedIn:true,email:account.email||'',explore:false,sample:false,redirect:null,profile:data.report?data.profile:{...data.profile,name:'',firstName:''}};}
export const hasOwnAssessment=data=>!!(data?.report||data?.readiness||data?.hasOwnAssessment||data?.savedCheck);
