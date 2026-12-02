// The Desk: Tests story (Dec 2026). Same three beats: the count, ONE question opened with the worked answer, the rest locked.
// bank = questionsForRoute(route) (numerical[], commercial[] with options, answer, working, trap, topic, timeSec).
// answers = { numerical: [idx…5], commercial: [idx…5] } or { skipped: true }.
export function testsStory(bank, answers) {
  const qs = [...(bank?.numerical || []).map(q => ({ ...q, section: 'numerical' })), ...(bank?.commercial || []).map(q => ({ ...q, section: 'commercial' }))];
  const skipped = !answers || answers.skipped || !Array.isArray(answers.numerical) || !Array.isArray(answers.commercial);
  const open = q => q && { section: q.section, topic: q.topic, question: q.question, options: q.options, answer: q.answer, timeSec: q.timeSec,
    working: q.working || [], trap: q.trap || null };
  if (skipped) {
    const q = qs[0];
    return { skipped: true, big: { n: 0, of: 20, text: 'marks. You skipped the tests.' },
      sub: 'Many firms test you before a person reads your application. This is the kind of question you will face.',
      open: q ? { ...open(q), yours: null, label: `Try one · ${q.timeSec || 60} seconds` } : null,
      locked: 'Take both tests, then get worked answers for every question you miss' };
  }
  const given = [...answers.numerical, ...answers.commercial];
  const marked = qs.map((q, i) => ({ q, yours: given[i], right: given[i] === q.answer }));
  const correct = marked.filter(m => m.right).length, wrong = marked.filter(m => !m.right);
  const nCount = marked.filter(m => m.right && m.q.section === 'numerical').length, cCount = marked.filter(m => m.right && m.q.section === 'commercial').length;
  const nOf = (bank?.numerical || []).length, cOf = (bank?.commercial || []).length;
  const firstWrong = wrong[0];
  return { skipped: false, correct, of: qs.length, numerical: { correct: nCount, of: nOf }, commercial: { correct: cCount, of: cOf },
    big: { n: correct * 2, of: 20, text: wrong.length ? `marks. You missed ${wrong.length}.` : 'marks. Full marks.' },
    sub: correct >= 8 ? 'You would likely pass a first-round test.' : correct >= 6 ? 'Borderline. A first-round test could stop you.' : 'On these results, a first-round test would likely stop you.',
    open: firstWrong ? { ...open(firstWrong.q), yours: firstWrong.yours, label: `You got this wrong · ${firstWrong.q.topic}` } : null,
    locked: wrong.length > 1 ? `Worked answers for the other ${wrong.length - 1} you missed, plus 2,000+ timed questions` : '2,000+ timed questions, matched to your route' };
}

// Merged screen (Dec 2026): "Before a person reads it" = screening software (ATS) + online tests, one screen, one free fix each.
// ats = atsStory(cv, { route }) from the framework; tests = testsStory(bank, answers).
export function screeningStory(ats, tests) {
  const atsLine = ats.big.n === 0 ? 'Screening software should find what it looks for.' : `${ats.big.n} of ${ats.big.of} words screening software searches for are missing.`;
  const testLine = tests.skipped ? 'You skipped the tests.' : `You got ${tests.correct} of ${tests.of} right.${tests.correct < 8 ? ' ' + tests.sub : ''}`;
  const lockedBits = [ats.locked && ats.big.n > 1 ? `the other ${ats.big.n - 1} missing word${ats.big.n - 1 > 1 ? 's' : ''}` : null,
    tests.skipped ? 'worked answers once you take the tests' : (tests.of - tests.correct > 1 ? `worked answers for the other ${tests.of - tests.correct - 1} you missed` : null)].filter(Boolean);
  return { kicker: 'Before a person reads your application', title: 'Two machines decide if a person ever sees it.',
    ats: { line: atsLine, level: ats.level, words: ats.words, open: ats.open },
    tests: { line: testLine, skipped: tests.skipped, numerical: tests.numerical || null, commercial: tests.commercial || null, sub: tests.skipped ? null : tests.sub },
    locked: lockedBits.length ? lockedBits.join(', and ').replace(/^./, c => c.toUpperCase()) : null };
}
