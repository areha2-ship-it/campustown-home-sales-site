const mapDataUrl = "https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-10m.json";

export function createCityMap(locations, selectCity) {
  const status = document.getElementById("map-status");
  const selection = document.getElementById("map-selection");
  const zoomSelected = document.getElementById("map-zoom-selected");
  const overview = document.getElementById("map-overview");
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
      icon: L.divIcon({ className: "city-pin", iconSize: [40, 40], iconAnchor: [20, 20] }),
      title: city,
    }).addTo(map);
    marker.bindTooltip(city, { direction: "top", offset: [0, -9] });
    marker.on("click", () => selectCity(city));
    const button = marker.getElement();
    button.setAttribute("aria-label", `Filter by ${city}`);
    button.addEventListener("keydown", event => {
      if (event.key === " " && !event.repeat) {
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
  let selectedMarker;
  overview.disabled = false;
  overview.addEventListener("click", fitCities);
  zoomSelected.addEventListener("click", () => {
    if (!selectedMarker) return;
    const center = selectedMarker.getLatLng();
    const nearby = [...markers.values()].map(marker => marker.getLatLng())
      .filter(point => center.distanceTo(point) <= 20_000);
    if (nearby.length > 1) {
      map.fitBounds(nearby, { paddingTopLeft: [68, 106], paddingBottomRight: [34, 44], maxZoom: 12, animate: false });
    } else {
      map.setView(center, Math.max(map.getZoom(), 12), { animate: false });
    }
  });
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
    const label = city ? `Selected city: ${city}` : "All cities";
    if (selection.textContent !== label) selection.textContent = label;
    selection.dataset.selected = String(Boolean(city));
    for (const [name, marker] of markers) {
      const active = city === name;
      const node = marker.getElement();
      node.classList.toggle("city-pin-selected", active);
      node.setAttribute("aria-pressed", String(active));
      marker.setZIndexOffset(active ? 1000 : 0);
    }
    selectedMarker = markers.get(city);
    zoomSelected.disabled = !selectedMarker;
    if (selectedMarker && !map.getBounds().pad(-0.07).contains(selectedMarker.getLatLng())) {
      map.panTo(selectedMarker.getLatLng(), { animate: false });
    }
  };
}
