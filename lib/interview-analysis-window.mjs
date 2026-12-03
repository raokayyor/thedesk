// End the analysis screen on time, independently of the transcription service.
export async function analysisWindow(work,{milliseconds=5000,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
 const state={pending:true,value:null,error:null};
 const completion=Promise.resolve().then(work).then(value=>{state.pending=false;state.value=value;return {...state};},error=>{state.pending=false;state.error=error;return {...state};});
 await wait(milliseconds);
 return {...state,completion};
}
