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

## 2026-12-04: Explore and interactive features

- **Asked:**

```text
The first pull request has been successfully merged into main and the website has deployed correctly on GitHub Pages.



For Round 2, build the Explore section and implement all ten required interactive features from the BDI 475 final project rubric.



Start from the latest main branch. Preserve the existing Q1–Q10 calculations, charts, written answers, and individual question controls. Do not modify the original dataset files.



Add an Explore section after Q10, with a navigation link near the top of the website.



Implement the following:



**1. Filters and key numbers**



Add filters for campus area, city, sale year, exact bedroom count, and minimum and maximum sale price. Include an All option where appropriate and a Reset Filters button.



Display automatically updating statistics for median sale price, number of sales, median days on market, and median distance to campus.



Include at least one chart that updates based on these filters.



**2. Interactive map filter**



Use Leaflet to display an interactive map of all 18 cities. Calculate marker coordinates using the median latitude and longitude of each city's sales.



Clicking a city marker must update the city filter, related charts, statistics, and results table. Clearly highlight the selected location. Include proper map attribution and ensure the map works on GitHub Pages.



**3. Range slider with number inputs**



Add a distance-to-campus range filter with two draggable handles and separate minimum and maximum numerical inputs.



Keep the slider and numerical inputs synchronized in both directions. Apply inclusive boundaries and support decimal values.



**4. Home feature filters**



Add individual filters for garage, basement, and fireplace.



Each filter must have four options: Any, Yes, No, and Unknown.



A value of 1 means Yes, 0 means No, and a blank means Unknown. Never convert missing values into No.



**5. Shareable filters**



Store the current Explore filter settings in URL query parameters. Also preserve the individual Q7–Q10 settings in the URL.



Opening a copied URL must restore the same filter settings and results.



Include a Copy Link button with clear success or failure feedback.



**6. Side-by-side comparison**



Allow visitors to independently select any two cities or campus areas and compare their median sale prices, number of sales, median days on market, and median distance to campus.



Display the comparison using a clear table and chart. Make it clear which filters apply to the comparison.



**7. Sortable results table**



Create a paginated results table showing qualifying home sales with useful columns such as city, campus area, sale price, bedrooms, sale date, days on market, and distance to campus.



Every relevant column header must support ascending and descending sorting. Use proper sorting icons and indicate the currently sorted column and direction.



Do not render all 35,442 records simultaneously.



**8. Responsive layout**



Ensure the entire website works on desktop, tablet, and mobile devices without horizontal page scrolling.



Make the filters, map, charts, comparison section, and results table adapt to smaller screens.



**9. Light and dark modes**



Implement a visible theme toggle. Save the selected theme locally.



Ensure all charts, text, controls, tables, tooltips, and the map remain readable in both themes.



**10. Data and methods section**



Create a dedicated section explaining:

- Dataset source and citation.
- The inclusive $10,000 to $5,000,000 price scope.
- Exceptions for Q2, Q3, and Q9.
- Days on market calculation.
- Missing value handling.
- City and campus area grouping.
- Property tax filtering.
- Why listing_id is used instead of street address.
- Straight-line distance to campus.

**Critical requirements**

- Q1–Q6 must never change when Explore filters change.
- Q7–Q10 must retain their independent controls and correct calculations.
- All Explore statistics must be computed from the actual filtered data.
- Preserve the existing color palette and overall design.
- Handle empty results and invalid inputs gracefully.
- Test every required feature in Chromium.
- Test mobile, tablet, and desktop layouts.
- Test copying and reopening filtered URLs.
- Rerun the existing independent numerical validator to ensure Q1–Q10 remain correct.
- Update README.md and AGENT_LOG.md truthfully.

Before implementing, provide a plan and request approval as required by AGENTS.md.



After implementation, provide a feature-by-feature testing report and create a new pull request. Do not merge it into main.



Do not write the two Insights reflections yet. We will complete those separately using actual results and my experience working with the coding agent.
```

```text
I approve the Round 2 plan. Proceed with implementing all ten required interactive features.



Additionally, make sure that:

- Selecting a city on the map does not create conflicting campus and city filters.
- Reset Filters restores the default Explore settings.
- Shareable URLs also preserve both side-by-side comparison selections.
- Missing values are displayed as Unknown or Not Available rather than zero.
- The map remains functional and readable in both light and dark modes.
- The results table works on mobile without requiring sideways scrolling.
- Every interactive feature is tested with actual data and multiple filter combinations.
- Q1–Q6 remain unchanged regardless of Explore settings.

Rerun the independent Python validator to confirm that the original analytical results remain correct.



After implementation, provide a detailed testing report for all ten required features, identify any remaining issues, and create a new pull request for review. Do not merge it into main yet.
```

- **Agent produced:** The Explore filters and statistics, closing-year chart, Leaflet city map, two-place comparison, sortable paginated results, shareable URLs, saved theme, and Data and Methods section. Updated the README and kept the original CSV and deployment workflow.
- **Checked or changed:** The agent compared several Explore combinations to independent CSV calculations, including all 18 marker positions, summary values, comparison metrics, and result ordering. Chromium checks covered both slider handles, exact boundaries, missing features, copy and reopen, reset, color themes, and layouts from 320 to 1440 px. Early runs caught markers being added before Leaflet had a view and existing chart axes retaining light-mode text after a theme change. The agent corrected both. The existing Python validator matched the merged version, and the Q1–Q10 browser regressions passed.

## 2026-12-04: Insights reflections

- **Asked:**

```text
Round 2 has been successfully merged and deployed. I have reviewed the live website.



For Round 3, add a new section titled "Insights" between the Explore section and Data and Methods. Add an Insights navigation link.



The assignment requires two reflections, each between 150 and 300 words.



**P1. Data Quality**



Discuss extreme sale prices using Athens, Georgia as a case study.



Independently verify and use the following findings:

- 2,814 sales before price filtering.
- 2,805 sales after price filtering.
- Four sales above $5 million and five below $10,000.
- The largest recorded sale was $81,510,000.
- Original mean sale price: $491,376.90.
- Filtered mean sale price: $455,638.72.
- Median sale price: $370,000.
- Mean-to-median gap decreased from 32.8046% to 23.1456%.
- Athens moved from ninth to eleventh in the city rankings.

Explain why extreme values affect the mean more than the median, how the price scope changes the analysis, and why the excluded values should not automatically be described as errors.



Include a before-and-after comparison table and a chart using calculated data.



**P2. Working with a Coding Agent**



Draft a first-person reflection based on the following actual project experiences:

- I used ChatGPT Codex Cloud to expand my existing Part 1 website.
- I provided detailed instructions based on the grading rubric.
- I reviewed the agent's implementation plans before approving them.
- I reviewed and merged separate pull requests.
- The agent used Python to independently validate website calculations.
- I checked the results against the instructor's examples.
- The agent's browser tests discovered mobile overflow, a Leaflet initialization problem, and chart colors that did not properly update in dark mode.
- The second GitHub Pages deployment initially failed but succeeded after I reran the workflow.
- I reviewed the deployed website and tested its interactive features.

Compare this workflow with manually performing analysis using pandas or SQL in Jupyter notebooks. Discuss the advantages and disadvantages of both methods.



Do not invent personal experiences or claim that I personally discovered errors that the agent discovered. Present any statement about my preferred method for my review before finalizing.



**Implementation requirements**

- Each reflection must contain 150–300 words, excluding headings and tables.
- Use natural, clear undergraduate-level writing.
- Match the existing website design.
- Ensure the new section works in light and dark modes and on mobile devices.
- Preserve all existing calculations and interactive features.
- Update README.md and AGENT_LOG.md truthfully.
- Report the word count of each reflection.
- Create a separate pull request for review.
- Do not merge directly into main.

Read AGENTS.md and present your plan before implementing.
```

```text
I approve the Round 3 plan. Proceed with implementing both Insights reflections.

Include the proposed preference sentence about using a notebook to verify numerical results and a coding agent to build the interactive website, subject to my final review.

Keep both reflections between 150 and 300 words each. Use clear, natural undergraduate-level writing without unnecessary technical jargon or overly formal language.

Ensure that the data quality reflection includes the calculated comparison table and chart.

Preserve all existing functionality and verify that the Insights section works in both light and dark modes.

Report the exact word count and complete text of both reflections so I can review them before merging.

Create a separate pull request and do not merge it into main yet.
```

- **Agent produced:** Added Insights after Explore with a link in the navigation. Drafted the Athens data quality reflection and the first-person coding-agent reflection. The Athens prose, table, and chart use values calculated from the original CSV. Included the approved preference sentence for review and updated the README.
- **Checked or changed:** A separate Python calculation from the CSV verified every requested Athens result. Chromium matched the table and chart to those results and measured 213 words for P1 and 225 for P2, excluding headings, the table, and chart labels. Insights passed at 320, 390, 768, and 1440 px in both themes. The independent Q1–Q10 validator matched Round 2, and the prior Chromium checks passed for the graded questions and Explore.

## 2026-12-04: Design round 1 — typography, layout, and navigation

- **Asked:**

```text
Round 3 has been successfully merged and deployed.



Begin Round 4, which is the first of three separate design improvement rounds required by the assignment rubric.



Start from the latest main branch. Preserve all existing analytical calculations, interactive features, Insights reflections, original datasets, and GitHub Pages deployment.



Focus specifically on typography, layout, navigation, and visual identity.



**Design requirements:**

1. Create a polished visual identity for Campus Housing Analytics, inspired by professional real estate market research websites.
2. Preserve the existing navy, teal, and off-white color palette while refining its consistency across light and dark modes.
3. Use free, open-source fonts, such as DM Serif Display for major headings and Inter for body text.
4. Redesign the landing section with a clear title, concise introduction, and four data-driven summary statistics: total recorded sales, number of cities, number of campus areas, and median valid sale price. Clearly distinguish total recorded sales from valid-price sales.
5. Add a responsive sticky navigation bar with links to Analysis, Explore, Insights, and Data and Methods.
6. Retain easy navigation to each individual question from Q1 to Q10.
7. Improve spacing, alignment, section hierarchy, card styling, borders, and visual consistency.
8. Organize the ten analytical questions into logical visual groups while retaining their original Q1–Q10 labels.
9. Improve the readability and layout of the Insights and Data and Methods sections.
10. Ensure the entire design is consistent on desktop, tablet, and mobile devices.
11. Avoid excessive gradients, animations, decorative elements, and unnecessary visual clutter.

**Testing requirements:**

- Test both light and dark modes.
- Test at 320, 390, 768, 1024, and 1440-pixel viewport widths.
- Confirm sticky navigation does not cover section headings.
- Rerun the independent Python numerical validator.
- Confirm all ten required interactive features continue working.
- Preserve all Q1–Q10 calculations and controls.

Update README.md and AGENT_LOG.md as appropriate.



This must be a genuine, separate design improvement round with its own descriptive commit and pull request. We will improve charts in the next round and interactive controls and finishing touches in the final design round.



Read AGENTS.md, present your implementation plan, and request approval before making changes. Do not merge directly into main.
```

```text
I approve the Round 4 plan. Proceed with the first design improvement round.

Make the website feel like a professional real estate market research platform rather than a basic classroom assignment.

Prioritize clean typography, consistent spacing, strong visual hierarchy, and intuitive navigation. Ensure that the landing section looks polished without taking up too much screen space.

Preserve all existing analytical calculations, interactive features, and Insights reflections.

Verify that the fonts load correctly, the sticky navigation works on mobile, and both light and dark modes remain consistent.

Capture before-and-after screenshots of the design improvements if possible.

Rerun all existing validation tests, update the agent log, and create a separate pull request with a descriptive commit message documenting this first design improvement round.

Do not merge into main yet.
```

- **Agent produced:** A compact landing section with four live dataset statistics, locally served Inter and DM Serif Display fonts, sticky section navigation, a Q1–Q10 index, and three Analysis groups. Updated the spacing, heading hierarchy, and shared color tokens, and refined the Insights and Data and Methods layouts. Captured matching desktop light-mode and mobile dark-mode screenshots for the pull request.
- **Checked or changed:** The first 320 px check showed that the landing and sticky navigation took up too much vertical space. The agent shortened the introduction, tightened the small-screen header and spacing, and measured 452 px after the adjustment. Chromium verified both fonts, all section links and Q1–Q10 anchors, and both themes at 320, 390, 768, 1024, and 1440 px. The prior Explore, graded-question, and Insights browser checks passed. The default and alternate Python outputs matched the earlier results, and both reflection texts matched merged main exactly.

## 2026-12-04: Design round 2 — chart presentation and numerical formatting

- **Asked:**

```text
Begin Round 5, the second of three required design improvement rounds for the BDI 475 final project.



Start from the latest main branch after PR #6 has been merged.



Focus specifically on chart design, numerical formatting, readability, and visual presentation.



Implement the following improvements:

1. Give every chart a clear title, appropriate axis labels, and consistent typography using the website's existing fonts.
2. Format large dollar amounts on chart axes using compact notation such as $100k, $500k, and $1M. Preserve exact values in tooltips and data tables.
3. Improve the Q3 slope chart by labeling cities at the endpoints, especially Athens, Madison, and State College. Make ranking changes immediately understandable without requiring visitors to hover.
4. Clearly distinguish missing results from genuine zero values, particularly in Q7 and Q8.
5. Replace generic Place A and Place B chart labels in the Explore comparison with the actual selected city or campus names.
6. Add a visible median reference line to the Q10 distance histogram, showing the exact calculated median distance.
7. Improve chart highlights so that winning cities, campuses, and tied results remain easy to identify.
8. Standardize tooltips, chart legends, gridlines, spacing, and colors across light and dark modes.
9. Format written percentages to one or two decimal places where appropriate, while preserving full numerical precision in the underlying calculations.
10. Improve the Insights comparison chart so its axis labels are readable and do not overlap.
11. Ensure charts remain readable on mobile screens without clipping labels or introducing horizontal scrolling.
12. Preserve all existing chart types, data tables, calculations, filters, and interactive features.

Test every chart in both themes and across mobile, tablet, and desktop viewport sizes. Rerun the independent Python validator and existing browser regression tests.



Capture before-and-after screenshots of representative chart improvements.



Update README.md and AGENT_LOG.md as appropriate.



Create a separate descriptive commit and pull request documenting this second design improvement round.



Read AGENTS.md and present your proposed plan for approval before implementation. Do not merge directly into main.
```

```text
I approve the Round 5 plan. Proceed with the second design improvement round.



Pay particular attention to the following:

- Prevent overlapping or clipped chart labels.
- Make the Q3 ranking changes understandable without hovering.
- Display the actual selected place names in the comparison chart.
- Ensure the Q10 median reference line represents the exact calculated median.
- Preserve exact numerical values in tooltips and tables.
- Make all winning and tied results clearly identifiable.
- Maintain consistent chart styling in both light and dark modes.

Preserve all existing calculations, interactive features, Insights reflections, and the redesigned layout.



Rerun the numerical validator and browser regression tests. Include before-and-after screenshots and report any problems discovered and fixed during implementation.



Update the agent log and create a separate pull request documenting the second design improvement round.



Do not merge into main yet.
```

- **Agent produced:** Standardized chart titles, axes, Inter typography, legends, tooltips, gridlines, and theme styling. Added compact currency axes, Q3 endpoint labels, explicit missing and zero labels, actual place names in Explore, tie markers, and a reference line at the calculated Q10 median. Updated the README and captured before-and-after comparisons of Q3 and Q10.
- **Checked or changed:** An early screenshot showed Chart.js still rotating the narrow histogram’s bins despite the shared defaults. The agent set tick rotation after the merged scale options and checked the remaining labels for overlap and clipping. Chromium verified all 13 charts and tooltips in both themes at 320, 390, 768, 1024, and 1440 px. Checks covered the 2.9- and 1.85-mile reference lines, zero versus missing days, full place names, and ties. The prior Analysis, Explore, Insights, and navigation tests passed. Both Python validator outputs matched Round 4, and the two reflection texts matched merged main exactly.

## 2026-12-04: Design round 3 — controls, accessibility, and final audit

- **Asked:**

```text
Begin Round 6, the third and final required design improvement round for the BDI 475 final project.



Start from the latest main branch after PR #7 has been merged.



Focus on interactive controls, accessibility, usability, and finishing touches. Preserve the current visual identity, charts, calculations, Insights reflections, and all existing functionality.



**Implement the following improvements:**

1. Refine buttons, dropdown menus, numerical inputs, range sliders, and filter controls so they consistently match the website's visual identity.
2. Add clear hover, active, disabled, and keyboard focus states to all interactive controls.
3. Ensure sortable table headers use proper SVG icons rather than text arrow characters, with clear ascending, descending, and unsorted states.
4. Improve the appearance of the light/dark mode toggle using appropriate sun and moon icons.
5. Add a polished loading indicator while the dataset loads, along with a helpful error message if loading fails.
6. Improve empty-result messages throughout Explore and Q7–Q10. Provide helpful guidance when no sales match the selected conditions.
7. Improve the interactive map's marker selection feedback and ensure that nearby city markers remain individually accessible through zooming.
8. Improve mobile filter layouts, touch targets, keyboard navigation, accessibility labels, and text contrast.
9. Add a subtle back-to-top control for easier navigation through the long website.
10. Ensure the browser tab has an appropriate page title and a simple custom favicon consistent with Campus Housing Analytics.
11. Review the entire website for inconsistent wording, capitalization, formatting, leftover placeholders, broken links, and unnecessary visual clutter.
12. Confirm the README contains an accurate project description, live website link, dataset information, and coding agent information.

**Final testing requirements:**

- Test every required interactive feature.
- Test both light and dark modes.
- Test at 320, 390, 768, 1024, and 1440-pixel viewport widths.
- Test keyboard navigation and accessibility.
- Verify loading, error, and empty-result states.
- Rerun the independent Python validator.
- Confirm Q1–Q6 remain independent of visitor filters.
- Confirm Q7–Q10 correctly recalculate written answers and charts.
- Verify that copied URLs restore the selected settings.
- Check for browser console errors and broken resources.

Capture before-and-after screenshots of representative improvements.



Update README.md and AGENT_LOG.md truthfully.



Create a separate descriptive commit and pull request documenting this third design improvement round.



Read AGENTS.md, present your proposed implementation plan, and request approval before making changes. Do not merge directly into main.
```

```text
I approve the Round 6 plan. Proceed with the third and final design improvement round.



Prioritize professional finishing touches, accessibility, responsive controls, and usability.



Make sure every requirement in the original BDI 475 grading rubric is satisfied, especially proper SVG sorting icons, keyboard focus states, loading and empty-result messages, consistent formatting, and responsive layouts.



Preserve all existing calculations, charts, interactive features, Insights reflections, datasets, and deployment configuration.



After implementation:

- Rerun all numerical validation and browser regression tests.
- Conduct a complete audit against the original 140-point grading rubric.
- Report any remaining issues or incomplete requirements.
- Include representative before-and-after screenshots.
- Update README.md and AGENT_LOG.md truthfully.
- Create a separate descriptive commit and pull request documenting the third design improvement round.

Do not merge into main yet.
```

The author supplied the 140-point rubric and added these instructions.

```text
## Instructions for Round 6

You have my approval to proceed with the previously proposed Round 6 implementation plan.

Use the rubric above to conduct a complete requirement-by-requirement audit after implementation.

For every criterion, report whether it passes, partially passes, fails, or requires manual verification. Provide supporting evidence from the code, numerical validation, browser testing, or commit history.

Fix any technical deficiencies discovered during the audit. Do not invent test results or assume that unverified requirements pass.

Distinguish website requirements from submission requirements that I must complete myself.

Create a separate pull request for the third design improvement round. Do not merge directly into main.
```

- **Agent produced:** Refined the form and keyboard states, added SVG sort and theme icons, and added loading, retry, no-match guidance, Back to top, and a favicon. The map gained clearer selection feedback and zoom controls. Added before-and-after screenshots, a [criterion-by-criterion audit](docs/final-rubric-audit.md), and README credits.
- **Checked or changed:** The first accessibility and layout passes found that narrow analysis tables needed a stacked layout and that zooming straight to Champaign could push Urbana off-screen. The agent fixed both and kept nearby pins clear of the map toolbar in the zoomed view. The national map still has overlapping pin targets flagged by axe. The agent checked zoom and the City filter as alternatives. Chromium checked keyboard and touch controls, all viewport widths, both themes, URL restoration, all charts, a delayed load and forced 503 retry, and no-match branches. Default and alternate Python validation matched Round 5. The audit distinguishes tested website requirements from the signed-out production check and Canvas submission items that need manual verification.
