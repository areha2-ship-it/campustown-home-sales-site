import { maxPrice, median, minPrice, validPrice } from "./analytics.js";

export const featureKeys = ["garage", "basement", "fireplace"];

export function prepareExplore(sales) {
  const cities = new Map();
  let distanceLimit = 1;
  for (const sale of sales) {
    if (!cities.has(sale.city)) cities.set(sale.city, { campuses: new Set(), points: [] });
    const city = cities.get(sale.city);
    city.campuses.add(sale.campus);
    if (sale.latitude !== null && sale.longitude !== null) city.points.push(sale);
    if (sale.distance !== null) distanceLimit = Math.max(distanceLimit, Math.ceil(sale.distance));
  }
  const locations = new Map([...cities].map(([name, city]) => [name, {
    campuses: city.campuses,
    position: city.points.length ? [
      median(city.points.map(row => row.latitude)),
      median(city.points.map(row => row.longitude)),
    ] : null,
  }]));
  return { locations, distanceLimit, sales: sales.filter(validPrice) };
}

export function exploreCriteria(settings, distanceLimit) {
  const min = settings.minPrice === "" ? minPrice : Number(settings.minPrice);
  const max = settings.maxPrice === "" ? maxPrice : Number(settings.maxPrice);
  const near = Number(settings.minDistance);
  const far = Number(settings.maxDistance);
  const validDistance = settings.minDistance !== "" && settings.maxDistance !== "" &&
    Number.isFinite(near) && Number.isFinite(far) && near >= 0 && far <= distanceLimit && near <= far;

  const error = validDistance ? "" : `Enter two distances from 0 to ${distanceLimit} miles, with minimum at or below maximum.`;
  const priceError = Number.isFinite(min) && Number.isFinite(max) && min <= max
    ? "" : "Enter a minimum sale price at or below the maximum.";
  return { min, max, near, far, validDistance, error: priceError || error };
}

export function filterExplore(sales, settings, criteria, distanceLimit) {
  if (criteria.error) return [];
  const { min, max, near, far } = criteria;
  const restrictDistance = near !== 0 || far !== distanceLimit;
  const year = settings.year ? Number(settings.year) : null;
  const beds = settings.beds ? Number(settings.beds) : null;
  const activeFeatures = featureKeys.filter(key => settings[key] !== "")
    .map(key => [key, settings[key] === "unknown" ? null : Number(settings[key])]);
  return sales.filter(row =>
    row.price >= min && row.price <= max &&
    (year === null || row.year === year) &&
    (beds === null || row.beds === beds) &&
    (!restrictDistance || (row.distance !== null && row.distance >= near && row.distance <= far)) &&
    activeFeatures.every(([key, value]) => row[key] === value));
}

function recordedMedian(rows, key) {
  return median(rows.map(row => row[key]).filter(value => value !== null));
}

export function exploreStats(rows) {
  return {
    price: recordedMedian(rows, "price"),
    count: rows.length,
    days: recordedMedian(rows, "days"),
    distance: recordedMedian(rows, "distance"),
  };
}

export function sortSales(rows, key, direction) {
  return [...rows].sort((a, b) => {
    if (a[key] === b[key]) return a.id.localeCompare(b.id);
    if (a[key] === null) return 1;
    if (b[key] === null) return -1;
    const order = typeof a[key] === "number" ? a[key] - b[key] : a[key].localeCompare(b[key]);
    return direction * order;
  });
}
