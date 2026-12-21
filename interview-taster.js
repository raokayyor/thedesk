import {freeInterviewResult} from './free-interview-result.mjs';
import {cameraOrVoice} from './interview-permissions.mjs';
import {createInterviewMicLevel} from './interview-mic-level.js';
import {createTranscriptReview} from './interview-transcript-review.js';
import{freeInterviewQuestion}from'./lib/free-interview.mjs';import{markAnswer}from'./lib/competency-rubric.mjs';import{startLocalRecording,transcribeAudioOnly}from'./lib/interview-local-recording.mjs';import{analysisWindow}from'./lib/interview-analysis-window.mjs';
const micLevel=createInterviewMicLevel();
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const track=event=>fetch('/api/result-event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,block:'interview_taster'}),keepalive:true}).catch(()=>{});
let stream=null,local=null,live=null,tick=null,transcript='',playbackUrl='',busy=false,leaving=false,screen='ready',question=freeInterviewQuestion().question;
const transcriptReview=createTranscriptReview();
let analysisRun=0,analysisAbort=null;
function cancelAnalysis(){analysisRun++;analysisAbort?.abort();analysisAbort=null;}
let questionAudio=null,questionAudioUrl='',voiceAbort=null,voiceRun=0;
function stopQuestionVoice(){voiceRun++;voiceAbort?.abort();questionAudio?.pause();}
function unlockQuestionVoice(){if(questionAudio)return;questionAudio=new Audio();questionAudio.src='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';questionAudio.play().then(()=>questionAudio.pause()).catch(()=>{});}
async function speakQuestion(){const run=++voiceRun;$('listenQuestion').disabled=true;$('voiceStatus').textContent='Loading the question voice…';try{if(!questionAudioUrl){voiceAbort=new AbortController();const timeout=setTimeout(()=>voiceAbort.abort(),15000);try{const r=await fetch('/api/interview-voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:question}),signal:voiceAbort.signal});if(!r.ok)throw Error();questionAudioUrl=URL.createObjectURL(await r.blob());}finally{clearTimeout(timeout);}}if(run!==voiceRun||screen!=='think')return;questionAudio??=new Audio();questionAudio.src=questionAudioUrl;await questionAudio.play();$('voiceStatus').textContent='';}catch{if(run===voiceRun)$('voiceStatus').textContent='Read the question above, or tap Listen to try again.';}finally{$('listenQuestion').disabled=false;}}
const qs=new URLSearchParams(location.search),id=qs.get('id')||qs.get('assessmentId'),sampleRequested=qs.get('cv')==='sample'||qs.get('sample')==='amelia';
function applyQuestion(model){question=model.question;document.querySelectorAll('[data-question]').forEach(e=>e.textContent=question);document.querySelectorAll('[data-question-why]').forEach(e=>{e.textContent=model.why||'';e.hidden=!model.why;});}
applyQuestion(freeInterviewQuestion());
const context=fetch('/api/interview-context'+(sampleRequested?'?taster=1&cv=sample':id?'?id='+encodeURIComponent(id):''),{credentials:'same-origin',signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():null).then(d=>applyQuestion(freeInterviewQuestion(d?.cv?.text||'',d?.profile?.targetSector||d?.profile?.targetDivision||''),d?.sample===true)).catch(()=>{});
function show(value){screen=value;document.querySelectorAll('[data-screen]').forEach(e=>e.hidden=e.dataset.screen!==value);window.scrollTo(0,0);}
function clearMedia(){micLevel.stop();window.DeskTeaserTranscript.release?.();live?.cancel();live=null;local?.cancel();local=null;stream?.getTracks().forEach(t=>t.stop());stream=null;$('cameraPreview').srcObject=null;}
const getMedia=options=>cameraOrVoice(navigator.mediaDevices,options);
function microphoneLevel(peak){const level=Math.min(100,Math.round(peak*300));$('microphoneBar').style.width=level+'%';$('microphoneMeter').setAttribute('aria-valuenow',String(level));$('microphoneSignal').textContent=level>1?'Speaking':'Microphone';$('microphoneSignal').classList.toggle('speaking',level>1);}
function think(){show('think');track('interview_think');speakQuestion();const end=Date.now()+30000;const update=()=>{const left=Math.max(0,Math.ceil((end-Date.now())/1000));$('thinkTime').textContent='0:'+String(left).padStart(2,'0');$('thinkRing').style.setProperty('--left',left/30);if(!left)answer();};clearInterval(tick);update();tick=setInterval(update,250);}
async function ready({voiceOnly=false}={}){if(busy)return;micLevel.unlock();unlockQuestionVoice();cancelAnalysis();busy=true;$('startInterview').disabled=true;$('readyStatus').textContent='Allow your camera and microphone to begin.';try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Recording is unavailable in this browser.');clearMedia();window.DeskTeaserTranscript.unlock?.();stream=await getMedia({voiceOnly});if(leaving){clearMedia();return;}await context;think();}catch(e){clearMedia();show('ready');$('readyStatus').textContent='Answer by voice. Allow your microphone to begin.';$('voiceOnlyInterview').hidden=false;}finally{busy=false;$('startInterview').disabled=false;}}
async function answer(){if(screen!=='think'||busy)return;busy=true;stopQuestionVoice();clearInterval(tick);try{if(!stream?.getAudioTracks().some(t=>t.readyState==='live'))stream=await getMedia();stream.getAudioTracks().forEach(t=>t.enabled=true);transcript='';$('captions').textContent='';$('recordStatus').textContent='';microphoneLevel(0);$('answerDone').disabled=false;local=startLocalRecording(stream);micLevel.start(stream,$('freeMicLevel'));live=window.DeskTeaserTranscript.start(stream,text=>{transcript=text;$('captions').textContent=text;},text=>$('recordStatus').textContent=text,microphoneLevel);$('audioOnly').hidden=stream.getVideoTracks().length>0;$('cameraPreview').hidden=!$('audioOnly').hidden;$('cameraPreview').srcObject=stream;$('cameraPreview').play().catch(()=>{});show('answer');track('interview_record');const start=Date.now();const update=()=>{const elapsed=Math.min(120,Math.floor((Date.now()-start)/1000));$('answerTime').textContent=Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0');if(elapsed>=120)finish();};tick=setInterval(update,250);update();}catch{clearMedia();show('ready');$('readyStatus').textContent='Recording could not start. Please allow your microphone and try again.';}finally{busy=false;}}
function renderAnalysis(state,run){
 if(leaving||run!==analysisRun)return;
 const review=transcriptReview.receive(state,transcript);$('reviewTranscript').value=review.text;$('markReviewed').disabled=!review.canMark;$('reviewWatchBack').disabled=!playbackUrl;$('reviewWatchBack').textContent=$('reviewWatchBack').textContent;
 $('reviewStatus').textContent=review.pending?'We’re still finishing the transcript. You can correct the words already captured, or wait for the rest.':review.failed?'Some words may be missing. Play your recording and correct the transcript before marking.':review.dirty?'Transcription finished. Your edits have been kept.':'Correct any words we missed, then mark your answer.';
 show('review');
}
function markReviewed(){const text=transcriptReview.confirm();if(!text){$('reviewStatus').textContent='Add your answer to the transcript before marking.';return;}cancelAnalysis();transcript=text;const mark=markAnswer(text,'teamwork');$('freeResultBody').innerHTML=freeInterviewResult(mark);$('resultWatchBack').disabled=!playbackUrl;show('mark');track('interview_marked');}
async function finish(){
 if(busy||screen!=='answer')return;busy=true;clearInterval(tick);const run=++analysisRun,recording=local,liveCapture=live,recordedStream=stream;analysisAbort=new AbortController();const controller=analysisAbort,signal=controller.signal;const transcriptionDeadline=setTimeout(()=>controller.abort(),60000);
 transcriptReview.reset();$('reviewTranscript').value='';micLevel.stop();show('analysing');$('answerDone').disabled=true;$('reviewWatchBack').disabled=true;
 const result=await analysisWindow(async()=>{
  let text=transcript,failed=false;
  try{
   const {audioBlob,videoBlob}=await recording.stop();
   if(run!==analysisRun||leaving)return {transcript:'',failed:true};
   if(playbackUrl)URL.revokeObjectURL(playbackUrl);const replay=videoBlob?.size?videoBlob:audioBlob;playbackUrl=replay?.size?URL.createObjectURL(replay):'';$('localPlayback').src=playbackUrl;$('reviewWatchBack').textContent=videoBlob?.size?'▶ Watch yourself back':'▶ Listen to your answer';$('reviewWatchBack').disabled=!playbackUrl;recordedStream?.getTracks().forEach(t=>t.stop());if(stream===recordedStream)$('cameraPreview').srcObject=null;
   try{text=await liveCapture?.finish()||transcript||text;if(!text&&audioBlob.size)text=await transcribeAudioOnly(audioBlob,fetch,FileReader,{signal});}catch{failed=true;text=transcript||text;}
   return {transcript:text,failed};
  }catch(error){console.warn('interview_recording_finish',error?.name,error?.message);throw error;}finally{
   clearTimeout(transcriptionDeadline);liveCapture?.cancel();recordedStream?.getTracks().forEach(t=>t.stop());
   if(local===recording)local=null;if(live===liveCapture)live=null;if(stream===recordedStream){stream=null;$('cameraPreview').srcObject=null;}
  }
 });
 if(leaving||run!==analysisRun)return;busy=false;renderAnalysis(result,run);
 if(result.pending)result.completion.then(state=>renderAnalysis(state,run));
}

$('reviewTranscript').oninput=()=>{const review=transcriptReview.edit($('reviewTranscript').value);$('markReviewed').disabled=!review.canMark;};$('markReviewed').onclick=markReviewed;$('reviewWatchBack').onclick=()=>{if(playbackUrl)$('playback').showModal();};$('reviewRetry').onclick=()=>ready();
$('listenQuestion').onclick=()=>{unlockQuestionVoice();speakQuestion();};$('startInterview').onclick=ready;$('answerNow').onclick=()=>{window.DeskTeaserTranscript.unlock?.();answer();};$('answerDone').onclick=finish;$('retryInterview').onclick=async()=>{track('interview_retry');if(playbackUrl){URL.revokeObjectURL(playbackUrl);playbackUrl='';$('localPlayback').removeAttribute('src');}await ready();};$('reviewWatchBack').onclick=()=>{if(playbackUrl)$('playback').showModal();};$('closePlayback').onclick=()=>{$('localPlayback').pause();$('playback').close();};$('playback').addEventListener('close',()=>$('localPlayback').pause());document.querySelectorAll('[data-interview-lock]').forEach(a=>a.onclick=()=>track('interview_lock_click'));window.addEventListener('pagehide',()=>{leaving=true;cancelAnalysis();stopQuestionVoice();if(questionAudioUrl)URL.revokeObjectURL(questionAudioUrl);clearInterval(tick);clearMedia();if(playbackUrl)URL.revokeObjectURL(playbackUrl);});track('interview_ready');

$('voiceOnlyInterview').onclick=()=>ready({voiceOnly:true});
$('resultWatchBack').onclick=()=>{if(playbackUrl)$('playback').showModal();};

if(qs.get("view")==="question")show("think");
