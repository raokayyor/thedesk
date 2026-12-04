// The Desk: line-specific probing questions (4 Dec, Kayyor: "it highlights Tesco but it kind of means nothing").
// The question must be about THEIR line: we read its verb, its object and the kind of work, and ask about those.
// Deterministic; falls back to the general wording only when a line gives us nothing to hold on to.
const BASE = { served: 'serve', helped: 'help', assisted: 'assist', supported: 'support', managed: 'manage', ran: 'run', led: 'lead', built: 'build', made: 'make', wrote: 'write', sold: 'sell', taught: 'teach', organised: 'organise', organized: 'organize', handled: 'handle', processed: 'process', restocked: 'restock', stocked: 'stock', filed: 'file', answered: 'answer', trained: 'train', tutored: 'tutor', coached: 'coach', prepared: 'prepare', created: 'create', analysed: 'analyse', analyzed: 'analyze', researched: 'research', presented: 'present', planned: 'plan', delivered: 'deliver', worked: 'work', counted: 'count', checked: 'check', picked: 'pick', packed: 'pack', cleaned: 'clean', greeted: 'greet', resolved: 'resolve', dealt: 'deal', looked: 'look', took: 'take', kept: 'keep', updated: 'update', entered: 'enter', recorded: 'record', reviewed: 'review', posted: 'post', grew: 'grow', raised: 'raise', booked: 'book', hosted: 'host', mentored: 'mentor', volunteered: 'volunteer', captained: 'captain', designed: 'design', tested: 'test', reconciled: 'reconcile', monitored: 'monitor', maintained: 'maintain', operated: 'operate', used: 'use' };
const PRESENT = { serve: 'served', help: 'helped', assist: 'assisted', support: 'supported', manage: 'managed', run: 'ran', lead: 'led', build: 'built', make: 'made', write: 'wrote', sell: 'sold', teach: 'taught', organise: 'organised', handle: 'handled', process: 'processed', file: 'filed', answer: 'answered', train: 'trained', tutor: 'tutored', prepare: 'prepared', create: 'created', analyse: 'analysed', research: 'researched', present: 'presented', plan: 'planned', deliver: 'delivered', work: 'worked', count: 'counted', check: 'checked', pick: 'picked', pack: 'packed', clean: 'cleaned', greet: 'greeted', resolve: 'resolved', update: 'updated', enter: 'entered', record: 'recorded', review: 'reviewed', post: 'posted', grow: 'grew', raise: 'raised', book: 'booked', host: 'hosted', mentor: 'mentored', volunteer: 'volunteered', design: 'designed', test: 'tested', monitor: 'monitored', maintain: 'maintained', operate: 'operated', use: 'used' };
const PRESENT_EXTRA = ['attend', 'sort', 'find', 'help', 'assist', 'support', 'work', 'serve', 'answer', 'check', 'complete', 'report', 'prepare', 'update', 'run', 'lead', 'manage', 'organise', 'organize', 'deliver', 'handle', 'process', 'train', 'tutor', 'coach', 'mentor', 'write', 'create', 'plan', 'book', 'host', 'post', 'clean', 'pick', 'pack', 'stock', 'restock', 'greet', 'resolve', 'record', 'review', 'design', 'test', 'build', 'teach', 'sell', 'cook', 'drive', 'collect', 'count', 'file', 'type', 'monitor', 'maintain', 'operate', 'volunteer', 'coordinate', 'deal'];
const IRREG = { run: 'ran', lead: 'led', write: 'wrote', build: 'built', teach: 'taught', sell: 'sold', find: 'found', drive: 'drove', deal: 'dealt', make: 'made', take: 'took', keep: 'kept' };
const pastOf = b => IRREG[b] || (/e$/.test(b) ? b + 'd' : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ied' : b + 'ed');
const PEOPLE = /^(customers|people|students|staff|colleagues|families|members|pupils|children|residents|clients|guests|visitors|users|patients|volunteers)$/i;
const UNCOUNT = /^(stock|paperwork|data|money|cash|admin|post|mail|correspondence|feedback|research|social media|content|equipment|inventory|work|support|training|advice|information|analysis|reporting|software|excel|food|shopping)$/i;
const SKIP = new Set(['well', 'closely', 'hard', 'effectively', 'efficiently', 'successfully', 'directly', 'regularly', 'the', 'a', 'an', 'our', 'my', 'their', 'all', 'daily', 'weekly', 'regular', 'various', 'any', 'new', 'local', 'large', 'small', 'busy', 'key', 'with', 'and', 'on', 'in', 'at', 'for', 'to', 'of']);
// kind of work → what a "result" looks like there
const DOMAINS = [
  { rx: /\b(virtual (experience|internship|insight)|forage|job simulation|completed (modules|tasks)|modules on|spring (week|insight)|insight (day|week|programme)|online course|e-?learning)\b/i, verbs: 'produce a piece of work, give a recommendation, present it', eg: 'What did you produce, and what did it teach you about the job?', count: 'How many tasks or modules, and what did each one involve?' },
  { rx: /\b(tax returns?|reconcil\w*|bookkeeping|payroll|invoices?|bank statements?|audit\w*|accounts payable|accounts receivable|vat)\b/i, verbs: 'prepare the figures, check them, query errors', eg: 'Errors you caught, time saved, deadlines met?', count: 'How many returns, accounts or clients?' },
  { rx: /\b(research\w*|pitch(es|ed)?|valuation|stock pitch|equity|investment committee|committee|multiples|dcf|model(s|led|ing)?|comps|comparables|due diligence|memorandum|portfolio)\b/i, verbs: 'research a company, build the numbers, present the case', eg: 'What did it help someone decide? How did the pitch or report do?', count: 'How many companies, models or reports?' },
  { rx: /\b(fundrais\w*|raised|sponsored|appeal|bake sale|charity (run|walk|event)|collected £|donations of £)\b/i, verbs: 'plan it, sell tickets, get sponsors', eg: 'How much was raised? Was it more than last time?', count: 'How much was raised, and how many people took part?' },
  { rx: /\b(trust|charity|charities|community|food ?bank|parcels?|families|residents|youth|elderly|homeless|care home|refugees?|volunteer\w*|outreach|foundation|hospice)\b/i, verbs: 'organise it, deliver it, look after people', eg: 'More people helped, more volunteers, a service that ran smoother?', count: 'How many people or families did it help, and how often?' },
  { rx: /\b(stock|restock\w*|shelves|inventory|deliveries|delivery|warehouse|picked|packed|orders? picked)\b/i, per: true, eg: 'Fewer errors, less missing stock, less waste?', count: 'How many items or orders, and how often? e.g. 2,000 items every Sunday.' },
  { per: true, verbs: 'serve customers, take payments, cash up', rx: /\b(tills?|customers?|shop|store|retail|shelves|stock|checkout|sales floor|tesco|sainsbury|aldi|lidl|asda|primark|boots|waitrose|co-?op|morrisons|m&s|next)\b/i, eg: 'Faster queues, fewer mistakes, more sales, better reviews?', count: 'How many customers or transactions on a typical shift?' },
  { per: true, verbs: 'take orders, run tables, train new staff', rx: /\b(restaurant|caf[eé]|bar|pub|kitchen|tables?|orders?|hospitality|barista|waiter|waitress|food)\b/i, eg: 'More covers, faster service, better reviews, fewer complaints?', count: 'How many customers or tables on a typical shift?' },
  { rx: /\b(tutor|tutored|taught|teach|pupils?|students?|mentor|lessons?|homework|grades?)\b/i, eg: 'Did their grades or confidence go up? By how much?', count: 'How many students, and for how long?' },
  { rx: /\b(social media|instagram|tiktok|posts?|followers|content|website|newsletter)\b/i, eg: 'More followers, views, sign-ups or sales? By how much?', count: 'How many posts, followers or views?' },
  { rx: /\b(attend(?:ed|ing|s)?|careers talks?|employer events?|webinars?|insight events?|networking)\b/i, eg: 'What did you do with what you learned? An application, a contact, a decision?', count: 'How many talks or events, and over how long?' },
  { rx: /\b(society|club|committee|events?|members?|fundrais|raised|charity|volunteer)\b/i, eg: 'How many came, joined or signed up?', count: 'How many members or people were involved?' },
  { per: true, verbs: 'file, answer calls, update records', rx: /\b(files?|filed|filing|admin|data entry|records?|spreadsheet|emails?|calls?|phones?|reception|paperwork|invoices?)\b/i, eg: 'Time saved, fewer errors, a backlog cleared?', count: 'How many files, calls or emails a week?' },
  { rx: /\b(model|valuation|analysis|analys|research|pitch|report|excel|dcf|financial|markets?|stocks?|portfolio|due diligence|audit)\b/i, eg: 'What did it help someone decide? How did the pitch or report do?', count: 'How many companies, models or reports?' },
  { rx: /\b(team|captain|league|matches?|training|squad|coach)\b/i, eg: 'Results, league position, more players, a trophy?', count: 'How many players, matches or sessions?' },
];
const PREP = /^(on|at|in|for|during|with|to|and|across|by|from|while|including|within|into|over|under|alongside|between|via|as)$/i;
export function lineFacts(text) {
  const t = String(text || '').trim().replace(/[.;]+$/, ''); const w = t.split(/\s+/);
  const isVerb = x => !!(BASE[x.toLowerCase()] || PRESENT[x.toLowerCase()] || PRESENT_EXTRA.includes(x.toLowerCase()));
  let vi = w.findIndex(isVerb); if (vi > 0 && !/^(i|also|regularly|successfully|independently|personally|then|often|always)$/i.test(w[0])) vi = -1;
  if (/^responsible\b/i.test(t)) vi = -1;
  if (vi < 0 && /^[A-Za-z]{3,}ed$/.test(w[0] || '') && !/^(red|bed|need|seed|speed|feed)$/i.test(w[0])) vi = 0;   // any past-tense opening ("Waited", "Unloaded")
  // "Used Excel to build models" → the real verb is "build"
  if (vi >= 0 && /^(used|use)$/i.test(w[vi])) { const k = w.findIndex((x, i) => i > vi && x.toLowerCase() === 'to' && (BASE[(w[i + 1] || '').toLowerCase()] || PRESENT[(w[i + 1] || '').toLowerCase()])); if (k > 0) vi = k + 1; }
  // "Helped run deliveries" / "helped to organise events" → the real verb is the second one (but keep "helped" for the did-question)
  let helper = null;
  let helped = null;   // the people helped, e.g. "help customers find products" → customers
  if (vi >= 0 && /^(helped|assisted|help|assist)$/i.test(w[vi])) { let k = vi + 1; if ((w[k] || '').toLowerCase() === 'to') k++;
    if (PEOPLE.test((w[k] || '').replace(/[,]/g, '')) && isVerb(w[k + 1] || '')) { helped = w[k].toLowerCase(); k++; }
    const nx = (w[k] || '').toLowerCase(); if (isVerb(nx)) { helper = w[vi].toLowerCase(); vi = k; } }
  const v0 = vi >= 0 ? w[vi].toLowerCase() : null; const known = v0 && (BASE[v0] || PRESENT[v0] || PRESENT_EXTRA.includes(v0));
  const base = v0 ? (BASE[v0] || (known ? v0 : null)) : null; const past = v0 ? (PRESENT[v0] || (BASE[v0] || !known ? v0 : pastOf(v0))) : null;   // unknown -ed verb: we know its past, not its base
  let obj = null, prepFirst = false, end = vi;
  if (vi >= 0) { let i = vi + 1; while (w[i] && /^(well|closely|hard|effectively|efficiently|directly)$/i.test(w[i])) i++; if (w[i] && PREP.test(w[i])) { prepFirst = true; i++; }
    while (i < w.length && SKIP.has(w[i].toLowerCase()) && !PREP.test(w[i])) i++;
    const start = i; while (i < w.length && !PREP.test(w[i].replace(/,$/, '')) && !/,$/.test(w[i - 1] || '') ) i++;
    const phrase = w.slice(start, i).map(x => x.replace(/[,()]/g, '')).filter(Boolean); end = i;
    obj = phrase.length ? phrase[phrase.length - 1].toLowerCase() : null; }
  let tail = w.slice(vi + 1, end).map(x => x.replace(/[,()]/g, '')).filter(x => !/^(well|closely|hard|effectively|efficiently|directly)$/i.test(x)); const ing = tail.findIndex((x, i) => i > 0 && /^[A-Z]/.test(tail[i - 1]) && /ing$/i.test(x) && !/^(during|morning|evening|building|bring|thing|king)$/i.test(x)); if (ing > 0) tail = tail.slice(0, ing); tail = tail.slice(0, 8);
  const helperPast = helper ? (PRESENT[helper] || (BASE[helper] ? helper : pastOf(helper))) : null;
  const vp = vi >= 0 ? [helper ? helperPast + (helped ? ' ' + helped : '') + ' ' + (BASE[v0] || v0) : past, ...tail].join(' ').replace(/\s+(the|a|an|our|my|at|on|in|with|for|to)$/i, '') : null;
  const responsible = (t.match(/^responsible for ([^,]+)/i) || [])[1] || null;
  const domain = DOMAINS.find(d => d.rx.test(t)) || null;
  return { text: t, base, past, obj, vp, helper, helped, prepFirst, responsible, eg: domain?.eg || null, count: domain?.count || null, per: !!domain?.per, verbs: domain?.verbs || null, hasNumber: /\d/.test(t) };
}
const short = (t, n = 6) => { const w = String(t).split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '…' : w.join(' '); };
// key: 'did' | 'who' | 'changed'. Returns { ask, because } about THIS line.
export function probeFor(key, fault, text) {
  const f = lineFacts(text);
  if (key === 'who') {
    if (f.helped) return { ask: `How many ${f.helped} did you help?${f.per ? ' On a typical shift or week.' : ''}`, because: 'A number shows the scale of what you did.' };
    if (f.base && f.obj && !f.prepFirst && /s$/.test(f.obj) && !UNCOUNT.test(f.obj)) return { ask: `How many ${f.obj} did you ${f.base}?${f.per ? ' On a typical shift or week.' : ''}`, because: 'A number shows the scale of what you did.' };
    if (f.count) return { ask: f.count, because: 'A number shows the scale of what you did.' };
    return { ask: 'Put a number on it: how many people, items, hours or pounds?', because: 'A number shows the scale of what you did.' };
  }
  if (key === 'changed') {
    const what = f.vp ? `because you ${f.vp}` : f.responsible ? `because of your work on ${f.responsible}` : 'because of you';
    return { ask: `What changed ${what}?${f.eg ? ' ' + f.eg : ''} A number if you can.`, because: 'A result shows it mattered.' };
  }
  // 'did'
  if (f.responsible) return { ask: `You wrote “responsible for ${short(f.responsible, 5)}”. What did you actually do? Start with a verb.`, because: '“Responsible for” says what the job was, not what you did.' };
  // weak verbs ("helped", "assisted", "supported", "worked") get the same question whatever the fault id says
  const weak = f.helper || (/^(helped|assisted|supported|worked|volunteered)$/i.test(f.past || '') ? f.past : null);
  if (f.vp && weak) return { ask: `You ${f.vp}. What did you do yourself, exactly? ${f.verbs ? 'Did you ' + f.verbs + '?' : 'Did you prepare it, run it, check it?'}`, because: `“${weak.charAt(0).toUpperCase() + weak.slice(1)}” hides your part.` };
  if (fault === 'membership_only') return { ask: 'What did you do in it beyond joining? An event, a role, a piece of work.', because: 'Membership shows interest, not action.' };
  if (fault === 'skill_claim_no_evidence') return { ask: `What have you built or done with ${f.obj || 'it'}? One real example.`, because: 'A tool on its own is what everyone lists.' };
  if (/^(attended|attend)$/i.test(f.past || '') || /^attend/i.test(f.text)) return { ask: 'Beyond attending, what did you do? A question you asked, a contact you made, an application it led to?', because: 'Attending shows interest, not action.' };
  if (f.vp) return { ask: `You ${f.vp}. Which part did you do yourself, and how?`, because: 'Your part needs to be clear.' };
  return { ask: `In “${short(f.text)}”: what did you do yourself? Start with a verb.`, because: 'Your part needs to be clear.' };
}
// The one short line at the top: what this line still needs (instead of repeating each reason).
export function needsLine(questions) {
  const N = { did: 'your part', who: 'a number', changed: 'a result' };
  const n = [...new Set(questions.map(q => N[q.key]).filter(Boolean))]; return n.length ? 'Needs: ' + n.join(' · ') : 'Nearly there. Say what it led to.';
}
