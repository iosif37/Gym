// Minimal dependency-free line chart renderer for <canvas>.

function niceStep(range, targetTicks = 5) {
  if (range === 0) return 1;
  const rough = range / targetTicks;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const norm = rough / mag;
  let step;
  if (norm < 1.5) step = 1;
  else if (norm < 3) step = 2;
  else if (norm < 7) step = 5;
  else step = 10;
  return step * mag;
}

/**
 * Draw a multi-series line chart.
 * @param {HTMLCanvasElement} canvas
 * @param {{label:string, color:string, points:{x:number,y:number}[]}[]} series
 * @param {{formatX?:(v:number)=>string, formatY?:(v:number)=>string, emptyText?:string}} [opts]
 */
export function drawLineChart(canvas, series, opts = {}) {
  const dpr = window.devicePixelRatio || 1;
  const cssWidth = canvas.clientWidth || 320;
  const cssHeight = canvas.clientHeight || 200;
  canvas.width = cssWidth * dpr;
  canvas.height = cssHeight * dpr;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssWidth, cssHeight);

  const styles = getComputedStyle(document.documentElement);
  const gridColor = styles.getPropertyValue("--chart-grid").trim() || "#33415580";
  const textColor = styles.getPropertyValue("--text-dim").trim() || "#94a3b8";

  const allPoints = series.flatMap((s) => s.points);
  if (allPoints.length === 0) {
    ctx.fillStyle = textColor;
    ctx.font = "14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(opts.emptyText || "No data yet", cssWidth / 2, cssHeight / 2);
    return;
  }

  const padding = { top: 16, right: 12, bottom: 26, left: 44 };
  const plotW = cssWidth - padding.left - padding.right;
  const plotH = cssHeight - padding.top - padding.bottom;

  const xs = allPoints.map((p) => p.x);
  const ys = allPoints.map((p) => p.y);
  let minX = Math.min(...xs), maxX = Math.max(...xs);
  let minY = Math.min(0, Math.min(...ys));
  let maxY = Math.max(...ys);
  if (minX === maxX) { minX -= 1; maxX += 1; }
  if (minY === maxY) { maxY = minY + 1; }
  const yPad = (maxY - minY) * 0.1;
  maxY += yPad;

  const xScale = (x) => padding.left + ((x - minX) / (maxX - minX)) * plotW;
  const yScale = (y) => padding.top + plotH - ((y - minY) / (maxY - minY)) * plotH;

  // Gridlines + y labels
  const step = niceStep(maxY - minY);
  ctx.strokeStyle = gridColor;
  ctx.fillStyle = textColor;
  ctx.font = "11px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let v = Math.ceil(minY / step) * step; v <= maxY; v += step) {
    const y = yScale(v);
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(cssWidth - padding.right, y);
    ctx.lineWidth = 1;
    ctx.stroke();
    const label = opts.formatY ? opts.formatY(v) : String(Math.round(v));
    ctx.fillText(label, padding.left - 6, y);
  }

  // X labels (first + last point date)
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  const firstLabel = opts.formatX ? opts.formatX(minX) : "";
  const lastLabel = opts.formatX ? opts.formatX(maxX) : "";
  ctx.fillText(firstLabel, padding.left, cssHeight - padding.bottom + 8);
  ctx.textAlign = "right";
  ctx.fillText(lastLabel, cssWidth - padding.right, cssHeight - padding.bottom + 8);

  // Series lines + points
  for (const s of series) {
    if (s.points.length === 0) continue;
    const sorted = [...s.points].sort((a, b) => a.x - b.x);
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    sorted.forEach((p, i) => {
      const x = xScale(p.x), y = yScale(p.y);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.fillStyle = s.color;
    for (const p of sorted) {
      ctx.beginPath();
      ctx.arc(xScale(p.x), yScale(p.y), 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
