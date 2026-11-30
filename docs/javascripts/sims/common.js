/*
 * Shared helpers for the Interactive Lab pages.
 * Plain JavaScript, no dependencies. Exposes window.DKSim.
 */
(function () {
  "use strict";
  const NS = (window.DKSim = window.DKSim || {});

  // ------------------------------------------------------------------
  // Lifecycle
  // ------------------------------------------------------------------
  NS.onReady = function (fn) {
    const run = () => {
      try { fn(); } catch (e) { console.error(e); }
    };
    if (window.document$ && typeof window.document$.subscribe === "function") {
      window.document$.subscribe(run);
    } else if (document.readyState !== "loading") {
      run();
    } else {
      document.addEventListener("DOMContentLoaded", run);
    }
  };

  /** Returns the mount element once (null if absent or already initialised). */
  NS.mount = function (id) {
    const el = document.getElementById(id);
    if (!el || el.dataset.ready) return null;
    el.dataset.ready = "1";
    el.classList.add("sim-root");
    return el;
  };

  // ------------------------------------------------------------------
  // Theme (validated palette: 3 categorical slots + status + chrome)
  // ------------------------------------------------------------------
  NS.isDark = () =>
    !!document.body && document.body.getAttribute("data-md-color-scheme") === "slate";

  const LIGHT = {
    text: "#191919", text2: "#666666", grid: "#e7e7e7", axis: "#c2c2c2",
    surface: "#ffffff", ring: "#ffffff",
    s1: "#257de0", s2: "#f47230", s3: "#00b894",
    good: "#0aac23", warning: "#fbb315", serious: "#f18a59", critical: "#dc3c3d",
    band: "rgba(102,102,102,0.10)",
    belt: "#4a4a4a", beltEdge: "#2c2c2c", steel: "#8a8f98", steelDark: "#5c6068",
    rock: ["#8d7b68", "#a08c74", "#7a6a58", "#b39e85", "#6e604f"],
    fines: "#b8a58c", ball: "#6f747c", slurry: "#9a8f80", sky: "#f4f1ea",
    ground: "#d9cfbf", water: "#c9b99f"
  };
  const DARK = {
    text: "#efefef", text2: "#9c9c9c", grid: "#303030", axis: "#474747",
    surface: "#1e2129", ring: "#1e2129",
    s1: "#338ced", s2: "#e76624", s3: "#00a888",
    good: "#0aac23", warning: "#fbb315", serious: "#f18a59", critical: "#dc3c3d",
    band: "rgba(156,156,156,0.12)",
    belt: "#2f2f2f", beltEdge: "#151515", steel: "#6d727b", steelDark: "#474b52",
    rock: ["#8d7b68", "#a08c74", "#7a6a58", "#b39e85", "#6e604f"],
    fines: "#8f7f69", ball: "#9aa0a8", slurry: "#7d7366", sky: "#23262e",
    ground: "#3a342c", water: "#5a5040"
  };
  NS.colors = () => (NS.isDark() ? DARK : LIGHT);

  NS.onThemeChange = function (fn) {
    if (!document.body) return;
    new MutationObserver(fn).observe(document.body, {
      attributes: true,
      attributeFilter: ["data-md-color-scheme"]
    });
  };

  // ------------------------------------------------------------------
  // Math helpers
  // ------------------------------------------------------------------
  NS.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  NS.lerp = (a, b, t) => a + (b - a) * t;

  /** Deterministic RNG (mulberry32). */
  NS.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /** Standard normal sample. */
  NS.gauss = function (rand) {
    const u = Math.max(rand(), 1e-12);
    const v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  /** Poisson sample (Knuth for small means, normal approximation otherwise). */
  NS.poisson = function (lambda, rand) {
    if (lambda <= 0) return 0;
    if (lambda > 40) return Math.max(0, Math.round(lambda + Math.sqrt(lambda) * NS.gauss(rand)));
    const L = Math.exp(-lambda);
    let k = 0, p = 1;
    do { k++; p *= rand(); } while (p > L);
    return k - 1;
  };

  NS.logspace = (a, b, n) =>
    Array.from({ length: n }, (_, i) => a * Math.pow(b / a, i / (n - 1)));

  // ------------------------------------------------------------------
  // Particle size distribution models (cumulative fraction passing)
  // ------------------------------------------------------------------
  NS.psd = {
    /** Rosin-Rammler: P(x) = 1 - exp(-(x/xc)^n) */
    rr: (x, xc, n) => (x <= 0 ? 0 : 1 - Math.exp(-Math.pow(x / xc, n))),
    rrInv: (p, xc, n) => xc * Math.pow(-Math.log(1 - p), 1 / n),
    /** Swebrec (Ouchterlony 2005): P(x) = 1 / (1 + f^b), f = ln(xmax/x)/ln(xmax/x50) */
    swebrec: (x, x50, xmax, b) => {
      if (x >= xmax) return 1;
      if (x <= 0) return 0;
      const f = Math.log(xmax / x) / Math.log(xmax / x50);
      return 1 / (1 + Math.pow(f, b));
    },
    /** Size at which cumulative passing reaches p (log interpolation). */
    percentile: (xs, Ps, p) => {
      if (Ps[0] >= p) return xs[0];
      for (let i = 1; i < xs.length; i++) {
        if (Ps[i] >= p) {
          const t = (p - Ps[i - 1]) / Math.max(Ps[i] - Ps[i - 1], 1e-12);
          return Math.exp(Math.log(xs[i - 1]) + t * (Math.log(xs[i]) - Math.log(xs[i - 1])));
        }
      }
      return xs[xs.length - 1];
    },
    /** Cumulative passing at size x (log interpolation). */
    at: (xs, Ps, x) => {
      if (x <= xs[0]) return Ps[0];
      for (let i = 1; i < xs.length; i++) {
        if (xs[i] >= x) {
          const t = (Math.log(x) - Math.log(xs[i - 1])) / (Math.log(xs[i]) - Math.log(xs[i - 1]));
          return Ps[i - 1] + t * (Ps[i] - Ps[i - 1]);
        }
      }
      return Ps[Ps.length - 1];
    }
  };

  // ------------------------------------------------------------------
  // Formatting
  // ------------------------------------------------------------------
  NS.fmt = {
    mm: (v) => (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + " mm",
    pct: (v) => (v * 100).toFixed(1) + "%",
    num: (v, d = 0) => v.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d })
  };

  // ------------------------------------------------------------------
  // DOM helpers (text always set with textContent)
  // ------------------------------------------------------------------
  function el(tag, attrs, children) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        if (k === "class") e.className = attrs[k];
        else if (k === "text") e.textContent = attrs[k];
        else e.setAttribute(k, attrs[k]);
      }
    }
    (children || []).forEach((c) => e.append(c));
    return e;
  }
  NS.el = el;

  NS.panel = function (parent, title) {
    const p = el("div", { class: "sim-panel" });
    if (title) p.append(el("div", { class: "sim-panel-title", text: title }));
    parent.append(p);
    return p;
  };

  /**
   * Slider control.
   * o: {label, min, max, step, value, unit, log, hint, format(v), onInput(v)}
   */
  NS.slider = function (parent, o) {
    const wrap = el("div", { class: "sim-ctl" });
    const head = el("div", { class: "sim-ctl-head" });
    const name = el("span", { class: "sim-ctl-name", text: o.label });
    const val = el("span", { class: "sim-ctl-val" });
    head.append(name, val);
    const steps = 1000;
    const input = el("input", {
      type: "range",
      min: o.log ? 0 : o.min,
      max: o.log ? steps : o.max,
      step: o.log ? 1 : o.step || (o.max - o.min) / 100,
      "aria-label": o.label
    });
    const toPos = (v) =>
      o.log ? Math.round((Math.log(v / o.min) / Math.log(o.max / o.min)) * steps) : v;
    const fromPos = (p) => (o.log ? o.min * Math.pow(o.max / o.min, p / steps) : +p);
    input.value = toPos(o.value);
    wrap.append(head, input);
    if (o.hint) wrap.append(el("div", { class: "sim-ctl-hint", text: o.hint }));
    parent.append(wrap);

    const get = () => fromPos(+input.value);
    const show = () => {
      const v = get();
      val.textContent = o.format ? o.format(v) : v.toFixed(2) + (o.unit ? " " + o.unit : "");
    };
    const api = {
      get,
      set(v, silent) {
        input.value = toPos(v);
        show();
        if (!silent && o.onInput) o.onInput(get());
      },
      input,
      setEnabled(on) {
        input.disabled = !on;
        wrap.classList.toggle("sim-disabled", !on);
      }
    };
    input.addEventListener("input", () => {
      show();
      if (o.onInput) o.onInput(get());
    });
    show();
    return api;
  };

  NS.toggle = function (parent, o) {
    const wrap = el("label", { class: "sim-toggle" });
    const input = el("input", { type: "checkbox" });
    input.checked = !!o.value;
    wrap.append(input, el("span", { text: o.label }));
    parent.append(wrap);
    input.addEventListener("change", () => o.onChange && o.onChange(input.checked));
    return { get: () => input.checked, set: (v) => (input.checked = v), input };
  };

  NS.button = function (parent, label, onClick, cls) {
    const b = el("button", { class: "sim-btn" + (cls ? " " + cls : ""), type: "button", text: label });
    b.addEventListener("click", onClick);
    parent.append(b);
    return b;
  };

  /** Segmented control. options: [{value,label}] */
  NS.segmented = function (parent, o) {
    const wrap = el("div", { class: "sim-seg", role: "radiogroup", "aria-label": o.label || "" });
    if (o.label) parent.append(el("div", { class: "sim-ctl-name sim-seg-label", text: o.label }));
    let value = o.value;
    const btns = o.options.map((opt) => {
      const b = el("button", { type: "button", role: "radio", text: opt.label });
      b.addEventListener("click", () => {
        value = opt.value;
        sync();
        o.onChange && o.onChange(value);
      });
      wrap.append(b);
      return { b, opt };
    });
    function sync() {
      btns.forEach(({ b, opt }) => {
        b.classList.toggle("on", opt.value === value);
        b.setAttribute("aria-checked", opt.value === value ? "true" : "false");
      });
    }
    sync();
    parent.append(wrap);
    return { get: () => value, set: (v) => { value = v; sync(); } };
  };

  /**
   * Stat tiles. defs: [{key, label, sub}] -> api.set(key, text, status?)
   * status: undefined | "good" | "warning" | "critical"
   */
  NS.readouts = function (parent, defs) {
    const wrap = el("div", { class: "sim-readouts" });
    const map = {};
    const icons = { good: "✓ ", warning: "▲ ", critical: "⚠ " };
    defs.forEach((d) => {
      const tile = el("div", { class: "sim-tile" });
      const v = el("div", { class: "sim-tile-val", text: "—" });
      const l = el("div", { class: "sim-tile-label", text: d.label });
      tile.append(v, l);
      if (d.sub) tile.append(el("div", { class: "sim-tile-sub", text: d.sub }));
      wrap.append(tile);
      map[d.key] = { tile, v };
    });
    parent.append(wrap);
    return {
      set(key, text, status) {
        const m = map[key];
        if (!m) return;
        m.v.textContent = (status ? icons[status] : "") + text;
        m.tile.dataset.status = status || "";
      }
    };
  };

  /** Simple data table. rows: array of arrays of strings. */
  NS.table = function (parent, headers, caption) {
    const det = el("details", { class: "sim-table" });
    det.append(el("summary", { text: caption || "Show values as a table" }));
    const t = el("table");
    const thead = el("thead");
    const trh = el("tr");
    headers.forEach((h) => trh.append(el("th", { text: h })));
    thead.append(trh);
    const tbody = el("tbody");
    t.append(thead, tbody);
    det.append(t);
    parent.append(det);
    return {
      setRows(rows) {
        tbody.textContent = "";
        rows.forEach((r) => {
          const tr = el("tr");
          r.forEach((c) => tr.append(el("td", { text: c })));
          tbody.append(tr);
        });
      }
    };
  };

  // ------------------------------------------------------------------
  // Canvas helpers
  // ------------------------------------------------------------------
  /** Sizes a canvas to its CSS width and the given height; returns ctx scaled to CSS px. */
  NS.fitCanvas = function (canvas, height) {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(200, canvas.parentElement.clientWidth);
    if (canvas._w !== w || canvas._h !== height || canvas._dpr !== dpr) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = height + "px";
      canvas._w = w; canvas._h = height; canvas._dpr = dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h: height };
  };

  /** Irregular rock polygon (unit radius) from a seed. */
  NS.rockShape = function (rand, vertices) {
    const n = vertices || 6 + Math.floor(rand() * 4);
    const pts = [];
    const rot = rand() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * Math.PI * 2;
      const r = 0.72 + rand() * 0.38;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return pts;
  };

  NS.drawRock = function (ctx, x, y, radius, shape, fill, stroke, lineWidth) {
    ctx.beginPath();
    shape.forEach(([px, py], i) => {
      const X = x + px * radius, Y = y + py * radius;
      if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    });
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth || 1; ctx.stroke(); }
  };

  // ------------------------------------------------------------------
  // Line chart with crosshair tooltip (log or linear X)
  // ------------------------------------------------------------------
  /**
   * o: {title, height, logX, xDomain:[a,b], yDomain:[a,b]|"auto", xTicks:[], yTicks:[],
   *     xLabel, yLabel, xFormat(v), yFormat(v), tipX(v)}
   * series: [{name, color (key of colors, e.g. "s1"), dash:[...], points:[[x,y],...]}]
   * bands:  [{x0, x1, label}]   vlines: [{x, label, dash}]   hlines: [{y, label, dash, color}]
   * markers:[{x, y, color, label}]
   */
  NS.LineChart = class {
    constructor(parent, o) {
      this.o = Object.assign({ height: 300, yDomain: [0, 1] }, o);
      this.wrap = el("div", { class: "sim-chart" });
      if (o.title) this.wrap.append(el("div", { class: "sim-chart-title", text: o.title }));
      this.legend = el("div", { class: "sim-legend" });
      const box = el("div", { class: "sim-chart-box" });
      this.canvas = el("canvas", { role: "img", "aria-label": o.title || "chart" });
      this.tip = el("div", { class: "sim-tip" });
      box.append(this.canvas, this.tip);
      this.wrap.append(this.legend, box);
      parent.append(this.wrap);
      this.series = []; this.bands = []; this.vlines = []; this.hlines = []; this.markers = [];
      this.hoverPx = null;
      this.canvas.addEventListener("pointermove", (e) => {
        const r = this.canvas.getBoundingClientRect();
        this.hoverPx = e.clientX - r.left;
        this.draw();
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.hoverPx = null;
        this.tip.style.display = "none";
        this.draw();
      });
      new ResizeObserver(() => this.draw()).observe(this.wrap);
      NS.onThemeChange(() => this.draw());
    }

    set(data) {
      Object.assign(this, data);
      this.renderLegend();
      this.draw();
    }

    renderLegend() {
      const c = NS.colors();
      this.legend.textContent = "";
      if (this.series.length < 2) return;
      this.series.forEach((s) => {
        const item = el("span", { class: "sim-legend-item" });
        const key = el("span", { class: "sim-legend-key" + (s.dash ? " dashed" : "") });
        key.style.borderTopColor = c[s.color] || s.color;
        item.append(key, document.createTextNode(s.name));
        this.legend.append(item);
      });
    }

    domainY() {
      const o = this.o;
      if (o.yDomain !== "auto") return o.yDomain;
      let lo = Infinity, hi = -Infinity;
      this.series.forEach((s) => s.points.forEach(([, y]) => { if (y < lo) lo = y; if (y > hi) hi = y; }));
      this.hlines.forEach((h) => { if (h.y < lo) lo = h.y; if (h.y > hi) hi = h.y; });
      if (!isFinite(lo)) return [0, 1];
      if (o.yMin !== undefined) lo = Math.min(lo, o.yMin);
      if (o.yMax !== undefined) hi = Math.max(hi, o.yMax);
      const pad = (hi - lo) * 0.12 || Math.abs(hi) * 0.1 || 1;
      return [o.yZero ? 0 : lo - pad, hi + pad];
    }

    niceTicks(lo, hi, count) {
      const span = hi - lo;
      const step0 = span / count;
      const mag = Math.pow(10, Math.floor(Math.log10(step0)));
      const norm = step0 / mag;
      const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
      const ticks = [];
      for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) ticks.push(+v.toFixed(10));
      return ticks;
    }

    draw() {
      if (!this.canvas.parentElement) return;
      const o = this.o, c = NS.colors();
      const { ctx, w, h } = NS.fitCanvas(this.canvas, o.height);
      ctx.clearRect(0, 0, w, h);
      const m = { l: 54, r: 18, t: 12, b: o.xLabel ? 44 : 28 };
      const pw = w - m.l - m.r, ph = h - m.t - m.b;
      const [x0, x1] = o.xDomain;
      const [y0, y1] = this.domainY();
      const sx = o.logX
        ? (x) => m.l + ((Math.log(x) - Math.log(x0)) / (Math.log(x1) - Math.log(x0))) * pw
        : (x) => m.l + ((x - x0) / (x1 - x0)) * pw;
      const inv = o.logX
        ? (px) => Math.exp(Math.log(x0) + ((px - m.l) / pw) * (Math.log(x1) - Math.log(x0)))
        : (px) => x0 + ((px - m.l) / pw) * (x1 - x0);
      const sy = (y) => m.t + (1 - (y - y0) / (y1 - y0)) * ph;
      this._sx = sx; this._sy = sy;

      ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";

      // bands
      this.bands.forEach((b) => {
        const a = sx(Math.max(b.x0, x0)), z = sx(Math.min(b.x1, x1));
        ctx.fillStyle = c.band;
        ctx.fillRect(a, m.t, z - a, ph);
        if (b.label) {
          ctx.fillStyle = c.text2;
          ctx.textAlign = "left";
          ctx.fillText(b.label, a + 6, m.t + 16);
        }
      });

      // grid + y ticks
      const yTicks = o.yTicks || this.niceTicks(y0, y1, 5);
      ctx.lineWidth = 1;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      yTicks.forEach((t) => {
        if (t < y0 || t > y1) return;
        const y = Math.round(sy(t)) + 0.5;
        ctx.strokeStyle = c.grid;
        ctx.beginPath(); ctx.moveTo(m.l, y); ctx.lineTo(m.l + pw, y); ctx.stroke();
        ctx.fillStyle = c.text2;
        ctx.fillText(o.yFormat ? o.yFormat(t) : String(t), m.l - 8, y);
      });
      // x ticks
      const xTicks = o.xTicks || this.niceTicks(x0, x1, 6);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      xTicks.forEach((t) => {
        if (t < x0 || t > x1) return;
        const x = Math.round(sx(t)) + 0.5;
        ctx.strokeStyle = c.grid;
        ctx.beginPath(); ctx.moveTo(x, m.t); ctx.lineTo(x, m.t + ph); ctx.stroke();
        ctx.fillStyle = c.text2;
        ctx.fillText(o.xFormat ? o.xFormat(t) : String(t), x, m.t + ph + 6);
      });
      // baseline
      ctx.strokeStyle = c.axis;
      ctx.beginPath(); ctx.moveTo(m.l, m.t + ph + 0.5); ctx.lineTo(m.l + pw, m.t + ph + 0.5); ctx.stroke();
      // axis titles
      ctx.fillStyle = c.text2;
      if (o.xLabel) { ctx.textAlign = "center"; ctx.fillText(o.xLabel, m.l + pw / 2, m.t + ph + 24); }
      if (o.yLabel) {
        ctx.save(); ctx.translate(12, m.t + ph / 2); ctx.rotate(-Math.PI / 2);
        ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(o.yLabel, 0, 0); ctx.restore();
      }

      // reference lines
      const drawV = (v) => {
        if (v.x < x0 || v.x > x1) return;
        const x = Math.round(sx(v.x)) + 0.5;
        ctx.strokeStyle = c[v.color] || v.color || c.text2;
        ctx.setLineDash(v.dash || [4, 4]);
        ctx.beginPath(); ctx.moveTo(x, m.t); ctx.lineTo(x, m.t + ph); ctx.stroke();
        ctx.setLineDash([]);
        if (v.label) {
          ctx.fillStyle = c.text2; ctx.textAlign = "left"; ctx.textBaseline = "bottom";
          ctx.fillText(v.label, x + 4, m.t + ph - 4);
        }
      };
      this.vlines.forEach(drawV);
      this.hlines.forEach((hl) => {
        if (hl.y < y0 || hl.y > y1) return;
        const y = Math.round(sy(hl.y)) + 0.5;
        ctx.strokeStyle = c[hl.color] || hl.color || c.text2;
        ctx.setLineDash(hl.dash || [4, 4]);
        ctx.beginPath(); ctx.moveTo(m.l, y); ctx.lineTo(m.l + pw, y); ctx.stroke();
        ctx.setLineDash([]);
        if (hl.label) {
          ctx.fillStyle = c.text2; ctx.textAlign = "left"; ctx.textBaseline = "bottom";
          ctx.fillText(hl.label, m.l + 6, y - 3);
        }
      });

      // series (clipped to plot)
      ctx.save();
      ctx.beginPath(); ctx.rect(m.l, m.t - 2, pw, ph + 4); ctx.clip();
      this.series.forEach((s) => {
        ctx.strokeStyle = c[s.color] || s.color;
        ctx.lineWidth = 2;
        ctx.lineJoin = "round";
        ctx.setLineDash(s.dash || []);
        ctx.beginPath();
        let started = false;
        s.points.forEach(([x, y]) => {
          if (x < x0 || x > x1 || !isFinite(y)) return;
          const X = sx(x), Y = sy(y);
          if (!started) { ctx.moveTo(X, Y); started = true; } else ctx.lineTo(X, Y);
        });
        ctx.stroke();
        ctx.setLineDash([]);
      });
      ctx.restore();

      // markers (2px surface ring)
      this.markers.forEach((mk) => {
        if (mk.x < x0 || mk.x > x1) return;
        const X = sx(mk.x), Y = sy(mk.y);
        ctx.beginPath(); ctx.arc(X, Y, 6, 0, Math.PI * 2); ctx.fillStyle = c.ring; ctx.fill();
        ctx.beginPath(); ctx.arc(X, Y, 4, 0, Math.PI * 2); ctx.fillStyle = c[mk.color] || mk.color; ctx.fill();
        if (mk.label) {
          ctx.fillStyle = c.text; ctx.textAlign = "right"; ctx.textBaseline = "middle";
          ctx.font = "600 12px system-ui, -apple-system, Segoe UI, sans-serif";
          ctx.fillText(mk.label, X - 10, Y);
          ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";
        }
      });

      // crosshair + tooltip
      if (this.hoverPx !== null && this.hoverPx >= m.l && this.hoverPx <= m.l + pw && this.series.length) {
        const xv = inv(this.hoverPx);
        const X = Math.round(this.hoverPx) + 0.5;
        ctx.strokeStyle = c.axis;
        ctx.beginPath(); ctx.moveTo(X, m.t); ctx.lineTo(X, m.t + ph); ctx.stroke();
        this.tip.textContent = "";
        this.tip.append(el("div", { class: "sim-tip-head", text: o.tipX ? o.tipX(xv) : xv.toFixed(1) }));
        this.series.forEach((s) => {
          const yv = interpAt(s.points, xv, o.logX);
          if (yv === null) return;
          ctx.beginPath(); ctx.arc(X, sy(yv), 5, 0, Math.PI * 2); ctx.fillStyle = c.ring; ctx.fill();
          ctx.beginPath(); ctx.arc(X, sy(yv), 3.5, 0, Math.PI * 2); ctx.fillStyle = c[s.color] || s.color; ctx.fill();
          const row = el("div", { class: "sim-tip-row" });
          const key = el("span", { class: "sim-legend-key" + (s.dash ? " dashed" : "") });
          key.style.borderTopColor = c[s.color] || s.color;
          row.append(
            el("strong", { text: o.yFormat ? o.yFormat(yv, true) : yv.toFixed(2) }),
            key,
            el("span", { text: s.name })
          );
          this.tip.append(row);
        });
        this.tip.style.display = "block";
        const tw = this.tip.offsetWidth;
        const left = this.hoverPx + 14 + tw > w ? this.hoverPx - tw - 14 : this.hoverPx + 14;
        this.tip.style.left = left + "px";
        this.tip.style.top = m.t + 4 + "px";
      }
    }
  };

  function interpAt(points, x, logX) {
    if (!points.length || x < points[0][0] || x > points[points.length - 1][0]) return null;
    for (let i = 1; i < points.length; i++) {
      if (points[i][0] >= x) {
        const [xa, ya] = points[i - 1], [xb, yb] = points[i];
        const t = logX
          ? (Math.log(x) - Math.log(xa)) / (Math.log(xb) - Math.log(xa) || 1)
          : (x - xa) / (xb - xa || 1);
        return ya + t * (yb - ya);
      }
    }
    return points[points.length - 1][1];
  }

  // ------------------------------------------------------------------
  // Bar chart (category X) with per-bar hover
  // ------------------------------------------------------------------
  /** o: {title, height, color, yFormat, categories:[label], yLabel} ; set(values) */
  NS.BarChart = class {
    constructor(parent, o) {
      this.o = Object.assign({ height: 200, color: "s1" }, o);
      this.wrap = el("div", { class: "sim-chart" });
      if (o.title) this.wrap.append(el("div", { class: "sim-chart-title", text: o.title }));
      const box = el("div", { class: "sim-chart-box" });
      this.canvas = el("canvas", { role: "img", "aria-label": o.title || "bar chart" });
      this.tip = el("div", { class: "sim-tip" });
      box.append(this.canvas, this.tip);
      this.wrap.append(box);
      parent.append(this.wrap);
      this.values = [];
      this.hover = -1;
      this.canvas.addEventListener("pointermove", (e) => {
        const r = this.canvas.getBoundingClientRect();
        const x = e.clientX - r.left;
        const idx = this._slots ? this._slots.findIndex(([a, b]) => x >= a && x < b) : -1;
        if (idx !== this.hover) { this.hover = idx; this.draw(); }
      });
      this.canvas.addEventListener("pointerleave", () => { this.hover = -1; this.tip.style.display = "none"; this.draw(); });
      new ResizeObserver(() => this.draw()).observe(this.wrap);
      NS.onThemeChange(() => this.draw());
    }
    set(values, categories) {
      this.values = values;
      if (categories) this.o.categories = categories;
      this.draw();
    }
    draw() {
      if (!this.canvas.parentElement) return;
      const o = this.o, c = NS.colors();
      const { ctx, w, h } = NS.fitCanvas(this.canvas, o.height);
      ctx.clearRect(0, 0, w, h);
      const m = { l: 44, r: 10, t: 10, b: 40 };
      const pw = w - m.l - m.r, ph = h - m.t - m.b;
      const maxV = Math.max(0.01, ...this.values);
      const top = Math.ceil(maxV * 10) / 10;
      const sy = (v) => m.t + (1 - v / top) * ph;
      ctx.font = "11px system-ui, -apple-system, Segoe UI, sans-serif";
      // grid
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      const div = Math.round(top * 10) <= 5 ? Math.round(top * 10) : Math.round(top * 5);
      for (let i = 0; i <= div; i++) {
        const v = (top * i) / div, y = Math.round(sy(v)) + 0.5;
        ctx.strokeStyle = c.grid; ctx.beginPath(); ctx.moveTo(m.l, y); ctx.lineTo(m.l + pw, y); ctx.stroke();
        ctx.fillStyle = c.text2; ctx.fillText((v * 100).toFixed(0) + "%", m.l - 6, y);
      }
      const n = this.values.length;
      const slot = pw / n;
      const bw = Math.max(4, slot - 2); // 2px surface gap between bars
      this._slots = [];
      this.values.forEach((v, i) => {
        const x = m.l + i * slot + (slot - bw) / 2;
        this._slots.push([m.l + i * slot, m.l + (i + 1) * slot]);
        const y = sy(v), base = sy(0);
        const r = Math.min(4, bw / 2, base - y);
        ctx.fillStyle = c[o.color] || o.color;
        ctx.globalAlpha = this.hover === -1 || this.hover === i ? 1 : 0.55;
        ctx.beginPath();
        ctx.moveTo(x, base);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.lineTo(x + bw - r, y);
        ctx.quadraticCurveTo(x + bw, y, x + bw, y + r);
        ctx.lineTo(x + bw, base);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        // x labels
        ctx.fillStyle = c.text2; ctx.textAlign = "center"; ctx.textBaseline = "top";
        const lab = (o.categories || [])[i] || "";
        if (slot > 46 || i % 2 === 0) ctx.fillText(lab, x + bw / 2, m.t + ph + 6);
      });
      ctx.strokeStyle = c.axis;
      ctx.beginPath(); ctx.moveTo(m.l, m.t + ph + 0.5); ctx.lineTo(m.l + pw, m.t + ph + 0.5); ctx.stroke();
      if (o.xLabel) { ctx.fillStyle = c.text2; ctx.textAlign = "center"; ctx.fillText(o.xLabel, m.l + pw / 2, m.t + ph + 22); }

      if (this.hover >= 0) {
        const i = this.hover;
        this.tip.textContent = "";
        this.tip.append(
          el("div", { class: "sim-tip-head", text: (o.tipLabel ? o.tipLabel(i) : (o.categories || [])[i]) || "" }),
          el("div", { class: "sim-tip-row" }, [el("strong", { text: (this.values[i] * 100).toFixed(1) + "%" }), el("span", { text: o.measure || "" })])
        );
        this.tip.style.display = "block";
        const cx = m.l + (i + 0.5) * slot;
        const tw = this.tip.offsetWidth;
        this.tip.style.left = Math.min(Math.max(0, cx - tw / 2), w - tw) + "px";
        this.tip.style.top = "4px";
      }
    }
  };

  // ------------------------------------------------------------------
  // Polyline path for animations
  // ------------------------------------------------------------------
  NS.Path = class {
    constructor(points) {
      this.pts = points;
      this.seg = [];
      this.len = 0;
      for (let i = 1; i < points.length; i++) {
        const d = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
        this.seg.push(d);
        this.len += d;
      }
    }
    at(s) {
      s = NS.clamp(s, 0, this.len);
      for (let i = 0; i < this.seg.length; i++) {
        if (s <= this.seg[i] || i === this.seg.length - 1) {
          const t = this.seg[i] ? s / this.seg[i] : 0;
          const a = this.pts[i], b = this.pts[i + 1];
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        }
        s -= this.seg[i];
      }
      return this.pts[this.pts.length - 1];
    }
  };

  /** Runs fn(dtSeconds) on animation frames while the element is on screen. */
  NS.animate = function (element, fn) {
    let last = null, visible = true, running = true;
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
    io.observe(element);
    function frame(t) {
      if (!element.isConnected) return;
      if (last === null) last = t;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (visible && running) fn(dt);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return {
      pause() { running = false; },
      play() { running = true; },
      get running() { return running; }
    };
  };
})();
