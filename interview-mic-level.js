export function createInterviewMicLevel({AudioContext=globalThis.AudioContext||globalThis.webkitAudioContext,raf=callback=>globalThis.requestAnimationFrame(callback),caf=id=>globalThis.cancelAnimationFrame(id)}={}){
 let context,source,analyser,frame,host,running=false;
 function stop(){running=false;if(frame)caf?.(frame);frame=null;try{source?.disconnect();analyser?.disconnect()}catch{}source=null;analyser=null;if(host)host.replaceChildren();host=null;}
 function unlock(){if(!AudioContext)return;try{context??=new AudioContext();const resumed=context.resume?.();resumed?.catch(()=>{});}catch{}}
 function start(stream,element){stop();host=element;if(!host)return;running=true;
  host.innerHTML='<div class="interview-mic-label"><i aria-hidden="true"></i><span>Recording · listening</span></div><div class="interview-mic-track" role="meter" aria-label="Microphone input level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><b></b></div>';
  const label=host.querySelector('span'),track=host.querySelector('[role=meter]'),bar=host.querySelector('b');
  try{unlock();if(!context)throw Error();source=context.createMediaStreamSource(stream);analyser=context.createAnalyser();analyser.fftSize=512;source.connect(analyser);const bytes=new Uint8Array(analyser.fftSize);let last=-1;
   const tick=()=>{if(!running||!host?.isConnected)return;const live=stream.getAudioTracks().some(t=>t.readyState==='live'&&t.enabled&&!t.muted);analyser.getByteTimeDomainData(bytes);let sum=0;for(const v of bytes)sum+=((v-128)/128)**2;const level=live&&context.state==='running'?Math.min(100,Math.round(Math.sqrt(sum/bytes.length)*800)):0;
    if(level!==last){bar.style.width=level+'%';track.setAttribute('aria-valuenow',String(level));host.classList.toggle('is-speaking',level>2);last=level;}
    label.textContent=!live?'Recording · no microphone signal':context.state!=='running'?'Recording · level unavailable':level>2?'Recording · speaking':'Recording · listening';frame=raf(tick);
   };tick();
  }catch{label.textContent='Recording · level unavailable';}
 }
 function dispose(){stop();context?.close?.().catch(()=>{});context=null;}
 return {unlock,start,stop,dispose};
}
