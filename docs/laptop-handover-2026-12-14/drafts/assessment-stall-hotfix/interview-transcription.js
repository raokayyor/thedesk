import {startLocalRecording} from './lib/interview-local-recording.mjs';
export function startCompactInterviewRecording(stream,{Recorder=globalThis.MediaRecorder,Stream=globalThis.MediaStream}={}){
 function CompactRecorder(s,options={}){if(s.getVideoTracks().length)return new Recorder(s,options);try{return new Recorder(s,{...options,audioBitsPerSecond:32000});}catch{return new Recorder(s,options);}}
 CompactRecorder.isTypeSupported=type=>Recorder.isTypeSupported?.(type)||false;
 return startLocalRecording(stream,{Recorder:CompactRecorder,Stream});
}
export async function transcribeMemberAnswer(blob,fetcher=fetch,{signal,timeoutMs=12000}={}){
 if(!/^audio\//i.test(blob?.type||''))throw Error('Only the audio recording can be transcribed.');
 const deadline=AbortSignal.timeout(timeoutMs),combined=signal?AbortSignal.any([signal,deadline]):deadline;
 const r=await fetcher('/api/interview-transcribe',{method:'POST',headers:{'Content-Type':blob.type},body:blob,signal:combined}),d=await r.json();
 if(!r.ok||!d.text?.trim())throw Error("We couldn't transcribe that. Type your answer, or try again.");return d.text.trim();
}
export function transcriptReview(draft=''){return {text:draft,edited:false,providerText:'',closed:false,edit(text){if(!this.closed){this.text=text;this.edited=true;}},receive(text){if(this.closed)return false;this.providerText=text;if(!this.edited)this.text=text;return true;},useProvider(){if(!this.closed&&this.providerText){this.text=this.providerText;this.edited=false;}},confirm(){const text=this.text.trim();if(!text)return '';this.closed=true;return text;},close(){this.closed=true;}};}
