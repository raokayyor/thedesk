export async function cameraOrVoice(mediaDevices,{voiceOnly=false}={}){
 if(voiceOnly)return mediaDevices.getUserMedia({audio:true});
 try{return await mediaDevices.getUserMedia({video:{facingMode:'user'},audio:true});}
 catch{return mediaDevices.getUserMedia({audio:true});}
}
