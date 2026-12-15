// 15 Dec (human signals): Kayyor's own words on the line problems students hit most. One short note per fault,
// shown with his photo wherever that fault appears. ONLY his real words go here — never draft these for him.
// An empty `note` means nothing is shown. `video` is optional (a path to his clip).
export const FOUNDER_NOTES = {
  duty_not_achievement:      { prompt: 'When you read "Responsible for…" on a CV, what goes through your head?', note: '', video: '' },
  exposure_not_contribution: { prompt: 'Spring weeks and insight days: what do students get wrong when they write them up?', note: '', video: '' },
  no_outcome:                { prompt: 'Why does "what happened because of it" matter more than the task itself?', note: '', video: '' },
  no_number:                 { prompt: 'A student says "I don\'t have any numbers." What do you tell them?', note: '', video: '' },
  soft_claim:                { prompt: '"Strong communicator", "team player": what would you rather see instead?', note: '', video: '' },
  skill_claim_no_evidence:   { prompt: 'Everyone writes "Advanced Excel". How do you tell who actually has it?', note: '', video: '' },
  membership_only:           { prompt: 'Is being a member of the finance society worth a line? When is it?', note: '', video: '' },
  team_not_you:              { prompt: 'In an interview, when a candidate keeps saying "we", what do you do?', note: '', video: '' },
};
export const founderNote = faultId => { const n = FOUNDER_NOTES[faultId]; return n && n.note.trim() ? { by: 'Kayyor Rao', note: n.note.trim(), video: n.video || null } : null; };
