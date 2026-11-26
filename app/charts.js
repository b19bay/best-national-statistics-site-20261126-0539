// Hand-drawn canvas charts for NusaStat. No library, no network.
// Every chart is drawn from the numbers in data.js; labels are recomputed
// from the data at draw time, never typed twice.

const INK = "#1c2420";
const MUTED = "#5c665f";
const PINE = "#0f3d2e";
const AMBER = "#d98e00";
const GRID = "#ddd6c4";
const TEAL = "#2e7d6b";
const RUST = "#b4552d";

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * p;
}

function fmt(v) {
  if (Math.abs(v) >= 100) return String(Math.round(v));
  if (Number.isInteger(v)) return String(v);
  return v.toFixed(2).replace(/0$/, "");
}

// Line chart. series: { years, values, unit }. opts: { ymin, zeroLine }
export function drawLine(canvas, series, opts = {}) {
  const { ctx, w, h } = setupCanvas(canvas);
  const padL = 44;
  const padR = 14;
  const padT = 12;
  const padB = 26;
  const iw = w - padL - padR;
  const ih = h - padT - padB;
  const vals = series.values;
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  // Range padding so points never sit on the frame: 10% of the span on
  // each side. Zero is included only when the caller asks (a series that
  // crosses zero, like GDP growth) — forcing zero on a clustered index
  // series (HDI 71–75) would flatten its trend to a straight line.
  const span0 = hi - lo || 1;
  if (opts.zeroLine) {
    lo = Math.min(lo, 0);
    hi = hi + span0 * 0.1;
  } else {
    lo = lo - span0 * 0.1;
    hi = hi + span0 * 0.1;
  }
  const span = hi - lo || 1;
  const x = (i) => padL + (i / (vals.length - 1)) * iw;
  const y = (v) => padT + ih - ((v - lo) / span) * ih;

  ctx.font = "12px system-ui, sans-serif";
  ctx.strokeStyle = GRID;
  ctx.fillStyle = MUTED;
  ctx.lineWidth = 1;
  // Gridlines at even steps across the plotted range (never beyond it:
  // values above hi would plot off the canvas and lose their labels).
  const steps = 4;
  for (let s = 0; s <= steps; s++) {
    const v = lo + ((hi - lo) * s) / steps;
    const yy = y(v);
    ctx.beginPath();
    ctx.moveTo(padL, yy);
    ctx.lineTo(w - padR, yy);
    ctx.stroke();
    ctx.textAlign = "right";
    ctx.fillText(fmt(v), padL - 6, yy + 4);
  }
  // Zero line, heavier.
  if (lo < 0 && hi > 0) {
    ctx.strokeStyle = MUTED;
    ctx.beginPath();
    ctx.moveTo(padL, y(0));
    ctx.lineTo(w - padR, y(0));
    ctx.stroke();
    ctx.strokeStyle = GRID;
  }
  // Line + points.
  ctx.strokeStyle = PINE;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.beginPath();
  vals.forEach((v, i) => {
    if (i === 0) ctx.moveTo(x(i), y(v));
    else ctx.lineTo(x(i), y(v));
  });
  ctx.stroke();
  vals.forEach((v, i) => {
    ctx.beginPath();
    ctx.fillStyle = "#f7f3ea";
    ctx.arc(x(i), y(v), 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PINE;
    ctx.lineWidth = 2;
    ctx.stroke();
  });
  // Value labels above points — but below the point when the point sits
  // near the top edge, so no label is clipped. Each label gets a small
  // paper-coloured halo so the line never strikes through the text.
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  vals.forEach((v, i) => {
    const py = y(v);
    const ly = py - 9 < padT ? py + 18 : py - 9;
    const text = fmt(v);
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = "#fffdf6";
    ctx.fillRect(x(i) - tw / 2 - 3, ly - 11, tw + 6, 15);
    ctx.fillStyle = INK;
    ctx.fillText(text, x(i), ly);
  });
  ctx.fillStyle = MUTED;
  series.years.forEach((yr, i) => {
    ctx.fillText(String(yr), x(i), h - 8);
  });
}

// Grouped bar chart (two series, e.g. exports vs imports).
// series: { years, a: {label, values, color}, b: {...}, unit }
export function drawGroupedBars(canvas, series) {
  const { ctx, w, h } = setupCanvas(canvas);
  const padL = 44;
  const padR = 14;
  const padT = 12;
  const padB = 26;
  const iw = w - padL - padR;
  const ih = h - padT - padB;
  const all = [...series.a.values, ...series.b.values];
  const hi = niceMax(Math.max(...all));
  const x0 = (i) => padL + (i / series.years.length) * iw;
  const bw = iw / series.years.length;
  const y = (v) => padT + ih - (v / hi) * ih;

  ctx.font = "12px system-ui, sans-serif";
  ctx.strokeStyle = GRID;
  ctx.fillStyle = MUTED;
  ctx.lineWidth = 1;
  for (let s = 0; s <= 4; s++) {
    const v = (hi * s) / 4;
    const yy = y(v);
    ctx.beginPath();
    ctx.moveTo(padL, yy);
    ctx.lineTo(w - padR, yy);
    ctx.stroke();
    ctx.textAlign = "right";
    ctx.fillText(fmt(v), padL - 6, yy + 4);
  }
  series.years.forEach((yr, i) => {
    const gx = x0(i);
    const barW = Math.min(34, (bw - 16) / 2);
    const aH = ih - (y(series.a.values[i]) - padT);
    const bH = ih - (y(series.b.values[i]) - padT);
    ctx.fillStyle = series.a.color;
    ctx.fillRect(gx + (bw - 2 * barW - 4) / 2, y(series.a.values[i]), barW, aH);
    ctx.fillStyle = series.b.color;
    ctx.fillRect(
      gx + (bw - 2 * barW - 4) / 2 + barW + 4,
      y(series.b.values[i]),
      barW,
      bH,
    );
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.fillText(
      fmt(series.a.values[i]),
      gx + (bw - 2 * barW - 4) / 2 + barW / 2,
      y(series.a.values[i]) - 5,
    );
    ctx.fillText(
      fmt(series.b.values[i]),
      gx + (bw - 2 * barW - 4) / 2 + barW + 4 + barW / 2,
      y(series.b.values[i]) - 5,
    );
    ctx.fillStyle = MUTED;
    ctx.fillText(String(yr), gx + bw / 2, h - 8);
  });
  // Legend.
  ctx.textAlign = "left";
  ctx.fillStyle = series.a.color;
  ctx.fillRect(padL, 2, 10, 10);
  ctx.fillStyle = INK;
  ctx.fillText(series.a.label, padL + 14, 11);
  const lw = ctx.measureText(series.a.label).width;
  ctx.fillStyle = series.b.color;
  ctx.fillRect(padL + 20 + lw, 2, 10, 10);
  ctx.fillStyle = INK;
  ctx.fillText(series.b.label, padL + 34 + lw, 11);
}

// Horizontal bar chart for ranked categories: rows [{name, value}].
export function drawHBars(canvas, rows, opts = {}) {
  const { ctx, w, h } = setupCanvas(canvas);
  const padL = opts.labelWidth || 110;
  const padR = 56;
  const padT = 8;
  const padB = 8;
  const ih = h - padT - padB;
  const rowH = ih / rows.length;
  const hi = niceMax(Math.max(...rows.map((r) => r.value)));
  const x = (v) => padL + (v / hi) * (w - padL - padR);

  ctx.font = "12px system-ui, sans-serif";
  rows.forEach((r, i) => {
    const cy = padT + rowH * i + rowH / 2;
    const barH = Math.min(22, rowH - 10);
    ctx.fillStyle = i === 0 ? AMBER : TEAL;
    ctx.fillRect(padL, cy - barH / 2, x(r.value) - padL, barH);
    ctx.fillStyle = INK;
    ctx.textAlign = "right";
    ctx.fillText(r.name, padL - 8, cy + 4);
    ctx.textAlign = "left";
    ctx.fillText(fmt(r.value), x(r.value) + 6, cy + 4);
  });
}

// Small bar strip for a single series (home page mini charts).
export function drawMiniBars(canvas, values, color) {
  const { ctx, w, h } = setupCanvas(canvas);
  const hi = niceMax(Math.max(...values));
  const bw = w / values.length;
  values.forEach((v, i) => {
    const bh = (v / hi) * (h - 14);
    ctx.fillStyle = color;
    ctx.fillRect(i * bw + 3, h - bh - 4, bw - 6, bh);
  });
}

export const COLORS = { pine: PINE, amber: AMBER, teal: TEAL, rust: RUST };
