/*
 * Salmon growth and cage density simulator. Equations in salmon-model.js.
 */
(function () {
  "use strict";
  const S = window.DKSim;

  S.onReady(function () {
    const root = S.mount("sim-salmon-growth");
    if (!root || !window.DKSalmonModel) return;
    const M = window.DKSalmonModel;
    const rand = Math.random;
    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const layout = S.el("div", { class: "sim-layout" });
    const main = S.el("div"), side = S.el("div");
    layout.append(main, side);
    root.append(layout);
    const stage = S.el("div", { class: "sim-stage" });
    const canvas = S.el("canvas", { role: "img", "aria-label": "Animated salmon cage: fish grow and their number falls over the sea cycle; the net deforms with the current" });
    stage.append(canvas);
    main.append(stage);
    main.append(S.el("div", { class: "sim-note", text: "Each fish drawn represents about 1,500 real fish. Fish size grows with the cube root of weight, as length does." }));

    // ---------- controls ----------
    const pStock = S.panel(side, "Stocking (siembra)");
    const n0 = S.slider(pStock, { label: "Smolts stocked", min: 10000, max: 150000, step: 1000, value: 60000, format: (v) => S.fmt.num(v), onInput: update });
    const w0 = S.slider(pStock, { label: "Smolt weight", min: 80, max: 500, step: 10, value: 150, format: (v) => v.toFixed(0) + " g", onInput: update });
    const month = S.slider(pStock, { label: "Stocking month", min: 1, max: 12, step: 1, value: 10, format: (v) => MONTHS[Math.round(v) - 1], onInput: update });
    const harvest = S.slider(pStock, { label: "Harvest weight", min: 2500, max: 6500, step: 100, value: 5000, format: (v) => (v / 1000).toFixed(1) + " kg", hint: "Atlantic ~4.5–5.5 kg; coho ~2.5–3.5 kg.", onInput: update });

    const pEnv = S.panel(side, "Sea and fish");
    const tMean = S.slider(pEnv, { label: "Mean water temperature", min: 6, max: 15, step: 0.1, value: 11.5, format: (v) => v.toFixed(1) + " °C", hint: "Los Lagos ~10–13 °C; Magallanes colder.", onInput: update });
    const tAmp = S.slider(pEnv, { label: "Seasonal swing (±)", min: 0, max: 4, step: 0.1, value: 2.5, format: (v) => "±" + v.toFixed(1) + " °C", onInput: update });
    const tgc = S.slider(pEnv, { label: "Growth coefficient TGC", min: 2, max: 3.6, step: 0.05, value: 2.8, format: (v) => v.toFixed(2), hint: "Genetics, feed, health and welfare all show up here.", onInput: update });
    const mort = S.slider(pEnv, { label: "Monthly mortality", min: 0.2, max: 4, step: 0.1, value: 1.2, format: (v) => v.toFixed(1) + "%", onInput: update });
    const fcr = S.slider(pEnv, { label: "Feed conversion (biological FCR)", min: 1, max: 1.6, step: 0.01, value: 1.25, format: (v) => v.toFixed(2), onInput: update });
    const bloomT = S.toggle(pEnv, { label: "Algal bloom in month 7 (kills 30%)", value: false, onChange: update });

    const pCage = S.panel(side, "Cage (jaula)");
    const shape = S.segmented(pCage, { label: "Shape", value: "square", options: [{ value: "square", label: "Square (steel)" }, { value: "circle", label: "Circular (HDPE)" }], onChange: update });
    const size = S.slider(pCage, { label: "Side / diameter", min: 20, max: 50, step: 1, value: 30, format: (v) => v.toFixed(0) + " m", onInput: update });
    const depth = S.slider(pCage, { label: "Net depth", min: 10, max: 35, step: 1, value: 20, format: (v) => v.toFixed(0) + " m", onInput: update });
    const current = S.slider(pCage, { label: "Typical current", min: 0, max: 0.6, step: 0.01, value: 0.15, format: (v) => v.toFixed(2) + " m/s", hint: "Strong current pushes the net and shrinks its volume.", onInput: update });
    const limit = S.slider(pCage, { label: "Density limit", min: 6, max: 25, step: 0.5, value: 17, format: (v) => v.toFixed(1) + " kg/m³", hint: "Chile: 17 kg/m³ for Atlantic salmon, 12 for coho and trout (verify current rules).", onInput: update });
    S.button(pCage, "Max smolts for this limit", () => {
      const p = params(); const n = M.maxSmolts(Object.assign({}, p, { eventDay: null }), limit.get());
      n0.set(Math.floor(n / 1000) * 1000);
    });

    const pPlay = S.panel(side, "Animation");
    const playBtn = S.button(pPlay, "Pause", () => { if (anim.running) { anim.pause(); playBtn.textContent = "Play"; } else { anim.play(); playBtn.textContent = "Pause"; } }, "primary");
    const speed = S.slider(pPlay, { label: "Speed", min: 5, max: 90, step: 5, value: 30, format: (v) => v.toFixed(0) + " days / s" });

    // ---------- outputs ----------
    const reads = S.readouts(main, [
      { key: "days", label: "Time to harvest", sub: "days at sea" },
      { key: "bio", label: "Harvest biomass", sub: "tonnes in this cage" },
      { key: "dens", label: "Peak density", sub: "vs the limit" },
      { key: "surv", label: "Survival", sub: "fish harvested / stocked" },
      { key: "feed", label: "Feed used", sub: "tonnes" },
      { key: "efcr", label: "Economic FCR", sub: "feed / biomass gained" }
    ]);
    const grid = S.el("div", { class: "sim-grid-2" });
    main.append(grid);
    const common = { height: 200, logX: false, xLabel: "months at sea", tipX: (v) => "month " + v.toFixed(1) };
    const cW = new S.LineChart(grid, Object.assign({ title: "Mean weight (kg)", yDomain: "auto", yZero: true, yFormat: (v, t) => v.toFixed(1) + (t ? " kg" : "") }, common));
    const cD = new S.LineChart(grid, Object.assign({ title: "Density in the net (kg/m³)", yDomain: "auto", yZero: true, yFormat: (v, t) => v.toFixed(t ? 1 : 0) + (t ? " kg/m³" : "") }, common));
    const cN = new S.LineChart(grid, Object.assign({ title: "Fish alive (thousands)", yDomain: "auto", yZero: true, yFormat: (v, t) => v.toFixed(0) + (t ? " k" : "") }, common));
    const cT = new S.LineChart(grid, Object.assign({ title: "Water temperature (°C)", yDomain: "auto", yFormat: (v, t) => v.toFixed(t ? 1 : 0) + (t ? " °C" : "") }, common));
    const table = S.table(main, ["Month", "Temp (°C)", "Weight (kg)", "Fish (k)", "Biomass (t)", "Density (kg/m³)", "Feed so far (t)"], "Show the cycle month by month");

    // ---------- model ----------
    let res = null;
    function params() {
      return {
        n0: n0.get(), w0: w0.get(), tgc: tgc.get(), tMean: tMean.get(), tAmp: tAmp.get(),
        startDay: Math.round((month.get() - 1) * 30.4 + 15), mort: mort.get(), fcr: fcr.get(), harvest: harvest.get(),
        size: size.get(), depth: depth.get(), shape: shape.get(), current: current.get(), maxDays: 900,
        eventDay: bloomT.get() ? 200 : null, eventLoss: 30
      };
    }
    function update() {
      const p = params();
      res = M.cycle(p);
      const f = res.final;
      const lim = limit.get();
      reads.set("days", res.harvestDay !== null ? res.harvestDay + " d (" + (res.harvestDay / 30.4).toFixed(1) + " months)" : "not reached in 900 d", res.harvestDay === null ? "critical" : undefined);
      reads.set("bio", S.fmt.num(f.b, 0) + " t");
      reads.set("dens", res.maxDens.toFixed(1) + " / " + lim.toFixed(1) + " kg/m³", res.maxDens > lim ? "critical" : res.maxDens > lim * 0.9 ? "warning" : "good");
      reads.set("surv", S.fmt.pct(res.survival), res.survival < 0.75 ? "warning" : undefined);
      reads.set("feed", S.fmt.num(f.cumFeed, 0) + " t");
      reads.set("efcr", res.econFcr.toFixed(2));
      const pts = (fn) => res.days.filter((_, i) => i % 3 === 0 || i === res.days.length - 1).map((d) => [d.d / 30.4, fn(d)]);
      const xMax = Math.max(6, Math.ceil(res.days.length / 30.4));
      const xt = []; for (let m = 0; m <= xMax; m += xMax > 18 ? 3 : 2) xt.push(m);
      [cW, cD, cN, cT].forEach((c) => { c.o.xDomain = [0, xMax]; c.o.xTicks = xt; });
      cW.set({ series: [{ name: "Weight", color: "s1", points: pts((d) => d.w / 1000) }], hlines: [{ y: harvest.get() / 1000, label: "harvest target" }] });
      cD.set({ series: [{ name: "Density", color: "s1", points: pts((d) => d.dens) }], hlines: [{ y: lim, label: "limit", color: "critical", dash: [2, 3] }] });
      cN.set({ series: [{ name: "Fish", color: "s1", points: pts((d) => d.n / 1000) }] });
      cT.set({ series: [{ name: "Temperature", color: "s1", points: pts((d) => d.T) }] });
      const rows = [];
      for (let i = 0; i < res.days.length; i += 30) {
        const d = res.days[i];
        rows.push([String(Math.round(d.d / 30.4)), d.T.toFixed(1), (d.w / 1000).toFixed(2), (d.n / 1000).toFixed(1), d.b.toFixed(0), d.dens.toFixed(1), d.cumFeed.toFixed(0)]);
      }
      table.setRows(rows);
    }
    update();

    // ---------- animation ----------
    let tDay = 0;
    const school = Array.from({ length: 110 }, () => ({ x: rand(), y: rand(), v: 0.04 + rand() * 0.05, dir: rand() < 0.5 ? 1 : -1, ph: rand() * 6, alive: rand() }));
    function fish(ctx, x, y, len, dir, color) {
      ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(0, 0, len / 2, len / 6.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-len / 2 + 1, 0); ctx.lineTo(-len / 2 - len / 4, -len / 6); ctx.lineTo(-len / 2 - len / 4, len / 6); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    function draw(dt) {
      if (!res) return;
      const c = S.colors();
      const w = stage.clientWidth, H = 300;
      const { ctx } = S.fitCanvas(canvas, H);
      tDay = (tDay + dt * speed.get()) % Math.max(1, res.days.length);
      const d = res.days[Math.floor(tDay)];
      ctx.clearRect(0, 0, w, H);
      // water, tinted slightly by temperature
      const warm = S.clamp((d.T - 6) / 10, 0, 1);
      ctx.fillStyle = S.isDark() ? `rgb(${20 + warm * 20}, ${40 + warm * 10}, ${60 - warm * 10})` : `rgb(${200 + warm * 30}, ${222 + warm * 5}, ${235 - warm * 20})`;
      ctx.fillRect(0, 40, w, H - 40);
      ctx.fillStyle = c.sky; ctx.fillRect(0, 0, w, 40);
      // cage geometry (deformed by current)
      const cx = w * 0.42, cw = Math.min(w * 0.55, 360), top = 48;
      const dpx = 30 + (depth.get() / 35) * 200;
      const shift = current.get() * 260 * 0.6, lift = (1 - M.netVolumeFactor(current.get())) * dpx * 0.9;
      const x0 = cx - cw / 2, x1 = cx + cw / 2;
      const bottom = top + dpx - lift;
      ctx.fillStyle = c.steel; ctx.fillRect(x0 - 8, top - 8, cw + 16, 6); // collar
      ctx.fillStyle = c.steelDark; ctx.fillRect(x0 - 8, top - 20, 4, 14); ctx.fillRect(x1 + 4, top - 20, 4, 14); // handrail posts
      ctx.strokeStyle = S.isDark() ? "rgba(220,220,220,0.5)" : "rgba(60,60,60,0.45)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x0, top); ctx.quadraticCurveTo(x0 + shift * 0.4, (top + bottom) / 2, x0 + shift, bottom);
      ctx.lineTo(x1 + shift * 0.6, bottom); ctx.quadraticCurveTo(x1 + shift * 0.3, (top + bottom) / 2, x1, top); ctx.stroke();
      // net mesh hint
      ctx.setLineDash([2, 4]);
      for (let i = 1; i < 6; i++) { const y = top + ((bottom - top) * i) / 6; ctx.beginPath(); ctx.moveTo(x0 + shift * (i / 6) * 0.9, y); ctx.lineTo(x1 + shift * (i / 6) * 0.5, y); ctx.stroke(); }
      ctx.setLineDash([]);
      // current arrows
      ctx.strokeStyle = c.text2; ctx.fillStyle = c.text2; ctx.lineWidth = 1.5;
      const nA = Math.round(current.get() * 10);
      for (let i = 0; i < nA; i++) {
        const y = 80 + i * 22, xx = 14 + ((tDay * 3 + i * 17) % 40);
        ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx + 26, y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xx + 26, y); ctx.lineTo(xx + 20, y - 4); ctx.lineTo(xx + 20, y + 4); ctx.closePath(); ctx.fill();
      }
      // fish
      const alive = d.n / n0.get();
      const nDraw = Math.round(Math.min(110, n0.get() / 1500) * alive);
      const len = 8 + Math.cbrt(d.w / 1000) * 12;
      const dens = d.dens, lim = limit.get();
      const col = dens > lim ? c.critical : c.s2;
      school.slice(0, nDraw).forEach((f) => {
        f.x += f.v * dt * f.dir * 0.6; if (f.x > 1) { f.x = 1; f.dir = -1; } if (f.x < 0) { f.x = 0; f.dir = 1; }
        const y = top + 12 + f.y * (bottom - top - 24) + Math.sin(tDay * 0.3 + f.ph) * 3;
        const xx = x0 + 14 + f.x * (cw - 28) + shift * ((y - top) / (bottom - top)) * 0.7;
        fish(ctx, xx, y, len, f.dir, col);
      });
      // labels
      ctx.fillStyle = c.text; ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "left";
      const lx = Math.min(w - 170, x1 + shift + 24);
      const mIdx = Math.floor((((params().startDay + d.d) % 365) / 365) * 12);
      ctx.fillText("Day " + d.d + " · " + MONTHS[mIdx], lx, 70);
      ctx.font = "12px system-ui, sans-serif"; ctx.fillStyle = c.text2;
      [["Mean weight", (d.w / 1000).toFixed(2) + " kg"], ["Fish alive", S.fmt.num(d.n)], ["Biomass", d.b.toFixed(0) + " t"],
       ["Density", d.dens.toFixed(1) + " kg/m³" + (dens > lim ? " ⚠" : "")], ["Water", d.T.toFixed(1) + " °C"]].forEach(([k, v], i) => {
        ctx.fillText(k + ": " + v, lx, 92 + i * 18);
      });
      ctx.fillText("net volume " + S.fmt.num(res.V, 0) + " m³", x0, Math.min(H - 6, bottom + 18));
    }
    const anim = S.animate(root, draw);
    S.onThemeChange(() => draw(0));
  });
})();
