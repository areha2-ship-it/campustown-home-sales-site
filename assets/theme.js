const lightChartColors = {
  "#087b73": "#55cbbb",
  "#142c42": "#a8bfd4",
  "#7895a7": "#8caac1",
  "#a14046": "#ff929c",
  "#a7b7c2": "#71899d",
  "#fff": "#172b3c",
};
const datasetColors = new WeakMap();
const colorKeys = ["backgroundColor", "borderColor", "pointBackgroundColor"];
const root = document.documentElement;

function themedColor(value) {
  if (root.dataset.theme !== "dark") return value;
  return lightChartColors[value] ?? value;
}

export function gridColor() {
  return root.dataset.theme === "dark" ? "#364b60" : "#e8eeee";
}

export function chartInk() {
  return root.dataset.theme === "dark" ? "#e4edf5" : "#142c42";
}

function setChartAppearance(chart) {
  const ink = chartInk();
  const grid = gridColor();
  const options = chart.config.options;
  options.color = ink;
  options.borderColor = grid;
  for (const axis of Object.values(options.scales ?? {})) {
    axis.ticks = { ...axis.ticks, color: ink };
    axis.title = { ...axis.title, color: ink };
    axis.border = { ...axis.border, color: grid };
    if (typeof axis.grid?.color !== "function") axis.grid = { ...axis.grid, color: grid };
  }
  const legend = options.plugins?.legend;
  if (legend && legend.display !== false) legend.labels = { ...legend.labels, color: ink };
}

function setTheme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  const button = document.getElementById("theme-toggle");
  button.textContent = dark ? "Light mode" : "Dark mode";
  button.setAttribute("aria-pressed", String(dark));
  if (globalThis.Chart) {
    Chart.defaults.color = chartInk();
    Chart.defaults.borderColor = gridColor();
    for (const chart of Object.values(Chart.instances)) {
      setChartAppearance(chart);
      chart.update("none");
    }
  }
}

export function setupTheme() {
  let saved;
  try { saved = localStorage.getItem("campus-theme"); } catch { /* The toggle still works. */ }
  setTheme(saved === "dark");
  document.getElementById("theme-toggle").addEventListener("click", () => {
    const dark = root.dataset.theme !== "dark";
    setTheme(dark);
    try { localStorage.setItem("campus-theme", dark ? "dark" : "light"); } catch { /* Storage is optional. */ }
  });
}

export function configureChartTheme() {
  Chart.defaults.color = chartInk();
  Chart.defaults.borderColor = gridColor();
  Chart.register({
    id: "campus-theme",
    beforeInit: setChartAppearance,
    beforeUpdate(chart) {
      for (const dataset of chart.data.datasets) {
        if (!datasetColors.has(dataset)) {
          datasetColors.set(dataset, Object.fromEntries(colorKeys.map(key => [key, dataset[key]])));
        }
        for (const [key, original] of Object.entries(datasetColors.get(dataset))) {
          if (original !== undefined) dataset[key] = Array.isArray(original)
            ? original.map(themedColor) : themedColor(original);
        }
      }
    },
  });
}
