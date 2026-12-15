// Superseded 15 Dec by data/practitioner-insights.mjs (one bank for every practitioner). Kept so existing imports work.
import { insightForLine } from './practitioner-insights.mjs';
export const founderNote = faultId => { const n = insightForLine({ faults: [faultId] }); return n ? { by: n.by, note: n.note, video: null } : null; };
