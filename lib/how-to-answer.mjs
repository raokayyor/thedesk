// "How to answer this" for application questions (7 Dec, Kayyor). Three short steps per question type.
// Shown as "From the team" until Kayyor approves; then approved:true shows his name and photo.
const RAO = { name: 'Kayyor Rao', role: 'Banking · MD', photo: '/img/team/rao-240.jpg' };
export const HOW_TO = {
  whyFirm: { approved: false, steps: [
    'One thing true of this firm only: a business line, a deal, a person you spoke to. Not “great reputation”.',
    'Link it to something you’ve done, with a number.',
    'Finish with what you’d bring to them, not what they’d give you.' ] },
  whyDivision: { approved: false, steps: [
    'Show you know the job day to day: who the client is, what an analyst actually produces.',
    'Prove the interest with something you did, not something you read.',
    'Say why this, not the division next door.' ] },
  aboutYou: { approved: false, steps: [
    'Degree and university in one line.',
    'Your strongest piece of evidence, with a number.',
    'End on why you’re applying. That’s the bridge to the next question.' ] },
  teamwork: { approved: false, steps: [
    'Say “I”, not “we”: name your part.',
    'One moment you worked with someone: helped, agreed, or sorted a disagreement.',
    'What the team achieved because of you, with a number.' ] },
  leadership: { approved: false, steps: [
    'A moment you made the call, not a title you held.',
    'How you got others to follow.',
    'What changed because you stepped in.' ] },
  challenge: { approved: false, steps: [
    'Pick a real setback, not a disguised strength.',
    'What you did next, in the first person.',
    'What you changed afterwards, and what you’d do differently.' ] },
  commercial: { approved: false, steps: [
    'Name one deal or trend, and when it happened.',
    'Why it happened: what the company or market gains.',
    'Your own view, and what you’d watch next.' ] },
};
export function howToAnswer(theme) {
  const h = HOW_TO[theme]; if (!h) return null;
  return { label: 'How to answer this', steps: [...h.steps], from: h.approved ? 'Kayyor Rao' : 'From the team', person: h.approved ? RAO : null };
}
