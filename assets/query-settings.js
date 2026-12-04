const questionKeys = {
  bedrooms: "q7-beds",
  minimum: "q8-min",
  maximum: "q8-max",
  city: "q9-city",
  year: "q9-year",
  campus: "q10-campus",
  budget: "q10-budget",
  minimumBedrooms: "q10-beds",
};

export function writeQuery(values, defaults, keys) {
  const url = new URL(window.location.href);
  for (const [key, parameter] of Object.entries(keys)) {
    if (String(values[key]) === String(defaults[key])) url.searchParams.delete(parameter);
    else url.searchParams.set(parameter, values[key]);
  }
  if (url.href !== window.location.href) history.replaceState(history.state, "", url);
}

export function readQuery(defaults, keys) {
  const params = new URLSearchParams(window.location.search);
  return Object.fromEntries(Object.entries(keys).map(([key, parameter]) => [
    key, params.get(parameter) ?? String(defaults[key]),
  ]));
}

export function restoreQuestionSettings(defaults) {
  const values = readQuery(defaults, questionKeys);
  const controls = Object.keys(values).map(id => document.getElementById(id));
  function save() {
    const values = Object.fromEntries(controls.map(control => [control.id, control.value]));
    writeQuery(values, defaults, questionKeys);
  }
  for (const control of controls) {
    const value = values[control.id];
    if (control.tagName === "SELECT") {
      if ([...control.options].some(option => option.value === value)) control.value = value;
    } else if (value === "" || Number.isFinite(Number(value))) {
      control.value = value;
      if (value !== "" && control.value === "") control.value = defaults[control.id];
    }
    control.addEventListener("input", save);
  }
}
