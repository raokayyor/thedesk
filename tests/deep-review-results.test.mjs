import test from 'node:test';import assert from 'node:assert/strict';import {rewriteMarkup,addedDetailsMarkup} from '../deep-review-results.mjs';import {deepReview,applyAnswers,exportCv} from '../lib/deep-review.mjs';import {cvDocument} from '../server/member-cv-document.mjs';import {unzipSync,strFromU8} from 'fflate';import {extractText} from 'unpdf';
const cv=`Riya Patel
riya@example.com
EDUCATION
University of Exeter
BSc Economics 2024 - 2027
Expected 2:1
WORK EXPERIENCE
PwC Virtual Insight Programme
Participant
- Analysed 3 audit examples and identified 2 reporting errors.
Primark
Retail Sales Assistant 2024 - Present
- Responsible for stock checks
SKILLS & INTERESTS
Technical Skills: Excel, PowerPoint
Interests: Running (Exeter Half Marathon 2025)`;
export const fixture={cv,answers:{slots:{'roleDates:PwC Virtual Insight Programme':'June 2025',languages:'Gujarati (fluent), Spanish (conversational)'}}};
test('unchanged lines show the first exact quality issue without engine jargon or doubled punctuation',()=>{const s=rewriteMarkup({id:'l0',before:'Responsible for stock checks',kept:false,reason:'not clean yet: ignored.',quality:{ok:false,issues:[{text:'Over 30 words: cut it to the action and the result.'},{text:'Do not print this.'}]}});assert(s.includes('We’ve kept your original line.'));assert(s.includes('Over 30 words: cut it to the action and the result.</p>'));assert(!/not clean yet|ignored|Do not print|\.\./.test(s));assert(s.includes('Try again →'));});
test('accepted rewrite has Before / After and Ready only when quality is okay; content is escaped',()=>{const s=rewriteMarkup({id:'l1',before:'<before>',after:'Checked 30 items',kept:true,tierBefore:'hurting',tierAfter:'ready',quality:{ok:true}});assert(s.includes('>Before</p>'));assert(s.includes('>After</p>'));assert(s.includes('Ready ✓'));assert(!s.includes('hurting'));assert(s.includes('&lt;before&gt;'));assert(!rewriteMarkup({kept:true,before:'x',after:'y',quality:{ok:false}}).includes('Ready ✓'));});
test('Also added contains accepted student slot values only and both real downloads retain dates and languages',async()=>{const result=applyAnswers(cv,fixture.answers,{route:'big4'});assert(result.slots.applied.includes('roleDates:PwC Virtual Insight Programme'));assert(result.slots.applied.includes('languages'));const markup=addedDetailsMarkup({...fixture.answers.slots,linkedin:'rejected value'},result.slots.applied,deepReview(cv).slots);assert(markup.includes('Dates: PwC Virtual Insight Programme, June 2025'));assert(markup.includes('Languages: Gujarati (fluent), Spanish (conversational)'));assert(!markup.includes('rejected value'));assert(markup.includes('Word and PDF'));const model=exportCv(result.cv),docx=await cvDocument(model,'docx'),pdf=await cvDocument(model,'pdf');const xml=strFromU8(unzipSync(docx.bytes)['word/document.xml']);const text=(await extractText(new Uint8Array(pdf.bytes),{mergePages:true})).text;for(const value of ['PwC Virtual Insight Programme','June 2025','Gujarati (fluent), Spanish (conversational)']){assert(xml.includes(value),'Word: '+value);assert(text.includes(value),'PDF: '+value);}assert.equal(addedDetailsMarkup(fixture.answers.slots,[]),'');});
