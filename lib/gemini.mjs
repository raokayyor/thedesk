// The Desk · Gemini client (10 Dec). Server-side only: the key lives in Vercel as GEMINI_API_KEY (sensitive, Production +
// Preview). files: [{ mime:'application/pdf', base64 }] lets Gemini read the PDF itself (two columns, tables). Never import this into browser code and never log the key. Every call is fail-safe: it returns
// { ok:false, error } instead of throwing, and times out, so Gemini being slow or down never blocks a student.
export const GEMINI_DEFAULT_MODEL = 'gemini-2.5-flash';   // Codex: set GEMINI_MODEL to Google's current Flash model if this is retired
// If the model name is retired (404), ask Google which models this key can use and pick the newest stable one.
let _picked = null;
export function pickModel(names = [], prefer = 'flash') {
  const ok = names.map(n => n.replace(/^models\//, '')).filter(n => /^gemini-\d/.test(n) && !/(lite|preview|exp|tts|image|audio|live|embedding|thinking|vision)/i.test(n));
  const ver = n => (n.match(/^gemini-(\d+(?:\.\d+)?)/) || [0, '0'])[1] * 1;
  const kind = ok.filter(n => n.includes(prefer)); const pool = kind.length ? kind : ok;
  return pool.sort((a, b) => ver(b) - ver(a) || a.length - b.length)[0] || null;
}
async function discoverModel(apiKey, fetchImpl, prefer) {
  if (_picked) return _picked;
  try { const r = await fetchImpl('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': apiKey } });
    if (!r.ok) return null; const j = await r.json();
    _picked = pickModel((j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name), prefer);
    return _picked; } catch { return null; }
}
export async function geminiJson(prompt, opts = {}) {
  const r = await geminiCall(prompt, opts);
  if (r.ok || r.error !== 'http_404' || opts._retried) return r;
  const m = await discoverModel(opts.apiKey ?? globalThis.process?.env?.GEMINI_API_KEY, opts.fetchImpl || globalThis.fetch, opts.prefer || 'flash');
  return m ? geminiCall(prompt, { ...opts, model: m, _retried: true }) : r;
}
async function geminiCall(prompt, { apiKey = globalThis.process?.env?.GEMINI_API_KEY, model = globalThis.process?.env?.GEMINI_MODEL || GEMINI_DEFAULT_MODEL,
  fetchImpl = globalThis.fetch, timeoutMs = 20000, temperature = 0, files = [], json = true } = {}) {
  if (!apiKey) return { ok: false, error: 'no_key' };
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', signal: ctl.signal,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [...files.filter(f => f && f.base64).map(f => ({ inline_data: { mime_type: f.mime || 'application/pdf', data: f.base64 } })), { text: prompt }] }], generationConfig: { temperature, responseMimeType: json ? 'application/json' : 'text/plain' } }),
    });
    if (!r.ok) return { ok: false, error: `http_${r.status}` };
    const j = await r.json();
    const text = j?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
    if (!json) return text ? { ok: true, text, model } : { ok: false, error: 'empty' };
    try { return { ok: true, data: JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')), model }; }
    catch { return { ok: false, error: 'bad_json' }; }
  } catch (e) { return { ok: false, error: e?.name === 'AbortError' ? 'timeout' : 'network' }; }
  finally { clearTimeout(timer); }
}
// Plain-text answer (for Claude's "ask Gemini" second opinions)
export const geminiText = (prompt, opts = {}) => geminiJson(prompt, { temperature: 0.3, timeoutMs: 90000, ...opts, json: false });
