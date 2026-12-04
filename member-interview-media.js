export async function attachCameraPreview(video,stream,{timeoutMs=5000}={}){
 const track=stream?.getVideoTracks().find(t=>t.readyState==='live');
 if(!track){video.hidden=true;video.srcObject=null;return {ready:false,reason:'audio-only'};}
 video.hidden=false;video.autoplay=true;video.muted=true;video.defaultMuted=true;video.playsInline=true;video.setAttribute('playsinline','');video.setAttribute('muted','');track.enabled=true;video.srcObject=stream;
 return new Promise(resolve=>{let done=false;const events=['loadeddata','canplay','playing','resize'],finish=result=>{if(done)return;done=true;clearTimeout(timer);for(const event of events)video.removeEventListener(event,check);video.removeEventListener('error',error);resolve(result)},check=()=>{if(video.readyState>=2&&video.videoWidth>0&&video.videoHeight>0)finish({ready:true})},error=()=>finish({ready:false,reason:'playback'}),timer=setTimeout(()=>finish({ready:false,reason:'no-frames'}),timeoutMs);for(const event of events)video.addEventListener(event,check);video.addEventListener('error',error);try{Promise.resolve(video.play()).then(check).catch(error);check()}catch{error()}});
}
export function usablePlayback(blobs){return blobs.videoBlob?.size>512?{blob:blobs.videoBlob,video:true}:{blob:blobs.audioBlob,video:false}}
