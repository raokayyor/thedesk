// The Desk · shared helpers for the community pages (community, interview reports, peer mocks).
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const initials = n => String(n || '?').split(/\s+/).map(x => x[0] || '').join('').slice(0, 2).toUpperCase();
export function ago(d) {
  const s = Math.max(0, (Date.now() - new Date(d)) / 1000);
  if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + 'm ago'; if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  if (s < 7 * 86400) return Math.floor(s / 86400) + 'd ago';
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
export async function api(url) { try { const r = await fetch(url, { credentials: 'same-origin' }); return await r.json(); } catch (e) { return { error: 'Couldn’t load this. Check your connection.' }; } }
export async function post(url, body) {
  try { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); const d = await r.json().catch(() => ({})); return r.ok ? d : { error: d.error || 'Something went wrong. Try again.', status: r.status, ...d }; }
  catch (e) { return { error: 'Couldn’t reach The Desk. Check your connection.' }; }
}
export const track = id => { try { window.deskTrack && window.deskTrack('click', { id }); } catch (e) { } };
export const GUIDELINES = `<ul class="gl">
  <li><b>Be kind and fair.</b> Everyone here is nervous about the same thing. No bullying, harassment or put-downs.</li>
  <li><b>Keep it about preparing.</b> No dating, selling, recruiting for other services or spam.</li>
  <li><b>Keep personal details private.</b> Don’t share phone numbers, addresses or social handles. Use the peer mock’s video-call link, and leave a call that makes you uncomfortable.</li>
  <li><b>No test answers or confidential material.</b> Interview themes are fine. Online test questions, and anything a firm asked you to keep confidential, are not.</li>
  <li><b>Be honest.</b> Only report interviews you actually had.</li>
  <li><b>18 and over only.</b></li>
  <li>Use <b>⋯ Report</b> or <b>Block</b> if something isn’t right. We review every report, and remove content or people who break these rules.</li></ul>`;
// Report or block, from a feed item or a peer mock.
export function flagDialog(kind, id, reasons, after) {
  const d = document.getElementById('dlg');
  d.innerHTML = `<form method="dialog" class="dlg"><h3>Report or block</h3>
    <label class="field"><span class="label">What’s wrong?</span><select id="fr">${reasons.map(r => `<option>${esc(r)}</option>`).join('')}</select></label>
    <label class="field"><span class="label">Anything else we should know (optional)</span><textarea id="fnote" maxlength="300" style="min-height:80px"></textarea></label>
    <p class="mute" style="font-size:14px;margin:8px 0 0">If someone is in danger, call 999. We review reports, usually within a day.</p>
    <div class="row"><button class="btn or" value="flag" id="fgo">Send report</button><button class="btn ghost" value="block" id="fblock">Block this person</button><button class="btn ghost" value="cancel">Cancel</button></div><p class="mute" id="fmsg" role="status"></p></form>`;
  d.showModal();
  d.querySelector('#fgo').onclick = async e => { e.preventDefault(); const out = await post('/api/community', { action: 'flag', kind, id, reason: d.querySelector('#fr').value, note: d.querySelector('#fnote').value }); d.querySelector('#fmsg').textContent = out.error || 'Thanks. We’ll review it.'; if (!out.error) setTimeout(() => d.close(), 900); };
  d.querySelector('#fblock').onclick = async e => { e.preventDefault(); const out = await post('/api/community', { action: 'block', kind, id }); if (out.error) { d.querySelector('#fmsg').textContent = out.error; return; } d.close(); after && after(); };
}
