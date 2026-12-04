// The Desk: the human layer on the CV framework (4 Dec, Kayyor: "the practitioner comments… the tips, the advice").
// Short, plain tips from the inside, each tied to WHAT TRIGGERED IT (a missing box, a layout note, a line fault),
// so the advice always explains something on THIS student's CV. Distilled from the sources in docs/SUPER-TEMPLATE.md.
// Attribution rule (unchanged): a tip shows a person's name ONLY when that person has approved its wording.
// Until then `by` is null and the UI shows "Tip from the team" (no name, no photo). Approve by setting by: 'rao'.
export const TIPS = [
  { id: 'ten-seconds',   on: ['score'],                                   by: null, text: 'Your CV gets about 10–15 seconds on the first read. If the match isn’t obvious by then, there isn’t a second read.' },
  { id: 'edu-first',     on: ['layout:order'],                            by: null, text: 'Still studying? Education goes first. Once you’ve worked a couple of years, experience moves above it.' },
  { id: 'no-profile',    on: ['layout:profile'],                          by: null, text: 'Students rarely need a profile. Your degree and experience already say who you are; a paragraph of adjectives just pushes them down the page.' },
  { id: 'passive',       on: ['fault:duty_not_achievement', 'fault:weak_verb', 'fault:exposure_not_contribution'], by: null, text: '“Supported” and “assisted” say you were near the work. Start with what you did: built, checked, prepared, ran.' },
  { id: 'defend-numbers',on: ['fault:no_number', 'fault:no_outcome'],     by: null, text: 'Every number on your CV is an interview question. Use ones you can explain in 30 seconds, and never one you can’t.' },
  { id: 'one-point',     on: ['layout:bullet-long', 'layout:bullets-many'], by: null, text: 'One point per bullet, one line if you can. Screeners skim, and long bullets get skipped.' },
  { id: 'plain-wins',    on: ['layout:photo', 'layout:columns', 'layout:textbox', 'layout:colour', 'layout:design-tool'], by: null, text: 'A beautiful CV is the wrong CV for finance. Plain, one column, black text: the software reads it, and so does the junior banker clearing the pile.' },
  { id: 'one-page',      on: ['layout:pages', 'layout:length'],           by: null, text: 'One page. It forces you to choose your best evidence, which is the whole point.' },
  { id: 'linkedin',      on: ['slot:linkedin', 'layout:linkedin', 'layout:linkedin-link'], by: null, text: 'Make “LinkedIn” a clickable link to your profile. When a screener likes a CV, that’s often the next click.' },
  { id: 'phone',         on: ['slot:phone'],                              by: null, text: 'Put +44 in front of your mobile. Small, but it looks like you’ve done this before.' },
  { id: 'email',         on: ['slot:email'],                              by: null, text: 'Use a plain email, firstname.surname@…, not the one you made at 14.' },
  { id: 'grade',         on: ['slot:grade'],                              by: null, text: 'If you leave the grade off, they assume the worst. A predicted 2:1 written down beats a blank.' },
  { id: 'modules',       on: ['slot:modules'],                            by: null, text: 'Name the 3–4 modules that sound most like the job. It shows you already speak some of the language.' },
  { id: 'dates-right',   on: ['slot:roleDates', 'slot:eduDates', 'layout:align', 'layout:dates'], by: null, text: 'Dates go on the right edge, in one style. Screeners run down that edge to read your timeline in one glance.' },
  { id: 'accountable',   on: ['slot:extra', 'fault:membership_only'],    by: null, text: '“Member of” says you joined. “Treasurer, ran a £3,000 budget” says someone trusted you with something.' },
  { id: 'interests',     on: ['slot:interests'],                          by: null, text: 'Interests are where an interview relaxes. Pick two you could talk about for two minutes with a stranger.' },
  { id: 'languages',     on: ['slot:languages'],                          by: null, text: 'If you speak another language well, say so and say how well. International desks notice.' },
  { id: 'tools',         on: ['slot:tech'],                               by: null, text: 'List the tools the job uses that you can genuinely use. If it’s on your CV, expect to be asked about it.' },
  { id: 'certs',         on: ['slot:certs'],                              by: null, text: 'A free course like Bloomberg Market Concepts won’t get you hired, but it shows you went looking before anyone asked you to.' },
  { id: 'typos',         on: ['layout:typos'],                            by: null, text: 'One typo can be enough for a screener to stop reading. Read it out loud, then read it bottom to top.' },
  { id: 'keywords',      on: ['ats', 'layout:headings'],                  by: null, text: 'Read three job descriptions for your route and note the words that keep coming up. Where you’ve genuinely done that work, use their words for it.' },
  { id: 'honest',        on: ['rewrite'],                                 by: null, text: 'Never write what you can’t defend. Interviewers pick the line that looks too good and dig.' },
  { id: 'master-cv',     on: ['export'],                                  by: null, text: 'Keep this as your master CV for the route, then tweak it per firm. Starting from scratch each time is how typos get in.' },
];
export const TIP_SOURCES = 'docs/SUPER-TEMPLATE.md';

// The tip for one trigger ('slot:linkedin', 'layout:typos', 'fault:no_number', 'export'…), or null.
// approvedBy: map of person key → display ({ rao: 'Kayyor Rao' }). Unapproved tips come back with from: 'Tip from the team'.
export function tipFor(trigger, { approvedBy = { rao: 'Kayyor Rao' } } = {}) {
  const t = TIPS.find(x => x.on.includes(trigger)); if (!t) return null;
  return { id: t.id, text: t.text, from: t.by && approvedBy[t.by] ? approvedBy[t.by] : 'Tip from the team', person: t.by && approvedBy[t.by] ? t.by : null };
}
// A few tips for a whole result, most relevant first, no repeats (for a results screen: keep it to 2–3).
export function tipsFor(triggers = [], n = 3) {
  const seen = new Set(), out = [];
  for (const tr of triggers) { const t = tipFor(tr); if (t && !seen.has(t.id)) { seen.add(t.id); out.push(t); } if (out.length >= n) break; }
  return out;
}
