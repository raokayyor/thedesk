// Realtime microphone transcription with a short-lived server-issued token.
(()=>{let primed=null;
function release(){if(!primed)return;primed.warm?.stop();primed.gain?.disconnect();primed.context.close().catch(()=>{});primed=null;}
function unlock(){try{if(!primed||primed.context.state==='closed'){const Context=window.AudioContext||window.webkitAudioContext;const context=new Context();primed={context};if(context.createOscillator){primed.warm=context.createOscillator();primed.gain=context.createGain();primed.gain.gain.value=0;primed.warm.connect(primed.gain);primed.gain.connect(context.destination);primed.warm.start();}}primed.context.resume().catch(()=>{});}catch{release();}}
window.DeskTeaserTranscript={unlock,release,start(stream,onText,onStatus,onLevel=()=>{}){
 const s={queue:[],committed:'',text:'',ready:false,stopping:false};let resolveFlush;
 function cleanup(){clearTimeout(s.timeout);clearTimeout(s.closeTimer);clearInterval(s.monitor);s.node?.disconnect();s.source?.disconnect();s.gain?.disconnect();s.context?.close().catch(()=>{});if(s.socket&&s.socket.readyState<2)s.socket.close();resolveFlush?.();}
 const fail=()=>{if(s.failed||s.stopping)return;s.failed=true;cleanup();onStatus('Live connection unavailable. Your transcript will appear after you stop.');};
 s.timeout=setTimeout(fail,12000);
 (async()=>{
  const Context=window.AudioContext||window.webkitAudioContext;const prepared=primed;primed=null;s.context=prepared?.context||new Context();prepared?.warm?.stop();prepared?.gain?.disconnect();if(s.context.state!=='running')await s.context.resume();if(s.stopping||s.failed){cleanup();return;}
  onStatus('Connecting live captions…');
  const sendPcm=samples=>{if(s.stopping||s.failed)return;s.lastAudio=Date.now();let peak=0;for(const value of samples)peak=Math.max(peak,Math.abs(value));if(peak>0.003)s.lastSound=Date.now();onLevel(peak);const ratio=s.context.sampleRate/16000,count=Math.floor(samples.length/ratio),data=new Uint8Array(count*2),view=new DataView(data.buffer);for(let i=0;i<count;i++){let value=0;const begin=Math.floor(i*ratio),end=Math.min(samples.length,Math.max(begin+1,Math.floor((i+1)*ratio)));for(let j=begin;j<end;j++)value+=samples[j];value=Math.max(-1,Math.min(1,value/(end-begin)));view.setInt16(i*2,Math.round(value*32767),true);}let binary='';for(const b of data)binary+=String.fromCharCode(b);const message=JSON.stringify({message_type:'input_audio_chunk',audio_base_64:btoa(binary),sample_rate:16000});if(s.ready&&s.socket.readyState===1)s.socket.send(message);else if(s.queue.length<100)s.queue.push(message);};
  s.source=s.context.createMediaStreamSource(new MediaStream(stream.getAudioTracks()));s.gain=s.context.createGain();s.gain.gain.value=0;
  try{if(!s.context.audioWorklet||typeof AudioWorkletNode==='undefined')throw Error('Worklet unavailable');await s.context.audioWorklet.addModule('/interview-pcm-worklet.js');if(s.stopping||s.failed){cleanup();return;}s.node=new AudioWorkletNode(s.context,'desk-pcm-capture');s.node.port.onmessage=e=>sendPcm(e.data);}
  catch{if(s.stopping||s.failed){cleanup();return;}s.node=s.context.createScriptProcessor(4096,1,1);s.node.onaudioprocess=e=>sendPcm(e.inputBuffer.getChannelData(0));}
  const fallbackCapture=()=>{if(s.fallback||s.stopping||s.failed)return;s.fallback=true;s.source.disconnect();s.node.disconnect();s.node=s.context.createScriptProcessor(4096,1,1);s.node.onaudioprocess=e=>sendPcm(e.inputBuffer.getChannelData(0));s.source.connect(s.node);s.node.connect(s.gain);s.context.resume().catch(fail);};
  s.source.connect(s.node);s.node.connect(s.gain);s.gain.connect(s.context.destination);s.captureStarted=Date.now();s.monitor=setInterval(()=>{if(s.stopping||s.failed)return;const now=Date.now();if(now-(s.lastAudio||s.captureStarted)>1500)fallbackCapture();if(s.ready&&now-s.captureStarted>8000&&!s.text){if(!s.lastSound||now-s.lastSound>5000)onStatus('No microphone sound detected. Check your microphone input and speak close to it.');else onStatus('Microphone sound detected. Waiting for live captions…');}},1000);
  const r=await fetch('/api/interview-live-token',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(12000)});const d=await r.json();if(s.stopping||s.failed){cleanup();return;}if(!r.ok||!d.token)throw Error('token');
  const params=new URLSearchParams({model_id:'scribe_v2_realtime',token:d.token,audio_format:'pcm_16000',language_code:'en',commit_strategy:'vad',vad_silence_threshold_secs:'0.7',vad_threshold:'0.15',min_speech_duration_ms:'100'});s.socket=new WebSocket('wss://api.elevenlabs.io/v1/speech-to-text/realtime?'+params);
  s.socket.onmessage=e=>{if(s.failed)return;let d;try{d=JSON.parse(e.data);}catch{return;}
   if(d.message_type==='session_started'){clearTimeout(s.timeout);s.ready=true;for(const m of s.queue)s.socket.send(m);s.queue=[];onStatus('Listening — your words will appear as you speak.');}
   else if(d.message_type==='partial_transcript'){s.text=(s.committed+' '+(d.text||'')).trim();onText(s.text);if(s.text)onStatus('Listening — your words will appear as you speak.');}
   else if(d.message_type==='committed_transcript'){s.committed=(s.committed+' '+(d.text||'')).trim();s.text=s.committed;onText(s.text);if(s.stopping)cleanup();}
   else if(d.error||/error|rate_limited|quota_exceeded/.test(d.message_type||''))fail();
  };s.socket.onerror=fail;s.socket.onclose=()=>{if(!s.stopping)fail();};
 })().catch(fail);
 return {cancel(){s.stopping=true;cleanup();},async finish(){if(s.stopping)return s.text;s.stopping=true;s.node?.disconnect();s.source?.disconnect();if(s.ready&&s.socket?.readyState===1){const pending=new Promise(resolve=>resolveFlush=resolve);s.socket.send(JSON.stringify({message_type:'input_audio_chunk',audio_base_64:btoa('\0'.repeat(3200)),sample_rate:16000,commit:true}));s.closeTimer=setTimeout(cleanup,1500);await pending;}else cleanup();return s.failed?'':s.text;}};
}};
})();
