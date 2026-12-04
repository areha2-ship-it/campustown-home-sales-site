const mapDataUrl = "https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-10m.json";

export function createCityMap(locations, selectCity) {
  const status = document.getElementById("map-status");
  const selection = document.getElementById("map-selection");
  if (!globalThis.L) {
    status.textContent = "The map could not load. Use the City filter to select a location.";
    return city => { selection.textContent = city ? `Selected city: ${city}` : "All cities"; };
  }

  const map = L.map("explore-map", { scrollWheelZoom: false, minZoom: 2, maxZoom: 13 })
    .setView([38, -96], 4);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com/">Leaflet</a>');
  const markers = new Map();
  for (const [city, { position }] of locations) {
    if (!position) continue;
    const marker = L.marker(position, {
      icon: L.divIcon({ className: "city-pin", iconSize: [20, 20], iconAnchor: [10, 10] }),
      title: city,
    }).addTo(map);
    marker.bindTooltip(city, { direction: "top", offset: [0, -9] });
    marker.on("click", () => selectCity(city));
    const button = marker.getElement();
    button.setAttribute("aria-label", `Filter by ${city}`);
    button.addEventListener("keydown", event => {
      if (event.key === " ") {
        event.preventDefault();
        selectCity(city);
      }
    });
    markers.set(city, marker);
  }

  function fitCities() {
    if (markers.size) {
      map.fitBounds([...markers.values()].map(marker => marker.getLatLng()), {
        padding: [22, 24], maxZoom: 5, animate: false,
      });
    }
  }
  fitCities();
  new ResizeObserver(() => map.invalidateSize({ pan: false })).observe(map.getContainer());
  map.attributionControl.addAttribution('<a href="https://github.com/topojson/us-atlas">U.S. Census Bureau via US Atlas</a>');
  fetch(mapDataUrl).then(response => {
    if (!response.ok || !globalThis.topojson) throw new Error("Basemap unavailable");
    return response.json();
  }).then(topology => {
    const states = topojson.feature(topology, topology.objects.states);
    L.geoJSON(states, { interactive: false, style: {
      className: "us-state", weight: 1, fillOpacity: 1,
    } }).addTo(map);
  }).catch(() => {
    status.textContent = "State boundaries could not load. City markers still work.";
  });

  return (city, reset) => {
    if (reset) fitCities();
    selection.textContent = city ? `Selected city: ${city}` : "All cities";
    for (const [name, marker] of markers) {
      const active = city === name;
      const node = marker.getElement();
      node.classList.toggle("city-pin-selected", active);
      node.setAttribute("aria-pressed", String(active));
      marker.setZIndexOffset(active ? 1000 : 0);
    }
    const selected = markers.get(city);
    if (selected && !map.getBounds().pad(-0.07).contains(selected.getLatLng())) {
      map.panTo(selected.getLatLng(), { animate: false });
    }
  };
}
