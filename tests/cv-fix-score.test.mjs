import test from 'node:test';import assert from 'node:assert/strict';
import {withAssessmentTests} from '../server/cv-fix-score.mjs';import {overallScore} from '../lib/cv-fault-framework.mjs';
test('CV review uses the assessment test marks without changing its signed session',()=>{
 const cv='EDUCATION\nUniversity of Leeds\nBSc Economics Expected 2:1\nWORK & LEADERSHIP EXPERIENCE\nPrimark\nSales Assistant Sept 2023 - Present\n• Served 100 customers per shift and reduced queue times by 10%\nSKILLS\nExcel';
 const model={token:'signed-original',session:{originalCv:cv,cv,route:'markets',score:0},progress:{score:0,coreTotal:1}};
 const row={input:{quiz:{numericalCorrect:3,commercialCorrect:4}}};
 const output=withAssessmentTests(model,row),expected=overallScore(cv,{route:'markets',tests:{numerical:3,commercial:4}}).score;
 assert.equal(output.progress.score,expected);assert.equal(output.session.score,expected);assert.equal(output.progress.gain,0);assert.equal(model.session.score,0);assert.equal(output.token,model.token);
 const skipped=withAssessmentTests(model,{input:{quiz:{skipped:true,numericalCorrect:5,commercialCorrect:5}}});
 assert.equal(skipped.progress.score,overallScore(cv,{route:'markets',tests:{skipped:true}}).score);
});
