// UI follow-ups only. Assessment and rewriting engines remain unchanged.
const number = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|dozen|daily|weekly|monthly|every|each)\b/i;
const vague = /^(?:i )?(?:helped|assisted|supported|worked with|worked on|responsible for)\b/i;
const unknown = /^(?:n\/?a|none|not sure|don'?t know|unknown|no idea|nothing)\.?$/i;
export function followUpsFor(line, answers = {}) {
  const did = String(answers.did || '').trim(), who = String(answers.who || '').trim(), changed = String(answers.changed || '').trim();
  if (![did, who, changed].some(Boolean)) return [];
  const context = `${line.text || ''} ${did}`;
  const questions = [];
  if (!did || vague.test(did) || did.split(/\s+/).length < 4) questions.push({key:'did',ask:'What did you personally do? Name the task you completed or the decision you made.',because:'Your answer still leaves your own contribution unclear.'});
  if (!number.test(`${context} ${who}`)) questions.push({key:'who',ask:/train|teach|coach|mentor|new starter/i.test(context)?'How many people did you train, and what did you teach them?':/team|group|society|club/i.test(context)?'How many people were involved, and who relied on your work?':'What was the scale: how many items or people, how much money, or how often?',because:'We still need the scale. If you do not know a figure, say who used the work; do not guess.'});
  if (!changed || unknown.test(changed) || changed.split(/\s+/).length < 4 || /^(?:it |this |we |i )?(?:went well|was good|improved|helped|successful)\.?$/i.test(changed)) questions.push({key:'changed',ask:/train|teach|coach|mentor|new starter/i.test(context)?'What could they do after your training? What changed, or what feedback did you receive?':'What changed after your work? Give an observable result, feedback or a figure you can support.',because:'We cannot turn the action into an achievement without knowing what happened.'});
  else if (!number.test(changed) && /improv|increas|reduc|sav|faster|grew|growth|efficien|quicker/i.test(changed)) questions.push({key:'changed',ask:'You described an improvement. Can you give a before-and-after figure, time saved, or specific feedback?',because:'Make the result specific if you can. A truthful qualitative result is fine; do not invent a number.'});
  return questions.slice(0,3);
}
export function mergeFollowUps(answers, details) {
  const merged = {...answers};
  for (const key of ['did','who','changed']) {
    const detail = String(details[key] || '').trim();
    if (!detail) continue;
    const original = String(merged[key] || '').trim();
    merged[key] = original && !unknown.test(original) && original.toLowerCase() !== detail.toLowerCase() ? original.replace(/[.;]\s*$/, '') + '; ' + detail : detail;
  }
  return merged;
}
