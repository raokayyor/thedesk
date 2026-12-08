// Practice questions per core concept (8 Dec, Kayyor: "take DCF… questions on DCF, WACC that they can practise in their numerical/commercial").
// Each question is computed, tagged with its concept, and goes into data/technical.json (route commercial_general) so
// tests can mix them in, and Learn can say "Practise 10 DCF questions".
import fs from 'fs';
let seed = 8122026; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = a => a[Math.floor(rnd() * a.length)]; const between = (a, b, s = 1) => a + s * Math.floor(rnd() * ((b - a) / s + 1));
const f1 = x => (Math.round(x * 10) / 10).toFixed(1), f2 = x => (Math.round(x * 100) / 100).toFixed(2), f0 = x => String(Math.round(x));
function mc(correct, traps) { const o = [correct]; for (const t of traps) if (!o.includes(t) && o.length < 4) o.push(t); if (o.length < 4) return null;
  for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { options: o, answer: o.indexOf(correct) }; }
const Q = { dcf: [], wacc: [], terminal: [], bonds: [], ebitda: [], pe: [], statements: [], ev: [] };
// ---- DCF ----
Q.dcf.push(() => { const c = between(50, 500, 10), r = pick([5, 6, 8, 10, 12]), y = pick([1, 2, 3]); const pv = c / (1 + r / 100) ** y;
  return { q: `What is £${c}m received in ${y} year${y > 1 ? 's' : ''} worth today at a ${r}% discount rate? (to £0.1m)`, ...mc('£' + f1(pv) + 'm', ['£' + f1(c * (1 - r / 100 * y)) + 'm', '£' + f1(c * (1 + r / 100) ** y) + 'm', '£' + f1(c / (1 + r * y / 100) + 3) + 'm']),
    working: [`${c} ÷ ${f2(1 + r / 100)}^${y} = ${f1(pv)}`], concept: 'Divide by (1 + rate) once for every year you wait.', trap: 'Multiplying by (1 + rate), or taking off simple interest.' }; });
Q.dcf.push(() => { const r = pick([8, 10, 12]), c = [between(10, 30), between(10, 30), between(10, 30)]; const pv = c.reduce((s, x, i) => s + x / (1 + r / 100) ** (i + 1), 0);
  return { q: `A business produces free cash flow of £${c[0]}m, £${c[1]}m and £${c[2]}m over the next three years. At ${r}%, what are those three years worth today? (to £0.1m)`,
    ...mc('£' + f1(pv) + 'm', ['£' + f1(c[0] + c[1] + c[2]) + 'm', '£' + f1((c[0] + c[1] + c[2]) / (1 + r / 100)) + 'm', '£' + f1(pv * 1.1) + 'm']),
    working: c.map((x, i) => `${x} ÷ ${f2(1 + r / 100)}^${i + 1} = ${f1(x / (1 + r / 100) ** (i + 1))}`), concept: 'Discount each year separately, then add them up.', trap: 'Adding the cash flows first, or discounting them all by one year.' }; });
Q.dcf.push(() => { const r = pick([8, 10, 12]); const up = pick([true, false]);
  return { q: `In a DCF, the discount rate ${up ? 'rises' : 'falls'} from ${r}% to ${r + (up ? 2 : -2)}%. What happens to the valuation?`,
    ...mc(up ? 'It falls' : 'It rises', [up ? 'It rises' : 'It falls', 'It stays the same', 'It depends only on the terminal value']),
    working: ['A higher rate shrinks future cash more when brought back to today; a lower rate shrinks it less.'], concept: 'Value and discount rate move in opposite directions.', trap: 'Thinking a higher rate means a higher value.' }; });
Q.dcf.push(() => { const r = pick([8, 9, 10, 11, 12]), y = pick([2, 3, 4, 5]); const df = 1 / (1 + r / 100) ** y;
  return { q: `What is the discount factor for year ${y} at ${r}%? (to 3 decimal places)`, ...mc(df.toFixed(3), [(1 - r / 100 * y).toFixed(3), ((1 + r / 100) ** y).toFixed(3), (1 / (1 + r / 100) ** (y - 1)).toFixed(3)]),
    working: [`1 ÷ ${f2(1 + r / 100)}^${y} = ${df.toFixed(3)}`], concept: 'Discount factor = 1 ÷ (1 + rate)^years.', trap: 'Using simple interest, or the wrong year.' }; });
// ---- WACC ----
Q.wacc.push(() => { const we = pick([50, 60, 70, 75, 80]), ke = between(8, 14), kd = between(3, 7); const w = we / 100 * ke + (100 - we) / 100 * kd;
  return { q: `A company is ${we}% equity and ${100 - we}% debt. Equity costs ${ke}% and debt costs ${kd}% after tax. What is its WACC?`,
    ...mc(f1(w) + '%', [f1((ke + kd) / 2) + '%', f1((100 - we) / 100 * ke + we / 100 * kd) + '%', f1(ke) + '%']),
    working: [`${we}% × ${ke}% + ${100 - we}% × ${kd}% = ${f1(w)}%`], concept: 'Weight each cost by how much of the funding it provides.', trap: 'Averaging the two costs, or swapping the weights.' }; });
Q.wacc.push(() => { const kd = between(4, 9), tx = 25; const at = kd * (1 - tx / 100);
  return { q: `A company pays ${kd}% interest and its tax rate is ${tx}%. What is its after-tax cost of debt?`, ...mc(f2(at) + '%', [kd + '%', f2(kd * tx / 100) + '%', f2(kd + kd * tx / 100) + '%']),
    working: [`${kd}% × (1 − ${tx}%) = ${f2(at)}%`], concept: 'Interest cuts the tax bill, so debt costs less than its interest rate.', trap: 'Forgetting the tax saving, or applying it the wrong way.' }; });
Q.wacc.push(() => { const eq = between(200, 800, 50), dbt = between(100, 600, 50), ke = between(8, 14), kd = between(3, 6); const w = (eq * ke + dbt * kd) / (eq + dbt);
  return { q: `Equity is worth £${eq}m (cost ${ke}%) and debt £${dbt}m (cost ${kd}% after tax). What is the WACC? (to 0.1%)`,
    ...mc(f1(w) + '%', [f1((ke + kd) / 2) + '%', f1((dbt * ke + eq * kd) / (eq + dbt)) + '%', f1(w + 1) + '%']),
    working: [`Weights: ${eq}/${eq + dbt} equity, ${dbt}/${eq + dbt} debt`, `WACC = ${f1(w)}%`], concept: 'Use market values to set the weights.', trap: 'Equal weights, or swapped weights.' }; });
Q.wacc.push(() => ({ q: 'Why is debt usually cheaper than equity?', ...mc('Lenders are paid first, and interest reduces the tax bill', ['Debt never has to be repaid', 'Shareholders are paid before lenders', 'Banks are required to lend at low rates']),
    working: [], concept: 'Less risk for the lender plus a tax saving makes debt cheaper.', trap: 'Thinking shareholders are paid first.' }));
// ---- Terminal value ----
Q.terminal.push(() => { const fcf = between(20, 80, 5), g = pick([1, 1.5, 2, 2.5, 3]), r = pick([8, 9, 10, 11]); const tv = fcf * (1 + g / 100) / ((r - g) / 100);
  return { q: `Final-year free cash flow is £${fcf}m, long-term growth ${g}%, WACC ${r}%. What is the terminal value (perpetuity growth)? (to £1m)`,
    ...mc('£' + f0(tv) + 'm', ['£' + f0(fcf / (r / 100)) + 'm', '£' + f0(fcf * (1 + g / 100) / ((r + g) / 100)) + 'm', '£' + f0(fcf / ((r - g) / 100)) + 'm']),
    working: [`${fcf} × ${1 + g / 100} ÷ (${r}% − ${g}%) = ${f0(tv)}`], concept: 'TV = next year’s cash ÷ (WACC − growth).', trap: 'Forgetting to grow the cash one year, or adding growth to the rate.' }; });
Q.terminal.push(() => { const e = between(30, 120, 5), m = pick([6, 7, 8, 9, 10, 12]);
  return { q: `Final-year EBITDA is £${e}m. Similar companies trade at ${m}× EBITDA. What is the terminal value (exit multiple)?`, ...mc('£' + e * m + 'm', ['£' + e * (m + 1) + 'm', '£' + f0(e / m) + 'm', '£' + (e + m) + 'm']),
    working: [`${e} × ${m} = ${e * m}`], concept: 'Exit multiple: EBITDA × the multiple peers trade at.', trap: 'Dividing by the multiple.' }; });
Q.terminal.push(() => { const pv5 = between(60, 140, 10), pvtv = between(150, 400, 10); const s = pvtv / (pv5 + pvtv) * 100;
  return { q: `In a DCF, five years of cash are worth £${pv5}m today and the terminal value is worth £${pvtv}m today. What share of the value comes from the terminal value?`,
    ...mc(f0(s) + '%', [f0(pvtv / pv5 * 100) + '%', f0(100 - s) + '%', f0(s - 8) + '%']), working: [`${pvtv} ÷ (${pv5} + ${pvtv}) = ${f0(s)}%`], concept: 'Terminal value is usually most of a DCF.', trap: 'Dividing by the forecast years only.' }; });
Q.terminal.push(() => ({ q: 'Why should long-term growth in a terminal value be around 2–3%, not 8%?', ...mc('No business can grow faster than the economy forever', ['Regulators cap company growth at 3%', 'Higher growth makes the maths impossible to calculate', 'Terminal value always uses inflation of exactly 2%']),
    working: [], concept: 'Long-term growth can’t beat the economy forever.', trap: 'Using a short-term growth rate forever.' }));
// ---- Bonds ----
Q.bonds.push(() => { const up = pick([true, false]); return { q: `Gilt yields ${up ? 'rise' : 'fall'}. What happens to the price of gilts already issued?`, ...mc(up ? 'They fall' : 'They rise', [up ? 'They rise' : 'They fall', 'They stay at £100', 'Only new gilts are affected']),
    working: ['Fixed coupons are worth less when new bonds pay more, and more when they pay less.'], concept: 'Price and yield move in opposite directions.', trap: 'Thinking a higher yield means a higher price.' }; });
Q.bonds.push(() => { const d = pick([3, 4, 5, 6, 7, 8, 10]), ch = pick([0.5, 1, 1.5, 2]); const up = pick([true, false]); const p = d * ch;
  return { q: `A bond has a modified duration of ${d}. Yields ${up ? 'rise' : 'fall'} by ${ch} percentage point${ch === 1 ? '' : 's'}. Roughly how much does its price change?`,
    ...mc((up ? '−' : '+') + f1(p) + '%', [(up ? '+' : '−') + f1(p) + '%', (up ? '−' : '+') + f1(ch) + '%', (up ? '−' : '+') + f1(d) + '%']),
    working: [`−${d} × ${up ? '+' : '−'}${ch}% ≈ ${up ? '−' : '+'}${f1(p)}%`], concept: 'Price change ≈ −duration × change in yield.', trap: 'Getting the direction wrong, or ignoring duration.' }; });
Q.bonds.push(() => ({ q: 'Yields rise by 1 percentage point. Which bond falls most in price?', ...mc('A 30-year bond', ['A 2-year bond', 'A 5-year bond', 'They all fall the same']),
    working: ['The longer the bond, the more years are stuck at the old rate.'], concept: 'Longer bonds have higher duration, so bigger price moves.', trap: 'Thinking all bonds move the same.' }));
Q.bonds.push(() => { const c = pick([2, 3, 4, 5, 6]), y = c + pick([-1, 1]);
  return { q: `A £100 bond pays a ${c}% coupon. Market yields are now ${y}%. Will it trade above or below £100?`, ...mc(y > c ? 'Below £100' : 'Above £100', [y > c ? 'Above £100' : 'Below £100', 'Exactly £100', 'It depends on the credit rating only']),
    working: [y > c ? `${c}% is less than the ${y}% available, so it must be cheaper.` : `${c}% is more than the ${y}% available, so buyers pay extra.`], concept: 'Coupon below market yield → discount; above → premium.', trap: 'Thinking bonds always trade at £100.' }; });
// ---- EBITDA ----
Q.ebitda.push(() => { const np = between(10, 60), tx = between(3, 15), int = between(2, 12), da = between(4, 20); const e = np + tx + int + da;
  return { q: `Net profit £${np}m, tax £${tx}m, interest £${int}m, depreciation and amortisation £${da}m. What is EBITDA?`, ...mc('£' + e + 'm', ['£' + (np + tx + int) + 'm', '£' + (np + da) + 'm', '£' + (e - 2 * int) + 'm']),
    working: [`${np} + ${tx} + ${int} + ${da} = ${e}`], concept: 'Add back tax, interest, depreciation and amortisation.', trap: 'Stopping at EBIT, or missing one item.' }; });
Q.ebitda.push(() => { const ebit = between(20, 90, 5), da = between(5, 25); return { q: `Operating profit (EBIT) is £${ebit}m and depreciation is £${da}m. What is EBITDA?`, ...mc('£' + (ebit + da) + 'm', ['£' + (ebit - da) + 'm', '£' + ebit + 'm', '£' + (ebit + 2 * da) + 'm']),
    working: [`${ebit} + ${da} = ${ebit + da}`], concept: 'EBITDA = EBIT + depreciation and amortisation.', trap: 'Subtracting depreciation instead of adding it back.' }; });
Q.ebitda.push(() => ({ q: 'Why is EBITDA not the same as cash flow?', ...mc('It ignores capex and cash tied up in working capital', ['It includes interest payments', 'It is calculated after tax', 'It only counts cash sales']),
    working: [], concept: 'EBITDA is before capex, working capital, interest and tax.', trap: 'Treating EBITDA as cash.' }));
Q.ebitda.push(() => { const e = between(20, 80, 5), m = pick([6, 7, 8, 9, 10]), nd = between(20, 150, 10);
  return { q: `EBITDA is £${e}m and peers trade at ${m}× EV/EBITDA. Net debt is £${nd}m. What is the implied equity value?`, ...mc('£' + (e * m - nd) + 'm', ['£' + e * m + 'm', '£' + (e * m + nd) + 'm', '£' + (e * (m - 1) - nd) + 'm']),
    working: [`EV = ${e} × ${m} = ${e * m}`, `Equity = ${e * m} − ${nd} = ${e * m - nd}`], concept: 'EV/EBITDA gives EV; take off net debt for equity.', trap: 'Stopping at EV.' }; });
// ---- P/E ----
Q.pe.push(() => { const px = between(200, 1500, 50), eps = between(10, 120, 5); return { q: `A share trades at ${px}p and earnings per share are ${eps}p. What is the P/E?`, ...mc(f1(px / eps) + '×', [f1(eps / px * 100) + '×', f1(px / eps + 2) + '×', f1((px - eps) / eps) + '×']),
    working: [`${px} ÷ ${eps} = ${f1(px / eps)}`], concept: 'P/E = share price ÷ earnings per share.', trap: 'Dividing the other way.' }; });
Q.pe.push(() => { const eps = between(10, 80, 5), pe = pick([8, 10, 12, 15, 18, 20, 25]); return { q: `Peers trade on ${pe}× earnings. Your company’s EPS is ${eps}p. What share price does that imply?`, ...mc(eps * pe + 'p', [f0(eps / pe) + 'p', eps + pe + 'p', eps * (pe - 2) + 'p']),
    working: [`${eps} × ${pe} = ${eps * pe}p`], concept: 'Price = P/E × EPS.', trap: 'Dividing EPS by the P/E.' }; });
Q.pe.push(() => { const prof = between(5, 50), val = prof * pick([8, 10, 15, 20, 25, 30]); return { q: `A company makes £${prof}m profit and its shares are worth £${val}m in total. What is its P/E?`, ...mc(f0(val / prof) + '×', [f0(prof / val * 100) + '×', f0(val / prof + 5) + '×', f0(val / prof - 3) + '×']),
    working: [`${val} ÷ ${prof} = ${f0(val / prof)}`], concept: 'P/E also = market value ÷ total profit.', trap: 'Dividing profit by value.' }; });
Q.pe.push(() => ({ q: 'Two companies make the same profit. One has a P/E of 30, the other 10. What does the market most likely expect?', ...mc('The P/E 30 company to grow profits much faster', ['The P/E 10 company to grow faster', 'Both to pay the same dividend', 'The P/E 30 company to have more debt']),
    working: [], concept: 'A higher P/E usually means higher expected growth or lower risk.', trap: 'Assuming a high P/E means overpriced.' }));
// ---- Three statements ----
Q.statements.push(() => { const da = pick([10, 20, 40, 100]), tx = 25; const ni = da * (1 - tx / 100), cash = da * tx / 100;
  return { q: `Depreciation rises by £${da}. Tax rate ${tx}%. By how much does cash change?`, ...mc('+£' + f1(cash), ['−£' + f1(ni), '−£' + da, '£0']),
    working: [`Net income −${f1(ni)}`, `Add back depreciation +${da}`, `Cash +${f1(cash)} (the tax saved)`], concept: 'Depreciation isn’t cash, but it cuts the tax bill.', trap: 'Thinking cash falls with profit.' }; });
Q.statements.push(() => { const da = pick([10, 20, 50]), tx = 25; return { q: `Depreciation rises by £${da}, tax ${tx}%. What happens to net income?`, ...mc('−£' + f1(da * (1 - tx / 100)), ['−£' + da, '+£' + f1(da * tx / 100), '£0']),
    working: [`Pre-tax profit −${da}; tax −${f1(da * tx / 100)}; net income −${f1(da * (1 - tx / 100))}`], concept: 'Lower profit means less tax, so net income falls by less than the charge.', trap: 'Forgetting the tax saving.' }; });
Q.statements.push(() => { const s = between(50, 300, 10); return { q: `A company makes a £${s}k sale on 60-day credit. What happens to cash on the day of the sale?`, ...mc('Nothing yet: receivables go up instead', [`Cash rises £${s}k`, `Cash falls £${s}k`, 'Profit is unchanged']),
    working: ['Revenue and profit are booked now; cash arrives when the customer pays.'], concept: 'Profit is booked when the sale is made; cash comes later.', trap: 'Treating a credit sale as cash.' }; });
Q.statements.push(() => ({ q: 'Where does net income from the income statement go on the balance sheet?', ...mc('Into retained earnings, within equity', ['Into cash only', 'Into fixed assets', 'Into long-term debt']),
    working: [], concept: 'Profit not paid out builds up in retained earnings.', trap: 'Thinking profit goes straight to cash.' }));
// ---- EV bridge ----
Q.ev.push(() => { const eq = between(100, 800, 10), dbt = between(20, 300, 10), cash = between(10, 150, 5); return { q: `Equity value £${eq}m, debt £${dbt}m, cash £${cash}m. What is enterprise value?`, ...mc('£' + (eq + dbt - cash) + 'm', ['£' + (eq - dbt + cash) + 'm', '£' + (eq + dbt + cash) + 'm', '£' + (eq + dbt) + 'm']),
    working: [`${eq} + ${dbt} − ${cash} = ${eq + dbt - cash}`], concept: 'EV = equity + debt − cash.', trap: 'Running the bridge backwards.' }; });
Q.ev.push(() => { const ev = between(300, 1200, 20), dbt = between(50, 300, 10), cash = between(10, 120, 5), pref = between(10, 60, 5); return { q: `EV is £${ev}m. Debt £${dbt}m, preference shares £${pref}m, cash £${cash}m. What is the equity value?`, ...mc('£' + (ev - dbt - pref + cash) + 'm', ['£' + (ev - dbt + cash) + 'm', '£' + (ev + dbt + pref - cash) + 'm', '£' + (ev - dbt - pref - cash) + 'm']),
    working: [`${ev} − ${dbt} − ${pref} + ${cash} = ${ev - dbt - pref + cash}`], concept: 'Preference shares are a claim ahead of ordinary shareholders, like debt.', trap: 'Forgetting preference shares.' }; });
Q.ev.push(() => { const amt = pick([50, 100, 200]); return { q: `A company borrows £${amt}m and keeps it all as cash. What happens to its enterprise value?`, ...mc('No change', [`Up £${amt}m`, `Down £${amt}m`, `Up £${2 * amt}m`]),
    working: [`Debt +${amt}, cash +${amt}: EV = equity + debt − cash is unchanged`], concept: 'New debt held as cash cancels out in the bridge.', trap: 'Adding the debt but forgetting the cash.' }; });
Q.ev.push(() => ({ q: 'When can enterprise value be lower than equity value?', ...mc('When the company holds more cash than debt', ['Never', 'When the company has lots of debt', 'When the share price is falling']),
    working: [], concept: 'Net cash makes EV smaller than equity value.', trap: 'Thinking EV is always bigger.' }));

const NAMES = { dcf: 'DCF', wacc: 'WACC', terminal: 'Terminal value', bonds: 'Bonds and rates', ebitda: 'EBITDA', pe: 'P/E', statements: 'Three statements', ev: 'EV vs equity value' };
const out = [];
for (const [concept, makers] of Object.entries(Q)) {
  const seen = new Set(); let tries = 0;
  while (seen.size < 15 && tries++ < 400) { const m = makers[tries % makers.length](); if (!m || !m.options || seen.has(m.q)) continue; seen.add(m.q);
    out.push({ route: 'commercial_general', section: 'technical', conceptKey: concept, topic: NAMES[concept], difficulty: m.working.length > 1 ? 3 : 2, timeSec: m.working.length > 1 ? 90 : 60,
      question: m.q, options: m.options, answer: m.answer, working: m.working, concept: m.concept, trap: m.trap, source: /^[−+£]*\d/.test(m.options[m.answer]) ? 'computed' : 'concept', routeName: 'All routes' }); }
}
if (process.argv[2] === '--write') {
  const t = JSON.parse(fs.readFileSync('data/technical.json', 'utf8')).filter(q => !q.conceptKey);
  let n = Math.max(...t.map(q => +q.id.slice(1))) + 1; const add = out.map(q => ({ ...q, id: 'T' + String(n++).padStart(4, '0') }));
  fs.writeFileSync('data/technical.json', JSON.stringify([...t, ...add]));
}
console.log(out.length, 'concept questions', Object.fromEntries(Object.keys(Q).map(k => [k, out.filter(q => q.conceptKey === k).length])));
