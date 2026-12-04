// Firm insight: 4 short points shown when a student picks a firm on the paid interview start page (4 Dec, Kayyor).
// Point 1 = what the firm is (fact). Points 2–4 = how to prepare (The Desk's view, not the firm's).
// Attribution rule: shown as "From the team" until Kayyor approves a firm, then by:'rao' with his photo.
// Never present these as the firm's confirmed process.
const RAO = { name: 'Kayyor Rao', role: 'Banking · MD', photo: '/img/team/rao-240.jpg' };

export const FIRM_INSIGHT = {
  gs: { approved: false, points: [
    'American investment bank, New York. Investment banking, markets, and asset & wealth management.',
    'First round is usually a recorded video. Answers must be tight: one example, your part, a number.',
    'They push on motivation: why this division, not just why Goldman.',
    'Know a recent deal or market move you can talk about for two minutes.' ] },
  jpm: { approved: false, points: [
    'American universal bank, the largest in the US. Investment banking, markets, commercial banking, and asset & wealth management.',
    'So big that “why J.P. Morgan” is really “why this business line”. Name it.',
    'Expect a video first round, then competency interviews.',
    'Show you know the difference between its businesses, not just the brand.' ] },
  ms: { approved: false, points: [
    'American investment bank, New York. Investment banking, markets, and a very large wealth management business.',
    'Wealth and investment management is a big part of the firm: worth knowing if you apply there.',
    'Expect competency questions with follow-ups on your own part.',
    'Have one market view ready, and be able to defend it.' ] },
  bofa: { approved: false, points: [
    'American bank, Charlotte. Merrill is its wealth and investment arm; global banking and markets serve companies and investors.',
    'Know the difference between Bank of America and Merrill before the interview.',
    'Expect competency questions and a “why this division” question.',
    'A short, clear story about a time you worked under pressure goes a long way.' ] },
  citi: { approved: false, points: [
    'American bank, New York, with one of the widest international networks of any bank.',
    'Its strength is serving multinational companies across many countries: payments, cash, markets.',
    'Expect questions on why a global bank, and why this team.',
    'Show you can work with people in other offices and time zones.' ] },
  barclays: { approved: false, points: [
    'British bank, London. UK high-street bank, corporate bank and a large investment bank with a big US business.',
    'Know which part you’re applying to: retail, corporate or the investment bank are very different jobs.',
    'Expect values-based and competency questions.',
    'A UK market or company view helps: they’ll expect you to follow the UK.' ] },
  hsbc: { approved: false, points: [
    'British bank, London, with most of its business in Asia.',
    'Trade, payments and serving international companies are at its core.',
    'Expect a “why HSBC” that goes beyond the brand: the Asia link is the obvious place to start.',
    'Show you’re comfortable in a very international firm.' ] },
  db: { approved: false, points: [
    'German bank, Frankfurt. Corporate bank, investment bank (strong in markets), private bank and asset management.',
    'Its investment bank is weighted towards markets and fixed income.',
    'Expect competency questions and a “why this division”.',
    'Know one recent European market or economic story.' ] },
  ubs: { approved: false, points: [
    'Swiss bank, Zurich. The world’s largest wealth manager; took over Credit Suisse in 2023.',
    'Wealth management is the centre of the firm: show you understand that.',
    'Expect competency questions and motivation for the division.',
    'Be ready to talk about what the Credit Suisse takeover means for the bank.' ] },
  blackrock: { approved: false, points: [
    'American asset manager, New York. The world’s largest; known for iShares ETFs and its Aladdin technology.',
    'This is the buy side: you manage investors’ money, you don’t advise on deals.',
    'Expect “why asset management, not banking?” Have a real answer.',
    'Know the difference between active funds and index funds, and have a view on one market.' ] },
  rothschild: { approved: false, points: [
    'Independent, family-controlled advisory firm: M&A, debt advice and restructuring. Paris and London.',
    'Pure advice, no lending: “why an advisory firm, not a big bank” will come up.',
    'Small teams mean more technical depth: valuation and how a deal works.',
    'Know one deal they advised on and what their role was.' ] },
  lazard: { approved: false, points: [
    'Independent advisory and asset management firm, headquartered in New York.',
    'Advice on M&A and restructuring, with no lending.',
    'Expect technical questions on valuation and deals, not just competencies.',
    'Have a clear “why advisory” and one deal you can explain.' ] },
  evercore: { approved: false, points: [
    'Independent American advisory firm, New York.',
    'Small teams and real responsibility early: they want to see you can handle the work.',
    'Expect technical questions: valuation, deal basics, accounting.',
    'Know why a boutique suits you more than a big bank.' ] },
  pwc: { approved: false, points: [
    'One of the Big Four professional services firms: audit, tax, consulting and deals.',
    'Online tests come first. Practise them: many people fail there, not at interview.',
    'Expect questions on the firm’s values and why this service line.',
    'Show you know what the job is day to day, not just the firm’s name.' ] },
  ey: { approved: false, points: [
    'One of the Big Four: assurance (audit), tax, consulting and strategy & transactions.',
    'Online tests and a video round usually come before an assessment day.',
    'Expect questions about why EY and why this service line.',
    'Have one example of working with people different from you.' ] },
  deloitte: { approved: false, points: [
    'One of the Big Four, the largest by revenue: audit, tax, consulting and financial advisory.',
    'Tests and a video round usually come first.',
    'Expect questions on why this service line, and why not a rival.',
    'Have a business story ready: a company in the news and what it means for its advisers.' ] },
  kpmg: { approved: false, points: [
    'One of the Big Four: audit, tax, deal advisory and consulting.',
    'Online tests come early. Practise them before you apply.',
    'Expect values and motivation questions: why KPMG, why this line.',
    'Know what an auditor or adviser actually does in the first year.' ] },
};

// firmInsight('gs') → { label, points[4], from, person|null } or null
export function firmInsight(key) {
  const f = FIRM_INSIGHT[String(key || '').toLowerCase()];
  if (!f) return null;
  return { label: 'Before you start', points: [...f.points], from: f.approved ? 'Kayyor Rao' : 'From the team', person: f.approved ? RAO : null };
}
