# Agent log

Add a dated entry each time you work with your AI coding agent, with the newest entry at the bottom. Each entry records what you asked the agent, what it produced, and what you checked or changed. Paste your key prompts in exactly as you typed them. Include at least one time the agent got something wrong, and how you caught it.

Copy this outline for each entry:

```markdown
## YYYY-MM-DD: What you worked on

- **Asked:** "Paste your prompt here."
- **Agent produced:** What it made or changed.
- **Checked or changed:** How you checked it, and what you fixed.
```
## 2026-12-04: Campus Housing Analytics

- **Asked:**

```text
I am expanding my BDI 475 College-Town Home Sales website from Part 1 into the final project.\

Before making changes, read AGENTS.md, README.md, the existing index.html, and docs/data_description_sheet.md. Follow all repository instructions. Preserve the original datasets and GitHub Pages deployment.\

For this first implementation round, build the analytical foundation and implement all ten graded questions on a single-page website titled "Campus Housing Analytics."\

Use HTML, CSS, JavaScript, Papa Parse, and an appropriate charting library. Do not introduce a backend or require a build step.\

\*\*Data rules:\*\*\

\- Load the original CSV from the data folder.\
\- Valid sale prices are $10,000 to $5,000,000 inclusive unless a question specifies otherwise.\
\- Group cities by city and state together.\
\- Group campus areas by the university column.\
\- Calculate days on market as contract_date minus list_date, in days. Exclude rows missing either date from days-on-market calculations.\
\- Use sale_date to determine sale year and month.\
\- Never remove rows based on duplicate street addresses.\
\- Use listing_id as the unique key.\
\- Report all ties.\
\- Do not invent or hardcode analytical results.\
\- Preserve missing values instead of converting blanks to zero.\

\*\*Implement these ten questions in individually labeled sections:\*\*\

Q1. Which city has the highest median sale price? Show every city's median sale price in a horizontal bar chart.\

Q2. Using all rows without the price rule, which city's mean sale price is furthest above its median as a percentage of the median? Calculate (mean − median) / median × 100. Show every city's mean and median, and investigate the actual extreme values responsible for the largest gap.\

Q3. Rank every city by mean sale price using all rows, then rank them again using only valid sale prices. Report every city that changes rank and by how many positions. Use a slope chart or another clear ranking comparison.\

Q4. Calculate the percentage change in median sale price between 2024 and 2025 for every campus area. Identify the largest increase and all campus areas with decreases. Use a diverging bar chart.\

Q5. Calculate median days on market for every campus area. Identify the fastest and slowest markets. Use a suitable chart displaying the median for every campus area.\

Q6. Calculate each campus area's total annual property tax divided by total sale price, expressed as a percentage. Include only rows with valid sale prices and tax_annual_amount greater than zero and strictly less than 10% of sale_price. Identify the highest and lowest tax burdens.\

Q7. Allow visitors to select an exact bedroom count. Dynamically calculate each city's median sale price and number of qualifying sales. Identify the city or cities with the lowest median price.\

Q8. Allow visitors to enter any minimum and maximum sale price using number inputs. Dynamically calculate each city's median days on market and number of sales used. Identify the shortest median days on market. Both price boundaries are inclusive, and the valid-price rule still applies.\

Q9. Allow visitors to select a city and sale year. Count sales for every month from January through December, including months with zero sales. Use all rows with a sale date, regardless of sale price. Identify the month or months with the highest sales count.\

Q10. Allow visitors to select a campus area, enter any maximum budget, and choose a minimum bedroom count. Calculate the median miles_to_campus and number of qualifying sales. Include homes at exactly the maximum budget and homes with at least the selected bedroom count. Apply the valid-price rule. Use a distance distribution chart.\

\*\*Requirements:\*\*\

\- Every question must have a written answer with exact numerical results and a chart.\
\- Use at least three genuinely different chart types.\
\- Q1–Q6 must remain independent of visitor filters.\
\- Q7–Q10 must update both their written answers and charts when inputs change.\
\- Provide helpful empty-result messages.\
\- Format prices as dollars and percentages appropriately.\
\- Highlight the winning cities or campus areas.\
\- Verify the calculations independently with a Python validation script saved in scripts/.\
\- The instructor's sample video reports Davis, California at $889,000 for Q1 and Athens, Georgia at approximately 32.8% for Q2. Use these only as verification checks, not hardcoded answers.\
\- Update AGENT_LOG.md truthfully to document the work.\

Use a clean initial design with a navy, teal, and off-white color palette. Ensure that the website runs on GitHub Pages.\

For this round, focus on correctness and the ten analytical questions. We will implement the separate Explore section, interactive map, additional filters, insights, and subsequent design improvement rounds later.\

Before implementation, explain your proposed changes and await approval as required by AGENTS.md. After implementation, provide a summary of the changes, actual calculated answers, tests performed, and any remaining issues. Create a pull request for review rather than merging directly into main.
```

```text
I approve the proposed plan. Proceed with implementing all ten graded questions.

Make sure the written answers, charts, and numerical results are accurate and consistent with the assignment requirements. Test Q7–Q10 using multiple input combinations, not just the default settings.

Ensure that at least three distinct chart types are implemented, and that all tied results are reported.

After implementation, provide the calculated answers for Q1–Q6, the default results for Q7–Q10, and a summary of your validation tests.

Create a pull request for review. Do not merge it into main yet.
```

- **Agent produced:** A static dashboard with answers, charts, and data tables for Q1–Q10. Added a Python validator, updated the README, and retired the Part 1 generator for the previous page. The five original datasets and Pages workflow were preserved.
- **Checked or changed:** The agent compared browser chart data and tables against Python, checked both instructor sample results, and tested five filter combinations. The first browser pass caught a campus selector that overflowed the mobile viewport. The agent fixed the sizing and verified fresh loads at 320 px and resizing to 360 px. The agent also checked exact thresholds, ties, missing values, and repeated addresses with fixture data.
