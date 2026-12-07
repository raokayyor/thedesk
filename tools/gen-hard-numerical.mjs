// Generates 150 hard (difficulty 3) numerical questions: 15 multi-step templates × 10 variants.
// Every answer is computed, every distractor is a named trap. Deterministic (seeded), so re-running gives the same bank.
import fs from 'fs';
let seed = 20261207; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = a => a[Math.floor(rnd() * a.length)]; const between = (a, b, step = 1) => a + step * Math.floor(rnd() * ((b - a) / step + 1));
const f1 = x => (Math.round(x * 10) / 10).toFixed(1), f2 = x => (Math.round(x * 100) / 100).toFixed(2), f0 = x => String(Math.round(x));
const gbp = x => '£' + f1(x) + 'm', pct = (x, d = 1) => (d ? f1(x) : f0(x)) + '%';
function mc(correct, traps) {   // 4 distinct options, correct position shuffled
  const opts = [correct]; for (const t of traps) if (!opts.includes(t) && opts.length < 4) opts.push(t);
  let k = 1; while (opts.length < 4 && k < 12) { const alt = correct.replace(/[\d.]+/, m => String(+(+m * (1 + 0.13 * k)).toFixed(m.includes('.') ? m.split('.')[1].length : 0))); if (!opts.includes(alt)) opts.push(alt); k++; }
  while (opts.length < 4) opts.push('—' + opts.length);   // rejected by build() (not 4 real options)
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  return { options: opts, answer: opts.indexOf(correct) };
}
const T = [];  // pure numerical reasoning (no finance knowledge needed)
const C = [];  // finance concepts with numbers → commercial/technical bank
// 1. EV → equity → price per share
C.push(() => { const ev = between(400, 1200, 20), debt = between(80, 300, 10), cash = between(20, 120, 5), sh = between(40, 120, 5);
  const eq = ev - debt + cash, px = eq / sh;
  return { category: 'Valuation', topic: 'EV to share price', timeSec: 90,
    question: `A company has an enterprise value of £${ev}m, debt of £${debt}m, cash of £${cash}m and ${sh}m shares. What is the value per share?`,
    ...mc('£' + f2(px), ['£' + f2((ev + debt - cash) / sh), '£' + f2(ev / sh), '£' + f2((ev - debt - cash) / sh)]),
    working: [`Equity value = EV − debt + cash = ${ev} − ${debt} + ${cash} = £${eq}m`, `Per share = ${eq} ÷ ${sh} = £${f2(px)}`],
    concept: 'Debt belongs to lenders, so subtract it; cash belongs to shareholders, so add it back.', trap: 'Adding debt and subtracting cash: the bridge run backwards.' }; });
// 2. Implied value from EV/EBITDA
C.push(() => { const ebitda = between(30, 120, 5), m = pick([6, 7, 8, 9, 10, 11, 12]), nd = between(50, 250, 10), sh = between(20, 80, 5);
  const ev = ebitda * m, eq = ev - nd, px = eq / sh;
  return { category: 'Valuation', topic: 'EV/EBITDA to share price', timeSec: 120,
    question: `Peers trade at ${m}× EBITDA. Your target has EBITDA of £${ebitda}m, net debt of £${nd}m and ${sh}m shares. What is the implied value per share?`,
    ...mc('£' + f2(px), ['£' + f2(ev / sh), '£' + f2((ev + nd) / sh), '£' + f2((ebitda * (m - 1) - nd) / sh)]),
    working: [`EV = ${ebitda} × ${m} = £${ev}m`, `Equity = ${ev} − ${nd} = £${eq}m`, `Per share = ${eq} ÷ ${sh} = £${f2(px)}`],
    concept: 'An EV multiple gives enterprise value. Take off net debt before dividing by shares.', trap: 'Dividing EV by shares without taking off net debt.' }; });
// 3. CAGR over 3–5 years
T.push(() => { const y = pick([3, 4, 5]), g = between(4, 18) / 100, s = between(100, 600, 20); const e = s * (1 + g) ** y;
  const cagr = ((e / s) ** (1 / y) - 1) * 100, simple = (e / s - 1) / y * 100, total = (e / s - 1) * 100;
  return { category: 'Growth rates', topic: 'Compound annual growth rate', timeSec: 120,
    question: `Revenue grows from £${s}m to £${f1(e)}m over ${y} years. What is the compound annual growth rate, to the nearest whole percent?`,
    ...mc(pct(cagr, 0), [pct(simple, 0), pct(total, 0), pct(cagr + 2, 0)]),
    working: [`CAGR = (end ÷ start)^(1/${y}) − 1`, `= (${f1(e)} ÷ ${s})^(1/${y}) − 1 ≈ ${pct(cagr, 0)}`],
    concept: 'CAGR is the steady yearly rate that compounds from start to end.', trap: 'Dividing total growth by the years, which ignores compounding.' }; });
// 4. Margin change in basis points
C.push(() => { const r1 = between(200, 800, 10), r2 = Math.round(r1 * (1 + between(3, 20) / 100)), m1 = between(8, 25) / 100, p1 = r1 * m1, p2 = Math.round(p1 * (1 + between(-10, 30) / 100) * 10) / 10;
  const a = p1 / r1 * 100, b = p2 / r2 * 100, bps = (b - a) * 100;
  return { category: 'P&L and margins', topic: 'Margin change in basis points', timeSec: 120,
    question: `Operating profit was £${f1(p1)}m on revenue of £${r1}m last year, and £${f1(p2)}m on £${r2}m this year. How did the operating margin change, in basis points?`,
    ...mc((bps >= 0 ? '+' : '−') + f0(Math.abs(bps)) + ' bps', [(bps >= 0 ? '+' : '−') + f0(Math.abs(bps / 100)) + ' bps', (bps >= 0 ? '−' : '+') + f0(Math.abs(bps)) + ' bps', '+' + f0(Math.abs((p2 - p1) / p1 * 10000)) + ' bps']),
    working: [`Last year: ${f1(p1)} ÷ ${r1} = ${f2(a)}%`, `This year: ${f1(p2)} ÷ ${r2} = ${f2(b)}%`, `Change = ${f2(b - a)} percentage points = ${f0(bps)} bps`],
    concept: 'One basis point is 0.01 percentage points. Margin = profit ÷ revenue for each year separately.', trap: 'Using the growth in profit instead of the change in margin.' }; });
// 5. Break-even revenue
C.push(() => { const fc = between(20, 90, 5), cm = between(25, 60, 5); const be = fc / (cm / 100);
  return { category: 'P&L and margins', topic: 'Break-even revenue', timeSec: 90,
    question: `A business has fixed costs of £${fc}m a year. Each £1 of sales leaves ${cm}p after variable costs. What revenue does it need to break even?`,
    ...mc(gbp(be), [gbp(fc * (1 + cm / 100)), gbp(fc / (1 - cm / 100)), gbp(fc * cm / 100)]),
    working: [`Contribution margin = ${cm}%`, `Break-even revenue = fixed costs ÷ contribution margin = ${fc} ÷ ${cm / 100} = ${gbp(be)}`],
    concept: 'Every £1 of sales covers its variable cost and leaves a contribution towards fixed costs.', trap: 'Dividing by the variable cost share instead of the contribution share.' }; });
// 6. Weighted growth across segments
T.push(() => { const a = between(100, 400, 10), b = between(50, 300, 10), ga = between(2, 18), gb = ga + between(3, 12);
  const w = (a * ga + b * gb) / (a + b), simple = (ga + gb) / 2;
  return { category: 'Growth rates', topic: 'Weighted growth', timeSec: 120,
    question: `Region A sold £${a}m last year and grew ${ga}%. Region B sold £${b}m and grew ${gb}%. By what percentage did total sales grow?`,
    ...mc(pct(w), [pct(simple), pct(ga + gb), pct((a * gb + b * ga) / (a + b))]),
    working: [`New revenue = ${a} × ${1 + ga / 100} + ${b} × ${1 + gb / 100} = £${f1(a * (1 + ga / 100) + b * (1 + gb / 100))}m`, `Growth = ${f1(a * ga / 100 + b * gb / 100)} ÷ ${a + b} = ${pct(w)}`],
    concept: 'Total growth is weighted by each region’s size.', trap: 'Averaging the two growth rates as if the regions were the same size.' }; });
// 7. Currency translation of profit
T.push(() => { const usd = between(40, 200, 5), r1 = between(120, 140) / 100, r2 = Math.round((r1 + between(-12, 12) / 100) * 100) / 100;
  const g1 = usd / r1, g2 = usd / r2, ch = (g2 / g1 - 1) * 100;
  return { category: 'Currency', topic: 'Translating overseas profit', timeSec: 120,
    question: `A UK company earns a steady $${usd}m a year in the US. The rate moves from £1 = $${f2(r1)} to £1 = $${f2(r2)}. By how much do those profits change in pounds?`,
    ...mc((ch >= 0 ? '+' : '−') + pct(Math.abs(ch)), [(ch >= 0 ? '−' : '+') + pct(Math.abs(ch)), (ch >= 0 ? '+' : '−') + pct(Math.abs((r2 / r1 - 1) * 100) + 0.3), '0.0%']),
    working: [`Before: ${usd} ÷ ${f2(r1)} = £${f1(g1)}m`, `After: ${usd} ÷ ${f2(r2)} = £${f1(g2)}m`, `Change = ${pct(ch)}`],
    concept: 'A weaker pound (fewer dollars per pound) makes dollar profits worth more in pounds.', trap: 'Thinking a fall in the rate always means lower profits.' }; });
// 8. Net debt / EBITDA after a debt-funded deal
C.push(() => { const nd = between(100, 300, 10), e1 = between(50, 120, 5), price = between(150, 400, 10), e2 = between(15, 50, 5);
  const before = nd / e1, after = (nd + price) / (e1 + e2);
  return { category: 'Ratios', topic: 'Leverage after an acquisition', timeSec: 120,
    question: `A company has net debt of £${nd}m and EBITDA of £${e1}m. It borrows £${price}m to buy a business with EBITDA of £${e2}m. What is net debt / EBITDA afterwards?`,
    ...mc(f1(after) + '×', [f1((nd + price) / e1) + '×', f1(before) + '×', f1(nd / (e1 + e2)) + '×']),
    working: [`Net debt = ${nd} + ${price} = £${nd + price}m`, `EBITDA = ${e1} + ${e2} = £${e1 + e2}m`, `Leverage = ${nd + price} ÷ ${e1 + e2} = ${f1(after)}×`],
    concept: 'Both sides change: the new debt and the earnings you bought.', trap: 'Adding the debt but forgetting the target’s EBITDA.' }; });
// 9. Dilution
C.push(() => { const sh = between(50, 200, 10), own = between(5, 30), nw = between(10, 80, 5);
  const held = sh * own / 100, after = held / (sh + nw) * 100;
  return { category: 'Ratios', topic: 'Dilution', timeSec: 90,
    question: `You own ${own}% of a company with ${sh}m shares. It issues ${nw}m new shares and you buy none. What do you own now?`,
    ...mc(pct(after, 1), [pct(own - nw / sh * 100 * own / 100 * 0.5, 1), pct(held / sh * 100 - nw / 10, 1), pct(own * sh / (sh + nw) + 1, 1)]),
    working: [`Your shares = ${own}% × ${sh}m = ${f1(held)}m`, `New total = ${sh} + ${nw} = ${sh + nw}m`, `Ownership = ${f1(held)} ÷ ${sh + nw} = ${pct(after, 1)}`],
    concept: 'Your share count stays the same; the total goes up.', trap: 'Subtracting the new shares as a percentage instead of recalculating the share.' }; });
// 10. NPV of three cash flows
C.push(() => { const r = pick([6, 8, 10, 12]), c = [between(20, 60, 5), between(20, 60, 5), between(20, 80, 5)], inv = between(60, 140, 10);
  const pv = c.reduce((s, x, i) => s + x / (1 + r / 100) ** (i + 1), 0), npv = pv - inv, undisc = c.reduce((a, b) => a + b) - inv;
  return { category: 'Valuation', topic: 'Net present value', timeSec: 150,
    question: `A project costs £${inv}m today and returns £${c[0]}m, £${c[1]}m and £${c[2]}m over the next three years. At a ${r}% discount rate, what is its NPV, to the nearest £0.1m?`,
    ...mc((npv < 0 ? '−' : '') + gbp(Math.abs(npv)), [(undisc < 0 ? '−' : '') + gbp(Math.abs(undisc)), gbp(Math.abs(pv)), (npv < 0 ? '' : '−') + gbp(Math.abs(npv))]),
    working: c.map((x, i) => `Year ${i + 1}: ${x} ÷ ${f2(1 + r / 100)}^${i + 1} = ${f1(x / (1 + r / 100) ** (i + 1))}`).concat([`Total PV = ${f1(pv)}; NPV = ${f1(pv)} − ${inv} = ${f1(npv)}`]),
    concept: 'Money later is worth less than money now; discount each year, then subtract the cost.', trap: 'Adding the cash flows without discounting them.' }; });
// 11. Percentage points vs percent
T.push(() => { const a = between(10, 40), b = a + between(2, 12);
  const rel = (b - a) / a * 100;
  return { category: 'Percentages', topic: 'Percentage points vs per cent', timeSec: 60,
    question: `In a staff survey, the share who rate their manager ‘good’ rises from ${a}% to ${b}%. By what percentage did that share increase?`,
    ...mc(pct(rel), [pct(b - a), pct((b - a) / b * 100), pct(rel / 2)]),
    working: [`Change = ${b - a} percentage points`, `Relative increase = ${b - a} ÷ ${a} = ${pct(rel)}`],
    concept: 'A move from one percentage to another is percentage points; the relative change divides by the start.', trap: `Answering ${b - a}%, the percentage-point change.` }; });
// 12. Reverse percentage
T.push(() => { const up = pick([12.5, 15, 20, 25, 30, 40]), now = between(150, 900, 15);
  const orig = now / (1 + up / 100);
  return { category: 'Percentages', topic: 'Reverse percentage', timeSec: 75,
    question: `After a ${up}% price rise, a company’s annual software bill is £${now}k. What was it before the rise?`,
    ...mc('£' + f1(orig) + 'k', ['£' + f1(now * (1 - up / 100)) + 'k', '£' + f1(now - up) + 'k', '£' + f1(now / (1 - up / 100)) + 'k']),
    working: [`Now = before × ${1 + up / 100}`, `Before = ${now} ÷ ${1 + up / 100} = £${f1(orig)}k`],
    concept: 'Divide by (1 + rise) to undo a percentage increase.', trap: `Taking ${up}% off the new value, which uses the wrong base.` }; });
// 13. Successive changes
T.push(() => { const a = between(10, 40), b = between(10, 40);
  const net = ((1 + a / 100) * (1 - b / 100) - 1) * 100;
  return { category: 'Percentages', topic: 'Successive changes', timeSec: 60,
    question: `A website’s monthly visitors rise ${a}% in March and fall ${b}% in April. What is the overall change from February to April?`,
    ...mc((net >= 0 ? '+' : '−') + pct(Math.abs(net)), [(a - b >= 0 ? '+' : '−') + pct(Math.abs(a - b)), (net >= 0 ? '−' : '+') + pct(Math.abs(net)), (net >= 0 ? '+' : '−') + pct(Math.abs(net) + a * b / 200)]),
    working: [`${1 + a / 100} × ${f2(1 - b / 100)} = ${(1 + net / 100).toFixed(4)}`, `Overall = ${pct(net)}`],
    concept: 'Changes multiply; they don’t add.', trap: 'Adding the two changes together.' }; });
// 14. Interest after a rate change mid-year
T.push(() => { const loan = between(20, 200, 5), r1 = between(30, 60, 5) / 10, r2 = r1 + between(5, 20, 5) / 10, m = pick([3, 4, 6, 8, 9]);
  const i = loan * (r1 / 100 * m / 12 + r2 / 100 * (12 - m) / 12);
  return { category: 'Percentages', topic: 'Time-weighted rate', timeSec: 120,
    question: `A £${loan}m loan charges ${r1}% a year for the first ${m} months and ${r2}% a year for the rest of the year. What is the total interest for the year, to the nearest £0.01m?`,
    ...mc('£' + f2(i) + 'm', ['£' + f2(loan * r2 / 100) + 'm', '£' + f2(loan * (r1 + r2) / 200) + 'm', '£' + f2(loan * r1 / 100) + 'm']),
    working: [`${loan} × ${r1}% × ${m}/12 = £${f2(loan * r1 / 100 * m / 12)}m`, `${loan} × ${r2}% × ${12 - m}/12 = £${f2(loan * r2 / 100 * (12 - m) / 12)}m`, `Total = £${f2(i)}m`],
    concept: 'Weight each rate by how long it applied.', trap: 'Averaging the two rates as if each lasted six months.' }; });
// 15. Data table: margin trend
T.push(() => { const r = [between(200, 300, 10)], p = [between(20, 45)]; for (let k = 1; k < 3; k++) { r.push(Math.round(r[k - 1] * (1 + between(2, 15) / 100))); p.push(Math.round(p[k - 1] * (1 + between(-10, 25) / 100))); }
  const m = r.map((x, k) => p[k] / x * 100), best = m.indexOf(Math.max(...m)); const yrs = ['2023', '2024', '2025'];
  const growth = p.map((x, k) => k ? x / p[k - 1] : 0), bestG = growth.indexOf(Math.max(...growth.slice(1)));
  const correct = yrs[best]; const wrong = [yrs[p.indexOf(Math.max(...p))], yrs[r.indexOf(Math.max(...r))], yrs[bestG]].filter(y => y !== correct);
  const opts = [...new Set([correct, ...wrong, ...yrs, 'All the same'])].slice(0, 4);
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  return { category: 'Data tables', topic: 'Margin from a table', timeSec: 120,
    question: `Revenue (£m): 2023 ${r[0]}, 2024 ${r[1]}, 2025 ${r[2]}. Operating profit (£m): 2023 ${p[0]}, 2024 ${p[1]}, 2025 ${p[2]}. In which year was the operating margin highest?`,
    options: opts, answer: opts.indexOf(correct),
    working: yrs.map((y, k) => `${y}: ${p[k]} ÷ ${r[k]} = ${f1(m[k])}%`),
    concept: 'Margin is profit ÷ revenue for each year. The biggest profit isn’t always the best margin.', trap: 'Picking the year with the biggest profit or revenue.' }; });

// 16. Change in share of total (table)
T.push(() => { const regs = ['North', 'South', 'East', 'West']; const y1 = regs.map(() => between(40, 160, 5)), y2 = y1.map(x => Math.round(x * (1 + between(-10, 30) / 100))); const k = Math.floor(rnd() * 4);
  const s1 = y1[k] / y1.reduce((a, b) => a + b) * 100, s2 = y2[k] / y2.reduce((a, b) => a + b) * 100, d = s2 - s1;
  return { category: 'Data tables', topic: 'Change in share of total', timeSec: 150,
    question: `Units sold (thousands). Last year: ${regs.map((r, i) => r + ' ' + y1[i]).join(', ')}. This year: ${regs.map((r, i) => r + ' ' + y2[i]).join(', ')}. By how many percentage points did ${regs[k]}’s share of total units change?`,
    ...mc((d >= 0 ? '+' : '−') + f1(Math.abs(d)) + ' pts', [(d >= 0 ? '−' : '+') + f1(Math.abs(d)) + ' pts', (y2[k] >= y1[k] ? '+' : '−') + f1(Math.abs((y2[k] / y1[k] - 1) * 100)) + ' pts', (d >= 0 ? '+' : '−') + f1(Math.abs(d) + 1.7) + ' pts']),
    working: [`Last year: ${y1[k]} ÷ ${y1.reduce((a, b) => a + b)} = ${f1(s1)}%`, `This year: ${y2[k]} ÷ ${y2.reduce((a, b) => a + b)} = ${f1(s2)}%`, `Change = ${f1(d)} percentage points`],
    concept: 'A share can fall even when the number rises, if the total grows faster.', trap: 'Using the region’s own growth rate instead of its share of the total.' }; });
// 17. Cheapest supplier after currency conversion
T.push(() => { const usd = between(118, 135) / 100, eur = between(110, 122) / 100; const pg = between(80, 120), pu = Math.round(pg * usd * (0.9 + rnd() * 0.2)), pe = Math.round(pg * eur * (0.9 + rnd() * 0.2));
  const c = { 'UK supplier': pg, 'US supplier': pu / usd, 'German supplier': pe / eur }; const best = Object.entries(c).sort((a, b) => a[1] - b[1]); const diff = best[1][1] - best[0][1];
  const correct = `${best[0][0]}, by £${f2(diff)}`;
  return { category: 'Currency', topic: 'Comparing prices across currencies', timeSec: 150,
    question: `The same part costs £${pg} from a UK supplier, $${pu} from a US supplier and €${pe} from a German supplier. £1 = $${f2(usd)} = €${f2(eur)}. Which is cheapest, and by how much per part compared with the next cheapest?`,
    ...mc(correct, [`${best[1][0]}, by £${f2(diff)}`, `${best[0][0]}, by £${f2(Math.abs((best[0][0] === 'US supplier' ? pu : best[0][0] === 'German supplier' ? pe : pg) - (best[1][0] === 'US supplier' ? pu : best[1][0] === 'German supplier' ? pe : pg)))}`, `${best[2][0]}, by £${f2(best[2][1] - best[1][1])}`]),
    working: Object.entries(c).map(([k, v]) => `${k}: £${f2(v)}`).concat([`Difference = £${f2(diff)}`]),
    concept: 'Convert everything into one currency before comparing. Divide by the rate to go from dollars or euros into pounds.', trap: 'Comparing the raw numbers, or multiplying by the rate instead of dividing.' }; });
// 18. Projection at a constant growth rate
T.push(() => { const a = between(200, 500, 10), g = between(5, 20), y = pick([2, 3]); const b = a * (1 + g / 100) ** y;
  return { category: 'Growth rates', topic: 'Projecting forward', timeSec: 90,
    question: `Membership is ${a} thousand and grows ${g}% a year. If that continues, how many members will there be in ${y} years, to the nearest thousand?`,
    ...mc(f0(b) + 'k', [f0(a * (1 + g * y / 100)) + 'k', f0(a * (1 + g / 100) ** (y + 1)) + 'k', f0(a * (1 + g / 100)) + 'k']),
    working: [`${a} × ${f2(1 + g / 100)}^${y} = ${f1(b)}k`],
    concept: 'Each year’s growth builds on the year before.', trap: `Adding ${g}% × ${y} as simple growth.` }; });
// 19. Rate and time
T.push(() => { const units = between(4, 16, 1) * 1000, rate = between(20, 60, 5), staff = between(3, 8), hrs = pick([7, 7.5, 8]);
  const perHour = rate * staff, hours = units / perHour, days = hours / hrs;
  return { category: 'Ratios', topic: 'Rate and time', timeSec: 120,
    question: `Each analyst checks ${rate} invoices an hour. A team of ${staff} works ${hrs}-hour days. How many working days will ${units.toLocaleString('en-GB')} invoices take, to one decimal place?`,
    ...mc(f1(days) + ' days', [f1(units / rate / hrs) + ' days', f1(hours) + ' days', f1(units / perHour / 8) + ' days']),
    working: [`Team rate = ${rate} × ${staff} = ${perHour} an hour`, `Hours = ${units} ÷ ${perHour} = ${f1(hours)}`, `Days = ${f1(hours)} ÷ ${hrs} = ${f1(days)}`],
    concept: 'Combine the rates first, then turn hours into days.', trap: 'Forgetting to multiply by the number of people, or using an 8-hour day.' }; });
// 20. Percentage of a percentage
T.push(() => { const tot = between(2000, 9000, 100), a = between(20, 60), b = between(10, 40), c = between(10, 50);
  const n = tot * a / 100 * b / 100 * c / 100;
  return { category: 'Percentages', topic: 'Percentage of a percentage', timeSec: 90,
    question: `A firm has ${tot.toLocaleString('en-GB')} staff. ${a}% work in London; of those, ${b}% are in technology; of those, ${c}% are graduates. How many London technology graduates are there, to the nearest whole number?`,
    ...mc(f0(n), [f0(tot * (a + b + c) / 300), f0(tot * b / 100 * c / 100), f0(tot * a / 100 * b / 100)]),
    working: [`${tot} × ${a}% = ${f0(tot * a / 100)}`, `× ${b}% = ${f1(tot * a / 100 * b / 100)}`, `× ${c}% = ${f0(n)}`],
    concept: 'Each percentage applies to the group before it: multiply them in turn.', trap: 'Applying every percentage to the whole firm.' }; });
// 21. Weighted average price
T.push(() => { const q = [between(100, 900, 50), between(100, 900, 50), between(100, 900, 50)], p = [between(8, 20), between(15, 35), between(30, 60)];
  const avg = q.reduce((s, x, i) => s + x * p[i], 0) / q.reduce((a, b) => a + b), simple = p.reduce((a, b) => a + b) / 3;
  return { category: 'Data tables', topic: 'Weighted average', timeSec: 120,
    question: `A shop sold ${q[0]} items at £${p[0]}, ${q[1]} at £${p[1]} and ${q[2]} at £${p[2]}. What was the average price per item sold, to the nearest penny?`,
    ...mc('£' + f2(avg), ['£' + f2(simple), '£' + f2((p[0] * q[2] + p[2] * q[0] + p[1] * q[1]) / q.reduce((a, b) => a + b)), '£' + f2(avg * 1.08)]),
    working: [`Revenue = ${q.map((x, i) => x + ' × ' + p[i]).join(' + ')} = £${q.reduce((s, x, i) => s + x * p[i], 0)}`, `Items = ${q.reduce((a, b) => a + b)}`, `Average = £${f2(avg)}`],
    concept: 'Weight each price by how many were sold.', trap: 'Averaging the three prices.' }; });
// 22. Pie chart: difference in counts
T.push(() => { const tot = between(1200, 6000, 100), b = between(10, 30), a = b + between(4, 15);
  const d = tot * (a - b) / 100;
  return { category: 'Data tables', topic: 'Reading a pie chart', timeSec: 75,
    question: `A survey of ${tot.toLocaleString('en-GB')} students shows ${a}% prefer banking and ${b}% prefer consulting. How many more students prefer banking than consulting?`,
    ...mc(f0(Math.abs(d)), [f0(Math.abs(a - b)), f0(tot * a / 100), f0(Math.abs(d) * 1.1)]),
    working: [`Difference = ${a}% − ${b}% = ${a - b} points`, `${a - b}% of ${tot} = ${f0(Math.abs(d))}`],
    concept: 'Find the gap in percentage points, then apply it to the total.', trap: `Answering ${a - b}, the gap in points, not people.` }; });

function build(templates, n) { const out = [];
  for (const make of templates) { const seen = new Set(); let tries = 0;
    while (seen.size < n && tries++ < 300) { const q = make(); if (seen.has(q.question) || q.answer < 0 || new Set(q.options).size !== 4 || q.options.some(o => /NaN|Infinity|undefined|^—/.test(o))) continue;
      seen.add(q.question); out.push(q); } }
  return out; }
const num = build(T, 10).map((q, i) => ({ section: 'numerical', category: q.category, topic: q.topic, difficulty: 3, timeSec: q.timeSec, question: q.question, options: q.options, answer: q.answer, working: q.working, concept: q.concept, trap: q.trap, id: 'N' + String(1033 + i).padStart(4, '0') }));
const com = build(C, 10).map(q => ({ route: 'commercial_general', section: 'technical', topic: q.topic, difficulty: 3, timeSec: q.timeSec, question: q.question, options: q.options, answer: q.answer, working: q.working, concept: q.concept, trap: q.trap, source: 'computed', routeName: 'All routes' }));
export { num, com };
if (process.argv[2] === '--write') {
  const bank = JSON.parse(fs.readFileSync('data/numerical.json', 'utf8')).filter(q => +q.id.slice(1) < 1033);
  fs.writeFileSync('data/numerical.json', JSON.stringify([...bank, ...num], null, 1));
}
if (process.argv[1].endsWith('gen-hard-numerical.mjs') && process.argv[2] !== '--write') { console.log(num.length, 'numerical,', com.length, 'commercial'); console.log(JSON.stringify(num.filter((_, i) => i % 10 === 0).slice(8).map(q => ({ q: q.question, o: q.options, a: q.answer, w: q.working })), null, 1)); }
