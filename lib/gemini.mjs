// The Desk · Gemini client (10 Dec). Server-side only: the key lives in Vercel as GEMINI_API_KEY (sensitive, Production +
// Preview). files: [{ mime:'application/pdf', base64 }] lets Gemini read the PDF itself (two columns, tables). Never import this into browser code and never log the key. Every call is fail-safe: it returns
// { ok:false, error } instead of throwing, and times out, so Gemini being slow or down never blocks a student.
export const GEMINI_DEFAULT_MODEL = 'gemini-2.5-flash';   // Codex: set GEMINI_MODEL to Google's current Flash model if this is retired
export async function geminiJson(prompt, { apiKey = globalThis.process?.env?.GEMINI_API_KEY, model = globalThis.process?.env?.GEMINI_MODEL || GEMINI_DEFAULT_MODEL,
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
