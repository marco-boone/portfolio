// Monte Carlo "fan" for the v4 hero: a live price line streams in from the left; from "now",
// random-walk paths (dS = σ dW) fan out to the right, the ±1σ/±2σ envelopes (σ√t) are drawn
// dashed, and paths that finish fall into a histogram that converges to the normal curve.
// Plain canvas 2D, no deps; pre-warmed so the first paint is already full.

type P = { x: number; y: number; y0: number };

const C = {
  bg: "#0b0b0a",
  grid: "rgba(236,235,228,0.05)",
  ink: "rgba(236,235,228,0.85)",
  dim: "rgba(236,235,228,0.35)",
  up: "60,245,138",
  dn: "255,59,31",
  amber: "#ffb627",
};

function gauss() {
  let u = 0, v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function mountFan(canvas: HTMLCanvasElement, onStats?: (s: { paths: number; price: number; sigma: number }) => void) {
  const ctx = canvas.getContext("2d")!;
  const acc = document.createElement("canvas"); // trail accumulation layer
  const actx = acc.getContext("2d")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let W = 0, H = 0, dpr = 1, x0 = 0, xEnd = 0, histW = 0, sp = 0, sTot = 0, t = 0, paths = 0;
  const V = 2.2; // px per frame
  const BINS = 56;
  let bins = new Float32Array(BINS);
  let hist: number[] = []; // y of the live price, one per 2px
  let ps: P[] = [];
  let y = 0;

  const N = () => (W < 600 ? 46 : 96);
  const price = (py: number) => Math.round((21400 - (py - H / 2) * 0.75) * 4) / 4;

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(280, r.width);
    H = Math.max(220, r.height);
    for (const c of [canvas, acc]) {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
    }
    actx.fillStyle = C.bg;
    actx.fillRect(0, 0, acc.width, acc.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    actx.setTransform(dpr, 0, 0, dpr, 0, 0);
    x0 = Math.round(W * (W < 600 ? 0.3 : 0.36));
    histW = Math.round(W * (W < 600 ? 0.16 : 0.13));
    xEnd = W - histW - 8;
    const steps = (xEnd - x0) / V;
    sTot = H * 0.16; // 1σ at the horizon, px
    sp = sTot / Math.sqrt(steps);
    y = H / 2;
    hist = Array.from({ length: Math.ceil(x0 / 2) + 1 }, () => H / 2);
    bins = new Float32Array(BINS);
    ps = Array.from({ length: N() }, () => spawn(true));
    for (let i = 0; i < hist.length; i++) stepPrice();
    // seed the histogram with draws from the same N(0, σ²) the walks converge to, then pre-warm trails
    for (let i = 0; i < 1600; i++) {
      const b = Math.floor((gauss() / 3 + 1) * 0.5 * BINS);
      if (b >= 0 && b < BINS) bins[b] += 1;
    }
    paths = 1600;
    for (let i = 0; i < 60; i++) step();
  }

  function spawn(scatter = false): P {
    if (!scatter) return { x: x0, y, y0: y };
    const x = x0 + Math.random() * (xEnd - x0);
    const k = (x - x0) / V;
    return { x, y: y + sp * Math.sqrt(k) * gauss(), y0: y };
  }

  function stepPrice() {
    t++;
    const c = H / 2 + H * 0.14 * Math.sin(t * 0.0042) + H * 0.05 * Math.sin(t * 0.017 + 1.3);
    y += (c - y) * 0.02 + gauss() * H * 0.006;
    y = Math.min(H * 0.86, Math.max(H * 0.14, y));
    hist.push(y);
    if (hist.length > Math.ceil(x0 / 2) + 1) hist.shift();
  }

  function step() {
    // fade trails
    actx.globalCompositeOperation = "source-over";
    actx.fillStyle = "rgba(11,11,10,0.085)";
    actx.fillRect(0, 0, W, H);
    actx.globalCompositeOperation = "lighter"; // overlapping paths glow
    actx.lineWidth = 1.1;
    const up = new Path2D(), dn = new Path2D();
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      const nx = p.x + V, ny = p.y + sp * gauss();
      const path = ny <= p.y0 ? up : dn;
      path.moveTo(p.x, p.y);
      path.lineTo(nx, ny);
      p.x = nx;
      p.y = ny;
      if (p.x >= xEnd) {
        const b = Math.floor(((p.y - p.y0) / (3 * sTot) + 1) * 0.5 * BINS);
        if (b >= 0 && b < BINS) bins[b] += 1;
        paths++;
        ps[i] = spawn();
      }
    }
    actx.strokeStyle = `rgba(${C.up},0.34)`;
    actx.stroke(up);
    actx.strokeStyle = `rgba(${C.dn},0.34)`;
    actx.stroke(dn);
    actx.globalCompositeOperation = "source-over";
    for (let i = 0; i < BINS; i++) bins[i] *= 0.9993;
    if (t % 2 === 0) stepPrice();
    else t++;
  }

  function draw() {
    ctx.drawImage(acc, 0, 0, W, H);
    // grid
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = 0; gx < W; gx += 40) { ctx.moveTo(gx + 0.5, 0); ctx.lineTo(gx + 0.5, H); }
    for (let gy = 0; gy < H; gy += 40) { ctx.moveTo(0, gy + 0.5); ctx.lineTo(W, gy + 0.5); }
    ctx.stroke();

    // envelopes ±1σ, ±2σ around the current price
    ctx.setLineDash([3, 5]);
    for (const k of [1, 2]) {
      ctx.strokeStyle = k === 1 ? "rgba(255,182,39,0.75)" : "rgba(255,182,39,0.35)";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        for (let x = x0; x <= xEnd; x += 6) {
          const yy = y + s * k * sp * Math.sqrt((x - x0) / V);
          x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);

    // price history
    const g = ctx.createLinearGradient(0, 0, x0, 0);
    g.addColorStop(0, "rgba(236,235,228,0)");
    g.addColorStop(1, C.ink);
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const off = x0 - (hist.length - 1) * 2;
    hist.forEach((hy, i) => (i ? ctx.lineTo(off + i * 2, hy) : ctx.moveTo(off + i * 2, hy)));
    ctx.stroke();

    // now line + tag
    ctx.strokeStyle = C.dim;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.moveTo(x0 + 0.5, 0);
    ctx.lineTo(x0 + 0.5, H);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(x0, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "500 11px 'IBM Plex Mono', monospace";
    const label = price(y).toLocaleString("en-US", { minimumFractionDigits: 2 });
    const tw = ctx.measureText(label).width + 10;
    ctx.fillStyle = C.ink;
    ctx.fillRect(x0 - tw - 8, y - 9, tw, 18);
    ctx.fillStyle = C.bg;
    ctx.fillText(label, x0 - tw - 3, y + 4);
    ctx.fillStyle = C.dim;
    ctx.fillText("NOW", x0 + 6, 16);
    ctx.fillText("+1 SESSION", xEnd - 70, 16);

    // histogram + normal curve, centred on the current price
    const hx = W - histW;
    ctx.fillStyle = "rgba(236,235,228,0.04)";
    ctx.fillRect(hx, 0, histW, H);
    const sm = bins.map((v, i) => 0.25 * (bins[i - 1] ?? v) + 0.5 * v + 0.25 * (bins[i + 1] ?? v));
    let max = 0;
    for (const b of sm) max = Math.max(max, b);
    const bh = (6 * sTot) / BINS;
    if (max > 0) {
      for (let i = 0; i < BINS; i++) {
        const by = y - 3 * sTot + i * bh;
        const len = (sm[i] / max) * (histW - 10);
        ctx.fillStyle = i < BINS / 2 ? `rgba(${C.up},0.55)` : `rgba(${C.dn},0.55)`;
        ctx.fillRect(hx + 2, by, len, Math.max(1, bh - 1));
      }
    }
    ctx.strokeStyle = C.amber;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const z = -3 + (6 * i) / 60;
      const yy = y + z * sTot;
      const xx = hx + 2 + Math.exp((-z * z) / 2) * (histW - 10);
      i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
    }
    ctx.stroke();
  }

  let raf = 0, visible = true, last = 0;
  function loop(ts: number) {
    raf = requestAnimationFrame(loop);
    if (ts - last < 15) return; // cap ~60fps on high-refresh screens
    last = ts;
    step();
    draw();
    if (onStats && t % 20 === 0) onStats({ paths, price: price(y), sigma: sTot });
  }
  const start = () => { if (!raf && visible && !document.hidden && !reduce) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  resize();
  draw();
  onStats?.({ paths, price: price(y), sigma: sTot });
  new ResizeObserver(() => { resize(); draw(); }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(canvas);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  start();
}
