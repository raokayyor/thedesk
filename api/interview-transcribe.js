import {sameOrigin,owner,sql} from '../lib/report-store.mjs';
import {transcribeConfigured,transcribeAnswer,MAX_AUDIO_BYTES,AUDIO_TYPES} from '../lib/interview-transcribe.mjs';
export const config={api:{bodyParser:false}};
// POST raw audio (Content-Type: audio/webm etc). Returns { text }. Members only via owner(); 80 calls/day like voice.
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 if(req.method==='GET')return res.json({enabled:transcribeConfigured()});
 if(req.method!=='POST')return res.status(405).end();
 if(!sameOrigin(req,res))return;
 if(!transcribeConfigured())return res.status(503).json({error:'Transcription is not configured yet. You can type your answer.'});
 const mime=String(req.headers['content-type']||'');if(!AUDIO_TYPES.test(mime))return res.status(415).json({error:'Unsupported recording format.'});
 const who=owner(req,res);if(!who)return res.status(401).json({error:'Sign in to use transcription.'});
 const chunks=[];let size=0;
 try{for await(const c of req){size+=c.length;if(size>MAX_AUDIO_BYTES)return res.status(413).json({error:'Recording too long. Keep answers under 3 minutes.'});chunks.push(c);}}catch{return res.status(400).json({error:'Upload failed.'})}
 try{
  await sql().query('CREATE TABLE IF NOT EXISTS desk_stt_limits (owner_hash text NOT NULL, day date NOT NULL, calls integer NOT NULL DEFAULT 0, PRIMARY KEY(owner_hash,day))');
  const allowed=await sql().query('INSERT INTO desk_stt_limits(owner_hash,day,calls) VALUES($1,CURRENT_DATE,1) ON CONFLICT(owner_hash,day) DO UPDATE SET calls=desk_stt_limits.calls+1 WHERE desk_stt_limits.calls<80 RETURNING calls',[who]);
  if(!allowed.length)return res.status(429).json({error:'Daily transcription allowance reached. You can type your answer.'});
  const out=await transcribeAnswer(Buffer.concat(chunks),mime);return res.status(200).json({text:out.text});
 }catch(e){return res.status(/short|Nothing/.test(e.message)?422:503).json({error:/short|Nothing/.test(e.message)?'We couldn\'t hear an answer. Try again closer to the mic.':'Transcription is temporarily unavailable. You can type your answer.'})}
}
