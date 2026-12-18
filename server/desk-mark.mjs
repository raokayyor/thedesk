import {saveItem} from '../lib/value-accounts.mjs';
// Only call with a mark freshly computed by the server, never a client score.
export async function recordDeskMark(principal, dial, score, outOf) {
  if (!principal?.startsWith('account:') || !['interview','technical','commercial','hirevue','general'].includes(dial) || !Number.isFinite(score) || !Number.isFinite(outOf) || outOf <= 0) return false;
  try { await saveItem(principal, 'desk-mark', {dial, score, outOf}); return true; }
  catch { console.warn('Desk practice mark not saved'); return false; }
}
