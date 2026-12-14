// The Desk: "What this question is really asking" (4 Dec, Kayyor). Shown OPEN (never collapsed) as soon as a question loads,
// above the CV line. One or two plain sentences in the team's voice: the human read on the question.
// Attribution: by: 'rao' on all lines, approved by Kayyor 4 Dec ("for now use me"). Swap to a route practitioner only after THEY approve.
export const INTENT = {
  teamwork:      { by: 'rao', text: 'They’re not asking whether you like teams. They’re checking you can name your own part, and that the team was better for you being in it.' },
  leadership:    { by: 'rao', text: 'Not “were you in charge?” Did you make a call, get people behind it, and own what happened next?' },
  communication: { by: 'rao', text: 'Can you make something complicated simple for someone who isn’t you? That’s half of client work.' },
  commercial:    { by: 'rao', text: 'Do you follow business because it interests you? One real story, one number that matters, and your own view.' },
  analytical:    { by: 'rao', text: 'Can you take messy numbers and come out with a decision? Show the steps, not just the answer.' },
  drive:         { by: 'rao', text: 'Will you keep going when the work gets hard and the hours are long? Show effort over time, and what you did when it went wrong.' },
  challenge:     { by: 'rao', text: 'The setback matters less than what you did next. They want to see you take a knock and respond well.' },
  integrity:     { by: 'rao', text: 'Would you do the right thing when it costs you something? Finance runs on trust.' },
  whyDivision:   { by: 'rao', text: 'Do you actually know what the job is day to day, and is there evidence you’d enjoy it?' },
  whyFirm:       { by: 'rao', text: 'Have you done more than read their homepage? One specific reason for this firm, backed by something you’ve done.' },
  aboutYou:      { by: 'rao', text: 'A one-minute guided tour: who you are, the one or two things that matter most, and why you’re here.' },
  values:        { by: 'rao', text: 'Pick one of their values and prove it with something you did. Naming the value isn’t enough.' },
  cvLine:        { by: 'rao', text: 'They’ve picked the line on your CV that looks most interesting, or most stretched. Can you back it up?' },
  technical:     { by: 'rao', text: 'They know you’re a student. They’re checking you understand the idea and can explain it simply, not that you’ve memorised a textbook.' },
};
// Photo rule (4 Dec, Kayyor: "practitioner photo next to it"): a face appears ONLY next to words that person approved.
// Approve a line by setting by: 'rao' (or 'darren', 'chris'…). The route practitioner can take a line once THEY approve it
// and their headshot exists (PHOTOS). Unapproved → "From the team", no face.
import { PEOPLE } from './practitioners.mjs';
export const PHOTOS = { rao: '/img/team/rao-240.jpg' };   // add others as headshots arrive
export function intentFor(key, { approvedBy = Object.keys(PHOTOS) } = {}) {
  const k = key === 'drive-challenge' ? 'challenge' : key; const t = INTENT[k]; if (!t) return null;
  const who = t.by && approvedBy.includes(t.by) && PEOPLE[t.by] && PHOTOS[t.by] ? t.by : null;
  return { label: 'What this question is really asking', text: t.text, from: who ? PEOPLE[who].name : 'From the team',
    person: who ? { key: who, name: PEOPLE[who].name, role: PEOPLE[who].role.split(' · ').slice(0, 2).join(' · '), photo: PHOTOS[who] } : null };
}
