**You:**

filings.json

i am building a project, help me analyze this data as we learned while using pandas in python for other project, first, help me inspect every filing and make a table of financial years, original units, converted values, duplicate IDs, revisions, missing data, and uncertain claims.
and we can do that here only in chat

* * *

**ChatGPT:**

I've inspected all **19 filings** in your `filings.json`. Let's treat this as a real-world Pandas data-cleaning and exploratory data analysis (EDA) project.

Our first objective is to understand what the data contains and determine which records we can trust before performing financial analysis.

## 1. Initial data inspection

```python
import pandas as pd
import json

with open("filings.json") as f:
    data = json.load(f)

df = pd.DataFrame(data["filings"])
```

```python
df.shape
```

**Output:** `(19, 16)`

Total filings

**19**

Unique filing IDs

**18**

Accounting records

**10**

Distinct accounting years

**8**

Next, let's understand the types of filings.

```python
df["form"].value_counts()
```

| form | Filings |
| --- | --- |
| Accounts | 10 |
| Annual return | 3 |
| Incorporation | 1 |
| Share allotment | 1 |
| Loan registered | 1 |
| Loan repaid | 1 |
| Director left | 1 |
| Director joined | 1 |

Remember that different filing types contain different attributes. A missing `revenue` value in a director appointment filing is not necessarily a data-quality problem.

## 2. Complete filing audit

Let's standardize all monetary values into **₹ lakhs** for comparison while retaining the original values.

R = Revenue, P = Profit.

| Filing ID | Form | FY | Original value and unit | Converted (₹ lakh) | Audit finding |
| --- | --- | --- | --- | --- | --- |
| S1001 | Incorporation | — | Capital ₹100,000 | 1.00 | Normal |
| S1014 | Accounts | 2016–17 | R: ₹1,840,000; P: −₹310,000 | R: 18.40; P: −3.10 | Normal |
| S1015 | Annual return | 2016–17 | 2 shareholders | — | Normal |
| S1042 | Accounts | 2017–18 | R: 96.4L; P: 4.1L | R: 96.4; P: 4.1 | Normal |
| S1043 | Annual return | 2017–18 | 2 shareholders | — | Normal |
| S1077 | Share allotment | — | ₹4,500,000 raised | 45.00 | 15,000 shares allotted |
| S1081 | Accounts | 2018–19 | R: 214.7L; P: 18.2L | R: 214.7; P: 18.2 | Duplicate ID; different date format |
| S1081 | Accounts | 2018–19 | R: 214.7L; P: 18.2L | R: 214.7; P: 18.2 | Duplicate ID |
| S1102 | Loan registered | — | ₹12,000,000 | 120.00 | Loan chronology issue |
| S1129 | Accounts | 2019–20 | R: 198.3L; P: −22.6L | R: 198.3; P: −22.6 | Normal |
| S1130 | Director left | — | Arvind Rao | — | Normal |
| S1131 | Director joined | — | Farah Khan | — | Normal |
| S1166 | Accounts | 2021–22 | R: 402.9L; P: 31.5L | R: 402.9; P: 31.5 | Apparently superseded |
| S1171 | Accounts | 2021–22 | R: 412.9L; P: 29.8L | R: 412.9; P: 29.8 | Marked revised |
| S1190 | Loan repaid | — | ₹12,000,000 | 120.00 | Predates loan registration |
| S1204 | Accounts | 2022–23 | R: 6.38Cr; P: 0.54Cr | R: 638; P: 54 | Unit conversion required |
| S1205 | Annual return | 2022–23 | 5 shareholders | — | Normal |
| S1239 | Accounts | 2023–24 | R: 8.91L; P: 0.77L | R: 8.91; P: 0.77 | Suspicious magnitude |
| S1266 | Accounts | 2024–25 | R: 1124.6L; P: 102.3L | R: 1124.6; P: 102.3 | Normal |

Here, "normal" means no obvious inconsistency identified within the supplied dataset, not independently verified.

---

## 3. Performing this audit using Pandas

### A. Standardizing units using `map()`

We have three monetary units.

| Unit | Multiplier to lakhs |
| --- | --- |
| Rupees | 0.00001 |
| Lakhs | 1 |
| Crores | 100 |

```python
unit_map = {
    "rupees": 0.00001,
    "lakhs": 1,
    "crores": 100
}

df["multiplier"] = df["unit"].map(unit_map)

df["revenue_lakh"] = df["revenue"] * df["multiplier"]
df["profit_lakh"] = df["profit"] * df["multiplier"]
```

This is a practical application of `map()` that we learned in Pandas. It replaces each unit with its corresponding conversion factor without writing a loop.

**Important:** We create new columns instead of overwriting `revenue` and `profit`. This preserves the original evidence.

### B. Finding duplicate IDs

```python
df[df["id"].duplicated(keep=False)]
```

**Output:**

| ID | Filed | FY | Revenue | Profit |
| --- | --- | --- | --- | --- |
| S1081 | 29/10/2019 | 2018–19 | 214.7 | 18.2 |
| S1081 | 2019-10-29 | 2018–19 | 214.7 | 18.2 |

Notice that these records describe the same filing but represent its date differently.

We should standardize dates **before** removing duplicates.

```python
df["filed_date"] = pd.to_datetime(
    df["filed"],
    format="%Y-%m-%d",
    errors="coerce"
).fillna(
    pd.to_datetime(
        df["filed"],
        format="%d/%m/%Y",
        errors="coerce"
    )
)

df["duplicate_id"] = df["id"].duplicated(keep=False)
```

We can now flag both records as duplicates. We should not blindly delete every duplicated ID in a general-purpose project, because some duplicated IDs may contain conflicting information.

### C. Identifying revisions

```python
accounts = df[df["form"] == "Accounts"].copy()

accounts[
    accounts["financial_year"].duplicated(keep=False)
].sort_values("financial_year")
```

This identifies two different situations:

| Financial year | IDs | Reason |
| --- | --- | --- |
| 2018–19 | S1081, S1081 | Duplicate filing |
| 2021–22 | S1166, S1171 | Revised accounts |

**FY 2021–22 revision**

Original · S1166

**₹402.9L**

Revenue

**₹31.5L** profit

Revised · S1171

**₹412.9L**

Revenue

**₹29.8L** profit

---

Revenue adjustment · +₹10L

Profit adjustment · −₹1.7L

S1171 is explicitly marked "Revised". We can reasonably select it for the working financial dataset while retaining S1166 in our source records.

---

## 4. Missing data analysis

```python
df.isna().sum()
```

But instead of considering every null value an error, we need to check missing information according to filing type.

```python
accounts[
    ["financial_year", "unit", "revenue", "profit"]
].isna().sum()
```

| Field | Missing in accounting records |
| --- | --- |
| financial_year | 0 |
| unit | 0 |
| revenue | 0 |
| profit | 0 |

There is another type of missing data: **an entire missing record**.

| Financial year | Accounts | Annual return |
| --- | --- | --- |
| 2016–17 | (Present) | (Present) |
| 2017–18 | (Present) | (Present) |
| 2018–19 | (Duplicate) | (Missing) |
| 2019–20 | (Present) | (Missing) |
| 2020–21 | (Missing) | (Missing) |
| 2021–22 | (Revised) | (Missing) |
| 2022–23 | (Present) | (Present) |
| 2023–24 | (Suspicious) | (Missing) |
| 2024–25 | (Present) | (Missing) |

Missing means absent from our supplied dataset. It does not prove that the company never submitted those filings.

## 5. Uncertain claims and anomalies

### Anomaly 1 — Suspicious FY 2023–24 revenue

| year | Reported revenue |
| --- | --- |
| 2021–22 | ₹412.9L |
| 2022–23 | ₹638L |
| 2023–24 | ₹8.91L |
| 2024–25 | ₹1124.6L |

S1239 reports just ₹8.91 lakh in revenue.

It's possible that someone incorrectly labelled crores as lakhs.

| Interpretation | Revenue | Profit |
| --- | --- | --- |
| As reported | ₹8.91L | ₹0.77L |
| Hypothetical unit correction | ₹891L | ₹77L |

The second interpretation fits the surrounding financial trend better, but that doesn't establish its correctness.

**Action:** Flag the record for verification without changing the reported values.

### Anomaly 2 — Loan repayment chronology

1. **30 June 2019**
  S1190 — Loan repayment of ₹1.2 crore
2. **20 January 2020**
  S1102 — Loan registration of ₹1.2 crore

(Potential chronological inconsistency)

Both records mention Sample Bank and the same amount. However, they do not contain a unique loan identifier linking them.

We cannot confidently conclude they represent the same loan or that the company's outstanding debt is zero.

---

## 6. Our preliminary financial dataset

After resolving the duplicate and provisionally selecting the revised filing, we have this table:

All amounts are in ₹ lakhs.

| FY | Revenue | Profit | Status |
| --- | --- | --- | --- |
| 2016–17 | 18.40 | −3.10 | Valid |
| 2017–18 | 96.40 | 4.10 | Valid |
| 2018–19 | 214.70 | 18.20 | Deduplicated |
| 2019–20 | 198.30 | −22.60 | Valid |
| 2020–21 | NaN | NaN | Missing |
| 2021–22 | 412.90 | 29.80 | Revised |
| 2022–23 | 638.00 | 54.00 | Converted |
| 2023–24 | 8.91 | 0.77 | Uncertain |
| 2024–25 | 1124.60 | 102.30 | Valid |

## 7. How we should structure our project

Rather than maintaining a single DataFrame, I suggest three:

| DataFrame | Purpose |
| --- | --- |
| `df_raw` | All 19 original filings, untouched |
| `df_audit` | Normalized dates, units, duplicate flags, revision flags and anomalies |
| `df_financials` | One row per financial year, suitable for financial analysis |

This maintains **data provenance** — the ability to trace every calculated value back to its original source.

The important lesson here is that **data cleaning is not simply removing nulls and duplicates. It involves understanding what the records represent.**

The entire dataset describes a fictional company with synthetic figures. I've chosen lakhs as the common monetary unit and retained the uncertain 2023–24 figures exactly as reported.

Next, we can actually construct `df_audit` together using Pandas, applying `map()`, Boolean indexing, `groupby()`, `duplicated()`, and `reindex()` in a connected practical exercise, entirely here in chat.

* * *

**You:**

I noticed S1239 reports ₹8.91 lakh revenue between ₹638 lakh and ₹1,124.6 lakh. I think a unit mistake is possible, but I should preserve the reported value. Help me add a notebook section that calculates revenue changes and profit margins under both the reported and hypothetical crore interpretations. Show runnable Pandas cells and check my arithmetic. Then challenge my conclusion: what evidence would we need before changing the website’s figure? Wait for my answer

* * *

**ChatGPT:**

Good observation. Let's add a **scenario analysis** section to our notebook. Rather than correcting S1239, we'll compare two interpretations while preserving the original data.

## 1. Extract the relevant financial records

**Cell 1 — Load and normalize**

```python
import pandas as pd
import json

with open("filings.json") as f:
    data = json.load(f)

df = pd.DataFrame(data["filings"])

selected = df[df["id"].isin(
    ["S1204", "S1239", "S1266"]
)].copy()

unit_map = {"rupees": 0.00001, "lakhs": 1, "crores": 100}

selected["revenue_lakh"] = selected["revenue"] * selected["unit"].map(unit_map)
selected["profit_lakh"] = selected["profit"] * selected["unit"].map(unit_map)

selected = selected.sort_values("financial_year")

selected[["id", "financial_year", "unit", "revenue_lakh", "profit_lakh"]]
```

**Output:**

| ID | FY | Original unit | Revenue (₹L) | Profit (₹L) |
| --- | --- | --- | --- | --- |
| S1204 | 2022–23 | crores | 638 | 54 |
| S1239 | 2023–24 | lakhs | 8.91 | 0.77 |
| S1266 | 2024–25 | lakhs | 1124.6 | 102.3 |

## 2. Build both scenarios

**Cell 2 — Create independent DataFrames**

```python
reported = selected.copy()
hypothetical = selected.copy()

mask = hypothetical["id"] == "S1239"

hypothetical.loc[
    mask, ["revenue_lakh", "profit_lakh"]
] *= 100

reported["scenario"] = "Reported"
hypothetical["scenario"] = "Hypothetical"

scenarios = pd.concat(
    [reported, hypothetical],
    ignore_index=True
)
```

Here we're practically applying `.copy()`, `.loc[]`, Boolean indexing and `pd.concat()`.

Importantly, multiplying by 100 only affects our hypothetical dataset.

## 3. Calculate revenue changes and profit margins

Revenue change:

$$
\text{Growth}=\frac{R_t-R_{t-1}}{R_{t-1}}\times100
$$

Profit margin:

$$
\text{Margin}=\frac{\text{Profit}}{\text{Revenue}}\times100
$$

**Cell 3 — Calculate metrics**

```python
scenarios["revenue_change_lakh"] = (
    scenarios.groupby("scenario")["revenue_lakh"].diff()
)

scenarios["revenue_growth_pct"] = (
    scenarios.groupby("scenario")["revenue_lakh"].pct_change() * 100
)

scenarios["profit_margin_pct"] = (
    scenarios["profit_lakh"] / scenarios["revenue_lakh"] * 100
)

scenarios[[
    "scenario",
    "financial_year",
    "revenue_lakh",
    "revenue_change_lakh",
    "revenue_growth_pct",
    "profit_margin_pct"
]].round(2)
```

### Verified output

| Scenario | FY | Revenue (₹L) | Change (₹L) | Growth | Margin |
| --- | --- | --- | --- | --- | --- |
| Reported | 2022–23 | 638 | — | — | 8.46% |
| Reported | 2023–24 | 8.91 | −629.09 | −98.60% | 8.64% |
| Reported | 2024–25 | 1124.6 | +1115.69 | +12521.77% | 9.10% |
| Hypothetical | 2022–23 | 638 | — | — | 8.46% |
| Hypothetical | 2023–24 | 891 | +253 | +39.66% | 8.64% |
| Hypothetical | 2024–25 | 1124.6 | +233.6 | +26.22% | 9.10% |

## 4. Compare both scenarios visually

**Revenue under both interpretations**

All values in ₹ lakhs

| year | Reported | Hypothetical |
| --- | --- | --- |
| 2022–23 | 638 | 638 |
| 2023–24 | 8.91 | 891 |
| 2024–25 | 1124.6 | 1124.6 |

Reported 2023–24 growth

**−98.60%**

Hypothetical 2023–24 growth

**+39.66%**

### An interesting observation

The profit margin remains identical under both interpretations.

$$
\frac{0.77}{8.91}\times100=8.64\%
$$

$$
\frac{77}{891}\times100=8.64\%
$$

This happens because multiplying both profit and revenue by the same conversion factor cancels out.

Consequently, a consistent profit margin alone cannot confirm that our hypothetical unit correction is accurate.

---

## Your challenge — Think like a data analyst

Suppose you're responsible for publishing this company's financial information on the website.

The hypothetical interpretation gives us a much more believable revenue trend, but consider these questions:

1. What evidence would you need to confirm that the original unit was incorrectly recorded?
2. Could the reported 98.60% revenue decline actually be genuine? How would you investigate that possibility?
3. If you cannot obtain any additional evidence, what figure and accompanying label should your website display?

**Give me your reasoning for all three.** I'll evaluate your conclusions before we proceed with implementing the anomaly-handling logic.

* * *

**You:**

I would retain the reported figures until I can verify the original financial statement and its unit heading. The decline could be genuine, and consistent profit margins alone cannot establish a unit error.



However, I have a concern with our current approach. We've hardcoded three filing IDs, and our percentage change calculation assumes consecutive financial years.



I want a more reusable solution.

1. Detect unusual changes dynamically without hardcoding filing IDs.
2. Ensure missing financial years don't produce misleading YoY comparisons.
3. Handle zero revenue and negative profits correctly.
4. Calculate the two-year growth between 2022–23 and 2024–25 independently of the suspicious middle year.
5. Preserve the original dataset throughout.

Give me runnable notebook cells with assertions to verify these conditions. Explain your choice of anomaly threshold before implementing it. I'll decide whether that assumption makes sense.

* * *

**ChatGPT:**

Your conclusion is correct, and your concern about `pct_change()` is particularly important. It compares **consecutive rows, not necessarily consecutive years**. Without accounting for missing years, it could produce misleading YoY growth.

Let's build a reusable financial analysis pipeline.

## 1. Choosing the anomaly threshold

I propose a **3× change threshold** as our initial, configurable heuristic.

A revenue change is flagged when:

$$
\frac{R_t}{R_{t-1}}\geq 3
\quad\text{or}\quad
\frac{R_t}{R_{t-1}}\leq \frac{1}{3}
$$

This corresponds to revenue increasing by at least 200% or decreasing by at least 66.67%.

Anomaly threshold · **3×**

> Slider: 3 (1.5–5)

Flag decreases of at least

**66.7%**

Flag increases of at least

**200.0%**

---

2017–18 · 423.91% · (Flagged)

2018–19 · 122.72% · (Not flagged)

2019–20 · -7.64% · (Not flagged)

2022–23 · 54.52% · (Not flagged)

2023–24 · -98.60% · (Flagged)

2024–25 · 12521.77% · (Flagged)

Why this approach?

- The same multiplicative threshold applies to increases and decreases.
- It is interpretable and easy to configure.
- Our dataset is too small to reliably estimate a statistical anomaly threshold.
- A flagged value receives additional scrutiny; it is not automatically considered incorrect.

**This is a proposed heuristic, not an established financial standard.** We'll pass it as a function parameter so you can change it.

---

## 2. Load and preserve the original dataset

**Cell 1**

```python
import pandas as pd
import json
import numpy as np

with open("filings.json") as f:
    data = json.load(f)

df_raw = pd.DataFrame(data["filings"])

raw_snapshot = df_raw.copy(deep=True)

df_raw.shape
```

Expected output:

```python
(19, 16)
```

We'll use `raw_snapshot` at the end to verify that we didn't modify the original data.

## 3. Prepare the accounting dataset

**Cell 2 — Normalize and validate**

```python
accounts = df_raw.loc[
    df_raw["form"].eq("Accounts")
].copy()

# Normalize monetary units
unit_map = {
    "rupees": 0.00001,
    "lakhs": 1,
    "crores": 100
}

units = accounts["unit"].str.strip().str.lower()
multiplier = units.map(unit_map)

if multiplier.isna().any():
    raise ValueError("Unknown or missing monetary unit")

accounts["revenue_lakh"] = (
    pd.to_numeric(accounts["revenue"]) * multiplier
)

accounts["profit_lakh"] = (
    pd.to_numeric(accounts["profit"]) * multiplier
)

# Normalize filing dates
accounts["filed_date"] = pd.to_datetime(
    accounts["filed"],
    format="%Y-%m-%d",
    errors="coerce"
).fillna(
    pd.to_datetime(
        accounts["filed"],
        format="%d/%m/%Y",
        errors="coerce"
    )
)

assert accounts["filed_date"].notna().all()
```

Next, extract the starting year from each financial year.

**Cell 3**

```python
year_parts = accounts["financial_year"].str.extract(
    r"^(\d{4})-(\d{2})$"
)

assert year_parts.notna().all().all()

accounts["fy_start"] = year_parts[0].astype(int)

# Verify the FY ending year is correct
assert (
    (accounts["fy_start"] + 1) % 100
    == year_parts[1].astype(int)
).all()

accounts[["financial_year", "fy_start"]]
```

For example:

| financial_year | fy_start |
| --- | --- |
| 2016-17 | 2016 |
| 2019-20 | 2019 |
| 2021-22 | 2021 |

The integer representation makes chronological comparisons easier.

## 4. Resolve duplicates and revisions dynamically

**Cell 4**

```python
accounts["note"] = accounts.get(
    "note", pd.Series("", index=accounts.index)
).fillna("")

accounts["is_revision"] = (
    accounts["note"].str.strip().str.lower().eq("revised")
)

# Remove equivalent records after date normalization
accounts = accounts.drop_duplicates(subset=[
    "id",
    "filed_date",
    "financial_year",
    "unit",
    "revenue",
    "profit",
    "note"
])

# Remaining duplicate IDs indicate a potential conflict
assert accounts["id"].is_unique, "Conflicting duplicate IDs"

accounts = accounts.sort_values([
    "fy_start", "filed_date"
])

# Validate the revision policy
for year, group in accounts.groupby("fy_start"):
    if len(group) > 1:
        if (
            not group.iloc[-1]["is_revision"]
            or group["filed_date"].duplicated().any()
        ):
            raise ValueError(
                f"Ambiguous multiple filings for FY {year}"
            )

financials = (
    accounts
    .drop_duplicates(subset="fy_start", keep="last")
    .set_index("fy_start")
    .sort_index()
)

assert financials.index.is_unique
assert len(financials) == 8
```

Our policy is to select the latest filing when multiple distinct accounting records exist for a year and the latest one is explicitly marked revised. Otherwise, stop for manual review.

There are no hardcoded filing IDs.

---

## 5. Reusable financial metrics function

This function addresses missing years, zero revenue and signed profits.

**Cell 5**

```python
def calculate_metrics(frame, threshold=3.0):

    if threshold <= 1:
        raise ValueError("Threshold must be greater than 1")

    if not frame.index.is_unique:
        raise ValueError("Financial years must be unique")

    # Create a complete financial-year index
    years = range(
        int(frame.index.min()),
        int(frame.index.max()) + 1
    )

    out = frame.reindex(years).copy()

    out["filing_present"] = out.index.isin(frame.index)

    revenue = out["revenue_lakh"]
    profit = out["profit_lakh"]

    previous = revenue.shift(1)

    # Growth requires a positive previous revenue
    # and a non-negative current revenue
    ratio = revenue.div(
        previous.where(previous.gt(0))
    ).where(revenue.ge(0))

    out["yoy_growth_pct"] = (ratio - 1) * 100

    # Margin is undefined when revenue is zero or negative
    out["profit_margin_pct"] = (
        profit.div(revenue.where(revenue.gt(0))) * 100
    )

    # Separately identify exceptional revenue values
    out["zero_revenue"] = revenue.eq(0)
    out["negative_revenue"] = revenue.lt(0)

    # NA means an anomaly cannot be evaluated
    out["anomaly_flag"] = pd.Series(
        pd.NA, index=out.index, dtype="boolean"
    )

    valid = ratio.notna()

    out.loc[valid, "anomaly_flag"] = (
        ratio.ge(threshold) |
        ratio.le(1 / threshold)
    )[valid]

    return out
```

### Why `reindex()` is critical

**Without reindexing**

2019–20

**₹198.3L** · Incorrect YoY

↓ · 2021–22

**₹412.9L**

---

**After reindexing**

2019–20

**₹198.3L** · ↓ · 2020–21

NaN · ↓ · 2021–22

**₹412.9L**

Since 2020–21 is missing, YoY growth for 2021–22 is undefined.

**Cell 6 — Apply our function**

```python
result = calculate_metrics(financials, threshold=3.0)

result[[
    "revenue_lakh",
    "profit_lakh",
    "yoy_growth_pct",
    "profit_margin_pct",
    "anomaly_flag"
]].round(2)
```

Expected output:

| FY start | Revenue (₹L) | Profit (₹L) | YoY growth | Margin | Anomaly |
| --- | --- | --- | --- | --- | --- |
| 2016 | 18.4 | −3.1 | NaN | −16.85% | NA |
| 2017 | 96.4 | 4.1 | 423.91% | 4.25% | True |
| 2018 | 214.7 | 18.2 | 122.72% | 8.48% | False |
| 2019 | 198.3 | −22.6 | −7.64% | −11.40% | False |
| 2020 | NaN | NaN | NaN | NaN | NA |
| 2021 | 412.9 | 29.8 | NaN | 7.22% | NA |
| 2022 | 638 | 54 | 54.52% | 8.46% | False |
| 2023 | 8.91 | 0.77 | −98.60% | 8.64% | True |
| 2024 | 1124.6 | 102.3 | 12521.77% | 9.10% | True |

Notice that the last two anomalies are related: one suspicious observation can distort two consecutive growth calculations.

---

## 6. Calculate growth independently of the middle year

Instead of chaining the YoY percentages, directly compare the endpoint revenues.

**Cell 7**

```python
def period_growth(frame, start_year, end_year):

    if end_year <= start_year:
        raise ValueError("End year must follow start year")

    start = frame.at[start_year, "revenue_lakh"]
    end = frame.at[end_year, "revenue_lakh"]

    if pd.isna(start) or pd.isna(end):
        return np.nan

    if start <= 0 or end < 0:
        return np.nan

    return (end / start - 1) * 100

growth = period_growth(result, 2022, 2024)

print(f"Two-year growth: {growth:.2f}%")
```

FY 2022–23 to FY 2024–25

**+76.27%**

Starting revenue

**₹638L** · ↓ · Ending revenue

**₹1,124.6L**

---

Absolute increase · **₹486.6L**

Annualized growth (CAGR) · **32.77%**

This growth is independent of whether the middle-year revenue is ₹8.91 lakh, ₹891 lakh or missing altogether.

---

## 7. Write assertions to verify our pipeline

Now we're moving beyond ordinary data analysis into writing testable code.

### Test A — Missing financial years

```python
assert not result.at[2020, "filing_present"]

assert pd.isna(result.at[2020, "revenue_lakh"])
assert pd.isna(result.at[2020, "yoy_growth_pct"])
assert pd.isna(result.at[2021, "yoy_growth_pct"])
assert pd.isna(result.at[2021, "anomaly_flag"])
```

### Test B — Dynamic anomaly detection

```python
assert result.at[2023, "anomaly_flag"]
assert result.at[2024, "anomaly_flag"]

assert not result.at[2022, "anomaly_flag"]

# Suspicious reported revenue remains unchanged
assert np.isclose(
    result.at[2023, "revenue_lakh"], 8.91
)
```

### Test C — Zero revenue and negative profit

We'll create artificial test cases rather than waiting for these situations to appear in our real dataset.

```python
test_data = pd.DataFrame({
    "revenue_lakh": [100, 0, 50, 100],
    "profit_lakh": [-20, -10, 5, -20]
}, index=[2020, 2021, 2022, 2023])

test_result = calculate_metrics(test_data)

# Negative profit produces a negative margin
assert test_result.at[2020, "profit_margin_pct"] == -20

# Zero revenue makes profit margin undefined
assert pd.isna(
    test_result.at[2021, "profit_margin_pct"]
)

# Positive revenue falling to zero is a 100% decline
assert test_result.at[2021, "yoy_growth_pct"] == -100

# Growth from zero revenue is undefined
assert pd.isna(
    test_result.at[2022, "yoy_growth_pct"]
)

# Growth resumes normally
assert test_result.at[2023, "yoy_growth_pct"] == 100
```

Expected test data:

| Year | Revenue | Profit | Growth | Margin |
| --- | --- | --- | --- | --- |
| 2020 | 100 | −20 | NaN | −20% |
| 2021 | 0 | −10 | −100% | NaN |
| 2022 | 50 | 5 | NaN | 10% |
| 2023 | 100 | −20 | 100% | −20% |

### Test D — Two-year growth independence

```python
alternative = result.copy()

alternative.at[2023, "revenue_lakh"] = 891

assert np.isclose(
    period_growth(result, 2022, 2024),
    period_growth(alternative, 2022, 2024)
)

alternative.at[2023, "revenue_lakh"] = np.nan

assert np.isclose(
    period_growth(result, 2022, 2024),
    period_growth(alternative, 2022, 2024)
)
```

### Test E — Original data preservation

```python
pd.testing.assert_frame_equal(
    df_raw,
    raw_snapshot
)

print("All assertions passed!")
```

I independently checked the key scenario and endpoint arithmetic. The notebook cells are designed to run together, but I couldn't execute the Pandas assertions in the available Python environment because Pandas isn't installed there.

---

## Your next analytical decision

The proposed 3× threshold flags the company's growth from FY 2016–17 to 2017–18 as anomalous, even though rapid growth during the early stages of a business could be perfectly legitimate.

Conversely, a smaller unit conversion error might escape detection.

**Would you keep the 3× threshold, change it, or design a rule that also considers the company's historical growth pattern?**

Think about what should happen when we eventually apply this pipeline to hundreds of companies rather than this single dataset. I'll wait for your decision before refining the anomaly detection logic.

* * *

**You:**

I would keep the threshold configurable. One concern with 3× is that it flags FY 2017–18, but the company was incorporated in July 2016, so its first financial year may represent a shorter operating period. Comparing it with a full financial year could be misleading.



I also don't think eight financial observations are sufficient to establish a reliable historical growth pattern.



Let's compare 3×, 5× and 10× thresholds and see which records each flags. I want to distinguish unusual business activity from potential data-quality problems.



Also, I noticed our analysis mainly focuses on Accounts. We still need to investigate:

- Loan registration and repayment chronology.
- Director changes during the missing financial year.
- Share allotment and shareholder count changes.
- Missing annual returns.
- The difference between filing dates and financial years.

Complete these analyses using Pandas with concise, runnable notebook cells. Preserve the original records and clearly distinguish facts, assumptions and unresolved issues.



Let's finish the data analysis after this. I don't want unnecessary complexity.

* * *

**ChatGPT:**

Agreed. With only eight financial observations, statistical anomaly detection would introduce more assumptions than reliability. We'll keep threshold-based detection configurable and use business context to interpret the results.

The following cells continue directly from our previous notebook, using `df_raw`, `financials`, and `calculate_metrics()`.

# 1. Anomaly threshold sensitivity analysis

```python
thresholds = [3, 5, 10]

flags = pd.concat({
    f"{t}x": calculate_metrics(
        financials, threshold=t
    )["anomaly_flag"]
    for t in thresholds
}, axis=1)

flags["yoy_growth_pct"] = result["yoy_growth_pct"]

flags
```

**Expected output:**

| FY | YoY growth | 3× | 5× | 10× |
| --- | --- | --- | --- | --- |
| 2016–17 | — | — | — | — |
| 2017–18 | +423.91% | Yes | Yes | No |
| 2018–19 | +122.72% | No | No | No |
| 2019–20 | −7.64% | No | No | No |
| 2020–21 | — | — | — | — |
| 2021–22 | — | — | — | — |
| 2022–23 | +54.52% | No | No | No |
| 2023–24 | −98.60% | Yes | Yes | Yes |
| 2024–25 | +12521.77% | Yes | Yes | Yes |

**Number of flagged YoY comparisons**

3× · 3

5× · 3

10× · 2

### Interpretation

| FY | Classification | Reason |
| --- | --- | --- |
| 2017–18 | Unusual business activity | Previous FY may represent a shorter operating period |
| 2023–24 | Potential data-quality issue | Extreme decline, possible unit inconsistency |
| 2024–25 | Potentially affected comparison | Growth calculated using suspicious previous-year revenue |

Your incorporation observation is important. Assuming operations began on 11 July 2016 and the first FY ended on 31 March 2017, that period would cover approximately 264 days rather than a full year. However, the actual reporting period remains unverified.

We should not automatically remove or annualize that observation.

---

# 2. Normalize dates across all filings

Until now, we've mainly worked with Accounts. Let's create a separate DataFrame for the complete filing audit.

```python
audit = df_raw.copy(deep=True)

audit["filed_date"] = pd.to_datetime(
    audit["filed"],
    format="%Y-%m-%d",
    errors="coerce"
).fillna(
    pd.to_datetime(
        audit["filed"],
        format="%d/%m/%Y",
        errors="coerce"
    )
)

# FY in which the filing was submitted
audit["filed_fy"] = (
    audit["filed_date"].dt.year
    - (audit["filed_date"].dt.month < 4).astype(int)
)

# FY to which the record explicitly relates
audit["reported_fy"] = (
    audit["financial_year"]
    .str.extract(r"^(\d{4})-")[0]
    .astype("Int64")
)

assert audit["filed_date"].notna().all()
```

We now have two fundamentally different variables:

- `filed_fy`: Financial year during which the filing was submitted.
- `reported_fy`: Financial year described by the filing.

For event filings, `reported_fy` remains missing because the source does not explicitly specify it.

---

# 3. Loan registration and repayment chronology

Here we can apply the Pandas `merge()` operation we previously learned.

```python
registered = audit.loc[
    audit["form"].eq("Loan registered"),
    ["id", "lender", "amount_inr", "filed_date"]
]

repaid = audit.loc[
    audit["form"].eq("Loan repaid"),
    ["id", "lender", "amount_inr", "filed_date"]
]

loan_pairs = registered.merge(
    repaid,
    on=["lender", "amount_inr"],
    suffixes=("_registered", "_repaid")
)

loan_pairs["days_difference"] = (
    loan_pairs["filed_date_repaid"]
    - loan_pairs["filed_date_registered"]
).dt.days

loan_pairs["chronology_conflict"] = (
    loan_pairs["days_difference"] < 0
)

loan_pairs
```

**Expected output:**

| Attribute | Value |
| --- | --- |
| Lender | Sample Bank |
| Amount | ₹1.2 crore |
| Registration ID | S1102 |
| Repayment ID | S1190 |
| Registration filed | 20 January 2020 |
| Repayment filed | 30 June 2019 |
| Difference | −204 days |
| Potential conflict | True |

1. **30 June 2019**
  Loan repayment filed — ₹1.2 crore
2. **20 January 2020**
  Loan registration filed — ₹1.2 crore

(204-day chronology discrepancy)

- **Fact:** Both records have the same lender and amount.
- **Assumption:** They could relate to the same loan.
- **Unresolved:** No unique loan identifier or underlying transaction dates are available.

Therefore, we cannot calculate outstanding debt from these two records alone.

---

# 4. Director changes during the missing financial year

We can dynamically identify missing accounting years from our previous analysis.

```python
missing_years = result.index[
    ~result["filing_present"]
]

director_changes = audit.loc[
    audit["form"].isin([
        "Director joined",
        "Director left"
    ])
    & audit["filed_fy"].isin(missing_years),
    ["id", "form", "name", "filed_date", "filed_fy"]
].sort_values("filed_date")

director_changes
```

| ID | Event | Director | Filed date |
| --- | --- | --- | --- |
| S1130 | Director left | Arvind Rao | 2 December 2020 |
| S1131 | Director joined | Farah Khan | 2 December 2020 |

FY 2020–21 · Missing accounting record

**Arvind Rao**

Departure filed · ↓ · **Farah Khan**

Appointment filed

Both filings dated 2 December 2020

The missing Accounts filing does not mean there was no reported corporate activity during that year.

However, we cannot establish that the director changes caused the missing financial information or that these filing dates were the effective dates of the changes.

---

# 5. Share allotment and shareholder changes

## A. Share allotment

```python
allotments = audit.loc[
    audit["form"].eq("Share allotment")
].copy()

allotments["raised_lakh"] = (
    allotments["raised_inr"] / 100000
)

allotments["amount_per_share"] = (
    allotments["raised_inr"]
    / allotments["shares"].where(allotments["shares"] > 0)
)

allotments[[
    "id", "filed_date", "shares",
    "raised_lakh", "amount_per_share"
]]
```

Shares allotted

**15,000**

Capital raised

**₹45 lakh**

Implied amount per share

**₹300**

Filing date

**15 Feb 2019**

## B. Shareholder count

```python
returns = audit.loc[
    audit["form"].eq("Annual return")
].sort_values("reported_fy").copy()

returns["shareholder_change"] = (
    returns["shareholders"].diff()
)

returns["years_since_previous"] = (
    returns["reported_fy"].diff()
)

returns[[
    "financial_year",
    "shareholders",
    "shareholder_change",
    "years_since_previous"
]]
```

| FY | Shareholders | Change | Years since previous |
| --- | --- | --- | --- |
| 2016–17 | 2 | — | — |
| 2017–18 | 2 | 0 | 1 |
| 2022–23 | 5 | +3 | 5 |

| fy | Reported shareholders |
| --- | --- |
| 2016–17 | 2 |
| 2017–18 | 2 |
| 2022–23 | 5 |

The reported shareholder count increased from two to five over five financial years.

It is possible that the 2019 share allotment contributed to this increase, but the data doesn't identify the recipients or establish when the three additional shareholders joined.

We also cannot calculate ownership dilution without the shareholding distribution and outstanding share counts.

---

# 6. Missing annual returns

Instead of hardcoding missing years, use `reindex()` again.

```python
coverage = pd.DataFrame(index=result.index)

coverage["accounts_present"] = result["filing_present"]

coverage["annual_returns"] = (
    returns["reported_fy"]
    .value_counts()
    .reindex(coverage.index, fill_value=0)
)

coverage["annual_return_present"] = (
    coverage["annual_returns"] > 0
)

coverage
```

| FY | Accounts | Annual return |
| --- | --- | --- |
| 2016–17 | (Present) | (Present) |
| 2017–18 | (Present) | (Present) |
| 2018–19 | (Present) | (Missing) |
| 2019–20 | (Present) | (Missing) |
| 2020–21 | (Missing) | (Missing) |
| 2021–22 | (Present) | (Missing) |
| 2022–23 | (Present) | (Present) |
| 2023–24 | (Present) | (Missing) |
| 2024–25 | (Present) | (Missing) |

```python
coverage[[
    "accounts_present",
    "annual_return_present"
]].mean() * 100
```

**Accounts coverage** · **88.89%**

8 out of 9 financial years

**Annual return coverage** · **33.33%**

3 out of 9 financial years

These percentages measure **dataset completeness**, not regulatory compliance.

---

# 7. Difference between filing dates and financial years

Assuming an April–March financial year, we can calculate the number of days between the financial year-end and the filing date.

```python
audit["fy_end"] = pd.to_datetime(
    (audit["reported_fy"] + 1).astype("string")
    + "-03-31",
    format="%Y-%m-%d",
    errors="coerce"
)

audit["filing_lag_days"] = (
    audit["filed_date"] - audit["fy_end"]
).dt.days.astype("Int64")

audit.loc[audit["reported_fy"].notna(), [
    "id",
    "form",
    "financial_year",
    "filed_date",
    "filing_lag_days"
]]
```

| ID | FY | Filing date | Lag |
| --- | --- | --- | --- |
| S1014 | 2016–17 | 28 Oct 2017 | 211 days |
| S1015 | 2016–17 | 26 Nov 2017 | 240 days |
| S1042 | 2017–18 | 30 Oct 2018 | 213 days |
| S1043 | 2017–18 | 29 Nov 2018 | 243 days |
| S1081 | 2018–19 | 29 Oct 2019 | 212 days |
| S1081 (duplicate) | 2018–19 | 29 Oct 2019 | 212 days |
| S1129 | 2019–20 | 12 Jan 2021 | 287 days |
| S1166 | 2021–22 | 27 Oct 2022 | 210 days |
| S1171 | 2021–22 | 15 Dec 2022 | 259 days |
| S1204 | 2022–23 | 29 Oct 2023 | 212 days |
| S1205 | 2022–23 | 28 Nov 2023 | 242 days |
| S1239 | 2023–24 | 30 Oct 2024 | 213 days |
| S1266 | 2024–25 | 30 Oct 2025 | 213 days |

S1129 is a particularly useful example:

- It describes FY 2019–20.
- It was filed during FY 2020–21.
- It does not fill our missing FY 2020–21 Accounts record.

For a revenue chart, group by **reported financial year**. For a corporate filing timeline, sort by **filing date**.

A longer filing lag does not necessarily establish late regulatory filing.

---

# 8. Final validation

```python
assert len(df_raw) == 19
assert df_raw["id"].nunique() == 18

assert len(financials) == 8
assert len(coverage) == 9

assert coverage["accounts_present"].sum() == 8
assert coverage["annual_return_present"].sum() == 3

assert flags["3x"].sum() == 3
assert flags["5x"].sum() == 3
assert flags["10x"].sum() == 2

assert loan_pairs["chronology_conflict"].sum() == 1

pd.testing.assert_frame_equal(
    df_raw, raw_snapshot
)

print("Data audit complete")
```

These are dataset-specific verification assertions, not hardcoded rules for analyzing future companies.

# Final data analysis summary

| Finding | Classification | Website treatment |
| --- | --- | --- |
| Duplicate S1081 | Confirmed duplication after date normalization | Deduplicate in financial view |
| Revised S1171 | Explicitly marked revised | Display revised figures and preserve original |
| FY 2020–21 accounts | Missing data | Display unavailable, not zero |
| Six annual returns | Missing data | Indicate incomplete coverage |
| FY 2017–18 growth | Unusual but potentially explainable | Retain figures |
| FY 2023–24 revenue | Potential unit error | Display reported value with warning |
| Loan chronology | Unresolved inconsistency | Avoid claiming loan closure |
| Director changes | Reported corporate events | Display on filing timeline |
| Share allotment | Reported corporate event | Display ₹45 lakh and 15,000 shares |
| Two-year revenue growth | Calculated from endpoints | Display +76.27% |

We've now completed the data analysis without modifying the source records or inventing missing information.

I used April–March financial years and lender-plus-amount matching as explicit working assumptions. The arithmetic and date differences were checked independently; the Pandas cells and assertions remain unexecuted in my available environment because Pandas isn't installed.

**This is sufficient for our project.** There is no need to introduce machine learning, statistical anomaly models, or more complex data-cleaning logic for this dataset.

* * *

**You:**

I think we have enough financial analysis now. Let's focus on translating our findings into a company story that a business owner, CA or lawyer can understand within one minute.



Prepare a concise handover document containing:

- Final financial dataset and normalization rules.
- All identified anomalies and our decisions.
- A chronological business narrative.
- Financial highlights and meaningful comparisons.
- Assumptions and limitations.
- Edge cases the website should handle.

Keep it factual and avoid unsupported conclusions. Give me a downloadable data_analysis.md file that I can use as context in my development chat.

* * *

**ChatGPT:**

**Download **

The handover document is ready to use as context in your development chat. It includes:

- A one-minute company story for business owners, CAs and lawyers.
- Final financial dataset with normalized values and source filing IDs.
- All anomalies, uncertainties and our decisions.
- Chronological business timeline.
- Financial highlights and meaningful growth comparisons.
- Assumptions, limitations and website edge cases.
- Acceptance criteria for validating the implementation.

The document preserves reported figures, distinguishes facts from hypotheses, and notes that the Pandas assertions still require execution in the development environment.

**Our data analysis phase is complete.** We can now focus on translating these findings into the website experience.

data_analysis.md

* * *

**You:**

prepare a notebook to attach and export this whole chat first (i want to make a good impression for this company btw)

* * *

**ChatGPT:**

Done, bro. I've prepared both files for your submission.

**



**

Complete discussion record covering your questions, analytical reasoning, Pandas examples and final decisions.

---

**



**

Self-contained Jupyter notebook with 26 cells, embedded source data, charts, analysis and validation tests.

( All 14 code cells executed successfully)

The notebook now includes verified outputs, with all assertions passing. The cells were executed using IPython in your existing Python environment.

The chat export is a reconstructed Markdown discussion record, not an official verbatim ChatGPT export, because native export was unavailable to me.

**For making a good impression on the company**, I'd recommend attaching the notebook as your primary analytical deliverable and the chat record as supporting evidence of your thought process. Your strongest contribution here is questioning assumptions, handling data uncertainty responsibly, and designing reusable analytical logic rather than merely generating financial charts.

chat_export.md

company_data_analysis.ipynb