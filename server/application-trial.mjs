import {applicationReasons} from './answer-reason.mjs';
import {readFile} from 'node:fs/promises';
import {applicationSet} from '../lib/member-applications.mjs';
import {firmList,resolveFirm} from '../lib/firm-interview.mjs';
import {applicationRoute} from '../application-route.mjs';
let sample;
export async function applicationTrial(){
 const selected=resolveFirm('Barclays');
 if(!selected)throw Object.assign(Error('Choose one of the available firm packs.'),{status:400});
 sample??=readFile(new URL('../samples/amelia-report.json',import.meta.url),'utf8').then(JSON.parse);
 const cv=(await sample).cv?.text;if(typeof cv!=='string'||cv.length<100)throw Error('Amelia’s sample CV is unavailable.');
 const model=applicationReasons(applicationSet(cv,{route:applicationRoute(selected.label,'ibd'),firm:selected.label}),cv),open=['whyFirm'];
 const questions=[...open.map(theme=>model.questions.find(q=>q.theme===theme)).filter(Boolean),...model.questions.filter(q=>!open.includes(q.theme)).map(q=>({theme:q.theme,question:q.question,locked:true}))];
 return {...model,questions,trial:true,member:false,sample:'Amelia',firmKey:selected.key,firmChoices:firmList(),hasCv:true};
}
