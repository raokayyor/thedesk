import {toneForCv} from './result-tone.mjs';
export function publicResult(row){
 const q=row.input?.quiz||{},tone=toneForCv(row.input?.scoredText||row.input?.cvText||'',{route:row.input?.profile?.targetSector,tests:q.skipped?{skipped:true}:{numerical:q.numericalCorrect,commercial:q.commercialCorrect}});
 return {success:true,readOnly:true,id:row.id,score:tone?.score??null,headline:tone?.headline||"We're double-checking how we read your CV. Your score will be ready shortly."};
}
