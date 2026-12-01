/*
 * Crop load vs fruit size and value (cherries and pears). Equations in fruit-model.js.
 */
(function () {
  "use strict";
  const S = window.DKSim;

  S.onReady(function () {
    const root = S.mount("sim-fruit-cropload");
    if (!root || !window.DKFruitModel) return;
    const M = window.DKFruitModel;
    const rand = Math.random;

    const layout = S.el("div", { class: "sim-layout" });
    const main = S.el("div"), side = S.el("div");
    layout.append(main, side);
    root.append(layout);
    const stage = S.el("div", { class: "sim-stage" });
    const canvas = S.el("canvas", { role: "img", "aria-label": "A fruit tree whose number of fruits and fruit size follow the crop load" });
    stage.append(canvas);
    main.append(stage);

    const pS = S.panel(side, "Species");
    const species = S.segmented(pS, { label: "Fruit", value: "cherry", options: [{ value: "cherry", label: "Cherry" }, { value: "pear", label: "Pear" }], onChange: () => { resetSliders(); update(); } });
    const pT = S.panel(side, "Tree");
    const fruits = S.slider(pT, { label: "Fruits per tree (crop load)", min: 100, max: 2500, step: 10, value: 900, format: (v) => S.fmt.num(v), hint: "Set by pruning, flower and fruitlet thinning, and pollination.", onInput: update });
    const leaf = S.slider(pT, { label: "Leaf area per tree", min: 5, max: 40, step: 0.5, value: 18, format: (v) => v.toFixed(1) + " m²", hint: "The tree's 'solar panels'. Vigour, light interception, health.", onInput: update });
    const pack = S.slider(pT, { label: "Export packout (sound fruit)", min: 0.4, max: 1, step: 0.01, value: 0.85, format: (v) => (v * 100).toFixed(0) + "%", hint: "Share of fruit without defects (cracking, bruises, pitting, decay).", onInput: update });

    const reads = S.readouts(main, [
      { key: "a", label: "Leaf area per fruit" },
      { key: "w", label: "Mean fruit weight" },
      { key: "d", label: "Mean diameter (calibre)" },
      { key: "y", label: "Yield", sub: "per hectare" },
      { key: "p", label: "Export packout", sub: "falls on over-cropped trees" },
      { key: "v", label: "Net value per hectare", sub: "illustrative prices minus picking cost" }
    ]);
    const grid = S.el("div", { class: "sim-grid-2" });
    main.append(grid);
    const cBar = new S.BarChart(grid, { title: "Share of the crop (by weight) in each size class", height: 230, color: "s2", categories: M.SPECIES.cherry.labels, xLabel: "size class (mm)", measure: "of the crop weight" });
    const cVal = new S.LineChart(grid, {
      title: "Net value vs crop load", height: 230, logX: false, xDomain: [100, 2500], xLabel: "fruits per tree",
      yDomain: "auto", yZero: true, yFormat: (v, t) => (t ? "US$ " : "") + (v / 1000).toFixed(0) + "k", tipX: (v) => S.fmt.num(v) + " fruits"
    });
    const table = S.table(main, ["Size class", "Share by weight", "Price US$/kg (illustrative)"], "Show size classes and prices");

    function resetSliders() {
      const sp = M.SPECIES[species.get()];
      const cherry = species.get() === "cherry";
      fruits.input.min = cherry ? 100 : 40; fruits.input.max = sp.fruitsMax;
      fruits.set(sp.fruitsDefault, true);
      leaf.set(cherry ? 18 : 20, true);
      cBar.o.categories = sp.labels;
      cVal.o.xDomain = [cherry ? 100 : 40, sp.fruitsMax];
    }

    let res = null;
    function update() {
      const sp = species.get();
      res = M.cropLoad({ species: sp, fruits: fruits.get(), leafArea: leaf.get(), packout: pack.get() });
      const S0 = M.SPECIES[sp];
      reads.set("a", S.fmt.num(res.A, 0) + " cm²");
      reads.set("w", res.W.toFixed(sp === "cherry" ? 1 : 0) + " g");
      reads.set("d", res.d.toFixed(1) + " mm (" + S0.labels[Math.max(0, S0.edges.findIndex((e, i) => res.d >= e && res.d < S0.edges[i + 1]))].split(" ")[0] + ")");
      reads.set("y", (res.yieldKg / 1000).toFixed(1) + " t/ha");
      reads.set("p", (res.pack * 100).toFixed(0) + "%", res.pack < pack.get() - 0.02 ? "warning" : undefined);
      reads.set("v", "US$ " + S.fmt.num(res.net, 0));
      cBar.set(res.massShare, S0.labels);
      const lo = sp === "cherry" ? 100 : 40;
      const xs = Array.from({ length: 60 }, (_, i) => lo + (i / 59) * (S0.fruitsMax - lo));
      const pts = xs.map((f) => [f, M.cropLoad({ species: sp, fruits: f, leafArea: leaf.get(), packout: pack.get() }).net]);
      const best = pts.reduce((a, b) => (b[1] > a[1] ? b : a));
      cVal.set({ series: [{ name: "Net value", color: "s1", points: pts }], vlines: [{ x: fruits.get(), label: "now" }],
        markers: [{ x: best[0], y: best[1], color: "s2", label: "best" }] });
      table.setRows(S0.labels.map((l, i) => [l, S.fmt.pct(res.massShare[i]), S0.price[i].toFixed(2)]));
    }
    resetSliders();
    update();

    // ---------- tree drawing ----------
    const spots = Array.from({ length: 400 }, () => ({ a: rand() * Math.PI * 2, r: Math.sqrt(rand()), s: rand() * 6 }));
    let tt = 0;
    function draw(dt) {
      if (!res) return;
      tt += dt;
      const c = S.colors();
      const w = stage.clientWidth, H = 250;
      const { ctx } = S.fitCanvas(canvas, H);
      ctx.clearRect(0, 0, w, H);
      ctx.fillStyle = c.sky; ctx.fillRect(0, 0, w, H);
      ctx.fillStyle = c.ground; ctx.fillRect(0, H - 30, w, 30);
      const cx = w * 0.38, cy = 110, R = 85 + (leaf.get() - 18) * 1.5;
      ctx.fillStyle = "#6b4f3a"; ctx.fillRect(cx - 7, cy + 40, 14, H - 30 - cy - 40);
      ctx.fillStyle = S.isDark() ? "#2f5a34" : "#7bb36f";
      ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.1, R * 0.85, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = S.isDark() ? "#264a2b" : "#5f9a55";
      for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * R * 0.75, cy + Math.sin(a) * R * 0.6, 18, 0, Math.PI * 2); ctx.fill(); }
      const cherry = species.get() === "cherry";
      const nDraw = Math.round(Math.min(400, fruits.get() / (cherry ? 6 : 1.3)));
      const rad = cherry ? 1.4 + (res.d - 20) * 0.22 : 2 + (res.d - 50) * 0.18;
      spots.slice(0, nDraw).forEach((s) => {
        const x = cx + Math.cos(s.a) * s.r * R * 1.0, y = cy + Math.sin(s.a) * s.r * R * 0.75 + Math.sin(tt * 1.5 + s.s) * 0.6;
        ctx.fillStyle = cherry ? (S.isDark() ? "#c0392b" : "#8e1b1b") : (S.isDark() ? "#cfd27a" : "#b7c04c");
        ctx.beginPath();
        if (cherry) ctx.arc(x, y, rad, 0, Math.PI * 2);
        else ctx.ellipse(x, y, rad * 0.8, rad * 1.1, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = c.text; ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "left";
      const lx = Math.min(w - 210, cx + R * 1.3);
      ctx.fillText(S.fmt.num(fruits.get()) + " fruits on this tree", lx, 60);
      ctx.font = "12px system-ui, sans-serif"; ctx.fillStyle = c.text2;
      ctx.fillText("each fruit has " + S.fmt.num(res.A, 0) + " cm² of leaf", lx, 80);
      ctx.fillText("mean size " + res.d.toFixed(1) + " mm, " + res.W.toFixed(cherry ? 1 : 0) + " g", lx, 98);
      ctx.fillText("(dots: about " + (cherry ? "6 fruits" : "1–2 fruits") + " each)", lx, 116);
    }
    S.animate(root, draw);
  });
})();
