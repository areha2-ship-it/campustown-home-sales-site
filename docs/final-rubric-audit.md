# BDI 475 final project rubric audit

The audit follows the 140-point Canvas rubric transcribed by the author. **Pass** means the criterion was verified against code, browser behavior, numerical results, or repository history. **Manual verification** means the check depends on the author, Canvas, or an external environment. The instructor assigns points and the qualitative polish ratings.

## General data rules

| Criterion | Status | Evidence |
| --- | --- | --- |
| Valid price scope and exceptions | Pass | The browser and independent validator use $10,000–$5,000,000 inclusive. Q2 and Q3's first ranking use all recorded prices. Q9 counts sales with closing dates at any recorded price. |
| Campus and city groups | Pass | The CSV yields 11 campus areas from the university field and 18 city/state pairs. Chromium matched the landing counts to a separate CSV calculation. |
| Days on market and missing dates | Pass | The browser subtracts listing from contract date and keeps missing dates out of the calculation. Tests distinguished a qualifying zero-day sale from missing values. |
| Year and month | Pass | Sale years and months come from the closing date. Chromium compared the Q9 counts, including zero-count months, against Python. |
| Median or mean as requested | Pass | The independent default and alternate outputs matched Round 5, and browser values matched the validator. |
| Rounding | Pass | Charts use compact ticks where appropriate. Dollar tooltips and tables display unabbreviated values, and reported percentages match the validator at the displayed precision. |
| Listing identifier and repeated addresses | Pass | The parser uses listing IDs as unique keys and retains distinct IDs with the same address. Dataset files are unchanged. |
| Ties | Pass | Numerical and browser checks confirmed the four-way Q5 tie, the default Q8 tie, and multiple tied Q9 peaks. |

## Part 1 · Graded questions (50 points)

All ten questions have individual Q1–Q10 headings, written answers, labeled charts, and exact values in tables or tooltips. Bars, lines, and scatter plots meet the three-chart-type requirement. Q1–Q6 outputs stayed identical across Explore and Q7–Q10 changes. The interactive questions were checked with five combinations, including equal inclusive price bounds, budgets at exact prices, empty results, and arbitrary decimal entries.

| Criterion | Status | Evidence |
| --- | --- | --- |
| Q1 · Median prices for all cities | Pass | All 18 bars matched Python. Davis, CA was highest at $889,000. |
| Q2 · Unfiltered mean, median, and gap | Pass | All city means and medians matched. Athens, GA led at 32.8046% before display rounding. The section explains the high-price effect, lists the extreme records, and shows the change after filtering. |
| Q3 · Two rankings and every movement | Pass | All 18 pairs of ranks matched. Athens fell 9 to 11, Madison rose 10 to 9, and State College rose 11 to 10. Endpoints show every rank without hovering. |
| Q4 · Campus-area median price change | Pass | All 11 percentage changes matched. Illinois Urbana-Champaign led at +7.5510%. UNC–Chapel Hill and UC Davis decreased by 4.6309% and 1.6667%. |
| Q5 · Campus median days on market | Pass | All 11 medians matched. Illinois Urbana-Champaign, Michigan, Virginia, and Wisconsin–Madison tied at 7 days. Georgia was slowest at 27 days. |
| Q6 · Campus property tax burden | Pass | The same qualifying transactions supply both sums. Illinois Urbana-Champaign was highest at 1.9298% and Purdue was lowest at 0.6301%. Tests covered the strict tax cutoff. |
| Q7 · Exact bedroom count | Pass | Every city's median and qualifying sales count matched across selections. The default 3-bedroom result was Champaign at $215,000 across 1,106 sales. |
| Q8 · Arbitrary inclusive price range | Pass | Every city's median and sales used matched across ranges. The default range produced a 6-day tie between Champaign and Madison. Tests covered equal, reversed, decimal, and empty bounds. |
| Q9 · Twelve closing months | Pass | All 12 counts matched across city/year selections. Athens 2025 peaked in May at 125 sales. Chromium also checked a four-way tie and a browser-only zero-sales fixture. |
| Q10 · Budget and minimum bedrooms | Pass | Qualifying counts, medians, and bins matched across inputs. The default result was 2.9 miles across 2,930 sales. The reference line was checked at 2.9 and 1.85 miles. |

## Part 2 · Insights (10 points)

| Criterion | Status | Evidence |
| --- | --- | --- |
| Insights section and length | Pass | The **Insights** section is linked in navigation. Its rendered reflections contain 213 and 225 prose words. |
| P1 · Data quality | Pass | The reflection uses the price-extreme issue from the data description sheet. The calculated Athens table and chart compare 2,814 recorded prices with 2,805 valid ones and show the unchanged median, lower mean, and rank change. |
| P2 · Working with a coding agent | Pass | The approved reflection describes the author's workflow, specific browser findings, and the deployment rerun. It compares that experience with pandas or SQL in Jupyter and includes the author's approved preference sentence. Round 6 preserves both reflections exactly. |

## Part 3 · Required features (50 points)

| Criterion | Status | Evidence |
| --- | --- | --- |
| 1. Filters and key numbers | Pass | Campus, city, year, exact bedrooms, and price update counts, medians, the closing-year chart, and results. Combined filters and reset matched calculations from the CSV. |
| 2. Map filter | Pass | Chromium matched all 18 locations to independent median coordinates and verified selection, statistics, and compatible city/campus filters. Keyboard- and touch-tested zoom separated nearby markers. |
| 3. Range filter | Pass | Both distance handles, decimal number inputs, keyboard movement, and inclusive boundaries were tested. The controls update in both directions. |
| 4. Home feature filters | Pass | Garage, basement, and fireplace each offer Any, Yes, No, and Unknown. Tests distinguished blanks from recorded zero values. |
| 5. Shareable filters | Pass | A real copied URL restored Explore, both comparison selections, and Q7–Q10 in a fresh page. The clipboard-failure fallback was also tested. |
| 6. Side-by-side comparison | Pass | City and campus-area pairings showed independently checked medians, counts, days, and distances, with the applicable shared filters documented. |
| 7. Sortable table | Pass | All seven columns sorted in both directions. The table preserves accessible sort state and uses 20-row pagination. |
| 8. Responsive layout | Pass | Chromium checked the page, mobile result cards, and expanded analysis tables at 320, 390, 768, 1024, and 1440 px. |
| 9. Light and dark modes | Pass | Both saved themes were tested across all five widths, including all 13 charts, map markers, tooltips, and controls. |
| 10. Data and Methods and chart variety | Pass | Data and Methods documents the data citation, price scope and exceptions, dates, missing values, grouping, taxes, IDs, and distance. Q1–Q10 use bar, line, and scatter charts. |

## Part 4 · Design and polish (20 points)

| Criterion | Status | Evidence |
| --- | --- | --- |
| 1. Typography | Pass | Both locally served SIL Open Font License files loaded successfully. Major headings use DM Serif Display, while body, controls, captions, and charts use Inter with distinct styles. |
| 2. Color palette | Pass | Shared navy, teal, and off-white tokens inform the charts, controls, and map in both themes. Diamonds, line styles, and text identify highlighted results and ties. |
| 3. Layout and spacing | Pass | The landing, sticky navigation, Analysis groups, Insights, and methods were tested at five viewport widths. Direct links cleared the sticky header. |
| 4. Controls and interactive details | Pass | SVG sorting states, a sun/moon toggle, visible keyboard focus, button hover/active/disabled states, and mobile numeric fields and slider handles were checked. |
| 5. Chart finish | Pass | All charts have titles and labeled axes or directly labeled rank endpoints. Chromium checked text bounds, overlap, exact tooltips, compact numeric ticks, and both themes. |
| 6. Finishing touches | Pass | A delayed CSV and forced HTTP 503 exercised loading, reduced motion, error feedback, and retry with URL settings intact. No-match cases, favicon, page title, local links, and normal-use console output were checked. |
| 7. Three design rounds | Pass | [Round 1](https://github.com/areha2-ship-it/campustown-home-sales-site/pull/6) covered layout and type, [Round 2](https://github.com/areha2-ship-it/campustown-home-sales-site/pull/7) covered chart presentation, and the Round 6 pull request documents controls and finishing touches as the third distinct design round. Each has its own descriptive commit. |
| Instructor polish ratings | Manual verification | The rubric reserves Polished, Acceptable, or Rough ratings for the grader. |

The supplemental Round 6 check for **overview map target spacing partially passes**. Axe reports partially obscured pins in the national overview, where neighboring cities can share screen space. The tested zoomed Champaign–Urbana–Savoy view cleared that check at all five widths. The City filter provides another way to select each city, and the view and marker controls work with a keyboard.

## Part 5 · Repository and submission (10 points)

| Criterion | Status | Evidence |
| --- | --- | --- |
| Public repository and live URL in About | Pass | GitHub reports public visibility and the correct Pages URL in the repository's About metadata. |
| Public Pages configuration and deployment history | Pass | GitHub reports the Pages site as public, with a successful deployment for merged PR #7. [Deployment run](https://github.com/areha2-ship-it/campustown-home-sales-site/actions/runs/47450845538/job/145451909323) |
| Anonymous access to the live site with Round 6 | Manual verification | This branch was tested under the same repository subpath. Direct requests to the public Pages host were blocked in the test environment. The author can check the live site in a signed-out browser once Round 6 is reviewed, merged, and deployed. |
| Development history | Pass | The repository has separate merged implementation PRs for Analysis, Explore, and Insights, followed by distinct design-round commits and PRs. |
| Visitor-facing README | Pass | The README names the site, describes its questions and features, links to the live site and original dataset, credits ChatGPT Codex Cloud, and links to the agent log. |
| Canvas text entry | Manual verification | The author submits the repository URL and public live URL on separate lines, followed by the coding agent and its exact model and model family. The author verifies the model details in the product interface. |
| Coding-agent session links | Manual verification | The author adds a link to each coding-agent session used, one per line. For any local agent without a link, the rubric calls for the tool name and “local.” |
| Deadline and submission timing | Manual verification | The rubric lists December 15, 2026 at 11:59 PM and requires submission in Canvas before that deadline. |

## Project evidence

- [Original CSV](../data/college_town_home_sales.csv), [data description](data_description_sheet.md), [browser calculations](../assets/analytics.js), and [independent Python validator](../scripts/validate_analytics.py)
- [Dashboard markup](../index.html), [Explore interactions](../assets/explore.js), [map interactions](../assets/explore-map.js), and [control styles](../assets/controls.css)
- [Agent log](../AGENT_LOG.md), [sorting comparison](design-round-3-sorting.webp), and [mobile filter comparison](design-round-3-filters.webp)
