# Campus Housing Analytics

Campus Housing Analytics is the BDI 475 final-project dashboard for college-town home sales. It answers ten questions about sale prices, market speed, property taxes, monthly sales, and distance to campus. The Explore section filters the individual sales and compares cities and campus areas.

[GitHub Pages site](https://areha2-ship-it.github.io/campustown-home-sales-site/)

## Site navigation and design

The sticky navigation links to Analysis, Explore, Insights, and Data and Methods. The Analysis index also links directly to Q1–Q10. The landing summary distinguishes all recorded sales from the sales within the valid price range used for its median.

Inter and DM Serif Display are served with the site under their SIL Open Font Licenses. The font files and licenses are in [assets/fonts](assets/fonts).

## Reading the charts

Dollar axes use compact labels such as $500k and $1M. Tooltips and tables show dollar amounts without abbreviations. Written answers round percentages for readability, and the comparison tables retain the detailed percentages.

The Q3 slope chart labels both ranks for each city. Q7 and Q8 label missing results as No data and mark measured zero values at the axis. Q10 shows the median at its calculated distance within the histogram, and the Explore comparison chart labels the selected places.

## Data and methods

The original [College-town home sales CSV](data/college_town_home_sales.csv) contains 35,442 records across 18 cities and 11 campus areas. The page loads it in the browser with Papa Parse and renders charts with Chart.js. The GitHub Pages workflow publishes the repository root with no build step.

- Cities are grouped by city and state. Campus areas use the dataset's `university` column. Each sale is keyed by `listing_id`.
- Valid prices run from $10,000 through $5,000,000, inclusive. Q2 and the first Q3 ranking use all recorded prices. Q9 counts all sales with a closing date.
- Days on market are calendar days from listing to contract. Both dates must be present. Closing dates determine sale years and months.
- Q1–Q6 use fixed rules. Q7–Q10 have their own controls. The tables under each chart give the displayed values and highlight ties.

[Dataset documentation](docs/data_description_sheet.md)

## Explore

- Use the campus, city, sale year, bedroom, price, distance, and home-feature filters to update the statistics, closing-year chart, and sales table. The table shows 20 sales per page and offers sorting controls on desktop and mobile.
- Select a city on the Leaflet map to update the city filter. If the selected city falls outside the current campus area, the campus filter returns to All campus areas. Use the zoom controls to separate nearby markers or return to the full map. The map uses U.S. Census Bureau state boundaries from US Atlas.
- Compare two cities or campus areas using the same year, bedroom, price, distance, and home-feature filters. Each comparison selector sets its own geography.
- Copy Link shares the current Explore filters, comparison selections, and Q7–Q10 settings. Reset Filters restores the Explore defaults. The light/dark theme is saved in the browser.

## Insights

- **Data Quality** uses Athens, Georgia to show how the sale price scope changes the mean, the gap between mean and median, and the city's rank. The comparison table and chart are calculated from the same CSV as Q1–Q3.
- **Working with a Coding Agent** describes the project workflow and compares it with doing the analysis in Jupyter using pandas or SQL.

## How the site was built

The Part 1 site was expanded using ChatGPT Codex Cloud. The author reviewed implementation plans, checked analytical examples, and reviewed separate pull requests. The [agent log](AGENT_LOG.md) documents the prompts, changes, and checks across the implementation and design rounds.

## Calculation validation

Run the independent, standard-library Python validator from the repository root. It reads the CSV and prints calculated values for all ten questions as JSON. It also checks the two instructor sample results.

```sh
python3 scripts/validate_analytics.py
python3 scripts/validate_analytics.py --bedrooms 2 --minimum 500000 --maximum 500000 \
  --city "Davis, CA" --year 2025 --campus "Purdue University" --budget 315000 --minimum-bedrooms 4
```

## Citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.
