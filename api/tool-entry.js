import {siteUrl} from '../lib/site-url.mjs';
import {readFile} from 'node:fs/promises';
import {currentAccount,entitlement} from '../lib/accounts.mjs';
import {TOOL_LINKS,TOOL_FILES} from '../lib/tool-links.mjs';
import {apiFailure} from '../lib/report-store.mjs';
export default async function handler(req,res){res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');if(!['GET','HEAD'].includes(req.method))return res.status(405).end();try{
 const file=String(req.query.file||'');let key=TOOL_FILES[file];if(file==='members-only.html')key=({interviews:'interview',assessmentCentres:'assessment',applicationHelp:'application'}[req.query.feature]||req.query.feature);if(!Object.hasOwn(TOOL_LINKS,key))return res.status(404).end();if(!key)return res.status(404).end();
 const account=await currentAccount(req),member=!!account&&(await entitlement(account.id)).active;
 if(TOOL_LINKS[key].public){res.setHeader('Location',TOOL_LINKS[key].path);return res.status(303).end();}
 if(member&&file==='members-only.html'){res.setHeader('Location',TOOL_LINKS[key].full||TOOL_LINKS[key].path);return res.status(303).end();}
 if(!member&&key==='interview'){const q=new URLSearchParams();for(const k of ['id','assessmentId','testing'])if(typeof req.query[k]==='string')q.set(k,req.query[k]);res.setHeader('Location','/interview-taster.html'+(q.size?'?'+q:''));return res.status(303).end();}
 if(member&&key==='practitioners'){res.setHeader('Location','/my.html#practitionerPanel');return res.status(303).end();}
 if(!member&&key==='group'&&req.query.taster!=='group'){const q=new URLSearchParams(Object.entries(req.query).filter(([k])=>k!=='file'));q.set('taster','group');res.setHeader('Location','/group-exercise.html?'+q);return res.status(303).end();}
 let html=await readFile(new URL('../'+(member?(file==='cv.html'?'cv-editor.html':file==='crib-sheet.html'?'ac-crib.html':file):key==='assessment'?'assessment-centre.html':key==='group'?'group-exercise.html':file==='interview-start.html'?'interview-start.html':'trial-tool.html'),import.meta.url),'utf8');
 if(key!=='interview')html=html.replace(/<script\b[^>]*src=["']\/interview-taster-entry\.js(?:\?[^"']*)?["'][^>]*><\/script>/g,'');
 if(!member&&key==='group')html=html.replace('<script src="/tool-preview-access.js"></script>','');
 if(!member&&key==='assessment')html=html.replace('<body>','<body data-trial-hub="1">').replace('</head>','<link rel="stylesheet" href="/assessment-trial.css"></head>').replace('</table></div>','</table></div><div class="trial-rubric-overlay"><div class="trial-rubric-unlock-card"><span>Full scoring guide</span><a class="trial-rubric-unlock" href="/membership-start.html?return=%2Fassessment-centre.html">Unlock with membership →</a></div></div>');
 if(!member&&file==='interview-start.html')html=html.replace('<script src="/tool-preview-access.js"></script>','').replace('<body>','<body data-trial-setup="1">').replace('</head>','<link rel="stylesheet" href="/interview-trial-entry.css"><script>if(matchMedia("(max-width:900px)").matches&&new URLSearchParams(location.search).get("cv")!=="sample")document.documentElement.classList.add("interview-cv-choice");</script><script src="/interview-trial-entry.js" defer></script></head>').replace('<main>','<main><section id="interviewCvChoice" hidden><div class="eyebrow">Interview coach</div><h1>Which CV would you like to use?</h1><p>Use your own CV for a personal answer, or try the interview with Amelia’s sample.</p><a class="btn" id="interviewUseCv" href="/assessment-start.html">Use my CV →</a><p class="small">Your free assessment makes the answer personal to you.</p><button type="button" class="secondary" id="interviewSampleCv">Continue with sample CV →</button></section>').replace('</body>','<script src="/interview-trial-setup.js"></script></body>');
 if(!member)html=html.replace('data-trial-engine=""','data-trial-engine="'+(key==='aptitude'&&req.query.type==='verbal'?'verbal':TOOL_LINKS[key].engine)+'"').replace('data-trial-key=""','data-trial-key="'+key+'"');
 else html=html.replace('</head>','<link rel="stylesheet" href="/trial-mode.css"></head>').replace('</body>','<script type="module" src="/trial-carryover.js"></script></body>');
 html=html.replace(/(<link rel="canonical" href=")[^"]+("s*>)/,'$1'+siteUrl('/'+file)+'$2').replace(/(<meta property="og:url" content=")[^"]+("s*>)/,'$1'+siteUrl('/'+file)+'$2');
 res.setHeader('Content-Type','text/html; charset=utf-8');return req.method==='HEAD'?res.end():res.send(html);
 }catch(error){return apiFailure(res,error)}}
