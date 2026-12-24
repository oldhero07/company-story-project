# Company data analysis — Tarangini Packaging Private Limited

**Purpose:** Handover for the company-story website.  
**Source:** `filings.json`, containing 19 filing records and 18 unique filing IDs.  
**Important:** The company, people and every figure are fictional (synthetic demonstration data). No independent financial or legal verification has been performed.

## 1. One-minute company story

Tarangini Packaging Private Limited's incorporation filing is dated July 2016 and reports ₹1 lakh in capital and two directors. Revenue increased from ₹18.4 lakh in FY 2016–17 to ₹214.7 lakh in FY 2018–19. The company reported a share allotment that raised ₹45 lakh in February 2019, followed by a loss of ₹22.6 lakh for FY 2019–20. Two loan filings for ₹1.2 crore have an unresolved chronology discrepancy. In December 2020, filings record one director leaving and another joining; FY 2020–21 accounts are absent from the dataset.

Revised accounts for FY 2021–22 show a return to reported profitability. By FY 2024–25, revenue reached ₹11.246 crore and profit ₹1.023 crore. Revenue grew 76.27% between FY 2022–23 and FY 2024–25, although the intervening FY 2023–24 figures have a possible unit inconsistency. Only three annual returns are available; compliance and ownership conclusions cannot be established.

## 2. Final financial dataset

Values are normalized to **INR lakhs**. Margin = reported profit / revenue × 100. YoY = (current revenue / previous FY revenue − 1) × 100. A dash means unavailable or not calculable, not zero. The source does not specify the accounting definition of profit.

| Financial year | Selected filing ID | Original unit | Revenue (₹L) | Profit (₹L) | Margin | Revenue YoY | Status |
|---|---|---|---:|---:|---:|---:|---|
| 2016–17 | S1014 | rupees | 18.40 | -3.10 | -16.85% | — | First recorded period; duration unverified |
| 2017–18 | S1042 | lakhs | 96.40 | 4.10 | 4.25% | +423.91% | Large growth; first-period comparison caveat |
| 2018–19 | S1081 | lakhs | 214.70 | 18.20 | 8.48% | +122.72% | Duplicate consolidated |
| 2019–20 | S1129 | lakhs | 198.30 | -22.60 | -11.40% | -7.64% | Reported loss |
| 2020–21 | — | — | — | — | — | — | Missing accounts |
| 2021–22 | S1171 | lakhs | 412.90 | 29.80 | 7.22% | — | Revised; preceding FY missing |
| 2022–23 | S1204 | crores | 638.00 | 54.00 | 8.46% | +54.52% | Converted from 6.38 / 0.54 crore |
| 2023–24 | S1239 | lakhs | 8.91 | 0.77 | 8.64% | -98.60% | Reported; possible unit error |
| 2024–25 | S1266 | lakhs | 1124.60 | 102.30 | 9.10% | +12521.77% | YoY affected by uncertain prior year |

### Normalization and record-selection rules

- Preserve all 19 raw records and their original values, units, date strings, IDs and notes. Create separate normalized/audited views and a one-row-per-FY financial view.
- Convert rupees to lakhs by dividing by 100,000; lakhs remain unchanged; crores multiply by 100. Fields ending in `_inr` are treated as rupees. Retain source units and unrounded numeric values for traceability.
- Parse both YYYY-MM-DD and DD/MM/YYYY dates to ISO YYYY-MM-DD. S1081 occurs twice, but the records are equivalent after date normalization; consolidate for analysis only.
- Where two distinct Accounts filings relate to the same FY, use the latest only when there is an explicit revision indication and no unresolved conflict. S1171 (15 Dec 2022, marked Revised) is provisionally selected over S1166 (27 Oct 2022). Keep both in history. Do not silently resolve ambiguous duplicates or revisions.
- Maintain a complete April–March financial-year index from 2016–17 through 2024–25, with a null row for 2020–21. Do not fill missing financial values or interpolate them.
- Use reported financial year for financial trends, normalized filing date for timelines. Dates with missing FY are not assigned a reported FY based on filing date.
- Store amounts as numbers and round only for display. Use Indian currency formatting consistently, with explicit units.

## 3. Anomalies and decisions

| Issue / evidence | Decision and interpretation |
|---|---|
| S1081: same ID, financial values and date expressed as 29/10/2019 and 2019-10-29 | Equivalent duplicate; show one financial observation, retain both raw rows. |
| S1166 vs S1171: FY 2021–22 original ₹402.9L revenue / ₹31.5L profit; explicitly revised filing ₹412.9L / ₹29.8L | Use revised amounts (+₹10L revenue, −₹1.7L profit); keep original and revision provenance. No independent revision linkage verified. |
| FY 2017–18 revenue grew 5.24× (+423.91%) | Flag as unusual, not erroneous. Incorporation filing dated 11 Jul 2016 suggests a potentially shorter first period (~264 days through 31 Mar 2017 if that date represents the start). Actual operating/reporting period is unknown; do not annualize. |
| FY 2020–21 absent; S1129 filed 12 Jan 2021 but describes FY 2019–20 | Preserve the missing FY and suppress YoY for FY 2020–21 and FY 2021–22. |
| S1239: FY 2023–24 revenue ₹8.91L and profit ₹0.77L, between ₹638L and ₹1124.6L revenue | Possible unit error, not confirmed. Keep reported figures. Display a clear warning; do not silently substitute a value. |
| FY 2024–25 YoY +12521.77% | Mathematically correct relative to reported FY 2023–24; label as affected by an uncertain base. Do not use as an unqualified headline. |
| S1190 repayment filed 30 Jun 2019; S1102 registration filed 20 Jan 2020; both Sample Bank, ₹120L | Potential chronology discrepancy: repayment filing precedes registration filing by 204 days. Matching lender and amount does not prove the same loan. No debt balance, repayment status or default conclusion. |
| Only three annual returns present | Treat as incomplete dataset coverage, not proof of non-filing or non-compliance. |

### Sensitivity of unusual-change flags

For adjacent reported financial years with a positive previous revenue and nonnegative current revenue, flag when current/previous revenue ≥ threshold or ≤ 1/threshold.

| Threshold | Flagged FYs |
|---|---|
| 3× | 2017–18, 2023–24, 2024–25 |
| 5× | 2017–18, 2023–24, 2024–25 |
| 10× | 2023–24, 2024–25 |

There are six evaluable consecutive-year changes. Use configurable thresholds (3× as an initial illustrative default); flags indicate unusual comparisons, not proof of data error. Eight observed accounting years are insufficient for a reliable historical statistical anomaly model.

### FY 2023–24 unit sensitivity (optional explanatory scenario)

| Interpretation | Revenue (₹L) | Profit (₹L) | 2023–24 YoY | 2024–25 YoY | 2023–24 margin |
|---|---:|---:|---:|---:|---:|
| Reported (lakhs) | 8.91 | 0.77 | -98.60% | +12521.77% | 8.64% |
| Hypothetical (crores) | 891.00 | 77.00 | +39.66% | +26.22% | 8.64% |

The alternative is an illustration only; it is not the official dataset and must not enter default charts or headline KPIs. Both values scale together, so identical margins do not verify the proposed unit correction. A genuine decline is possible. Change the reported value only after obtaining the original statement, its unit heading, confirmation of the relevant FY and, if needed, a verified revised filing.

## 4. Chronological business narrative (filing timeline)

The dates below are filing dates, not necessarily actual transaction or effective dates. Account periods are separately identified.

| Filing date | Source | Factual event / reported information |
|---|---|---|
| 11 Jul 2016 | S1001 | Incorporation; capital ₹1L; directors Meera Joshi and Arvind Rao. |
| 28 Oct / 26 Nov 2017 | S1014, S1015 | FY 2016–17: revenue ₹18.4L, loss ₹3.1L; two shareholders. |
| 30 Oct / 29 Nov 2018 | S1042, S1043 | FY 2017–18: revenue ₹96.4L, profit ₹4.1L; two shareholders. |
| 15 Feb 2019 | S1077 | 15,000 shares allotted; ₹45L raised; implied amount per share ₹300 (not necessarily face value). Recipients unknown. |
| 30 Jun 2019 | S1190 | Loan repayment filed: ₹120L, Sample Bank. Relationship to S1102 uncertain. |
| 29 Oct 2019 | S1081 | FY 2018–19 revenue ₹214.7L, profit ₹18.2L; duplicate source record consolidated. |
| 20 Jan 2020 | S1102 | Loan registration filed: ₹120L, Sample Bank. Chronology discrepancy with S1190. |
| 2 Dec 2020 | S1130, S1131 | Arvind Rao departure and Farah Khan appointment filed on the same day, during the FY for which Accounts are missing. No causal link established. |
| 12 Jan 2021 | S1129 | FY 2019–20 accounts: revenue ₹198.3L, loss ₹22.6L. Does not substitute for FY 2020–21 accounts. |
| 27 Oct / 15 Dec 2022 | S1166, S1171 | FY 2021–22 accounts, then revised; latest reported revenue ₹412.9L and profit ₹29.8L. |
| 29 Oct / 28 Nov 2023 | S1204, S1205 | FY 2022–23 accounts: revenue ₹638L, profit ₹54L; five shareholders in annual return. |
| 30 Oct 2024 | S1239 | FY 2023–24 reported revenue ₹8.91L, profit ₹0.77L; possible unit inconsistency. |
| 30 Oct 2025 | S1266 | FY 2024–25 revenue ₹1124.6L, profit ₹102.3L. |

## 5. Financial highlights and meaningful comparisons

**Latest recorded FY (2024–25):** ₹11.246 crore revenue, ₹1.023 crore reported profit, 9.10% profit margin.

**FY 2022–23 → FY 2024–25** (direct endpoint comparison, independent of uncertain FY 2023–24):

- Revenue: ₹638L → ₹1124.6L; increase ₹486.6L (+76.27% over two years).
- Revenue CAGR: 32.77% annualized over the two-year interval; this is not a claim that actual yearly growth was smooth.
- Profit: ₹54L → ₹102.3L; increase ₹48.3L (+89.44% over two years).
- Profit margin: 8.46% → 9.10%, an increase of approximately 0.63 percentage points (computed before rounding).

**Earlier reported periods:** losses in FY 2016–17 (₹3.1L) and FY 2019–20 (₹22.6L). The next observed year, FY 2021–22, reports positive profit after revision, but FY 2020–21 performance is unknown.

**Shareholders:** 2 in FY 2016–17, 2 in FY 2017–18 and 5 in FY 2022–23: +3 across five years from FY 2017–18, not a YoY change. The 2019 allotment cannot be linked to those additional shareholders without recipient/shareholding details.

**Coverage:** Accounting records for 8 of 9 FYs (88.89%; 10 raw Accounts rows including one duplicate and one superseded filing). Annual returns for 3 of 9 FYs (33.33%); absent for FY 2018–19, 2019–20, 2020–21, 2021–22, 2023–24 and 2024–25. Coverage refers only to supplied records, not statutory compliance.

## 6. Assumptions and limitations

- The company and financial figures are fictional; the website must identify this as demo/synthetic data.
- April–March FY and INR rupee/lakh/crore conventions are working assumptions. Financial-year labels are taken from source, not inferred from filing year.
- Submitted/registered/repaid/appointed dates refer to filing metadata; underlying effective or transaction dates are not available. A filing lag (days after FY end) is not a legal-deadline assessment.
- Accounts provide revenue and a generic profit amount, not a full set of financial statements. No balance sheet, cash flow, debt balance, profit definition, or complete ownership records are available.
- Missing records are absence from this dataset only. No conclusions about regulatory compliance, legal status, creditworthiness, insolvency, director-change causes or shareholder dilution.
- Matching loan lender and amount is an investigative lead, not a loan identity.
- Numerical conversions, changes and date differences were checked independently. Previous Pandas notebook cells/assertions were supplied but not executed in the available Python environment; run those tests in the development environment before relying on automated outputs.

## 7. Website behavior and edge cases

| Edge case | Required behavior |
|---|---|
| Missing FY or numeric field | Display “Not available”; retain chart gap, not a zero or an interpolated observation. Distinguish missing data from the absence of a field that is not applicable to a filing type. |
| Missing preceding FY | Do not calculate YoY across the gap. Endpoint comparison over explicitly selected years is permitted if both endpoint values are valid. |
| Zero revenue / denominator | Zero current revenue after positive revenue gives −100% growth. Prior revenue of zero makes YoY undefined. Margin is undefined at zero revenue. Never show infinity or divide-by-zero. |
| Negative profit / revenue | Preserve negative profit and negative margin when revenue is positive. Flag negative revenue for review and withhold standard margin/growth calculations using negative revenue. |
| Unknown unit or malformed date/FY | Do not silently assume a unit or date. Preserve the original and flag for review; do not calculate affected metrics. |
| Duplicate IDs | Compare normalized content; only consolidate equivalent records. Conflicting records must remain flagged and unresolved. |
| Revised accounts | Show selected filing and revision status; allow inspection of original. Ambiguous revisions require review. |
| Suspected unit error | Show reported figure and warning; any hypothetical value must be explicitly separate. Flag adjacent YoY calculations affected by this observation. |
| Filing dates vs FY | Use fiscal year for financial charts, filing timestamps for event chronology. Keep effective dates distinct when available. |
| Loan chronology / unclear event link | Display both events and flag uncertainty; don't net loan amounts as outstanding debt or infer repayment of a specific loan. |
| Annual returns / shareholder data | Compute changes only between observed returns and label the interval; never fill missing shareholder counts. Do not infer compliance or ownership. |
| Small data / ambiguous history | Keep the threshold configurable; do not convert flags into automatic corrections or a definitive risk score. |

**Acceptance criteria:** 19 raw records remain intact; 18 unique IDs; 9 FY rows, 8 observed account years and 3 observed annual-return years; revised FY 2021–22 amounts retained; FY 2023–24 values unmodified; no YoY across FY 2020–21; 3×/5×/10× flags match the sensitivity table; two-year revenue growth remains 76.27% irrespective of the middle year.
