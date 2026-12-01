/*
 * Counting fruit with a camera: occlusion, detection errors and calibration with manual counts.
 * Equations in fruit-model.js.
 */
(function () {
  "use strict";
  const S = window.DKSim;

  S.onReady(function () {
    const root = S.mount("sim-fruit-count");
    if (!root || !window.DKFruitModel) return;
    const M = window.DKFruitModel;
    const N_TREES = 200, FRUIT_G = 10;

    const layout = S.el("div", { class: "sim-layout" });
    const main = S.el("div"), side = S.el("div");
    layout.append(main, side);
    root.append(layout);
    const stage = S.el("div", { class: "sim-stage" });
    const canvas = S.el("canvas", { role: "img", "aria-label": "A tree seen by the camera: detected fruit are circled, hidden fruit are drawn faintly" });
    stage.append(canvas);
    main.append(stage);

    const pO = S.panel(side, "The real orchard block (200 trees)");
    const mean = S.slider(pO, { label: "Mean fruits per tree", min: 200, max: 2000, step: 50, value: 900, format: (v) => S.fmt.num(v), onInput: regen });
    const cv = S.slider(pO, { label: "Tree-to-tree variation (CV)", min: 0.05, max: 0.6, step: 0.01, value: 0.3, format: (v) => (v * 100).toFixed(0) + "%", onInput: regen });
    const density = S.slider(pO, { label: "Canopy density", min: 0, max: 1, step: 0.05, value: 0.4, format: (v) => (v * 100).toFixed(0) + "%", hint: "Leaves and branches hiding fruit.", onInput: update });

    const pC = S.panel(side, "Camera");
    const sides = S.segmented(pC, { label: "Imaging", value: "2t", options: [{ value: "1", label: "1 side" }, { value: "2t", label: "2 sides, tracked" }, { value: "2n", label: "2 sides, no tracking" }], onChange: update });
    const recall = S.slider(pC, { label: "Detector recall", min: 0.5, max: 1, step: 0.01, value: 0.9, format: (v) => (v * 100).toFixed(0) + "%", hint: "Share of visible fruit the model finds.", onInput: update });
    const fp = S.slider(pC, { label: "False detections", min: 0, max: 0.2, step: 0.005, value: 0.03, format: (v) => (v * 100).toFixed(1) + "%", hint: "Leaves, spurs or shadows counted as fruit.", onInput: update });

    const pK = S.panel(side, "Calibration (manual counts)");
    const m = S.slider(pK, { label: "Trees counted by hand", min: 0, max: 40, step: 1, value: 10, format: (v) => v.toFixed(0), hint: "0 = raw camera count, no correction.", onInput: update });
    const pick = S.segmented(pK, { label: "Which trees", value: "random", options: [{ value: "random", label: "Random" }, { value: "best", label: "Best-looking" }], onChange: update });
    S.button(pK, "New orchard and sample", regen, "primary");

    const reads = S.readouts(main, [
      { key: "true", label: "True fruit in the block", sub: "unknown in real life" },
      { key: "raw", label: "Raw camera count", sub: "share of the truth" },
      { key: "est", label: "Calibrated estimate" },
      { key: "err", label: "Estimate error" },
      { key: "kg", label: "Error in kilograms", sub: "at " + FRUIT_G + " g per cherry" },
      { key: "f", label: "Calibration factor", sub: "true / camera on the hand-counted trees" }
    ]);
    const grid = S.el("div", { class: "sim-grid-2" });
    main.append(grid);
    const cScatter = new S.LineChart(grid, {
      title: "Camera count vs true count, per tree", height: 240, logX: false, xDomain: [0, 4000], xLabel: "true fruits on the tree",
      yDomain: "auto", yZero: true, yFormat: (v) => S.fmt.num(v), tipX: (v) => S.fmt.num(v) + " true"
    });
    const cErr = new S.LineChart(grid, {
      title: "Typical error vs trees counted by hand", height: 240, logX: false, xDomain: [1, 40], xTicks: [1, 5, 10, 20, 30, 40], xLabel: "trees counted by hand",
      yDomain: "auto", yZero: true, yFormat: (v, t) => "±" + (v * 100).toFixed(t ? 1 : 0) + "%", tipX: (v) => v.toFixed(0) + " trees"
    });

    let trees = [], counts = [], idx = [], seed = 1;
    function opts() { return { density: density.get(), sides: sides.get() === "1" ? 1 : 2, tracking: sides.get() !== "2n", recall: recall.get(), fpRate: fp.get() }; }
    function regen() { seed++; trees = M.orchard(Math.random, S.gauss, { trees: N_TREES, mean: mean.get(), cv: cv.get() }); update(); }
    function chooseIdx(tr, k, how, rand) {
      if (how === "best") return tr.map((t, i) => [t.n, i]).sort((a, b) => b[0] - a[0]).slice(0, k).map((x) => x[1]);
      const s = new Set(); while (s.size < Math.min(k, tr.length)) s.add(Math.floor(rand() * tr.length)); return [...s];
    }
    function update() {
      if (!trees.length) return;
      counts = M.cameraCounts(trees, Math.random, opts(), mean.get());
      idx = chooseIdx(trees, m.get(), pick.get(), Math.random);
      const tot = trees.reduce((a, t) => a + t.n, 0), ct = counts.reduce((a, b) => a + b, 0);
      const f = m.get() > 0 ? M.calibrate(trees, counts, idx) : 1;
      const est = f * ct, err = est / tot - 1;
      reads.set("true", S.fmt.num(tot));
      reads.set("raw", S.fmt.num(ct) + " (" + ((ct / tot) * 100).toFixed(0) + "%)", Math.abs(ct / tot - 1) > 0.1 ? "warning" : undefined);
      reads.set("est", S.fmt.num(est, 0));
      reads.set("err", (err >= 0 ? "+" : "") + (err * 100).toFixed(1) + "%", Math.abs(err) > 0.1 ? "critical" : Math.abs(err) > 0.04 ? "warning" : "good");
      reads.set("kg", (err >= 0 ? "+" : "") + S.fmt.num((est - tot) * FRUIT_G / 1000, 0) + " kg");
      reads.set("f", m.get() > 0 ? f.toFixed(2) : "—");

      const sel = new Set(idx);
      const maxN = Math.max(...trees.map((t) => t.n), 1);
      cScatter.o.xDomain = [0, Math.ceil(maxN / 500) * 500];
      cScatter.set({
        series: [{ name: "Perfect count", color: "text2", dash: [4, 4], points: [[0, 0], [cScatter.o.xDomain[1], cScatter.o.xDomain[1]]] },
                 { name: "Calibrated line", color: "s2", points: [[0, 0], [cScatter.o.xDomain[1], cScatter.o.xDomain[1] / f]] }],
        markers: trees.slice(0, 80).map((t, i) => ({ x: t.n, y: counts[i], color: sel.has(i) ? "s2" : "s1" }))
      });
      // typical error by number of calibration trees (repeat the sampling many times)
      const pts = [];
      for (const k of [1, 2, 3, 5, 7, 10, 15, 20, 30, 40]) {
        let ss = 0;
        for (let r = 0; r < 40; r++) {
          const id = chooseIdx(trees, k, pick.get(), Math.random);
          const e = M.calibrate(trees, counts, id) * ct / tot - 1;
          ss += e * e;
        }
        pts.push([k, Math.sqrt(ss / 40)]);
      }
      cErr.set({ series: [{ name: "RMS error", color: "s1", points: pts }], vlines: [{ x: Math.max(1, m.get()), label: "now" }] });
    }
    regen();

    // ---------- one tree as the camera sees it ----------
    const fruitPos = Array.from({ length: 160 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.sqrt(Math.random()), u: Math.random(), u2: Math.random() }));
    let scan = 0;
    function draw(dt) {
      const c = S.colors();
      const w = stage.clientWidth, H = 240;
      const { ctx } = S.fitCanvas(canvas, H);
      ctx.clearRect(0, 0, w, H);
      ctx.fillStyle = c.sky; ctx.fillRect(0, 0, w, H);
      ctx.fillStyle = c.ground; ctx.fillRect(0, H - 24, w, 24);
      scan = (scan + dt * 0.08) % 1;
      const cx = w * 0.4, cy = 105, R = 80;
      ctx.fillStyle = "#6b4f3a"; ctx.fillRect(cx - 6, cy + 40, 12, H - 24 - cy - 40);
      ctx.fillStyle = S.isDark() ? "#2f5a34" : "#7bb36f";
      ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.1, R * 0.85, 0, 0, Math.PI * 2); ctx.fill();
      const o = opts();
      const v = M.visibleFraction(o.density, 1);
      const seenFrac = o.sides === 1 ? v : 1 - (1 - v) * (1 - v) * 0.85;
      let seen = 0, hidden = 0;
      fruitPos.forEach((f) => {
        const x = cx + Math.cos(f.a) * f.r * R, y = cy + Math.sin(f.a) * f.r * R * 0.75;
        const visible = f.u < seenFrac;
        const detected = visible && f.u2 < o.recall;
        ctx.globalAlpha = visible ? 1 : 0.25;
        ctx.fillStyle = S.isDark() ? "#c0392b" : "#8e1b1b";
        ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        if (detected) { ctx.strokeStyle = c.s2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, Math.PI * 2); ctx.stroke(); seen++; } else hidden++;
      });
      // leaves in front (density)
      ctx.fillStyle = S.isDark() ? "rgba(38,74,43,0.85)" : "rgba(95,154,85,0.85)";
      const nLeaves = Math.round(density.get() * 60);
      for (let i = 0; i < nLeaves; i++) { const a = (i * 2.4) % (Math.PI * 2), r = ((i * 37) % 100) / 100; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * r * R, cy + Math.sin(a) * r * R * 0.75, 9, 5, a, 0, Math.PI * 2); ctx.fill(); }
      // false positives
      const nFp = Math.round(seen * o.fpRate * 3);
      ctx.strokeStyle = c.critical; ctx.lineWidth = 1.5;
      for (let i = 0; i < nFp; i++) { const a = i * 1.9 + 0.3, r = 0.3 + ((i * 53) % 60) / 100; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * R, cy + Math.sin(a) * r * R * 0.75, 5.5, 0, Math.PI * 2); ctx.stroke(); }
      // scanning camera on a vehicle
      const vx = 20 + scan * (w - 60);
      ctx.fillStyle = c.text2; ctx.fillRect(vx, H - 40, 34, 14);
      ctx.fillStyle = c.text; ctx.fillRect(vx + 14, H - 52, 8, 12);
      ctx.fillStyle = c.text; ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "left";
      const lx = Math.min(w - 220, cx + R * 1.3);
      ctx.fillText("What the camera sees (one tree)", lx, 40);
      ctx.font = "12px system-ui, sans-serif"; ctx.fillStyle = c.text2;
      ctx.fillText("● circled = detected", lx, 60);
      ctx.fillText("● faint = hidden behind leaves or fruit", lx, 78);
      ctx.fillStyle = c.critical; ctx.fillText("○ red = false detection", lx, 96);
      ctx.fillStyle = c.text2; ctx.fillText(o.sides === 1 ? "imaged from one side only" : o.tracking ? "two sides, duplicates removed" : "two sides, fruit seen twice counted twice", lx, 114);
    }
    S.animate(root, draw);
  });
})();
