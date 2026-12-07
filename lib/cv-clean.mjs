// Clean a CV before building answers from it (7 Dec, Amelia sample): reviewer notes like "[CONFIRM: …]" never reach an
// answer, and long compound lines ("did X; did Y; did Z") become one claim per line, so the strongest claim can be picked.
// A result clause ("flagged 4 candidates…") stays joined to the action it came from, so the proof keeps its number AND result.
const RESULT_START = /^(flagged|identified|found|won|ranked|raised|saved|cut|grew|increased|reduced|resulting|which (led|meant))\b/i;
const TRAIL = /,\s+(recording|using|including|covering|drawing on|based on)\b[^,]*$/i;   // ", recording revenue … in an Excel table"
export function cleanCvForAnswers(cvText = '') {
  return String(cvText)
    .replace(/\s*\[(?:CONFIRM|CHECK|TODO|NOTE|ADD)[^\]]*\]/gi, '')
    .split('\n').flatMap(line => {
      const t = line.trim(); if (!/;\s/.test(t) || t.split(/\s+/).length < 20) return [line];
      const bullet = (t.match(/^[•\-–*]\s*/) || [''])[0];
      const parts = t.replace(/^[•\-–*]\s*/, '').split(/;\s+/).map(p => p.trim()).filter(Boolean);
      const out = [];
      for (const p of parts) {
        if (out.length && RESULT_START.test(p)) {
          const head = out[out.length - 1].replace(TRAIL, ''); const res = p.split(/\s+and\s+(?=presented|shared|reported|explained)/i)[0];
          const joined = head + ' and ' + res.charAt(0).toLowerCase() + res.slice(1);
          if (joined.split(/\s+/).length <= 27) { out[out.length - 1] = joined; const rest = p.slice(res.length).replace(/^\s*and\s+/i, ''); if (rest) out.push(rest); continue; }
        }
        out.push(p);
      }
      return out.map(p => bullet + p.charAt(0).toUpperCase() + p.slice(1));
    }).join('\n');
}
