/*
 * Size curve explorer: Rosin-Rammler and Swebrec cumulative curves,
 * P80/P50/P20, fines and coarse fractions, and mass vs count per size class.
 */
(function () {
  "use strict";
  const S = window.DKSim;

  S.onReady(function () {
    const root = S.mount("sim-psd");
    if (!root) return;

    const XS = S.logspace(0.5, 1500, 240);
    const CLASS_EDGES = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
    const CLASS_LABELS = CLASS_EDGES.slice(0, -1).map((a, i) => a + "–" + CLASS_EDGES[i + 1]);

    const layout = S.el("div", { class: "sim-layout" });
    const main = S.el("div"), side = S.el("div");
    layout.append(main, side);
    root.append(layout);

    // ---------- controls ----------
    const pModel = S.panel(side, "Distribution model");
    const model = S.segmented(pModel, {
      label: "Model",
      value: "rr",
      options: [{ value: "rr", label: "Rosin-Rammler" }, { value: "sw", label: "Swebrec" }],
      onChange: () => { syncModel(); update(); }
    });
    const rrBox = S.el("div"), swBox = S.el("div");
    pModel.append(rrBox, swBox);
    const xc = S.slider(rrBox, {
      label: "Characteristic size xc", min: 5, max: 500, log: true, value: 70,
      format: (v) => v.toFixed(0) + " mm", hint: "Size where 63.2% passes. Moves the whole curve left/right.", onInput: update
    });
    const n = S.slider(rrBox, {
      label: "Uniformity n", min: 0.4, max: 2.5, step: 0.05, value: 0.9,
      format: (v) => v.toFixed(2), hint: "High n → narrow, uniform material. Low n → many fines AND many boulders.", onInput: update
    });
    const x50 = S.slider(swBox, {
      label: "Median size x50", min: 5, max: 400, log: true, value: 45,
      format: (v) => v.toFixed(0) + " mm", onInput: update
    });
    const xmax = S.slider(swBox, {
      label: "Maximum size xmax", min: 60, max: 1500, log: true, value: 450,
      format: (v) => v.toFixed(0) + " mm", hint: "No fragment is larger than this (e.g. set by the crusher gap).", onInput: update
    });
    const b = S.slider(swBox, {
      label: "Shape b", min: 0.8, max: 5, step: 0.05, value: 2.2,
      format: (v) => v.toFixed(2), hint: "Controls the fines tail. Swebrec fits blasted and crushed rock better than Rosin-Rammler.", onInput: update
    });

    const pThr = S.panel(side, "Thresholds");
    const fines = S.slider(pThr, { label: "Fines below", min: 2, max: 80, log: true, value: 25, format: (v) => v.toFixed(0) + " mm", onInput: update });
    const coarse = S.slider(pThr, { label: "Coarse above", min: 40, max: 400, log: true, value: 100, format: (v) => v.toFixed(0) + " mm", onInput: update });

    const pCmp = S.panel(side, "Compare");
    S.button(pCmp, "Pin this curve", () => { pinned = curve().slice(); pinnedLabel = describe(); update(); });
    S.button(pCmp, "Clear", () => { pinned = null; update(); });
    pCmp.append(S.el("div", { class: "sim-note", text: "Tip: pin a curve, then change n and move xc until P80 is the same. Same P80, very different fines." }));

    function syncModel() {
      const rr = model.get() === "rr";
      rrBox.style.display = rr ? "" : "none";
      swBox.style.display = rr ? "none" : "";
    }
    syncModel();

    // ---------- outputs ----------
    const reads = S.readouts(main, [
      { key: "p80", label: "P80" }, { key: "p50", label: "P50" }, { key: "p20", label: "P20" },
      { key: "fines", label: "% fines" }, { key: "coarse", label: "% coarse" }
    ]);
    const chart = new S.LineChart(main, {
      title: "Cumulative % passing (by mass)",
      height: 320, logX: true, xDomain: [1, 1000], yDomain: [0, 1],
      xTicks: [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000], yTicks: [0, 0.2, 0.4, 0.6, 0.8, 1],
      xLabel: "Particle size (mm, log scale)", yLabel: "% passing",
      xFormat: (v) => String(v), yFormat: (v, tip) => (v * 100).toFixed(tip ? 1 : 0) + "%",
      tipX: (v) => S.fmt.mm(v)
    });
    const bars = S.el("div", { class: "sim-grid-2" });
    main.append(bars);
    const massChart = new S.BarChart(bars, { title: "Share of MASS per size class", height: 200, color: "s1", categories: CLASS_LABELS, xLabel: "size class (mm)", measure: "of the mass", tipLabel: (i) => CLASS_LABELS[i] + " mm" });
    const countChart = new S.BarChart(bars, { title: "Share of PARTICLE COUNT per size class", height: 200, color: "s3", categories: CLASS_LABELS, xLabel: "size class (mm)", measure: "of the particles", tipLabel: (i) => CLASS_LABELS[i] + " mm" });
    main.append(S.el("div", { class: "sim-note", text: "Count assumes the same shape and density in every class (mass ∝ size³). Particles under 1 mm are not counted." }));
    const table = S.table(main, ["Curve", "P20", "P50", "P80", "% fines", "% coarse"]);

    let pinned = null, pinnedLabel = "";

    function P(x) {
      return model.get() === "rr" ? S.psd.rr(x, xc.get(), n.get()) : S.psd.swebrec(x, x50.get(), xmax.get(), b.get());
    }
    function curve() { return XS.map((x) => [x, P(x)]); }
    function describe() {
      return model.get() === "rr"
        ? "Pinned RR (xc " + xc.get().toFixed(0) + ", n " + n.get().toFixed(2) + ")"
        : "Pinned Swebrec (x50 " + x50.get().toFixed(0) + ", xmax " + xmax.get().toFixed(0) + ", b " + b.get().toFixed(2) + ")";
    }
    function stats(pts) {
      const xs = pts.map((p) => p[0]), ps = pts.map((p) => p[1]);
      return {
        p20: S.psd.percentile(xs, ps, 0.2), p50: S.psd.percentile(xs, ps, 0.5), p80: S.psd.percentile(xs, ps, 0.8),
        fines: S.psd.at(xs, ps, fines.get()), coarse: 1 - S.psd.at(xs, ps, coarse.get())
      };
    }

    function update() {
      const pts = curve();
      const st = stats(pts);
      reads.set("p80", S.fmt.mm(st.p80));
      reads.set("p50", S.fmt.mm(st.p50));
      reads.set("p20", S.fmt.mm(st.p20));
      reads.set("fines", S.fmt.pct(st.fines));
      reads.set("coarse", S.fmt.pct(st.coarse));

      const series = [{ name: "Current curve", color: "s1", points: pts }];
      if (pinned) series.push({ name: pinnedLabel, color: "s2", dash: [6, 4], points: pinned });
      chart.set({
        series,
        bands: [{ x0: 1, x1: fines.get(), label: "fines" }],
        vlines: [{ x: coarse.get(), label: "coarse →" }],
        hlines: [{ y: 0.8, dash: [2, 4] }],
        markers: [
          { x: st.p80, y: 0.8, color: "s1", label: "P80 " + S.fmt.mm(st.p80) },
          { x: st.p50, y: 0.5, color: "s1", label: "P50 " + S.fmt.mm(st.p50) }
        ]
      });

      const mass = [], count = [];
      for (let i = 0; i < CLASS_EDGES.length - 1; i++) {
        const a = CLASS_EDGES[i], z = CLASS_EDGES[i + 1];
        const m = Math.max(0, P(z) - P(a));
        mass.push(m);
        count.push(m / Math.pow(Math.sqrt(a * z), 3));
      }
      const mt = mass.reduce((s, v) => s + v, 0) || 1, ct = count.reduce((s, v) => s + v, 0) || 1;
      massChart.set(mass.map((v) => v / mt));
      countChart.set(count.map((v) => v / ct));

      const rows = [["Current", st]];
      if (pinned) rows.push(["Pinned", stats(pinned)]);
      table.setRows(rows.map(([name, s]) => [name, S.fmt.mm(s.p20), S.fmt.mm(s.p50), S.fmt.mm(s.p80), S.fmt.pct(s.fines), S.fmt.pct(s.coarse)]));
    }
    update();
  });
})();
