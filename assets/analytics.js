export const minPrice = 10_000;
export const maxPrice = 5_000_000;
export const defaults = {
  bedrooms: 3,
  minimum: 250_000,
  maximum: 500_000,
  city: "Athens, GA",
  year: 2025,
  campus: "University of Illinois Urbana-Champaign",
  budget: 500_000,
  minimumBedrooms: 3,
};

function number(value) {
  const trimmed = value?.trim();
  return trimmed && Number.isFinite(Number(trimmed)) ? Number(trimmed) : null;
}

function day(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) return null;
  const time = Date.parse(date);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === date
    ? time / 86_400_000
    : null;
}

export function parseSales(records) {
  const sales = new Map();
  for (const row of records) {
    const id = row.listing_id;
    if (!id || sales.has(id)) throw new Error("The CSV contains a missing or repeated listing ID.");
    const listed = day(row.list_date);
    const contracted = day(row.contract_date);
    const sold = day(row.sale_date) !== null;
    const tax = number(row.tax_annual_amount);
    sales.set(id, {
      id,
      city: [row.city, row.state].join(", "),
      campus: row.university,
      price: number(row.sale_price),
      beds: number(row.beds),
      distance: number(row.miles_to_campus),
      latitude: number(row.latitude),
      longitude: number(row.longitude),
      garage: number(row.has_garage),
      basement: number(row.has_basement),
      fireplace: number(row.has_fireplace),
      taxCents: tax === null ? null : Math.round(tax * 100),
      days: listed === null || contracted === null ? null : contracted - listed,
      saleDate: sold ? row.sale_date : null,
      year: sold ? Number(row.sale_date.slice(0, 4)) : null,
      month: sold ? Number(row.sale_date.slice(5, 7)) : null,
    });
  }
  return [...sales.values()];
}

export function validPrice({ price }) {
  return price !== null && price >= minPrice && price <= maxPrice;
}

const sum = values => values.reduce((total, value) => total + value, 0);
const numbers = (rows, field) => rows.map(row => row[field]).filter(value => value !== null);

export function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function groups(rows, key) {
  const grouped = new Map();
  for (const row of rows) {
    const name = row[key];
    if (!grouped.has(name)) grouped.set(name, []);
    grouped.get(name).push(row);
  }
  return new Map([...grouped].sort(([a], [b]) => a.localeCompare(b)));
}

function summarize(rows, field) {
  const values = numbers(rows, field);
  return { median: median(values), count: values.length };
}

function priceStats(rows) {
  const prices = numbers(rows, "price");
  const total = sum(prices);
  const midpoint = median(prices);
  return {
    mean: prices.length ? total / prices.length : null,
    median: midpoint,
    gap: midpoint ? (total - midpoint * prices.length) / (midpoint * prices.length) * 100 : null,
    count: prices.length,
  };
}

export function extreme(rows, key, direction = "max") {
  const measured = rows.filter(row => row[key] !== null);
  if (!measured.length) return [];
  const pick = direction === "min" ? Math.min : Math.max;
  const value = pick(...measured.map(row => row[key]));
  return measured.filter(row => row[key] === value);
}

function ranks(rows, field) {
  const sorted = rows.filter(row => row[field] !== null).sort((a, b) => b[field] - a[field]);
  let rank = 0;
  return new Map(sorted.map((row, index) => {
    if (!index || row[field] !== sorted[index - 1][field]) rank = index + 1;
    return [row.name, rank];
  }));
}

export function analyze(sales) {
  const cities = groups(sales, "city");
  const campuses = groups(sales, "campus");
  const valid = sales.filter(validPrice);
  const allDistances = numbers(sales, "distance");
  const binCount = allDistances.length ? Math.floor(Math.max(...allDistances)) + 1 : 0;
  const validCities = groups(valid, "city");
  const validCampuses = groups(valid, "campus");
  const cityRows = fn => [...cities].map(([name, rows]) => ({
    name, ...fn(validCities.get(name) ?? [], rows),
  }));
  const campusRows = fn => [...campuses.keys()].map(name => ({
    name, ...fn(validCampuses.get(name) ?? []),
  }));

  const q1 = cityRows(rows => summarize(rows, "price"));
  const q2 = cityRows((rows, all) => {
    const filtered = priceStats(rows);
    return { ...priceStats(all), filteredMean: filtered.mean, filteredGap: filtered.gap };
  });
  const extremes = Object.fromEntries(extreme(q2, "gap").map(({ name }) => [
    name, cities.get(name).filter(row => row.price !== null && !validPrice(row))
      .sort((a, b) => b.price - a.price || a.id.localeCompare(b.id)),
  ]));
  const rawRanks = ranks(q2, "mean");
  const validRanks = ranks(q2, "filteredMean");
  const q3 = q2.map(({ name, mean, filteredMean }) => {
    const rawRank = rawRanks.get(name) ?? null;
    const validRank = validRanks.get(name) ?? null;
    return {
      name, mean, filteredMean, rawRank, validRank,
      movement: rawRank === null || validRank === null ? null : rawRank - validRank,
    };
  });
  const q4 = campusRows(rows => {
    const prior = median(numbers(rows.filter(row => row.year === 2024), "price"));
    const later = median(numbers(rows.filter(row => row.year === 2025), "price"));
    return { prior, later, change: prior === null || later === null ? null : (later - prior) / prior * 100 };
  });
  const q5 = campusRows(rows => summarize(rows, "days"));
  const q6 = campusRows(rows => {
    const eligible = rows.filter(row => row.taxCents > 0 && row.taxCents < row.price * 10);
    const taxCents = sum(numbers(eligible, "taxCents"));
    const totalPrice = sum(numbers(eligible, "price"));
    return {
      totalTax: taxCents / 100,
      totalPrice,
      count: eligible.length,
      burden: totalPrice ? taxCents / totalPrice : null,
    };
  });

  return {
    q1, q2, extremes, q3, q4, q5, q6,
    cities: [...cities.keys()],
    campuses: [...campuses.keys()],
    bedrooms: [...new Set(numbers(sales, "beds"))].sort((a, b) => a - b),
    years: [...new Set(numbers(sales, "year"))].sort((a, b) => a - b),
    byBedrooms: beds => cityRows(rows => summarize(rows.filter(row => row.beds === beds), "price")),
    byPriceRange: (minimum, maximum) => cityRows(rows => summarize(
      rows.filter(row => row.price >= minimum && row.price <= maximum), "days",
    )),
    bySaleMonth(city, year) {
      const counts = Array(12).fill(0);
      for (const row of cities.get(city) ?? []) {
        if (row.year === year) counts[row.month - 1]++;
      }
      return counts;
    },
    byDistance(campus, budget, minimumBeds) {
      const eligible = (validCampuses.get(campus) ?? [])
        .filter(row => row.price <= budget && row.beds !== null && row.beds >= minimumBeds);
      const distances = numbers(eligible, "distance");
      const bins = Array(binCount).fill(0);
      for (const distance of distances) bins[Math.floor(distance)]++;
      return { median: median(distances), count: eligible.length, measured: distances.length, bins };
    },
  };
}
