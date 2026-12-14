import {rebuildLine,rebuildAndScore} from './lib/line-rebuild.mjs';
import {overallScore} from './lib/cv-fault-framework.mjs';
import {addCvLine} from './lib/cv-template-check.mjs';
export function previewReviewLine(session,item,answers){
 const supplied=Object.hasOwn(answers,'edit')?{did:answers.edit,result:''}:answers;
 if(item.kind==='line'&&Object.hasOwn(answers,'edit')){const built=rebuildLine('',supplied),idx=session.workingCv.indexOf(item.original);if(!built.changed||idx<0)return {...built,line:item.original,before:session.score,after:session.score,cvText:session.workingCv};const cvText=session.workingCv.slice(0,idx)+built.line+session.workingCv.slice(idx+item.original.length);return {...built,before:overallScore(session.workingCv,{route:session.route,tests:session.tests}).score,after:overallScore(cvText,{route:session.route,tests:session.tests}).score,cvText};}
 if(item.kind==='line')return rebuildAndScore(session.workingCv,item.original,supplied,{route:session.route,tests:session.tests});
 const built=rebuildLine('',supplied);if(!built.changed)return {...built,before:session.score,after:session.score,cvText:session.workingCv};
 const add=addCvLine(session.workingCv,built.line);return {...built,before:session.score,after:overallScore(add.text,{route:session.route,tests:session.tests}).score,cvText:add.text,canAdd:add.added};
}
