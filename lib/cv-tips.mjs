// The Desk: the human layer on the CV framework (4 Dec, Kayyor: "the practitioner comments… the tips, the advice").
// Short, plain tips from the inside, each tied to WHAT TRIGGERED IT (a missing box, a layout note, a line fault),
// so the advice always explains something on THIS student's CV. Distilled from the sources in docs/SUPER-TEMPLATE.md.
// Attribution rule (unchanged): a tip shows a person's name ONLY when that person has approved its wording.
// Until then `by` is null and the UI shows "From the team" (no name, no photo).
// Voice (4 Dec, Kayyor: "humanise them"): how someone from the team would say it across a desk. Warm, plain, no claims
// about hiring or reviewing CVs. Approved tips can switch to the person's own first-person wording in `mine`. Approve by setting by: 'rao'.
export const TIPS = [
  { id: 'ten-seconds',   on: ['score'],                                   by: null, text: 'Your CV gets about ten seconds on the first read. Honestly, that’s it. If they can’t see why you fit by then, they move on.' },
  { id: 'edu-first',     on: ['layout:order'],                            by: null, text: 'Still at uni? Lead with your education. It’s what they expect to see first, and right now it’s your strongest card.' },
  { id: 'no-profile',    on: ['layout:profile'],                          by: null, text: 'Skip the profile. “Motivated, hard-working student” is on every CV in the pile. Let your degree and your lines do the talking.' },
  { id: 'passive',       on: ['fault:duty_not_achievement', 'fault:weak_verb', 'fault:exposure_not_contribution'], by: null, text: '“Supported” and “assisted” make it sound like you were standing next to the work. Say what you did: built, checked, prepared, ran.' },
  { id: 'defend-numbers',on: ['fault:no_number', 'fault:no_outcome'],     by: null, text: 'Every number on your CV is a question waiting to happen. Only use ones you could explain over a coffee, without notes.' },
  { id: 'one-point',     on: ['layout:bullet-long', 'layout:bullets-many'], by: null, text: 'One point per bullet, one line if you can. Nobody reads a paragraph on a CV, however good it is.' },
  { id: 'plain-wins',    on: ['layout:photo', 'layout:columns', 'layout:textbox', 'layout:colour', 'layout:design-tool'], by: null, text: 'We know the plain CV feels boring. That’s the point. One column, black text, no photo. Save the personality for the interview.' },
  { id: 'one-page',      on: ['layout:pages', 'layout:length'],           by: null, text: 'One page. It feels tight, but choosing what to leave out shows judgement, and that’s half the job.' },
  { id: 'linkedin',      on: ['slot:linkedin', 'layout:linkedin', 'layout:linkedin-link'], by: null, text: 'Link your LinkedIn. If they like your CV, it’s usually the next thing they click, so make it easy for them.' },
  { id: 'phone',         on: ['slot:phone'],                              by: null, text: 'Pop +44 in front of your mobile. Tiny detail, but it looks like you know what you’re doing.' },
  { id: 'email',         on: ['slot:email'],                              by: null, text: 'Use a plain email, firstname.surname@. Now’s the time to retire the one you made at 14.' },
  { id: 'grade',         on: ['slot:grade'],                              by: null, text: 'Leave the grade off and they’ll assume the worst. A predicted 2:1 written down beats a blank every time.' },
  { id: 'modules',       on: ['slot:modules'],                            by: null, text: 'Pick the 3–4 modules that sound most like the job. It shows you’re already speaking their language.' },
  { id: 'dates-right',   on: ['slot:roleDates', 'slot:eduDates', 'layout:align', 'layout:dates'], by: null, text: 'Put your dates on the right edge, all in the same style. People run their eye down that edge to see your story at a glance.' },
  { id: 'accountable',   on: ['slot:extra', 'fault:membership_only'],    by: null, text: '“Member of” just means you joined. “Treasurer, ran a £3,000 budget” means someone trusted you. That’s what they’re looking for.' },
  { id: 'interests',     on: ['slot:interests'],                          by: null, text: 'Interests are where interviews relax and people actually connect. Pick two you could happily talk about for two minutes.' },
  { id: 'languages',     on: ['slot:languages'],                          by: null, text: 'Speak another language? Say so, and say how well. It’s a real edge, and it’s all yours.' },
  { id: 'tools',         on: ['slot:tech'],                               by: null, text: 'Only list tools you can genuinely use. If it’s on your CV, assume someone will ask you to show them.' },
  { id: 'certs',         on: ['slot:certs'],                              by: null, text: 'A free course like Bloomberg Market Concepts won’t get you hired on its own, but it shows you went looking before anyone told you to.' },
  { id: 'typos',         on: ['layout:typos'],                            by: null, text: 'One typo can undo a great CV. Read it out loud, then read it bottom to top. You’ll be amazed what you catch.' },
  { id: 'keywords',      on: ['ats', 'layout:headings'],                  by: null, text: 'Read three job descriptions for your route and notice the words that keep coming up. Where you’ve genuinely done that work, use their words.' },
  { id: 'honest',        on: ['rewrite'],                                 by: null, text: 'Never write anything you can’t back up. Interviewers love picking the line that looks too good and asking about it.' },
  // from the spring week video (S7, 4 Dec)
  { id: 'send-pdf',      on: ['download'],                                by: null, text: 'Keep the Word version for editing, but send the PDF. Word files can open scrambled on someone else’s laptop.' },
  { id: 'selective',     on: ['line:programme'],                          by: null, text: 'If it was competitive, say how competitive: “1 of 40 picked” or “came 1st of 12 teams”. Let the number do the bragging.' },
  { id: 'relative',      on: ['line:routine'],                            by: null, text: 'Routine job? Compare yourself to the team. “Filed 120 documents a week, the most in the team” turns a chore into proof.' },
  { id: 'rolling',       on: ['tracker'],                                 by: null, text: 'Lots of finance programmes look at applications as they come in. Go early, but not before your CV and tests are ready.' },
  { id: 'tests-practice',on: ['tests'],                                   by: null, text: 'Practise the numerical tests until percentages and ratios feel automatic. Bright people fail these on time, not on difficulty.' },
  { id: 'sjt-values',    on: ['tests:sjt'],                               by: null, text: 'For judgement tests, read the firm’s values first. Every answer is quietly asking: would you fit in here?' },
  { id: 'master-cv',     on: ['export'],                                  by: null, text: 'Keep this as your master CV, then tweak it for each firm. Starting from scratch every time is how typos sneak in.' },
];
export const TIP_SOURCES = 'docs/SUPER-TEMPLATE.md';

// The tip for one trigger ('slot:linkedin', 'layout:typos', 'fault:no_number', 'export'…), or null.
// approvedBy: map of person key → display ({ rao: 'Kayyor Rao' }). Unapproved tips come back with from: 'From the team'.
export function tipFor(trigger, { approvedBy = { rao: 'Kayyor Rao' } } = {}) {
  const t = TIPS.find(x => x.on.includes(trigger)); if (!t) return null;
  return { id: t.id, text: t.text, from: t.by && approvedBy[t.by] ? approvedBy[t.by] : 'From the team', person: t.by && approvedBy[t.by] ? t.by : null };
}
// A few tips for a whole result, most relevant first, no repeats (for a results screen: keep it to 2–3).
export function tipsFor(triggers = [], n = 3) {
  const seen = new Set(), out = [];
  for (const tr of triggers) { const t = tipFor(tr); if (t && !seen.has(t.id)) { seen.add(t.id); out.push(t); } if (out.length >= n) break; }
  return out;
}
