import { createCityMap } from "./explore-map.js";
import { exploreCriteria, exploreStats, featureKeys, filterExplore, prepareExplore, sortSales } from "./explore-data.js";
import { readQuery, writeQuery } from "./query-settings.js";
import { axisTitle, chartColors, compactDollar, wrapChartLabel } from "./chart-presentation.js";
import { controlIcon, setIcon } from "./control-icons.js";

const byId = id => document.getElementById(id);
const countFormat = new Intl.NumberFormat("en-US");
const placeList = new Intl.ListFormat("en-US");
const moneyFormat = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 2,
});
const decimalFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const priceText = value => Number.isInteger(value) ? moneyFormat.format(value).replace(/\.00$/, "") : moneyFormat.format(value);
const daysText = value => `${decimalFormat.format(value)} days`;
const milesText = value => `${decimalFormat.format(value)} mi`;
const display = (value, format) => value === null ? "Not available" : format(value);
const metrics = {
  price: { label: "Median sale price", format: priceText },
  count: { label: "Sales", format: countFormat.format },
  days: { label: "Median days on market", format: daysText },
  distance: { label: "Median distance to campus", format: milesText },
};
const columns = {
  city: { label: "City", format: String },
  campus: { label: "Campus area", format: String },
  price: { label: "Sale price", format: priceText },
  beds: { label: "Bedrooms", format: countFormat.format },
  saleDate: { label: "Sale date", format: String },
  days: { label: "Days on market", format: daysText },
  distance: { label: "Distance to campus", format: milesText },
};
const fields = {
  campus: ["explore-campus", "area"],
  city: ["explore-city", "city"],
  year: ["explore-year", "year"],
  beds: ["explore-beds", "beds"],
  minPrice: ["explore-min-price", "min-price"],
  maxPrice: ["explore-max-price", "max-price"],
  minDistance: ["explore-min-distance", "min-mi"],
  maxDistance: ["explore-max-distance", "max-mi"],
  garage: ["explore-garage", "garage"],
  basement: ["explore-basement", "basement"],
  fireplace: ["explore-fireplace", "fireplace"],
  left: ["compare-left", "compare-a"],
  right: ["compare-right", "compare-b"],
  metric: ["compare-metric", "compare-metric"],
};
const params = Object.fromEntries(Object.entries(fields).map(([key, [, param]]) => [key, param]));
const featureOptions = [["Any", ""], ["Yes", "1"], ["No", "0"], ["Unknown", "unknown"]];
const pageSize = 20;

function appendOptions(control, choices, first) {
  control.replaceChildren();
  if (first) control.add(new Option(first, ""));
  for (const choice of choices) {
    const [label, value] = Array.isArray(choice) ? choice : [choice, choice];
    control.add(new Option(label, value));
  }
}

function createSalesTable() {
  const table = byId("sales-table");
  const header = table.tHead.rows[0];
  const indicators = new Map();
  const mobileSort = byId("mobile-sort");
  const mobileDirection = byId("mobile-direction");
  const mobileDirectionIcon = mobileDirection.querySelector("svg");
  const previous = byId("previous-sales");
  const next = byId("next-sales");
  const initialKey = "saleDate";
  let page = 0;
  let key = initialKey;
  let direction = -1;
  let rows = [];
  let sorted = [];

  appendOptions(mobileSort, Object.entries(columns).map(([name, column]) => [column.label, name]));
  mobileSort.disabled = false;
  mobileDirection.disabled = false;
  for (const [name, { label }] of Object.entries(columns)) {
    const th = document.createElement("th");
    th.scope = "col";
    th.setAttribute("role", "columnheader");
    const button = document.createElement("button");
    button.type = "button";
    const icon = controlIcon("sort");
    button.setAttribute("aria-label", `Sort by ${label}`);
    button.append(label, icon);
    button.addEventListener("click", () => setSort(name, key === name ? -direction : 1));
    indicators.set(name, { th, icon });
    th.append(button);
    header.append(th);
  }

  function showPage() {
    const body = table.tBodies[0];
    body.replaceChildren();
    const start = page * pageSize;
    const end = Math.min(start + pageSize, sorted.length);
    for (const sale of sorted.slice(start, end)) {
      const row = body.insertRow();
      row.setAttribute("role", "row");
      row.dataset.listingId = sale.id;
      for (const [name, { label, format }] of Object.entries(columns)) {
        const cell = row.insertCell();
        cell.setAttribute("role", "cell");
        const mobileLabel = document.createElement("span");
        mobileLabel.className = "sales-cell-label";
        mobileLabel.textContent = label;
        const value = document.createElement("span");
        value.textContent = display(sale[name], format);
        cell.append(mobileLabel, value);
      }
    }
    byId("sales-page").textContent = sorted.length
      ? `${countFormat.format(start + 1)}–${countFormat.format(end)} of ${countFormat.format(sorted.length)} sales`
      : "No matching sales to display.";
    previous.disabled = page === 0;
    next.disabled = end >= sorted.length;
  }

  function setSort(nextKey, nextDirection) {
    key = nextKey;
    direction = nextDirection;
    page = 0;
    const directionName = direction === 1 ? "ascending" : "descending";
    for (const [name, { th, icon }] of indicators) {
      if (name === key) {
        th.setAttribute("aria-sort", directionName);
        setIcon(icon, directionName);
      } else {
        th.removeAttribute("aria-sort");
        setIcon(icon, "sort");
      }
    }
    mobileSort.value = key;
    byId("mobile-direction-label").textContent = direction === 1 ? "Ascending" : "Descending";
    setIcon(mobileDirectionIcon, directionName);
    const announcement = `Sorted by ${columns[key].label}, ${directionName}.`;
    if (byId("sales-sort-status").textContent !== announcement) byId("sales-sort-status").textContent = announcement;
    sorted = sortSales(rows, key, direction);
    showPage();
  }

  mobileSort.addEventListener("input", () => setSort(mobileSort.value, 1));
  mobileDirection.addEventListener("click", () => setSort(key, -direction));
  previous.addEventListener("click", () => { if (page > 0) { page--; showPage(); } });
  next.addEventListener("click", () => { if ((page + 1) * pageSize < sorted.length) { page++; showPage(); } });
  return (matches, reset = false) => {
    rows = matches;
    setSort(reset ? initialKey : key, reset ? -1 : direction);
  };
}

function createChart(canvas, dataset, scales, indexAxis = "x") {
  return new Chart(canvas, {
    type: "bar",
    data: { labels: [], datasets: [{ data: [], ...dataset }] },
    options: {
      responsive: true, maintainAspectRatio: false, animation: false, indexAxis,
      plugins: { legend: { display: false } }, scales,
    },
  });
}

function updateYearChart(chart, rows, years) {
  const counts = new Map(years.map(year => [year, 0]));
  let missing = 0;
  for (const row of rows) {
    if (row.year === null) missing++;
    else counts.set(row.year, counts.get(row.year) + 1);
  }
  chart.data.labels = years.map(String);
  chart.data.datasets[0].data = [...counts.values()];
  if (missing) {
    chart.data.labels.push("Unknown");
    chart.data.datasets[0].data.push(missing);
  }
  chart.update("none");
  byId("explore-chart-caption").textContent = rows.length
    ? [...counts].filter(([, count]) => count).map(([year, count]) => `${year}: ${countFormat.format(count)}`)
      .concat(missing ? [`Unknown year: ${countFormat.format(missing)}`] : []).join(" · ")
    : "No sales to chart.";
}

function updateComparison(chart, rows, places, settings) {
  const selected = [places.get(settings.left), places.get(settings.right)];
  const stats = selected.map(place => exploreStats(rows.filter(row => row[place.key] === place.name)));
  const emptyPlaces = [...new Set(selected.filter((_, index) => !stats[index].count).map(place => place.name))];
  byId("compare-feedback").textContent = emptyPlaces.length
    ? `No matching sales in ${placeList.format(emptyPlaces)}. Try widening the shared filters or choosing another place.`
    : "";
  byId("compare-name-left").textContent = selected[0].name;
  byId("compare-name-right").textContent = selected[1].name;
  const table = byId("compare-table").tBodies[0];
  table.replaceChildren();
  for (const [key, { label, format }] of Object.entries(metrics)) {
    const row = table.insertRow();
    const name = document.createElement("th");
    name.scope = "row";
    name.textContent = label;
    row.append(name);
    for (const stat of stats) row.insertCell().textContent = display(stat[key], format);
  }

  const { label, format } = metrics[settings.metric];
  chart.data.labels = selected.map(place => place.name);
  chart.data.datasets[0].label = label;
  chart.data.datasets[0].data = stats.map(stat => stat[settings.metric]);
  chart.options.scales.x.title.text = settings.metric === "price" ? "Sale price (USD)" : label;
  chart.options.scales.x.ticks.callback = settings.metric === "price" ? compactDollar : decimalFormat.format;
  chart.options.scales.x.ticks.precision = settings.metric === "count" ? 0 : undefined;
  chart.options.plugins.tooltip.callbacks.title = ([item]) => wrapChartLabel(item.label, item.chart.width);
  chart.options.plugins.tooltip.callbacks.label = context => `${label}: ${display(context.raw, format)}`;
  byId("compare-chart-title").textContent = `${label} by selected place`;
  chart.canvas.setAttribute("aria-label", `${label} for ${selected[0].name} and ${selected[1].name}`);
  chart.update("none");
}

function setupPlaces(model, controls, locations) {
  appendOptions(controls.campus, model.campuses, "All campus areas");
  appendOptions(controls.year, model.years, "All years");
  appendOptions(controls.beds, model.bedrooms, "All bedroom counts");
  for (const key of featureKeys) appendOptions(controls[key], featureOptions);
  const places = new Map();
  for (const [key, names] of [["city", model.cities], ["campus", model.campuses]]) {
    for (const name of names) places.set(`${key}:${name}`, { key, name });
  }
  for (const control of [controls.left, controls.right]) {
    for (const [key, label] of [["city", "Cities"], ["campus", "Campus areas"]]) {
      const group = document.createElement("optgroup");
      group.label = label;
      for (const [value, place] of places) if (place.key === key) group.append(new Option(place.name, value));
      control.append(group);
    }
  }
  appendOptions(controls.metric, Object.entries(metrics).map(([key, metric]) => [metric.label, key]));
  function syncCities(campus, selected) {
    const cities = model.cities.filter(city => !campus || locations.get(city).campuses.has(campus));
    appendOptions(controls.city, cities, "All cities");
    if (cities.includes(selected)) controls.city.value = selected;
  }
  return { places, syncCities };
}

function setupDistanceSlider(controls, distanceLimit, handleInput) {
  const container = byId("explore-distance-slider");
  for (const control of [controls.minDistance, controls.maxDistance]) {
    control.min = 0;
    control.max = distanceLimit;
  }
  if (!globalThis.noUiSlider) {
    container.textContent = "The slider could not load. You can enter distances below.";
    return () => {};
  }
  const slider = noUiSlider.create(container, {
    start: [0, distanceLimit],
    range: { min: 0, max: distanceLimit },
    connect: true,
    behaviour: "tap",
    animate: false,
    keyboardDefaultStep: Math.ceil(distanceLimit / 0.1),
    handleAttributes: [{ "aria-label": "Minimum distance (miles)" }, { "aria-label": "Maximum distance (miles)" }],
  });
  slider.on("slide", (_, handle, values) => {
    const active = handle === 0 ? controls.minDistance : controls.maxDistance;
    const other = handle === 0 ? controls.maxDistance : controls.minDistance;
    const rounded = Number(values[handle].toFixed(2));
    if (!other.value) other.value = Number(values[1 - handle].toFixed(2));
    active.value = handle === 0 ? Math.min(rounded, Number(other.value)) : Math.max(rounded, Number(other.value));
    handleInput({ fromSlider: true });
  });
  slider.on("change", () => handleInput());
  return (near, far) => slider.set([near, far], false);
}

export function setupExplore(sales, model) {
  const data = prepareExplore(sales);
  const controls = Object.fromEntries(Object.entries(fields).map(([key, [id]]) => [key, byId(id)]));
  const { places, syncCities } = setupPlaces(model, controls, data.locations);
  const defaults = {
    campus: "", city: "", year: "", beds: "", minPrice: "", maxPrice: "",
    minDistance: "0", maxDistance: String(data.distanceLimit),
    garage: "", basement: "", fireplace: "",
    left: `city:${model.cities[0]}`, right: `city:${model.cities[1]}`, metric: "price",
  };
  const settings = () => Object.fromEntries(Object.entries(controls).map(([key, control]) => [key, control.value]));
  function setValues(values) {
    for (const [key, control] of Object.entries(controls)) {
      if (key === "city") continue;
      const value = values[key];
      if (control.tagName === "SELECT") {
        control.value = [...control.options].some(option => option.value === value) ? value : defaults[key];
      } else {
        control.value = value;
        if (value !== "" && !Number.isFinite(control.valueAsNumber)) control.value = defaults[key];
      }
    }
    syncCities(controls.campus.value, values.city);
  }

  const showTable = createSalesTable();
  const yearChart = createChart(byId("explore-year-chart"), {
    label: "Sales", backgroundColor: chartColors.teal,
  }, {
    x: { title: axisTitle("Closing year"), grid: { display: false } },
    y: { beginAtZero: true, title: axisTitle("Sales"), ticks: { precision: 0, maxTicksLimit: 6 } },
  });
  const compareChart = createChart(byId("compare-chart"), {
    backgroundColor: [chartColors.teal, chartColors.muted],
  }, {
    x: { beginAtZero: true, title: axisTitle("Sale price (USD)"), ticks: { maxTicksLimit: 5 } },
    y: {
      title: axisTitle("Place"), grid: { display: false },
      ticks: {
        autoSkip: false,
        callback(index) { return wrapChartLabel(this.getLabelForValue(index), this.chart.width); },
      },
    },
  }, "y");
  const selectOnMap = createCityMap(data.locations, city => {
    const campuses = data.locations.get(city).campuses;
    if (controls.campus.value && !campuses.has(controls.campus.value)) controls.campus.value = "";
    syncCities(controls.campus.value, city);
    refresh();
  });
  const syncSlider = setupDistanceSlider(controls, data.distanceLimit, refresh);
  let pendingRender = 0;
  let resetTable = false;
  let lastFilters;

  function refresh({ reset = false, fromSlider = false } = {}) {
    const values = settings();
    writeQuery(values, defaults, params);
    const criteria = exploreCriteria(values, data.distanceLimit);
    if (criteria.validDistance && !fromSlider) syncSlider(criteria.near, criteria.far);
    resetTable ||= reset;
    cancelAnimationFrame(pendingRender);
    pendingRender = requestAnimationFrame(() => {
      const { left, right, metric, ...filters } = values;
      const signature = JSON.stringify(filters);
      const allMatching = filterExplore(data.sales, filters, criteria, data.distanceLimit);
      if (signature !== lastFilters || resetTable) {
        const matching = allMatching.filter(row => (!values.campus || row.campus === values.campus) &&
          (!values.city || row.city === values.city));
        const stats = exploreStats(matching);
        for (const [key, { format }] of Object.entries(metrics)) {
          byId(`explore-stat-${key}`).textContent = display(stats[key], format);
        }
        byId("explore-feedback").textContent = criteria.error ||
          (matching.length ? "" : "No sales match these Explore filters. Try widening the price or distance range, choosing Any for home features, or selecting Reset Filters.");
        const invalidPrice = !Number.isFinite(criteria.min) || !Number.isFinite(criteria.max) ||
          criteria.min > criteria.max;
        for (const key of ["minPrice", "maxPrice"]) controls[key].setAttribute("aria-invalid", String(invalidPrice));
        for (const key of ["minDistance", "maxDistance"]) controls[key].setAttribute("aria-invalid", String(!criteria.validDistance));
        updateYearChart(yearChart, matching, model.years);
        showTable(matching, resetTable);
        selectOnMap(values.city, resetTable);
        lastFilters = signature;
      }
      updateComparison(compareChart, allMatching, places, { left, right, metric });
      resetTable = false;
    });
  }

  setValues(readQuery(defaults, params));
  byId("explore-filters").disabled = false;
  byId("comparison-controls").disabled = false;
  for (const [key, control] of Object.entries(controls)) {
    control.addEventListener("input", () => {
      if (key === "campus") syncCities(control.value, controls.city.value);
      refresh();
    });
  }
  const feedback = byId("copy-feedback");
  const fallback = byId("copy-fallback");
  byId("explore-reset").addEventListener("click", () => {
    setValues(defaults);
    feedback.textContent = "";
    fallback.hidden = true;
    refresh({ reset: true });
  });
  byId("copy-link").addEventListener("click", async () => {
    const url = new URL(window.location.href);
    url.hash = "explore";
    fallback.hidden = true;
    try {
      await navigator.clipboard.writeText(url.href);
      feedback.textContent = "Link copied.";
    } catch {
      feedback.textContent = "Automatic copy failed. Copy the URL below.";
      const copy = byId("copy-url");
      copy.value = url.href;
      fallback.hidden = false;
      copy.focus();
      copy.select();
    }
  });
  refresh();
}
