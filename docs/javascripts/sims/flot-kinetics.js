/*
 * Batch flotation test, kinetics and the grade-recovery curve. Equations in flotation-model.js.
 * Also: the two-product formula calculator (mount "sim-two-product").
 */
(function () {
  "use strict";
  const S = window.DKSim;

  // ======================= kinetics / grade-recovery =======================
  S.onReady(function () {
    const root = S.mount("sim-flot-kinetics");
    if (!root || !window.DKFlotModel) return;
    const M = window.DKFlotModel;
    const LAB_T = [0.5, 1, 2, 4, 8, 15];
    const TS = S.logspace(0.05, 30, 90);

    const layout = S.el("div", { class: "sim-layout" });
    const main = S.el("div"), side = S.el("div");
    layout.append(main, side);
    root.append(layout);

    // ---------- controls ----------
    const pOre = S.panel(side, "Ore");
    const head = S.slider(pOre, { label: "Head grade", min: 0.2, max: 1.5, step: 0.05, value: 0.6, format: (v) => v.toFixed(2) + "% Cu", onInput: update });
    const pyr = S.slider(pOre, { label: "Pyrite in feed", min: 0, max: 12, step: 0.5, value: 4, format: (v) => v.toFixed(1) + "%", onInput: update });
    const grain = S.slider(pOre, { label: "Chalcopyrite grain size", min: 30, max: 300, log: true, value: 150, format: (v) => v.toFixed(0) + " µm", hint: "Ore texture. Fine-grained ore needs a finer grind to free the copper mineral.", onInput: update });

    const pProc = S.panel(side, "Grind and chemistry");
    const p80 = S.slider(pProc, { label: "Grind size P80", min: 60, max: 350, step: 5, value: 180, format: (v) => v.toFixed(0) + " µm", hint: "Finer grind = better liberation, but more energy and more slimes.", onInput: update });
    const coll = S.slider(pProc, { label: "Collector dose", min: 0, max: 50, step: 1, value: 20, format: (v) => v.toFixed(0) + " g/t", onInput: update });
    const ph = S.slider(pProc, { label: "pH (lime)", min: 7, max: 12, step: 0.1, value: 10, format: (v) => v.toFixed(1), onInput: update });

    const pTest = S.panel(side, "Test");
    const tcut = S.slider(pTest, { label: "Flotation time", min: 0.5, max: 30, log: true, value: 8, format: (v) => v.toFixed(1) + " min", hint: "Where you stop collecting froth. Moves the point along the curve.", onInput: update });
    S.button(pTest, "Pin this curve", () => { pinned = lastCurve; update(); });
    S.button(pTest, "Clear", () => { pinned = null; update(); });

    // ---------- outputs ----------
    const reads = S.readouts(main, [
      { key: "rec", label: "Cu recovery at this time" },
      { key: "grade", label: "Cumulative concentrate grade" },
      { key: "pull", label: "Mass pull" },
      { key: "py", label: "Pyrite recovery" },
      { key: "rinf", label: "Fitted R∞ (max recovery)", sub: "first-order model fitted to the lab points" },
      { key: "k", label: "Fitted rate constant k", sub: "how fast copper floats" }
    ]);
    const grid = S.el("div", { class: "sim-grid-2" });
    main.append(grid);
    const cRec = new S.LineChart(grid, {
      title: "Cumulative recovery vs time", height: 250, logX: false, xDomain: [0, 30], xTicks: [0, 5, 10, 15, 20, 25, 30],
      xLabel: "flotation time (min)", yDomain: [0, 1], yTicks: [0, 0.25, 0.5, 0.75, 1],
      yFormat: (v) => (v * 100).toFixed(0) + "%", tipX: (v) => v.toFixed(1) + " min"
    });
    const cGR = new S.LineChart(grid, {
      title: "Grade-recovery curve", height: 250, logX: false, xDomain: [0.3, 1], xTicks: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
      xLabel: "Cu recovery", xFormat: (v) => (v * 100).toFixed(0) + "%", yDomain: "auto", yZero: true,
      yFormat: (v, t) => (v * 100).toFixed(t ? 1 : 0) + "% Cu", tipX: (v) => "recovery " + (v * 100).toFixed(0) + "%"
    });
    const table = S.table(main, ["Time (min)", "Cu recovery", "Grade (% Cu)", "Mass pull", "Pyrite recovery", "Gangue recovery"], "Show the lab test as a table");

    let pinned = null, lastCurve = null;

    function fitFirstOrder(pts) {
      // grid search on R_inf and log k: minimise squared error
      let best = { sse: Infinity, rinf: 0, k: 0 };
      for (let ri = 0; ri <= 100; ri++) {
        const rinf = 0.4 + 0.6 * (ri / 100);
        for (let ki = 0; ki <= 120; ki++) {
          const k = 0.02 * Math.pow(500, ki / 120);
          let sse = 0;
          pts.forEach(([t, r]) => { const e = rinf * (1 - Math.exp(-k * t)) - r; sse += e * e; });
          if (sse < best.sse) best = { sse, rinf, k };
        }
      }
      return best;
    }

    function update() {
      const p = Object.assign({}, M.DEFAULTS, {
        head: head.get(), pyrite: pyr.get(), grain: grain.get(), p80: p80.get(), collector: coll.get(), pH: ph.get()
      });
      const curve = M.batch(p, TS);
      const lab = M.batch(p, LAB_T);
      const now = M.batch(p, [tcut.get()])[0];
      const fit = fitFirstOrder(lab.map((r) => [r.t, r.cuRec]));
      lastCurve = { gr: curve.map((r) => [r.cuRec, r.grade]), rec: curve.map((r) => [r.t, r.cuRec]) };

      reads.set("rec", S.fmt.pct(now.cuRec));
      reads.set("grade", (now.grade * 100).toFixed(1) + "% Cu");
      reads.set("pull", S.fmt.pct(now.massPull));
      reads.set("py", S.fmt.pct(now.pyRec), now.pyRec > 0.5 ? "warning" : undefined);
      reads.set("rinf", S.fmt.pct(fit.rinf));
      reads.set("k", fit.k.toFixed(2) + " /min");

      const recSeries = [
        { name: "Copper", color: "s2", points: curve.map((r) => [r.t, r.cuRec]) },
        { name: "Pyrite", color: "s1", points: curve.map((r) => [r.t, r.pyRec]) },
        { name: "Gangue", color: "s3", points: curve.map((r) => [r.t, r.ggRec]) },
        { name: "First-order fit (Cu)", color: "text2", dash: [5, 4], points: TS.map((t) => [t, fit.rinf * (1 - Math.exp(-fit.k * t))]) }
      ];
      if (pinned) recSeries.push({ name: "Pinned (Cu)", color: "s2", dash: [2, 3], points: pinned.rec });
      cRec.set({
        series: recSeries,
        markers: lab.map((r) => ({ x: r.t, y: r.cuRec, color: "s2" })),
        vlines: [{ x: tcut.get(), label: tcut.get().toFixed(1) + " min" }]
      });

      const grSeries = [{ name: "This ore", color: "s2", points: lastCurve.gr.filter(([x]) => x >= 0.3).sort((a, b) => a[0] - b[0]) }];
      if (pinned) grSeries.push({ name: "Pinned", color: "s1", dash: [5, 4], points: pinned.gr.filter(([x]) => x >= 0.3).sort((a, b) => a[0] - b[0]) });
      cGR.set({
        series: grSeries,
        markers: now.cuRec >= 0.3 ? [{ x: now.cuRec, y: now.grade, color: "s2", label: tcut.get().toFixed(1) + " min" }] : []
      });

      table.setRows(lab.map((r) => [String(r.t), S.fmt.pct(r.cuRec), (r.grade * 100).toFixed(1), S.fmt.pct(r.massPull), S.fmt.pct(r.pyRec), S.fmt.pct(r.ggRec)]));
    }
    update();
  });

  // ======================= two-product formula =======================
  S.onReady(function () {
    const root = S.mount("sim-two-product");
    if (!root) return;
    const layout = S.el("div", { class: "sim-layout" });
    const main = S.el("div"), side = S.el("div");
    layout.append(main, side);
    root.append(layout);

    const pA = S.panel(side, "Assays (% Cu)");
    const f = S.slider(pA, { label: "Feed f", min: 0.2, max: 1.5, step: 0.01, value: 0.6, format: (v) => v.toFixed(2) + "%", onInput: update });
    const c = S.slider(pA, { label: "Concentrate c", min: 15, max: 40, step: 0.1, value: 28, format: (v) => v.toFixed(1) + "%", onInput: update });
    const t = S.slider(pA, { label: "Tailings t", min: 0.02, max: 0.4, step: 0.005, value: 0.08, format: (v) => v.toFixed(3) + "%", onInput: update });
    const err = S.slider(pA, { label: "Assay error on tailings", min: 0, max: 30, step: 1, value: 10, format: (v) => "±" + v.toFixed(0) + "%", hint: "Relative error of the tailings analysis (sampling + lab).", onInput: update });

    const reads = S.readouts(main, [
      { key: "R", label: "Copper recovery R", sub: "R = c (f − t) / [ f (c − t) ]" },
      { key: "CF", label: "Mass pull C/F", sub: "C/F = (f − t) / (c − t)" },
      { key: "band", label: "Recovery if tailings assay is off", sub: "same f and c, tailings ± error" },
      { key: "cu", label: "Cu lost per 100,000 t ore", sub: "tonnes of copper in tailings" }
    ]);
    const chart = new S.LineChart(main, {
      title: "Recovery as a function of the tailings assay", height: 220, logX: false, xDomain: [0.02, 0.4],
      xTicks: [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4], xLabel: "tailings assay (% Cu)", xFormat: (v) => v.toFixed(2),
      yDomain: "auto", yFormat: (v) => (v * 100).toFixed(0) + "%", tipX: (v) => "t = " + v.toFixed(3) + "% Cu"
    });

    function rec(F, C, T) { return C > T && F > T ? (C * (F - T)) / (F * (C - T)) : NaN; }
    function update() {
      const F = f.get(), C = c.get(), T = Math.min(t.get(), F * 0.98), e = err.get() / 100;
      const R = rec(F, C, T);
      const cf = (F - T) / (C - T);
      reads.set("R", S.fmt.pct(R), R > 0.85 ? "good" : R < 0.7 ? "critical" : "warning");
      reads.set("CF", S.fmt.pct(cf));
      const lo = rec(F, C, T * (1 + e)), hi = rec(F, C, T * (1 - e));
      reads.set("band", S.fmt.pct(lo) + " – " + S.fmt.pct(hi));
      reads.set("cu", S.fmt.num(100000 * (1 - cf) * T / 100, 0) + " t");
      const xs = Array.from({ length: 80 }, (_, i) => 0.02 + (i / 79) * 0.38).filter((x) => x < F);
      chart.set({
        series: [{ name: "Recovery", color: "s1", points: xs.map((x) => [x, rec(F, C, x)]) }],
        markers: [{ x: T, y: R, color: "s1" }],
        bands: e > 0 ? [{ x0: T * (1 - e), x1: T * (1 + e), label: "assay error" }] : []
      });
    }
    update();
  });
})();
