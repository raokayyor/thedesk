<!-- model: gemini-3.8-flash · 2026-12-10T15:50:54.605Z -->
Here is my assessment as a UK banking interviewer and editor.

---

### 1. Anything factually wrong or imprecise

* **"add a terminal value, discount both at WACC"** *(in the One-line version)*: 
  Sloppy order of operations. You do not sum an undiscounted terminal value and undiscounted cash flows and discount the total. You discount each year’s cash flow as you go, calculate the terminal value at the end of the forecast period, discount that terminal value back to present value, and *then* sum the present values.
* **"take off net debt to get equity value"**:
  A bit casual. In an M&A interview, an analyst should know the EV-to-equity bridge is: **Enterprise Value − Net Debt − Minority Interest − Preferred Equity (+/- other non-operating assets/liabilities like pension deficits)**. Simply saying "take off net debt" is acceptable for a first-year university student, but imprecise for someone walking into an assessment centre.
* **"divide by diluted shares"**:
  Use the full market term: **"fully diluted shares outstanding"** (taking into account in-the-money options, warrants, and convertibles via the treasury stock method).

---

### 2. Anything an interviewer would expect that is missing

If a candidate gives this model answer, I would immediately probe on the gaps. A truly complete walk-through includes or anticipates:

1. **How UFCF is calculated:** Candidates often jump straight to forecasting without defining what unlevered free cash flow actually is. You do not need to list every line, but you should mention the bridge: *Operating profit (EBIT) adjusted for tax, non-cash items (D&A), changes in working capital, and capital expenditure.*
2. **Mid-year convention:** Cash does not arrive on 31 December in a single lump sum; it flows in throughout the financial year. Good candidates explicitly state they discount using a mid-year convention.
3. **What WACC represents:** A brief nod to WACC reflecting the blended required return of both debt and equity providers (with Cost of Equity derived from CAPM).

---

### 3. Sharper, more human spoken answer (51 words)

> "Forecast the company’s unlevered free cash flows over five to ten years and discount them at WACC. Add the discounted terminal value—calculated via Gordon Growth or an exit multiple—to establish enterprise value. Deduct net debt and minority interests to reach equity value, then divide by fully diluted shares for the share price."

---

### 4. Arithmetic check of the worked example

The maths is **100% correct**:
* Present value of cash flows (£300m) + Present value of terminal value (£500m) = **EV of £800m**.
* EV (£800m) − Net debt (£200m) = **Equity Value of £600m**.
* Equity Value (£600m) ÷ Diluted shares (100m) = **£6.00 per share**.

*(Note: Specifying that the £300m and £500m are both "worth... today" is smart, as it stops the candidate getting bogged down in compound discounting maths during an interview).*
