// The Desk: "What this question is really asking" (4 Dec, Kayyor). Shown OPEN (never collapsed) as soon as a question loads,
// above the CV line. One or two plain sentences in the team's voice: the human read on the question.
// Attribution rule as for tips: `by` stays null ("From the team") until a practitioner approves the wording.
export const INTENT = {
  teamwork:      { by: null, text: 'They’re not asking whether you like teams. They’re checking you can name your own part, and that the team was better for you being in it.' },
  leadership:    { by: null, text: 'Not “were you in charge?” Did you make a call, get people behind it, and own what happened next?' },
  communication: { by: null, text: 'Can you make something complicated simple for someone who isn’t you? That’s half of client work.' },
  commercial:    { by: null, text: 'Do you follow business because it interests you? One real story, one number that matters, and your own view.' },
  analytical:    { by: null, text: 'Can you take messy numbers and come out with a decision? Show the steps, not just the answer.' },
  drive:         { by: null, text: 'Will you keep going when the work gets hard and the hours are long? Show effort over time, and what you did when it went wrong.' },
  challenge:     { by: null, text: 'The setback matters less than what you did next. They want to see you take a knock and respond well.' },
  integrity:     { by: null, text: 'Would you do the right thing when it costs you something? Finance runs on trust.' },
  whyDivision:   { by: null, text: 'Do you actually know what the job is day to day, and is there evidence you’d enjoy it?' },
  whyFirm:       { by: null, text: 'Have you done more than read their homepage? One specific reason for this firm, backed by something you’ve done.' },
  aboutYou:      { by: null, text: 'A one-minute guided tour: who you are, the one or two things that matter most, and why you’re here.' },
  values:        { by: null, text: 'Pick one of their values and prove it with something you did. Naming the value isn’t enough.' },
  cvLine:        { by: null, text: 'They’ve picked the line on your CV that looks most interesting, or most stretched. Can you back it up?' },
  technical:     { by: null, text: 'They know you’re a student. They’re checking you understand the idea and can explain it simply, not that you’ve memorised a textbook.' },
};
// approvedBy: person key → display name. Unapproved → "From the team".
export function intentFor(key, { approvedBy = { rao: 'Kayyor Rao' } } = {}) {
  const k = key === 'drive-challenge' ? 'challenge' : key; const t = INTENT[k]; if (!t) return null;
  return { label: 'What this question is really asking', text: t.text, from: t.by && approvedBy[t.by] ? approvedBy[t.by] : 'From the team' };
}
