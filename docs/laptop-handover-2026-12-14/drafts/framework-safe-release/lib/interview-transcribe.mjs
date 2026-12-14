// The Desk: interview answers transcribed by ElevenLabs speech-to-text (4 Dec, Kayyor: "ElevenLabs transcribes").
// Same key and rules as interview-voice.mjs. Only the answer audio is sent, never the CV. Audio is never stored: it is
// streamed to the provider and dropped; we keep only the text, which is what gets marked.
// API: POST https://api.elevenlabs.io/v1/speech-to-text, header xi-api-key, multipart/form-data with model_id + file.
import { voiceConfigured } from './interview-voice.mjs';
export const transcribeConfigured = voiceConfigured;
export const MAX_AUDIO_BYTES = 8_000_000;          // ~3 minutes of compressed browser audio with headroom
export const AUDIO_TYPES = /^audio\/(webm|ogg|mp4|mpeg|wav|x-m4a|aac)(;.*)?$/i;
export async function transcribeAnswer(audio, mime = 'audio/webm', { fetcher = fetch, model = process.env.ELEVENLABS_STT_MODEL || 'scribe_v2' } = {}) {
  if (!audio || !audio.length || audio.length < 1000) throw Error('Recording too short');
  if (audio.length > MAX_AUDIO_BYTES) throw Error('Recording too long');
  if (!AUDIO_TYPES.test(mime)) throw Error('Unsupported audio type');
  const form = new FormData();
  form.append('model_id', model);
  form.append('language_code', 'en');
  form.append('tag_audio_events', 'false');        // no "(laughter)" in a marked answer
  form.append('timestamps_granularity', 'none');
  form.append('file', new Blob([audio], { type: mime.split(';')[0] }), 'answer.' + (mime.match(/audio\/([a-z0-9-]+)/i)?.[1] || 'webm'));
  const r = await fetcher('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY }, body: form, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw Error('Transcription service unavailable');
  const j = await r.json(); const text = typeof j?.text === 'string' ? j.text.replace(/\s+/g, ' ').trim() : '';
  if (!text) throw Error('Nothing heard');
  return { text: text.slice(0, 6000), language: j.language_code || null };
}
