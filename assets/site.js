import { analyze, defaults, extreme, maxPrice, median, minPrice, parseSales, validPrice } from "./analytics.js";
import { axisTitle, chartColors, compactDollar, horizontalRowStates, medianReference, rankEndpoints, rankGutter, wrapChartLabel } from "./chart-presentation.js";
import { setupExplore } from "./explore.js";
import { restoreQuestionSettings } from "./query-settings.js";
import { chartInk, configureChartTheme, gridColor, setupTheme } from "./theme.js";

const { teal, navy, muted: mutedBar, negative, neutral } = chartColors;
const missing = "Not available";
const whole = new Intl.NumberFormat("en-US");
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const wholeDollars = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
});
const inputDollars = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 20,
});
const decimal = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const share = new Intl.NumberFormat("en-US", {
  style: "percent", minimumFractionDigits: 4, maximumFractionDigits: 4,
});
const signedShare = new Intl.NumberFormat("en-US", {
  style: "percent", signDisplay: "exceptZero", minimumFractionDigits: 4, maximumFractionDigits: 4,
});
const axisShare = new Intl.NumberFormat("en-US", {
  style: "percent", maximumFractionDigits: 2,
});
const signedSummaryShare = new Intl.NumberFormat("en-US", {
  style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 2,
});
const months = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" })
    .format(Date.UTC(2025, index, 1)));
const list = new Intl.ListFormat("en-US");
const money = value => Number.isInteger(value) ? wholeDollars.format(value) : dollars.format(value);
const inputMoney = value => Number.isInteger(value) ? wholeDollars.format(value) : inputDollars.format(value);
const percent = value => share.format(value / 100);
const changePercent = value => signedShare.format(value / 100);
const summaryPercent = value => axisShare.format(value / 100);
const summaryChange = value => signedSummaryShare.format(value / 100);
const days = value => `${decimal.format(value)} ${value === 1 ? "day" : "days"}`;
const miles = value => `${decimal.format(value)} ${value === 1 ? "mile" : "miles"}`;
const salesCount = value => `${whole.format(value)} ${value === 1 ? "sale" : "sales"}`;
const names = rows => list.format(rows.map(row => row.name));
const nameSet = rows => new Set(rows.map(row => row.name));
const withValue = (rows, key, format) => `${names(rows)} (${format(rows[0][key])})`;
const valueText = (value, format) => value === null ? missing : format(value);
const byId = id => document.getElementById(id);
const charts = new Map();

function setupNavigation() {
  const masthead = byId("masthead");
  const hero = byId("top");
  const backToTop = byId("back-to-top");
  const links = [...masthead.querySelectorAll(".primary-nav a")].map(link => ({
    link, section: byId(link.hash.slice(1)),
  }));
  let frame = 0;
  function updateCurrentSection() {
    frame = 0;
    const marker = masthead.getBoundingClientRect().bottom + 24;
    backToTop.hidden = hero.getBoundingClientRect().bottom > marker;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atEnd ? links.at(-1) : links.findLast(({ section }) => section.getBoundingClientRect().top <= marker);
    for (const item of links) {
      if (item === current) item.link.setAttribute("aria-current", "location");
      else item.link.removeAttribute("aria-current");
    }
  }
  const scheduleUpdate = () => {
    if (!frame) frame = requestAnimationFrame(updateCurrentSection);
  };
  const measure = () => {
    document.documentElement.style.setProperty("--masthead-height", `${masthead.offsetHeight}px`);
    scheduleUpdate();
  };
  measure();
  new ResizeObserver(measure).observe(masthead);
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("hashchange", scheduleUpdate);
  backToTop.addEventListener("click", () => {
    requestAnimationFrame(() => masthead.querySelector(".wordmark").focus({ preventScroll: true }));
  });
}

function renderLandingSummary(sales, model) {
  const validPrices = sales.filter(validPrice).map(row => row.price);
  byId("recorded-sales").textContent = whole.format(sales.length);
  byId("city-count").textContent = whole.format(model.cities.length);
  byId("campus-count").textContent = whole.format(model.campuses.length);
  byId("landing-median").textContent = valueText(median(validPrices), money);
  byId("valid-sales-note").textContent = `${whole.format(validPrices.length)} valid-price sales`;
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function makeTable(headings, rows, highlights = new Set()) {
  const wrapper = element("div", undefined, "table-wrap");
  const table = element("table");
  table.setAttribute("role", "table");
  const head = table.createTHead();
  head.setAttribute("role", "rowgroup");
  const header = head.insertRow();
  header.setAttribute("role", "row");
  for (const heading of headings) {
    const cell = element("th", heading);
    cell.scope = "col";
    cell.setAttribute("role", "columnheader");
    header.append(cell);
  }
  const body = table.createTBody();
  body.setAttribute("role", "rowgroup");
  for (const [label, ...values] of rows) {
    const row = body.insertRow();
    row.setAttribute("role", "row");
    if (highlights.has(label)) row.className = "highlight";
    const caption = element("th", label);
    caption.scope = "row";
    caption.setAttribute("role", "rowheader");
    row.append(caption);
    values.forEach((value, index) => {
      const cell = row.insertCell();
      cell.setAttribute("role", "cell");
      cell.dataset.label = headings[index + 1];
      cell.textContent = value;
    });
  }
  wrapper.append(table);
  return wrapper;
}

function render(section, answer, chart, table, extra) {
  const results = byId(section).querySelector(".results");
  const detailsOpen = results.querySelector("details")?.open ?? false;
  charts.get(section)?.destroy();
  charts.delete(section);
  const lead = results.querySelector(".answer") ?? element("p", undefined, "answer");
  lead.setAttribute("role", "status");
  if (!lead.parentElement) results.append(lead);
  lead.textContent = answer;
  while (lead.nextSibling) lead.nextSibling.remove();

  if (chart) {
    const figure = element("figure", undefined, "chart-figure");
    const caption = element("figcaption", chart.label, "chart-title");
    figure.append(caption);
    if (chart.note) figure.append(element("p", chart.note, "chart-note"));
    const box = element("div", undefined, "chart");
    if (chart.height) box.style.setProperty("--chart-height", `${chart.height}px`);
    const canvas = element("canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", chart.label);
    box.append(canvas);
    figure.append(box);
    results.append(figure);
    charts.set(section, new Chart(canvas, chart.config));
  }
  if (table) {
    const details = element("details");
    details.open = detailsOpen;
    details.append(element("summary", "View data table"), table);
    results.append(details);
  }
  if (extra) results.append(extra);
}

function barChart(label, labels, datasets, format, valueTitle, options = {}) {
  const {
    horizontal = true, stackedLabels = false, discrete = false, note,
    legend = false, diverging = false, tickFormat = format === money ? compactDollar : format,
    categoryTitle = "City", marks = new Set(), plugins = [],
  } = options;
  const valueAxis = {
    beginAtZero: true,
    title: axisTitle(valueTitle),
    ticks: { callback: tickFormat, maxTicksLimit: 6, ...(discrete && { precision: 0 }) },
    grid: {
      color: context => diverging && context.tick?.value === 0 ? chartInk() : gridColor(),
      lineWidth: context => diverging && context.tick?.value === 0 ? 2 : 1,
    },
  };
  const categoryAxis = {
    grid: { display: false },
    title: axisTitle(categoryTitle),
    ticks: {
      autoSkip: !horizontal,
      callback(index) {
        const name = this.getLabelForValue(index);
        return wrapChartLabel(marks.has(name) ? `◆ ${name}` : name, this.chart.width);
      },
    },
  };
  return {
    label, note,
    height: horizontal ? labels.length * (stackedLabels ? 54 : 32) + 82 : undefined,
    config: {
      type: "bar",
      plugins,
      data: { labels, datasets },
      options: {
        responsive: true, maintainAspectRatio: false, animation: false,
        indexAxis: horizontal ? "y" : "x",
        plugins: {
          legend: { display: legend },
          tooltip: {
            callbacks: {
              title: ([item]) => wrapChartLabel(item.label, item.chart.width),
              label: ({ dataset, raw }) => `${dataset.label}: ${valueText(raw, format)}`,
            },
          },
        },
        scales: horizontal ? { x: valueAxis, y: categoryAxis } : { x: categoryAxis, y: valueAxis },
      },
    },
  };
}

function metricChart(label, rows, key, axis, format, highlights, options = {}) {
  return barChart(label, rows.map(row => row.name), [{
    label: axis,
    data: rows.map(row => row[key]),
    backgroundColor: rows.map(row => {
      if (highlights.has(row.name)) return teal;
      return options.diverging && row[key] < 0 ? negative : mutedBar;
    }),
  }], format, axis, {
    marks: highlights,
    ...options,
  });
}

function sortBy(rows, key, direction = 1) {
  return [...rows].sort((a, b) => {
    if (a[key] === null) return Number(b[key] !== null);
    if (b[key] === null) return -1;
    return direction * (a[key] - b[key]) || a.name.localeCompare(b.name);
  });
}

function medianTable(rows, label, metric, format, highlight) {
  return makeTable([label, metric, "Sales used"], rows.map(row => [
    row.name, valueText(row.median, format), whole.format(row.count),
  ]), highlight);
}

function priceExtremes(model, winners) {
  const extra = element("div");
  for (const winner of winners) {
    const outliers = model.extremes[winner.name];
    const high = outliers.filter(row => row.price > maxPrice);
    const low = outliers.filter(row => row.price < minPrice);
    extra.append(element("h3", `Recorded price extremes in ${winner.name}`));
    extra.append(element("p", [
      high.length ? `The mean is driven upward by ${salesCount(high.length)} above ${money(maxPrice)}, including the ${money(high[0].price)} maximum${low.length ? `, while ${salesCount(low.length)} below ${money(minPrice)} pull it down` : ""}.`
        : `The recorded prices include ${salesCount(low.length)} below ${money(minPrice)}.`,
      winner.filteredGap === null ? "" :
        `Within the valid range, the mean is ${money(winner.filteredMean)} and the gap is ${summaryPercent(winner.filteredGap)}.`,
    ].filter(Boolean).join(" ")));
    if (outliers.length) extra.append(makeTable(["Listing ID", "Sale date", "Recorded sale price"], outliers.map(row => [
      row.id, row.saleDate ?? missing, money(row.price),
    ])));
  }
  return extra;
}

function renderAthensInsight(sales, model) {
  const city = "Athens, GA";
  const raw = model.q2.find(row => row.name === city);
  const valid = model.q1.find(row => row.name === city);
  const ranks = model.q3.find(row => row.name === city);
  if (!raw?.count || !valid?.count || !ranks) throw new Error("Athens sale prices are unavailable.");

  const prices = sales.filter(row => row.city === city && row.price !== null).map(row => row.price);
  const values = {
    rawCount: whole.format(raw.count),
    validCount: whole.format(valid.count),
    above: whole.format(prices.filter(price => price > maxPrice).length),
    below: whole.format(prices.filter(price => price < minPrice).length),
    minPrice: money(minPrice),
    maxPrice: money(maxPrice),
    maximum: money(Math.max(...prices)),
    rawMean: dollars.format(raw.mean),
    validMean: dollars.format(raw.filteredMean),
    rawMedian: money(raw.median),
    validMedian: money(valid.median),
    rawGap: percent(raw.gap),
    validGap: percent(raw.filteredGap),
    rawRank: whole.format(ranks.rawRank),
    validRank: whole.format(ranks.validRank),
  };
  for (const span of byId("athens-insight").querySelectorAll("[data-athens]")) {
    span.textContent = values[span.dataset.athens];
  }

  const groups = ["All recorded prices", "Valid prices only"];
  const table = makeTable(["Measure", ...groups], [
    ["Sales", values.rawCount, values.validCount],
    ["Mean price", values.rawMean, values.validMean],
    ["Median price", values.rawMedian, values.validMedian],
    ["Mean-to-median gap", values.rawGap, values.validGap],
    ["City rank by mean price", values.rawRank, values.validRank],
  ]);
  table.querySelector("table").createCaption().textContent = "Athens, Georgia sale price comparison";
  byId("athens-table").append(table);

  const chart = barChart(
    "Athens mean and median sale prices", ["Mean price", "Median price"], [
      { label: groups[0], data: [raw.mean, raw.median], backgroundColor: navy },
      { label: groups[1], data: [raw.filteredMean, valid.median], backgroundColor: teal },
    ], money, "Sale price (USD)", { legend: true, categoryTitle: "Price measure" },
  );
  byId("athens-insight").hidden = false;
  new Chart(byId("athens-chart"), chart.config);
  byId("athens-status").hidden = true;
}

function rankChart(rows) {
  const { rowHeight, plugin } = rankEndpoints(rows);
  const data = rows.map(row => {
    const moved = row.movement !== null && row.movement !== 0;
    const fell = moved && row.movement < 0;
    const color = moved ? (fell ? negative : teal) : neutral;
    return {
      label: row.name,
      data: [row.rawRank, row.validRank],
      borderColor: color,
      backgroundColor: color,
      borderWidth: moved ? 2.5 : 1,
      borderDash: fell ? [5, 3] : [],
      pointRadius: moved ? 4 : 2,
      order: moved ? 0 : 1,
    };
  });
  return {
    label: "City rank by mean sale price",
    note: "Ranks run from highest to lowest. Thick solid lines rise in rank, and thick dashed lines fall.",
    height: rows.length * rowHeight + 64,
    config: {
      type: "line",
      plugins: [plugin],
      data: { labels: ["All prices", "Valid prices"], datasets: data },
      options: {
        responsive: true, maintainAspectRatio: false, animation: false,
        interaction: { intersect: false, mode: "nearest" },
        layout: { padding: context => ({ left: rankGutter(context.chart), right: rankGutter(context.chart) }) },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ({ dataset, raw }) => `${dataset.label} · Rank ${raw}` } },
        },
        scales: {
          x: { offset: false, position: "top", grid: { display: false } },
          y: { min: 0.5, max: rows.length + 0.5, reverse: true, display: false },
        },
      },
    },
  };
}

function taxChart(rows, highlights) {
  const labels = rows.map(row => row.name);
  return {
    label: "Annual property tax burden by campus area",
    note: "Diamonds mark the highest and lowest burdens.",
    height: labels.length * 54 + 82,
    config: {
      type: "scatter",
      data: {
        labels,
        datasets: [{
          data: rows.map((row, index) => ({ x: row.burden, y: index })),
          pointBackgroundColor: rows.map(row => highlights.has(row.name) ? teal : mutedBar),
          pointBorderColor: rows.map(row => highlights.has(row.name) ? teal : mutedBar),
          pointStyle: rows.map(row => highlights.has(row.name) ? "rectRot" : "circle"),
          pointRadius: rows.map(row => highlights.has(row.name) ? 7 : 5),
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, animation: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: {
            title: ([item]) => wrapChartLabel(labels[item.dataIndex], item.chart.width),
            label: context => `Tax burden: ${valueText(context.raw.x, percent)}`,
          } },
        },
        scales: {
          x: { beginAtZero: true, ticks: { callback: summaryPercent, maxTicksLimit: 6 },
            title: axisTitle("Tax burden (%)") },
          y: {
            type: "category", reverse: true, offset: true,
            grid: { display: false }, title: axisTitle("Campus area"),
            ticks: {
              autoSkip: false,
              callback(index) { return wrapChartLabel(this.getLabelForValue(index), this.chart.width); },
            },
          },
        },
      },
    },
  };
}

function renderFixed(model) {
  const q1 = sortBy(model.q1, "median", -1);
  const topPrice = extreme(q1, "median");
  const topPriceNames = nameSet(topPrice);
  render("q1", topPrice.length ? `Highest median sale price — ${withValue(topPrice, "median", money)}.` : "No valid sale prices were found.",
    metricChart("Median sale price by city", q1, "median", "Sale price (USD)", money, topPriceNames,
      { note: "Diamonds mark the highest median price." }),
    medianTable(q1, "City", "Median sale price", money, topPriceNames));

  const q2 = sortBy(model.q2, "gap", -1);
  const topGap = extreme(q2, "gap");
  const topGapNames = nameSet(topGap);
  const measures = [["Mean", "mean", navy], ["Median", "median", mutedBar]];
  const q2Chart = barChart("Mean and median sale prices by city", q2.map(row => row.name),
    measures.map(([label, key, color]) => ({
      label,
      data: q2.map(row => row[key]),
      backgroundColor: color,
      borderColor: teal,
      borderWidth: q2.map(row => topGapNames.has(row.name) ? 3 : 0),
      borderSkipped: false,
    })), money, "Sale price (USD)", {
      legend: true, marks: topGapNames, note: "Diamonds mark the largest percentage gap.",
    });
  render("q2", topGap.length ? `Largest percentage gap — ${list.format(topGap.map(row =>
    `${row.name}, where the mean of ${money(row.mean)} is ${summaryPercent(row.gap)} above the median of ${money(row.median)}`))}.`
    : "No city has enough price data to calculate the gap.", q2Chart,
  makeTable(["City", "Mean", "Median", "Gap", "Sales used"], q2.map(row => [
    row.name, valueText(row.mean, money), valueText(row.median, money), valueText(row.gap, percent), whole.format(row.count),
  ]), topGapNames), priceExtremes(model, topGap));

  const q3 = sortBy(model.q3, "rawRank");
  const changes = q3.filter(row => row.movement !== null && row.movement !== 0);
  const positions = value => `${Math.abs(value)} ${Math.abs(value) === 1 ? "position" : "positions"}`;
  const movement = value => value === null ? missing : value === 0 ? "No change"
    : `${value > 0 ? "Up" : "Down"} ${positions(value)}`;
  render("q3", changes.length ? changes.map(row =>
    `${row.name} moved ${movement(row.movement).toLowerCase()} (rank ${row.rawRank} to ${row.validRank}).`).join(" ")
    : "No city changed rank.", rankChart(q3),
  makeTable(["City", "All prices mean", "All prices rank", "Valid prices mean", "Valid prices rank", "Movement"],
    q3.map(row => [row.name, valueText(row.mean, money), row.rawRank ?? missing, valueText(row.filteredMean, money),
      row.validRank ?? missing, movement(row.movement)]), nameSet(changes)));

  const q4 = sortBy(model.q4, "change", -1);
  const increases = extreme(q4.filter(row => row.change > 0), "change");
  const decreases = q4.filter(row => row.change < 0);
  const topChange = nameSet(increases);
  render("q4", [
    increases.length ? `Largest increase — ${withValue(increases, "change", summaryChange)}.` : "No campus area recorded an increase.",
    decreases.length ? `Decreases — ${list.format(decreases.map(row => `${row.name} (${summaryChange(row.change)})`))}.`
      : "No campus area recorded a decrease.",
  ].join(" "),
  metricChart("Change in campus-area median sale prices, 2024–2025", q4, "change", "Median price change",
    changePercent, topChange,
    { stackedLabels: true, diverging: true, tickFormat: summaryPercent, categoryTitle: "Campus area",
      marks: nameSet([...increases, ...decreases]), note: "Diamonds mark the largest increase and all declines." }),
  makeTable(["Campus area", "2024 median", "2025 median", "Change"], q4.map(row => [
    row.name, valueText(row.prior, money), valueText(row.later, money), valueText(row.change, changePercent),
  ]), nameSet([...increases, ...decreases])));

  const q5 = sortBy(model.q5, "median");
  const fastest = extreme(q5, "median", "min");
  const slowest = extreme(q5, "median");
  const speedNames = nameSet([...fastest, ...slowest]);
  render("q5", fastest.length ? `Fastest — ${withValue(fastest, "median", days)}. Slowest — ${withValue(slowest, "median", days)}.`
    : "No valid sales have both a listing date and a contract date.",
  metricChart("Median days on market by campus area", q5, "median", "Days on market", days,
    speedNames, { stackedLabels: true, categoryTitle: "Campus area", tickFormat: decimal.format,
      note: "Diamonds mark the fastest and slowest markets." }),
  medianTable(q5, "Campus area", "Median days on market", days, speedNames));

  const q6 = sortBy(model.q6, "burden", -1);
  const highest = extreme(q6, "burden");
  const lowest = extreme(q6, "burden", "min");
  const burdenNames = nameSet([...highest, ...lowest]);
  render("q6", highest.length ? `Highest burden — ${withValue(highest, "burden", summaryPercent)}. Lowest burden — ${withValue(lowest, "burden", summaryPercent)}.`
    : "No sales meet the price and tax requirements.",
  taxChart(q6, burdenNames),
  makeTable(["Campus area", "Annual taxes", "Sale prices", "Burden", "Sales used"], q6.map(row => [
    row.name, money(row.totalTax), money(row.totalPrice), valueText(row.burden, percent), whole.format(row.count),
  ]), burdenNames));
}

function setupSelect(id, options, selected) {
  const select = byId(id);
  for (const value of options) select.add(new Option(value, value));
  if (options.includes(selected)) select.value = selected;
}

function onInputs(ids, update) {
  for (const id of ids) byId(id).addEventListener("input", update);
  update();
}

function renderCityFilter(id, rows, key, format, axis, describe, empty) {
  const ordered = sortBy(rows, key);
  const winners = extreme(ordered, key, "min");
  const highlights = nameSet(winners);
  const hasMissing = ordered.some(row => row[key] === null);
  const hasZero = ordered.some(row => row[key] === 0);
  const note = [
    highlights.size ? "Diamonds mark the lowest medians." : "",
    hasMissing ? "No data means no qualifying sales for this measure." : "",
    hasZero ? "A dot at zero marks a measured value of zero." : "",
  ].filter(Boolean).join(" ");
  render(id, winners.length ? describe(winners) : empty,
    metricChart(`${axis} by city`, ordered, key, format === money ? "Sale price (USD)" : "Days on market",
      format, highlights, { note, plugins: [horizontalRowStates(format)],
        tickFormat: format === days ? decimal.format : compactDollar }),
    medianTable(ordered, "City", axis, format, highlights));
}

function monthlyChart(rows, peaks) {
  return {
    label: "Sales by closing month",
    note: peaks.size ? "Diamonds mark every peak month." : "",
    config: {
      type: "line",
      data: {
        labels: months.map(month => month.slice(0, 3)),
        datasets: [{
          data: rows.map(row => row.count), borderColor: navy,
          pointRadius: rows.map(row => peaks.has(row.name) ? 6 : 3),
          pointBackgroundColor: rows.map(row => peaks.has(row.name) ? teal : navy),
          pointBorderColor: rows.map(row => peaks.has(row.name) ? teal : navy),
          pointStyle: rows.map(row => peaks.has(row.name) ? "rectRot" : "circle"),
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, animation: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: {
            title: items => months[items[0].dataIndex],
            label: context => salesCount(context.raw),
          } },
        },
        scales: {
          x: { grid: { display: false }, title: axisTitle("Closing month") },
          y: { beginAtZero: true, ticks: { precision: 0, maxTicksLimit: 6 }, title: axisTitle("Sales") },
        },
      },
    },
  };
}

function setupFilters(model) {
  setupSelect("bedrooms", model.bedrooms, defaults.bedrooms);
  setupSelect("city", model.cities, defaults.city);
  setupSelect("year", model.years, defaults.year);
  setupSelect("campus", model.campuses, defaults.campus);
  setupSelect("minimumBedrooms", model.bedrooms, defaults.minimumBedrooms);
  for (const id of ["minimum", "maximum", "budget"]) byId(id).value = defaults[id];
  restoreQuestionSettings(defaults);
  for (const fieldset of byId("analysis").querySelectorAll("fieldset")) fieldset.disabled = false;

  onInputs(["bedrooms"], () => {
    const beds = Number(byId("bedrooms").value);
    renderCityFilter("q7", model.byBedrooms(beds), "median", money, "Median sale price",
      winners => `Lowest median for ${beds}-bedroom homes — ${list.format(winners.map(row =>
        `${row.name} (${money(row.median)} across ${salesCount(row.count)})`))}.`,
      `No valid sales have exactly ${beds} bedrooms. Choose another bedroom count to compare cities.`);
  });

  onInputs(["minimum", "maximum"], () => {
    const minimum = byId("minimum").valueAsNumber;
    const maximum = byId("maximum").valueAsNumber;
    const reversed = minimum > maximum;
    const invalidMin = !Number.isFinite(minimum) || reversed;
    const invalidMax = !Number.isFinite(maximum) || reversed;
    byId("minimum").setAttribute("aria-invalid", String(invalidMin));
    byId("maximum").setAttribute("aria-invalid", String(invalidMax));
    if (invalidMin || invalidMax) {
      render("q8", "Enter both prices, with the minimum less than or equal to the maximum.");
      return;
    }
    const priceRange = minimum === maximum
      ? `at ${inputMoney(minimum)}`
      : `from ${inputMoney(minimum)} to ${inputMoney(maximum)}`;
    renderCityFilter("q8", model.byPriceRange(minimum, maximum), "median", days, "Median days on market",
      winners => `Shortest median ${priceRange} — ${list.format(winners.map(row =>
        `${row.name} (${days(row.median)} across ${salesCount(row.count)})`))}.`,
      "No sales in this price range meet the valid-price and date requirements. Widen the range to include more sales between $10,000 and $5,000,000.");
  });

  onInputs(["city", "year"], () => {
    const city = byId("city").value;
    const year = Number(byId("year").value);
    const rows = model.bySaleMonth(city, year).map((count, index) => ({ name: months[index], count }));
    const total = rows.reduce((sum, row) => sum + row.count, 0);
    const peaks = total ? extreme(rows, "count") : [];
    const peakNames = nameSet(peaks);
    render("q9", total ? `${city} recorded ${salesCount(total)} in ${year}. Peak ${peaks.length === 1 ? "month" : "months"} — ${names(peaks)} (${salesCount(peaks[0].count)}${peaks.length > 1 ? " each" : ""}).`
      : `${city} recorded zero sales with a closing date in ${year}. Select a different city or year.`, monthlyChart(rows, peakNames),
    makeTable(["Month", "Sales"], rows.map(row => [row.name, whole.format(row.count)]), peakNames));
  });

  onInputs(["campus", "budget", "minimumBedrooms"], () => {
    const campus = byId("campus").value;
    const budget = byId("budget").valueAsNumber;
    const beds = Number(byId("minimumBedrooms").value);
    const invalidBudget = !Number.isFinite(budget);
    byId("budget").setAttribute("aria-invalid", String(invalidBudget));
    if (invalidBudget) {
      render("q10", "Enter a maximum budget to see qualifying sales.");
      return;
    }
    const result = model.byDistance(campus, budget, beds);
    const budgetLabel = inputMoney(budget);
    let answer;
    if (!result.count) {
      answer = `No qualifying sales near ${campus} for a budget of ${budgetLabel} and at least ${beds} bedrooms. Try raising the budget, choosing fewer bedrooms, or selecting another campus area.`;
    } else if (!result.measured) {
      answer = `${salesCount(result.count)} qualify. Distance is missing for all of them. Try a wider search to find sales with a recorded distance.`;
    } else {
      const measured = result.measured === result.count ? "" : ` ${salesCount(result.measured)} have a recorded distance.`;
      answer = `${campus} — median distance of ${miles(result.median)}. ${salesCount(result.count)} qualify at or below ${budgetLabel} with at least ${beds} bedrooms.${measured}`;
    }
    const labels = result.bins.map((_, index) => `${index}–<${index + 1}`);
    const medianBin = result.median === null ? -1 : Math.floor(result.median);
    const chart = barChart("Qualifying sales by distance to campus", labels, [{
      label: "Sales", data: result.bins,
      backgroundColor: labels.map((_, index) => index === medianBin ? teal : mutedBar),
      categoryPercentage: 1, barPercentage: 1, borderColor: "#fff", borderWidth: 1,
    }], whole.format, "Sales", {
      horizontal: false, discrete: true, categoryTitle: "Straight-line distance (miles)",
      plugins: [medianReference(result.median, labels.length, `Median ${valueText(result.median, miles)}`)],
    });
    render("q10", answer, chart, makeTable(["Miles to campus", "Sales"], labels.map((label, index) => [
        label, whole.format(result.bins[index]),
      ]), new Set([labels[medianBin]])));
  });
}

async function load() {
  const status = byId("load-status");
  const feedback = byId("load-feedback");
  let sales, model;
  try {
    if (!globalThis.Papa || !globalThis.Chart) throw new Error("The chart or CSV library failed to load.");
    configureChartTheme();
    const response = await fetch("./data/college_town_home_sales.csv");
    if (!response.ok) throw new Error(`CSV request failed with HTTP ${response.status}.`);
    const { data, errors } = Papa.parse(await response.text(), { header: true, skipEmptyLines: "greedy" });
    if (errors.length) throw new Error(errors[0].message);
    sales = parseSales(data);
    model = analyze(sales);
    await document.fonts?.ready;
    renderLandingSummary(sales, model);
    renderFixed(model);
    setupFilters(model);
    feedback.dataset.state = "ready";
    status.textContent = `Unless a question specifies otherwise, analyses include sale prices from ${money(minPrice)} to ${money(maxPrice)}, inclusive.`;
  } catch (error) {
    feedback.dataset.state = "error";
    status.textContent = "The dashboard could not load its sales data. Check your connection and retry. Your selected settings stay in the link.";
    byId("retry-data").hidden = false;
    for (const id of ["explore-feedback", "athens-status"]) {
      const retryLink = element("a", "Go to Analysis to retry.");
      retryLink.href = "#analysis";
      byId(id).replaceChildren("Sales data is unavailable. ", retryLink);
    }
    console.error(error);
    return;
  }

  try {
    setupExplore(sales, model);
  } catch (error) {
    byId("explore-feedback").textContent = "Explore could not load. Refresh the page to try again.";
    console.error(error);
  }

  try {
    renderAthensInsight(sales, model);
  } catch (error) {
    byId("athens-status").textContent = "The Athens comparison could not load. Refresh the page to try again.";
    console.error(error);
  }
}

setupTheme();
setupNavigation();
byId("retry-data").addEventListener("click", () => window.location.reload());
load();
