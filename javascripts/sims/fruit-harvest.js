/*
 * Harvest timing: maturity indices and value by harvest start date. Equations in fruit-model.js.
 */
(function () {
  "use strict";
  const S = window.DKSim;

  S.onReady(function () {
    const root = S.mount("sim-fruit-harvest");
    if (!root || !window.DKFruitModel) return;
    const M = window.DKFruitModel;
    const DAYS = [-20, 20];

    const layout = S.el("div", { class: "sim-layout" });
    const main = S.el("div"), side = S.el("div");
    layout.append(main, side);
    root.append(layout);
    const stage = S.el("div", { class: "sim-stage" });
    const canvas = S.el("canvas", { role: "img", "aria-label": "Timeline of fruit maturity: fruit colour and size change by day, and the picking window is highlighted" });
    stage.append(canvas);
    main.append(stage);

    const pS = S.panel(side, "Species");
    const species = S.segmented(pS, { label: "Fruit", value: "cherry", options: [{ value: "cherry", label: "Cherry" }, { value: "pear", label: "Pear" }], onChange: () => { syncSpecies(); update(); } });
    const pH = S.panel(side, "Harvest plan");
    const t0 = S.slider(pH, { label: "Start picking (day)", min: -15, max: 15, step: 1, value: 0, format: (v) => (v > 0 ? "+" : "") + v.toFixed(0) + " d", hint: "Relative to the reference maturity date of this block.", onInput: update });
    const days = S.slider(pH, { label: "Days to pick the block", min: 2, max: 20, step: 1, value: 6, format: (v) => v.toFixed(0) + " days", hint: "Depends on crew size (cuadrilla) and yield.", onInput: update });
    const cherryBox = S.el("div"), pearBox = S.el("div");
    pH.append(cherryBox, pearBox);
    const rain = S.slider(cherryBox, { label: "Daily chance of rain", min: 0, max: 0.3, step: 0.01, value: 0.03, format: (v) => (v * 100).toFixed(0) + "%", hint: "Rain on ripe cherries causes cracking (partidura).", onInput: update });
    const months = S.slider(pearBox, { label: "Months in cold storage", min: 0, max: 8, step: 0.5, value: 4, format: (v) => v.toFixed(1) + " months", hint: "Long storage needs fruit picked firmer (less mature).", onInput: update });

    const reads = S.readouts(main, [
      { key: "size", label: "Mean size at picking" },
      { key: "i1", label: "Firmness at picking" },
      { key: "i2", label: "Second index" },
      { key: "cull", label: "Fruit lost or downgraded", sub: "immature, overripe, cracked or storage disorders" },
      { key: "val", label: "Relative value", sub: "1.00 = picking perfect fruit at the reference date" },
      { key: "best", label: "Best start day", sub: "for these conditions" }
    ]);
    const grid = S.el("div", { class: "sim-grid-2" });
    main.append(grid);
    const common = { height: 200, logX: false, xDomain: DAYS, xTicks: [-20, -10, 0, 10, 20], xLabel: "days from reference maturity", tipX: (v) => (v > 0 ? "+" : "") + v.toFixed(0) + " d" };
    const cF = new S.LineChart(grid, Object.assign({ title: "Firmness", yDomain: "auto" }, common));
    const c2 = new S.LineChart(grid, Object.assign({ title: "Second index", yDomain: "auto" }, common));
    const cS = new S.LineChart(grid, Object.assign({ title: "Soluble solids (°Brix)", yDomain: "auto", yFormat: (v) => v.toFixed(0) }, common));
    const cV = new S.LineChart(grid, Object.assign({ title: "Relative value by start day", yDomain: "auto", yZero: true, yFormat: (v) => v.toFixed(2) }, common));

    function syncSpecies() {
      const cherry = species.get() === "cherry";
      cherryBox.style.display = cherry ? "" : "none";
      pearBox.style.display = cherry ? "none" : "";
      days.set(cherry ? 6 : 12, true);
      cF.o.title = cherry ? "Firmness (g/mm, FirmTech-type)" : "Flesh firmness (lb, penetrometer)";
      cF.o.yFormat = (v) => v.toFixed(0);
      c2.o.title = cherry ? "Skin colour (CTIFL chart, 1–7)" : "Starch index (1 = full starch, 6 = none)";
      c2.o.yFormat = (v) => v.toFixed(1);
      [cF, c2].forEach((ch) => { const el = ch.wrap.querySelector(".sim-chart-title"); if (el) el.textContent = ch.o.title; });
    }

    function opts(t) { return { species: species.get(), t0: t, days: days.get(), rainProb: rain.get(), storageMonths: months.get(), basePrice: 1 }; }
    function update() {
      const sp = species.get(), cherry = sp === "cherry";
      const r = M.harvestValue(opts(t0.get()));
      const mid = M.maturity(sp, t0.get() + (days.get() - 1) / 2);
      reads.set("size", r.size.toFixed(1) + " mm");
      reads.set("i1", cherry ? r.firm.toFixed(0) + " g/mm" : r.firm.toFixed(1) + " lb");
      reads.set("i2", cherry ? "colour " + mid.color.toFixed(1) + " · " + mid.ssc.toFixed(1) + " °Brix" : "starch " + mid.starch.toFixed(1) + " · " + mid.ssc.toFixed(1) + " °Brix");
      reads.set("cull", S.fmt.pct(r.cull), r.cull > 0.2 ? "critical" : r.cull > 0.1 ? "warning" : "good");
      reads.set("val", r.value.toFixed(2));
      let best = [0, -1];
      for (let t = -15; t <= 15; t++) { const v = M.harvestValue(opts(t)).value; if (v > best[1]) best = [t, v]; }
      reads.set("best", (best[0] > 0 ? "+" : "") + best[0] + " d (value " + best[1].toFixed(2) + ")");

      const ts = []; for (let t = DAYS[0]; t <= DAYS[1]; t += 0.5) ts.push(t);
      const ser = (k) => ts.map((t) => [t, M.maturity(sp, t)[k]]);
      const band = [{ x0: t0.get(), x1: t0.get() + days.get() - 1, label: "picking" }];
      cF.set({ series: [{ name: "Firmness", color: "s1", points: ser("firm") }], bands: band,
        hlines: cherry ? [{ y: 220, label: "too soft for a 30+ day trip", color: "critical", dash: [2, 3] }] : [{ y: 14, label: "typical start for storage", dash: [4, 4] }] });
      c2.set({ series: [{ name: cherry ? "Colour" : "Starch", color: "s2", points: ser(cherry ? "color" : "starch") }], bands: band,
        hlines: cherry ? [{ y: 4.5, label: "minimum colour", dash: [4, 4] }] : [] });
      cS.set({ series: [{ name: "Soluble solids", color: "s3", points: ser("ssc") }], bands: band,
        hlines: cherry ? [{ y: 16, label: "typical minimum", dash: [4, 4] }] : [] });
      const vs = []; for (let t = -15; t <= 15; t++) vs.push([t, M.harvestValue(opts(t)).value]);
      cV.set({ series: [{ name: "Value", color: "s1", points: vs }], vlines: [{ x: t0.get(), label: "plan" }], markers: [{ x: best[0], y: best[1], color: "s2", label: "best" }] });
    }
    syncSpecies();
    update();

    // ---------- timeline drawing ----------
    let tt = 0;
    function fruitColour(sp, t) {
      const m = M.maturity(sp, t);
      if (sp === "cherry") {
        const k = (m.color - 1) / 6; // 0 pale .. 1 mahogany
        const from = [235, 170, 120], to = [90, 10, 20];
        return from.map((f, i) => Math.round(f + (to[i] - f) * k));
      }
      const k = (m.starch - 1) / 5; // green -> yellowish
      const from = [120, 170, 60], to = [215, 205, 90];
      return from.map((f, i) => Math.round(f + (to[i] - f) * k));
    }
    function draw(dt) {
      tt += dt;
      const c = S.colors();
      const w = stage.clientWidth, H = 150;
      const { ctx } = S.fitCanvas(canvas, H);
      ctx.clearRect(0, 0, w, H);
      ctx.fillStyle = c.sky; ctx.fillRect(0, 0, w, H);
      const sp = species.get();
      const x0 = 30, x1 = w - 20;
      const X = (t) => x0 + ((t - DAYS[0]) / (DAYS[1] - DAYS[0])) * (x1 - x0);
      // picking window
      ctx.fillStyle = S.isDark() ? "rgba(255,200,80,0.15)" : "rgba(255,180,0,0.18)";
      ctx.fillRect(X(t0.get()) - 6, 10, X(t0.get() + days.get() - 1) - X(t0.get()) + 12, H - 40);
      for (let t = DAYS[0]; t <= DAYS[1]; t += 2) {
        const m = M.maturity(sp, t);
        const col = fruitColour(sp, t);
        const r = sp === "cherry" ? 4 + (m.d - 22) * 0.9 : 5 + (m.d - 60) * 0.45;
        ctx.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
        ctx.beginPath();
        if (sp === "cherry") ctx.arc(X(t), 60, r, 0, Math.PI * 2); else ctx.ellipse(X(t), 60, r * 0.8, r * 1.15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = c.text2; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(X(t), 60 - r); ctx.lineTo(X(t) + 2, 60 - r - 8); ctx.stroke();
        // rain drops on cherries in the window
        if (sp === "cherry" && rain.get() > 0.1 && t >= t0.get() && t < t0.get() + days.get()) {
          ctx.fillStyle = c.s1; ctx.fillRect(X(t) - 2, 18 + ((tt * 40 + t * 7) % 20), 1.5, 5);
        }
      }
      ctx.fillStyle = c.text2; ctx.font = "11px system-ui, sans-serif"; ctx.textAlign = "center";
      for (let t = DAYS[0]; t <= DAYS[1]; t += 10) ctx.fillText((t > 0 ? "+" : "") + t + " d", X(t), H - 12);
      ctx.textAlign = "left"; ctx.fillStyle = c.text;
      ctx.fillText("picking window", X(t0.get()) - 4, 22);
    }
    S.animate(root, draw);
  });
})();
