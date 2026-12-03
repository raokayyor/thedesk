// The Desk: the two score pages (Dec 2026, Rao).
// Page 1 = the hit: big score, the verdict, and one line from Rao chosen by score band.
// Page 2 = the breakdown, "N now → up to M", the team row, and the student's single biggest win.
// Everything here is worked out from overallScore. Nothing is guessed, and "up to" is a ceiling, never a promise.
import { overallScore } from './cv-fault-framework.mjs';
import { PEOPLE, TEAM_ROW } from './practitioners.mjs';

// Fixable in weeks with The Desk. Academics and experience so far are not.
export const FIXABLE = ['lines', 'competencies', 'ats', 'tests'];
export const PART_LABEL = { academics: 'Academics', experience: 'Industry experience', lines: 'Your lines', competencies: 'Competencies', ats: 'ATS', tests: 'Tests' };
// When two parts have the same gain, start with the one that matters most in interviews [RAO: teamwork and leadership first].
const WIN_ORDER = ['competencies', 'lines', 'tests', 'ats'];

// [RAO] Page 1 line by score band. The 45–64 line was approved on the mock (3 Dec).
// [RAO DRAFT] Below 45 and 65+ are drafts: do not ship until Rao confirms them.
export const RAO_LINES = [
  { min: 0, max: 44, text: "Most of what's holding you back is fixable. That's the good news.", approved: false },
  { min: 45, max: 64, text: "You're closer than you think. The gap is in how you show what you've done.", approved: true },
  { min: 65, max: 100, text: "You're in the mix. Now it's the details: tests, answers, and how you sound on the day.", approved: false },
];

export function upToScore(o) {
  // Same formula as overallScore, with every fixable part at full marks and the rest as they are.
  const raw = o.academics.points + o.experience.points * 0.8 + FIXABLE.reduce((s, k) => s + o.partsMax[k], 0);
  return Math.max(o.score, Math.min(88, Math.round(5 + 0.85 * raw)));
}

export function biggestWin(o) {
  const gains = FIXABLE.map(k => ({ part: k, label: PART_LABEL[k], from: o.parts[k], to: o.partsMax[k], gain: o.partsMax[k] - o.parts[k] }))
    .filter(g => g.gain > 0)
    .sort((a, b) => b.gain - a.gain || WIN_ORDER.indexOf(a.part) - WIN_ORDER.indexOf(b.part));
  return gains[0] || null;
}

export function scoreStory(rawCv, { route = '', tests = null, name = '' } = {}) {
  const o = overallScore(rawCv, { route, tests });
  const first = String(name || '').trim().split(/\s+/)[0] || '';
  const band = RAO_LINES.find(b => o.score >= b.min && o.score <= b.max);
  const up = upToScore(o);
  const win = biggestWin(o);
  return {
    page1: {
      score: o.score, outOf: 100, band: o.verdict.band,
      headline: first ? `${first}, ${o.verdict.headline.charAt(0).toLowerCase()}${o.verdict.headline.slice(1)}` : o.verdict.headline,
      rao: { name: PEOPLE.rao.name, role: '20 years in banking', text: band.text, approved: band.approved },
    },
    page2: {
      kicker: `Where your ${o.score} comes from`,
      parts: Object.keys(PART_LABEL).map(k => ({ part: k, label: PART_LABEL[k], score: o.parts[k], max: o.partsMax[k] })),
      now: o.score, upTo: up,
      team: { people: TEAM_ROW.map(k => ({ key: k, name: PEOPLE[k].name })), line: 'Marked the way people who do the job, and recruit for it, would mark it.' },
      win: win && { ...win, text: `${win.label}: ${win.from} → ${win.to}.`, after: "That's where we'd start." },
      button: "Let's go →",
    },
  };
}
