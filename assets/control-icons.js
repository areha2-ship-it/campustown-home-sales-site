const svgNamespace = "http://www.w3.org/2000/svg";

export function setIcon(svg, name) {
  svg.querySelector("use").setAttribute("href", `./assets/icons.svg#${name}`);
}

export function controlIcon(name) {
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("class", "control-icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.append(document.createElementNS(svgNamespace, "use"));
  setIcon(svg, name);
  return svg;
}
