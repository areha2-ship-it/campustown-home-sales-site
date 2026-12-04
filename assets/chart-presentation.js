import { chartInk, chartSurface, themedColor } from "./theme.js";

export const chartColors = {
  navy: "#142c42",
  teal: "#087b73",
  muted: "#7895a7",
  negative: "#a14046",
  neutral: "#a7b7c2",
};

const compactNumber = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
export const axisTitle = text => ({ display: true, text });

export function compactDollar(value) {
  const magnitude = Math.abs(value);
  const unit = magnitude >= 1_000_000 ? [1_000_000, "M"] : magnitude >= 1_000 ? [1_000, "k"] : [1, ""];
  return `${value < 0 ? "−" : ""}$${compactNumber.format(magnitude / unit[0])}${unit[1]}`;
}

function wrapWords(text, fits) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && !fits(next)) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function wrapChartLabel(label, width) {
  const limit = width < 420 ? 17 : width < 650 ? 23 : 29;
  return wrapWords(label, line => line.length <= limit);
}

export function rankGutter(chart) {
  return Math.min(172, Math.round(chart.width * 0.35));
}

export function rankEndpoints(rows) {
  const columns = ["rawRank", "validRank"].map(key => {
    const ranked = new Map();
    for (const row of rows) {
      const rank = row[key];
      if (rank === null) continue;
      if (!ranked.has(rank)) ranked.set(rank, []);
      ranked.get(rank).push(row);
    }
    return ranked;
  });
  const slots = Math.max(1, ...columns.flatMap(column => [...column.values()].map(entries => entries.length)));

  return {
    rowHeight: 42 * slots,
    plugin: {
      id: "rank-endpoints",
      afterDatasetsDraw(chart) {
        const { ctx, chartArea, scales } = chart;
        const size = chart.width < 420 ? 10 : 12;
        const lineHeight = size + 2;
        const gutter = rankGutter(chart);
        ctx.save();
        ctx.textBaseline = "middle";
        columns.forEach((column, index) => {
          const x = index === 0 ? chartArea.left - 7 : chartArea.right + 7;
          ctx.textAlign = index === 0 ? "right" : "left";
          for (const [rank, entries] of column) {
            const lines = entries.flatMap((entry, i) => {
              const moved = entry.movement !== null && entry.movement !== 0;
              const font = `${moved ? 700 : 500} ${size}px Inter, sans-serif`;
              const label = `${i === 0 ? `${rank}. ` : ""}${entry.name}`;
              const color = moved
                ? themedColor(entry.movement < 0 ? chartColors.negative : chartColors.teal) : chartInk();
              ctx.font = font;
              return wrapWords(label, line => ctx.measureText(line).width <= gutter - 13)
                .map(line => ({ text: line, font, color }));
            });
            const y = scales.y.getPixelForValue(rank) - (lines.length - 1) * lineHeight / 2;
            lines.forEach(({ text, font, color }, i) => {
              ctx.font = font;
              ctx.fillStyle = color;
              ctx.fillText(text, x, y + i * lineHeight);
            });
          }
        });
        ctx.restore();
      },
    },
  };
}

export function medianReference(median, binCount, label) {
  return {
    id: "median-reference",
    afterDatasetsDraw(chart) {
      if (median === null || !binCount) return;
      const { ctx, chartArea: { left, right, top, bottom, width } } = chart;
      // The category scale gives each one-mile bin the same width. Interpolate
      // between its edges so fractional medians do not snap to a bin center.
      const x = left + width * median / binCount;
      ctx.save();
      ctx.strokeStyle = chartInk();
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
      ctx.font = "700 11px Inter, sans-serif";
      ctx.textBaseline = "middle";
      const labelWidth = ctx.measureText(label).width + 12;
      const labelLeft = Math.max(left, Math.min(x + 5, right - labelWidth));
      ctx.fillStyle = chartSurface();
      ctx.fillRect(labelLeft, top + 4, labelWidth, 20);
      ctx.fillStyle = chartInk();
      ctx.fillText(label, labelLeft + 6, top + 14);
      ctx.restore();
    },
  };
}

export function horizontalRowStates(format) {
  return {
    id: "horizontal-row-states",
    afterDatasetsDraw(chart) {
      const { ctx, scales, chartArea } = chart;
      const values = chart.data.datasets[0].data;
      const zero = scales.x.getPixelForValue(0);
      ctx.save();
      ctx.font = "500 11px Inter, sans-serif";
      ctx.textBaseline = "middle";
      values.forEach((value, index) => {
        if (value !== null && value !== 0) return;
        const y = scales.y.getPixelForValue(index);
        let x = Math.max(chartArea.left, zero) + 6;
        if (value === 0) {
          ctx.fillStyle = chartInk();
          ctx.beginPath();
          ctx.arc(zero, y, 3.5, 0, Math.PI * 2);
          ctx.fill();
          x += 3;
        }
        ctx.fillStyle = chartInk();
        ctx.fillText(value === null ? "No data" : format(value), x, y);
      });
      ctx.restore();
    },
  };
}
