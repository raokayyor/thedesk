import {overallScore,resultTone,runFramework} from '../lib/cv-fault-framework.mjs';
export function withAssessmentTests(model,row){
 const q=row.input?.quiz,tests=q?.skipped?{skipped:true}:{numerical:q?.numericalCorrect,commercial:q?.commercialCorrect};
 const route=model.session.route;
 const before=overallScore(model.session.originalCv,{route,tests}).score;
 const after=overallScore(model.session.cv,{route,tests}).score;
 return {...model,tone:resultTone(after,runFramework(model.session.cv,{route}).hurtingCount),session:{...model.session,scoreStart:before,score:after},progress:{...model.progress,scoreStart:before,score:after,gain:after-before}};
}
