/*
 * Fish size and biomass estimation simulator: stereo camera in the cage vs manual sampling.
 * Equations in salmon-model.js.
 */
(function () {
  "use strict";
  const S = window.DKSim;

  S.onReady(function () {
    const root = S.mount("sim-salmon-biomass");
    if (!root || !window.DKSalmonModel) return;
    const M = window.DKSalmonModel;
    const N_CAGE = 50000, PRICE = 6.5;

    const layout = S.el("div", { class: "sim-layout" });
    const main = S.el("div"), side = S.el("div");
    layout.append(main, side);
    root.append(layout);
    const stage = S.el("div", { class: "sim-stage" });
    const canvas = S.el("canvas", { role: "img", "aria-label": "Side view of a salmon cage: fish at different depths, a camera with its field of view, and the fish that are measured" });
    stage.append(canvas);
    main.append(stage);

    // ---------- controls ----------
    const pPop = S.panel(side, "The real fish (unknown to the farmer)");
    const mean = S.slider(pPop, { label: "True mean weight", min: 1000, max: 6000, step: 100, value: 4000, format: (v) => (v / 1000).toFixed(1) + " kg", onInput: regen });
    const cv = S.slider(pPop, { label: "Size spread (CV)", min: 0.08, max: 0.4, step: 0.01, value: 0.25, format: (v) => (v * 100).toFixed(0) + "%", hint: "How different the fish are from each other.", onInput: regen });
    const kTrue = S.slider(pPop, { label: "True condition factor K", min: 0.95, max: 1.45, step: 0.01, value: 1.2, format: (v) => v.toFixed(2), hint: "K = 100·W/L³. Falls when fish stop eating (disease, low oxygen, before harvest).", onInput: regen });
    const seg = S.slider(pPop, { label: "Size-depth segregation", min: 0, max: 6, step: 0.1, value: 3, format: (v) => v.toFixed(1) + " m", hint: "How much deeper a fish twice the average weight swims.", onInput: regen });

    const pM = S.panel(side, "Method");
    const method = S.segmented(pM, { label: "How we estimate", value: "camera", options: [{ value: "camera", label: "Camera" }, { value: "manual", label: "Manual sample" }], onChange: () => { sync(); update(); } });
    const camBox = S.el("div"), manBox = S.el("div");
    pM.append(camBox, manBox);
    const zc = S.slider(camBox, { label: "Camera depth", min: 2, max: 16, step: 0.5, value: 8, format: (v) => v.toFixed(1) + " m", onInput: update });
    const lenErr = S.slider(camBox, { label: "Length measurement error", min: 0.5, max: 10, step: 0.5, value: 4, format: (v) => "±" + v.toFixed(1) + "%", hint: "Weight ∝ length³, so a length error triples in weight.", onInput: update });
    const kAss = S.slider(camBox, { label: "K used by the software", min: 0.95, max: 1.45, step: 0.01, value: 1.2, format: (v) => v.toFixed(2), hint: "The length-weight relation the system assumes.", onInput: update });
    const nMan = S.slider(manBox, { label: "Fish weighed", min: 10, max: 300, step: 5, value: 60, format: (v) => v.toFixed(0), onInput: update });
    const beta = S.slider(manBox, { label: "Catch bias", min: 0, max: 1.5, step: 0.05, value: 0.5, format: (v) => v.toFixed(2), hint: "0 = random. Higher = smaller fish are easier to crowd and net.", onInput: update });
    S.button(pM, "Take a new sample", update, "primary");

    const reads = S.readouts(main, [
      { key: "true", label: "True mean weight", sub: "what we want to know" },
      { key: "est", label: "Estimated mean weight" },
      { key: "err", label: "Error", sub: "estimate vs truth" },
      { key: "ci", label: "95% confidence interval", sub: "random error only" },
      { key: "bio", label: "Biomass error, 50,000 fish", sub: "tonnes" },
      { key: "usd", label: "Value of that error", sub: "at US$" + PRICE + "/kg (illustrative)" }
    ]);
    const grid = S.el("div", { class: "sim-grid-2" });
    main.append(grid);
    const cHist = new S.LineChart(grid, {
      title: "Weight distribution: real vs measured", height: 230, logX: false, xDomain: [0, 10], xTicks: [0, 2, 4, 6, 8, 10],
      xLabel: "weight (kg)", yDomain: "auto", yZero: true, yFormat: (v, t) => (v * 100).toFixed(t ? 1 : 0) + "%", tipX: (v) => v.toFixed(1) + " kg"
    });
    const cSweep = new S.LineChart(grid, {
      title: "Bias by camera depth", height: 230, logX: false, xDomain: [2, 16], xTicks: [2, 4, 6, 8, 10, 12, 14, 16],
      xLabel: "camera depth (m)", yDomain: "auto", yFormat: (v, t) => (v >= 0 ? "+" : "") + (v * 100).toFixed(t ? 1 : 0) + "%", tipX: (v) => v.toFixed(1) + " m"
    });

    let pop = [], sample = [], trueMean = 0;
    function regen() {
      pop = M.population(Math.random, S.gauss, { n: 4000, mean: mean.get(), cv: cv.get(), K: kTrue.get(), depthMean: 8, seg: seg.get(), depthSd: 2.5 });
      trueMean = M.stats(pop.map((f) => f.w)).mean;
      update();
    }
    function sync() {
      const cam = method.get() === "camera";
      camBox.style.display = cam ? "" : "none";
      manBox.style.display = cam ? "none" : "";
    }
    function hist(ws) {
      const bins = Array.from({ length: 41 }, (_, i) => i * 0.25);
      const counts = bins.map(() => 0);
      ws.forEach((w) => { const i = Math.round(w / 250); if (i >= 0 && i < counts.length) counts[i]++; });
      return bins.map((b, i) => [b, counts[i] / Math.max(1, ws.length)]);
    }
    function camOpts(z) { return { zc: z, range: 2, passProb: 0.6, lenErr: lenErr.get() / 100, Kassumed: kAss.get() }; }

    function update() {
      if (!pop.length) return;
      const cam = method.get() === "camera";
      sample = cam ? M.cameraSample(pop, Math.random, S.gauss, camOpts(zc.get())) : M.manualSample(pop, Math.random, nMan.get(), beta.get());
      const st = M.stats(sample.map((s) => s.w));
      const err = st.mean / trueMean - 1;
      reads.set("true", (trueMean / 1000).toFixed(2) + " kg");
      reads.set("est", isFinite(st.mean) ? (st.mean / 1000).toFixed(2) + " kg  (n = " + st.n + ")" : "no fish seen");
      reads.set("err", (err >= 0 ? "+" : "") + (err * 100).toFixed(1) + "%", Math.abs(err) > 0.05 ? "critical" : Math.abs(err) > 0.02 ? "warning" : "good");
      reads.set("ci", "± " + (st.ci / 1000).toFixed(2) + " kg (±" + ((st.ci / trueMean) * 100).toFixed(1) + "%)");
      const dB = (N_CAGE * (st.mean - trueMean)) / 1e6;
      reads.set("bio", (dB >= 0 ? "+" : "") + dB.toFixed(1) + " t");
      reads.set("usd", "US$ " + S.fmt.num(Math.abs(dB) * 1000 * PRICE, 0));

      cHist.set({
        series: [
          { name: "All fish in the cage", color: "s1", points: hist(pop.map((f) => f.w)) },
          { name: cam ? "Camera estimate" : "Manual sample", color: "s2", dash: [5, 4], points: hist(sample.map((s) => s.w)) }
        ],
        vlines: [{ x: trueMean / 1000, label: "true mean", color: "s1" }, { x: st.mean / 1000, color: "s2" }]
      });

      const setTitle = (t) => { cSweep.o.title = t; const el = cSweep.wrap.querySelector(".sim-chart-title"); if (el) el.textContent = t; };
      if (cam) {
        setTitle("Bias by camera depth");
        cSweep.o.xDomain = [2, 16]; cSweep.o.xTicks = [2, 4, 6, 8, 10, 12, 14, 16]; cSweep.o.xLabel = "camera depth (m)";
        cSweep.o.tipX = (v) => v.toFixed(1) + " m";
        const pts = [];
        for (let z = 2; z <= 16; z += 1) {
          const s2 = M.cameraSample(pop, Math.random, S.gauss, camOpts(z));
          if (s2.length > 20) pts.push([z, M.stats(s2.map((s) => s.w)).mean / trueMean - 1]);
        }
        cSweep.set({ series: [{ name: "Error", color: "s2", points: pts }], vlines: [{ x: zc.get(), label: "camera" }], hlines: [{ y: 0, label: "no bias" }] });
      } else {
        setTitle("Random error vs number of fish weighed");
        cSweep.o.xDomain = [10, 300]; cSweep.o.xTicks = [10, 50, 100, 150, 200, 250, 300]; cSweep.o.xLabel = "fish weighed";
        cSweep.o.tipX = (v) => v.toFixed(0) + " fish";
        const sd = M.stats(pop.map((f) => f.w)).sd;
        const pts = [];
        for (let n = 10; n <= 300; n += 5) pts.push([n, (1.96 * sd) / Math.sqrt(n) / trueMean]);
        cSweep.set({ series: [{ name: "95% interval (±)", color: "s1", points: pts }], vlines: [{ x: nMan.get(), label: "now" }], hlines: [{ y: err, label: "this sample's error", color: "s2" }] });
      }
    }
    sync();
    regen();

    // ---------- drawing ----------
    const shown = Array.from({ length: 160 }, () => ({ i: Math.floor(Math.random() * 4000), dir: Math.random() < 0.5 ? 1 : -1, x: Math.random(), v: 0.02 + Math.random() * 0.03 }));
    function draw(dt) {
      const c = S.colors();
      const w = stage.clientWidth, H = 290;
      const { ctx } = S.fitCanvas(canvas, H);
      ctx.clearRect(0, 0, w, H);
      ctx.fillStyle = S.isDark() ? "#1d3140" : "#d6e8f2"; ctx.fillRect(0, 20, w, H - 20);
      ctx.fillStyle = c.sky; ctx.fillRect(0, 0, w, 20);
      const top = 26, bot = H - 14, depthMax = 18;
      const y = (z) => top + (z / depthMax) * (bot - top);
      const x0 = 40, x1 = w - 150;
      ctx.strokeStyle = S.isDark() ? "rgba(220,220,220,0.4)" : "rgba(60,60,60,0.35)";
      ctx.strokeRect(x0, top, x1 - x0, bot - top);
      // depth scale
      ctx.fillStyle = c.text2; ctx.font = "11px system-ui, sans-serif"; ctx.textAlign = "right";
      for (let z = 0; z <= 18; z += 3) ctx.fillText(z + " m", x0 - 4, y(z) + 4);
      const cam = method.get() === "camera";
      if (cam) {
        ctx.fillStyle = S.isDark() ? "rgba(255,200,80,0.12)" : "rgba(255,180,0,0.15)";
        ctx.fillRect(x0, y(zc.get() - 2), x1 - x0, y(zc.get() + 2) - y(zc.get() - 2));
        ctx.fillStyle = c.text; ctx.fillRect(x1 - 18, y(zc.get()) - 7, 14, 14);
        ctx.fillStyle = c.text2; ctx.textAlign = "left"; ctx.fillText("camera view", x1 + 6, y(zc.get()) + 4);
      } else {
        ctx.fillStyle = c.text2; ctx.textAlign = "left";
        ctx.fillText("crowd + net", x1 + 6, y(2));
      }
      shown.forEach((f) => {
        const p = pop[f.i % pop.length];
        if (!p) return;
        f.x += f.v * f.dir * (dt || 0); if (f.x > 1) { f.x = 1; f.dir = -1; } if (f.x < 0) { f.x = 0; f.dir = 1; }
        const yy = y(Math.min(17.5, p.z));
        const xx = x0 + 10 + f.x * (x1 - x0 - 20);
        const len = 6 + Math.cbrt(p.w / 1000) * 9;
        const inView = cam && Math.abs(p.z - zc.get()) < 2;
        ctx.save(); ctx.translate(xx, yy); ctx.scale(f.dir, 1);
        ctx.fillStyle = inView ? c.s2 : (S.isDark() ? "#8aa0b0" : "#7f97a8");
        ctx.beginPath(); ctx.ellipse(0, 0, len / 2, len / 6.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-len / 2 + 1, 0); ctx.lineTo(-len / 2 - len / 4, -len / 6); ctx.lineTo(-len / 2 - len / 4, len / 6); ctx.closePath(); ctx.fill();
        ctx.restore();
      });
      if (!cam) {
        // the crowded and netted sample, drawn at the surface (sizes from the real sample)
        const bx0 = x0 + 10, bx1 = Math.min(x1 - 10, x0 + 260), by0 = top + 4, by1 = y(3.2);
        ctx.strokeStyle = c.s2; ctx.setLineDash([4, 3]); ctx.strokeRect(bx0, by0, bx1 - bx0, by1 - by0); ctx.setLineDash([]);
        sample.slice(0, 40).forEach((s, k) => {
          const len = 6 + Math.cbrt(s.trueW / 1000) * 9;
          const xx = bx0 + 12 + ((k * 47) % 100) / 100 * (bx1 - bx0 - 24), yy = by0 + 6 + ((k * 31) % 100) / 100 * (by1 - by0 - 12);
          ctx.fillStyle = c.s2;
          ctx.beginPath(); ctx.ellipse(xx, yy, len / 2, len / 6.5, 0, 0, Math.PI * 2); ctx.fill();
        });
      }
      ctx.fillStyle = c.text2; ctx.textAlign = "left";
      ctx.fillText("bigger fish", x1 + 6, y(14));
      ctx.fillText("swim deeper →", x1 + 6, y(14) + 14);
    }
    S.animate(root, draw);
  });
})();
