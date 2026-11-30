/*
 * Flotation circuit simulator: rougher -> regrind -> cleaner (column) -> cleaner-scavenger,
 * with the scavenger concentrate recycled. Steady-state mass balance from flotation-model.js,
 * drawn as an animated flowsheet.
 */
(function () {
  "use strict";
  const S = window.DKSim;

  S.onReady(function () {
    const root = S.mount("sim-flot-circuit");
    if (!root || !window.DKFlotModel) return;
    const M = window.DKFlotModel;
    const rand = Math.random;
    const VW = 1000, VH = 400;

    // ---------------- layout ----------------
    const layout = S.el("div", { class: "sim-layout sim-wide" });
    const left = S.el("div"), right = S.el("div");
    layout.append(left, right);
    root.append(layout);
    const stage = S.el("div", { class: "sim-stage" });
    const canvas = S.el("canvas", { role: "img", "aria-label": "Animated flotation circuit flowsheet. Dots move along each stream; their number follows the tonnage and their colour the copper grade." });
    stage.append(canvas);
    left.append(stage);
    const info = S.el("div", { class: "sim-info" });
    left.append(info);
    const reads = S.readouts(left, [
      { key: "grade", label: "Final concentrate grade", sub: "contract target usually 25–32% Cu" },
      { key: "rec", label: "Global Cu recovery" },
      { key: "cu", label: "Fine copper produced", sub: "this row, per day" },
      { key: "pull", label: "Concentrate tonnes", sub: "mass pull" },
      { key: "tail", label: "Final tailings grade", sub: "copper lost" },
      { key: "py", label: "Pyrite in concentrate", sub: "dilutes grade, smelter penalty risk" },
      { key: "rough", label: "Rougher recovery", sub: "first stage" },
      { key: "tau", label: "Residence times", sub: "rougher / cleaner / scavenger" }
    ]);
    const grid = S.el("div", { class: "sim-grid-2" });
    left.append(grid);
    const cGR = new S.LineChart(grid, {
      title: "Grade-recovery: what each lever does", height: 240, logX: false, xDomain: [0.8, 0.95],
      xTicks: [0.8, 0.825, 0.85, 0.875, 0.9, 0.925, 0.95], xLabel: "global Cu recovery", xFormat: (v) => (v * 100).toFixed(0) + "%",
      yDomain: "auto", yFormat: (v, t) => (v * 100).toFixed(t ? 1 : 0) + "% Cu", tipX: (v) => "recovery " + (v * 100).toFixed(1) + "%"
    });
    const LOSS_EDGES = [0, 10, 20, 38, 75, 150, 300, 2000];
    const LOSS_LABELS = ["<10", "10–20", "20–38", "38–75", "75–150", "150–300", ">300"];
    const cLoss = new S.BarChart(grid, {
      title: "Where the copper is lost (share of feed Cu in tailings, by size µm)", height: 240, color: "s2",
      categories: LOSS_LABELS, xLabel: "particle size in the tailings (µm)", measure: "of the feed copper", tipLabel: (i) => LOSS_LABELS[i] + " µm"
    });
    const table = S.table(left, ["Stream", "Solids (t/h)", "Grade (% Cu)", "Cu (t/h)", "Pyrite (%)"], "Show the mass balance as a table");

    // ---------------- controls ----------------
    const pFeed = S.panel(right, "Feed (one rougher row)");
    const tph = S.slider(pFeed, { label: "Throughput", min: 1000, max: 4000, step: 50, value: 2500, format: (v) => S.fmt.num(v) + " t/h", hint: "More tonnes = less residence time in every cell.", onInput: update });
    const head = S.slider(pFeed, { label: "Head grade", min: 0.2, max: 1.5, step: 0.05, value: 0.6, format: (v) => v.toFixed(2) + "% Cu", onInput: update });
    const p80 = S.slider(pFeed, { label: "Grind size P80", min: 80, max: 320, step: 5, value: 180, format: (v) => v.toFixed(0) + " µm", hint: "Set by the grinding circuit upstream.", onInput: update });
    const pyr = S.slider(pFeed, { label: "Pyrite in feed", min: 0, max: 12, step: 0.5, value: 4, format: (v) => v.toFixed(1) + "%", onInput: update });

    const pR = S.panel(right, "Rougher");
    const coll = S.slider(pR, { label: "Collector dose", min: 0, max: 50, step: 1, value: 20, format: (v) => v.toFixed(0) + " g/t", onInput: update });
    const frother = S.slider(pR, { label: "Frother dose", min: 0, max: 40, step: 1, value: 15, format: (v) => v.toFixed(0) + " g/t", onInput: update });
    const ph = S.slider(pR, { label: "Rougher pH", min: 7, max: 12, step: 0.1, value: 10, format: (v) => v.toFixed(1), onInput: update });
    const jg = S.slider(pR, { label: "Air rate Jg", min: 0.4, max: 2.5, step: 0.05, value: 1.5, format: (v) => v.toFixed(2) + " cm/s", onInput: update });
    const hf = S.slider(pR, { label: "Rougher froth depth", min: 3, max: 40, step: 1, value: 10, format: (v) => v.toFixed(0) + " cm", onInput: update });

    const pC = S.panel(right, "Regrind and cleaning");
    const regrindT = S.toggle(pC, { label: "Regrind the rougher concentrate", value: true, onChange: update });
    const p80r = S.slider(pC, { label: "Regrind P80", min: 25, max: 150, step: 5, value: 60, format: (v) => v.toFixed(0) + " µm", hint: "Frees copper locked in composite particles.", onInput: update });
    const columnT = S.toggle(pC, { label: "Column cleaners (wash water)", value: true, onChange: update });
    const phC = S.slider(pC, { label: "Cleaner pH", min: 8, max: 12.5, step: 0.1, value: 11.5, format: (v) => v.toFixed(1), hint: "More lime in the cleaners depresses pyrite.", onInput: update });
    const hfC = S.slider(pC, { label: "Cleaner froth depth", min: 5, max: 60, step: 1, value: 25, format: (v) => v.toFixed(0) + " cm", onInput: update });

    const pX = S.panel(right, "Compare");
    S.button(pX, "Pin as baseline", () => { base = last; update(); }, "primary");
    S.button(pX, "Clear baseline", () => { base = null; update(); });
    S.button(pX, "Reset all", () => {
      [[tph, 2500], [head, 0.6], [p80, 180], [pyr, 4], [coll, 20], [frother, 15], [ph, 10], [jg, 1.5], [hf, 10], [p80r, 60], [phC, 11.5], [hfC, 25]].forEach(([s, v]) => s.set(v, true));
      regrindT.set(true); columnT.set(true);
      update();
    });
    pX.append(S.el("div", { class: "sim-note", text: "Pin a baseline, change one lever, and read the difference in the tiles. That is how a metallurgist reads a plant trial." }));

    // ---------------- equipment info ----------------
    const ZONES = [
      { x: 120, y: 95, w: 310, h: 120, t: "Rougher bank (celdas rougher)", d: "A row of large mechanical cells (often 100–600 m³ each). Goal: recover as much copper as possible, even at low grade. Typical rougher concentrate: 5–12% Cu." },
      { x: 465, y: 20, w: 65, h: 65, t: "Regrind mill (remolienda)", d: "Grinds the rougher concentrate finer (P80 often 30–75 µm) to free copper minerals still locked with gangue. Only about 10% of the plant tonnage passes here." },
      { x: 535, y: 85, w: 80, h: 195, t: "Cleaner column (columna de limpieza)", d: "Tall cell with a deep froth washed by water sprayed on top. The wash water pushes entrained gangue back down. Goal: grade." },
      { x: 630, y: 215, w: 240, h: 95, t: "Cleaner-scavenger bank (barrido de limpieza)", d: "Gives the cleaner tailings a second chance. Its concentrate returns to the cleaner (a recycle, or circulating load); its tailings join the final tailings." },
      { x: 880, y: 55, w: 115, h: 80, t: "Final concentrate", d: "Goes to the concentrate thickener and filters, then by truck, train or pipeline to the port and the smelter. Moisture around 8–10% after filtering." },
      { x: 880, y: 320, w: 115, h: 70, t: "Final tailings (relaves)", d: "Over 97% of the ore tonnage. Thickened to recover water, then sent to the tailings storage facility (tranque de relaves)." }
    ];
    let hoverZone = null;
    function showInfo(z) {
      info.textContent = "";
      if (!z) {
        info.append(S.el("strong", { text: "Copper flotation circuit, one row" }),
          S.el("span", { text: "The number of dots follows the tonnage (square-root scale) and the colour the copper grade. Hover over any equipment to read what it does." }));
        return;
      }
      info.append(S.el("strong", { text: z.t }), S.el("span", { text: z.d }));
    }
    showInfo(null);
    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * VW, y = ((e.clientY - r.top) / r.height) * VH;
      const z = ZONES.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
      if (z !== hoverZone) { hoverZone = z || null; showInfo(hoverZone); }
    });
    canvas.addEventListener("pointerleave", () => { hoverZone = null; showInfo(null); });

    // ---------------- geometry ----------------
    const RB = { x0: 130, x1: 420, top: 110, bottom: 205, n: 6 };
    const SB = { x0: 640, x1: 860, top: 230, bottom: 300, n: 4 };
    const COL = { x0: 548, x1: 602, top: 92, bottom: 272 };
    const MILL = { cx: 495, cy: 52, r: 22 };
    const STREAMS = {
      feed: { path: new S.Path([[0, 165], [130, 165]]), label: [4, 155], name: "Feed" },
      roughConc: { path: new S.Path([[150, 102], [415, 102], [440, 102], [440, 52], [MILL.cx - MILL.r, 52]]), label: [200, 94], name: "Rougher concentrate" },
      roughTail: { path: new S.Path([[420, 195], [450, 195], [450, 350], [880, 350]]), label: [460, 342], name: "Rougher tailings" },
      cleanerFeed: { path: new S.Path([[MILL.cx + MILL.r, 52], [575, 52], [575, COL.top + 30]]), label: [512, 40], name: "Cleaner feed" },
      conc: { path: new S.Path([[COL.x1, COL.top + 4], [880, COL.top + 4]]), label: [650, 86], name: "Final concentrate" },
      cleanerTail: { path: new S.Path([[575, COL.bottom], [575, 265], [640, 265]]), label: [586, 290], name: "Cleaner tailings" },
      scavConc: { path: new S.Path([[650, 222], [625, 222], [625, 70], [580, 70]]), label: [632, 200], name: "Scavenger concentrate (recycle)" },
      scavTail: { path: new S.Path([[860, 290], [868, 290], [868, 350], [880, 350]]), label: [700, 342], name: "Scavenger tailings" }
    };

    // ---------------- model ----------------
    let last = null, base = null;
    function params(o) {
      return Object.assign({}, M.DEFAULTS, {
        tph: tph.get(), head: head.get(), p80: p80.get(), pyrite: pyr.get(), collector: coll.get(), frother: frother.get(),
        pH: ph.get(), jg: jg.get(), hf: hf.get(), regrind: regrindT.get(), p80r: p80r.get(), column: columnT.get(),
        pHC: phC.get(), hfC: hfC.get()
      }, o || {});
    }
    const delta = (v, b, fmt) => (b === undefined || b === null ? "" : "  (" + (v - b >= 0 ? "+" : "") + fmt(v - b) + ")");

    function update() {
      p80r.setEnabled(regrindT.get());
      const p = params();
      const r = M.circuit(p);
      last = { grade: r.T.conc.grade, rec: r.cuRec, cu: r.T.conc.cu * 24, conc: r.T.conc.mass * 24, tail: r.T.tails.grade, py: r.T.conc.pyPct, rough: r.roughRec };
      const b = base || {};
      const pp = (x) => (x * 100).toFixed(1);
      reads.set("grade", pp(last.grade) + "% Cu" + delta(last.grade * 100, base && b.grade * 100, (d) => d.toFixed(1)), last.grade < 0.25 ? "warning" : "good");
      reads.set("rec", pp(last.rec) + "%" + delta(last.rec * 100, base && b.rec * 100, (d) => d.toFixed(1)));
      reads.set("cu", S.fmt.num(last.cu, 0) + " t/d" + delta(last.cu, base && b.cu, (d) => S.fmt.num(d, 0)));
      reads.set("pull", S.fmt.num(last.conc, 0) + " t/d (" + (r.massPull * 100).toFixed(2) + "%)");
      reads.set("tail", (last.tail * 100).toFixed(3) + "% Cu");
      reads.set("py", pp(last.py) + "%", last.py > 0.15 ? "warning" : undefined);
      reads.set("rough", pp(last.rough) + "%");
      reads.set("tau", r.tauR.toFixed(0) + " / " + r.tauC.toFixed(0) + " / " + r.tauS.toFixed(0) + " min");

      // stream info for drawing
      const T = r.T;
      const map = { feed: T.feed, roughConc: T.roughConc, roughTail: T.roughTail, cleanerFeed: T.cleanerFeed, conc: T.conc, cleanerTail: T.cleanerTail, scavConc: T.scavConc, scavTail: T.scavTail };
      Object.keys(map).forEach((k) => (STREAMS[k].t = map[k]));

      // grade-recovery sweeps
      // points kept in lever order (the path can turn back), so the line follows the lever
      const sweep = (key, vals) => vals.map((v) => { const q = M.circuit(params({ [key]: v })); return [q.cuRec, q.T.conc.grade]; });
      const series = [
        { name: "Cleaner froth depth 5→60 cm", color: "s1", points: sweep("hfC", [5, 8, 12, 16, 20, 25, 30, 38, 46, 60]) },
        { name: "Regrind P80 25→150 µm", color: "s2", points: sweep("p80r", [25, 30, 40, 50, 60, 75, 90, 110, 130, 150]) }
      ];
      if (!regrindT.get()) series[1].points = [];
      const markers = [{ x: r.cuRec, y: r.T.conc.grade, color: "text", label: "now" }];
      if (base) markers.push({ x: base.rec, y: base.grade, color: "text2", label: "baseline" });
      cGR.set({ series, markers });

      // copper losses by size
      const feedCu = T.feed.cu;
      const losses = LOSS_LABELS.map(() => 0);
      r.tails.forEach((cls, i) => {
        const d = M.SIZES[i];
        const j = LOSS_EDGES.findIndex((e, k) => d >= e && d < LOSS_EDGES[k + 1]);
        if (j >= 0) losses[j] += M.cuOf(cls) / feedCu;
      });
      cLoss.set(losses);

      table.setRows(Object.keys(map).map((k) => {
        const t = map[k];
        return [STREAMS[k].name, S.fmt.num(t.mass, 1), (t.grade * 100).toFixed(2), t.cu.toFixed(2), (t.pyPct * 100).toFixed(1)];
      }));
    }
    update();

    // ---------------- animation ----------------
    const dots = [];
    let bubT = 0;
    function gradeColor(c, g) {
      // grey (low grade) -> copper orange (high grade), on a log scale 0.05%..30%
      const t = S.clamp((Math.log10(Math.max(g, 0.0005)) - Math.log10(0.0005)) / (Math.log10(0.3) - Math.log10(0.0005)), 0, 1);
      return t > 0.66 ? c.s2 : t > 0.4 ? c.serious : c.rock[0];
    }
    function step(dt) {
      Object.keys(STREAMS).forEach((k) => {
        const s = STREAMS[k];
        if (!s.t) return;
        s.acc = (s.acc || 0) + dt * Math.sqrt(s.t.mass) * 0.55;
        while (s.acc > 1) { s.acc -= 1; dots.push({ k, s: 0, j: (rand() - 0.5) * 4 }); }
      });
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        d.s += dt * 70;
        if (d.s > STREAMS[d.k].path.len) dots.splice(i, 1);
      }
      bubT += dt;
    }

    function tank(ctx, c, x, top, w, h, frothH) {
      ctx.fillStyle = S.isDark() ? "#3b3a36" : "#cfc6b4";
      ctx.fillRect(x, top + frothH, w, h - frothH);
      ctx.fillStyle = S.isDark() ? "#5b5850" : "#efe9dc";
      ctx.fillRect(x, top, w, frothH);
      ctx.strokeStyle = c.steel; ctx.lineWidth = 2;
      ctx.strokeRect(x, top, w, h);
      // rising bubbles
      ctx.fillStyle = S.isDark() ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.9)";
      for (let i = 0; i < 4; i++) {
        const ph = (bubT * 0.6 + i / 4 + x * 0.013) % 1;
        ctx.beginPath(); ctx.arc(x + w * (0.25 + 0.5 * ((i * 37) % 10) / 10), top + h - 6 - ph * (h - frothH - 8), 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    function draw() {
      const c = S.colors();
      const w = stage.clientWidth;
      const scale = w / VW;
      const { ctx } = S.fitCanvas(canvas, VH * scale);
      ctx.save();
      ctx.scale(scale, scale);
      ctx.clearRect(0, 0, VW, VH);
      ctx.fillStyle = c.sky; ctx.fillRect(0, 0, VW, VH);
      ctx.font = "12px system-ui, -apple-system, Segoe UI, sans-serif";

      // pipes
      ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = S.isDark() ? "#3d4048" : "#ddd6c8";
      Object.keys(STREAMS).forEach((k) => {
        const pts = STREAMS[k].path.pts;
        ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      });

      // rougher bank
      const rw = (RB.x1 - RB.x0) / RB.n;
      const frothR = 8 + hf.get() * 0.5;
      for (let i = 0; i < RB.n; i++) tank(ctx, c, RB.x0 + i * rw + 4, RB.top, rw - 8, RB.bottom - RB.top, frothR);
      ctx.fillStyle = c.steelDark; ctx.fillRect(RB.x0 + 20, RB.top - 9, RB.x1 - RB.x0 - 30, 4);
      // scavenger bank
      const sw = (SB.x1 - SB.x0) / SB.n;
      for (let i = 0; i < SB.n; i++) tank(ctx, c, SB.x0 + i * sw + 4, SB.top, sw - 8, SB.bottom - SB.top, 10);
      // column
      const frothC = 14 + hfC.get() * 0.9;
      tank(ctx, c, COL.x0, COL.top, COL.x1 - COL.x0, COL.bottom - COL.top, frothC);
      if (columnT.get()) {
        ctx.fillStyle = c.s1;
        for (let i = 0; i < 5; i++) {
          const y = COL.top + ((bubT * 40 + i * 7) % Math.max(6, frothC - 4)) + 2;
          ctx.fillRect(COL.x0 + 8 + i * 9, y, 2, 4);
        }
        ctx.fillStyle = c.text2; ctx.textAlign = "right"; ctx.fillText("wash water →", COL.x0 - 6, COL.top + 22);
      }
      // regrind mill
      ctx.globalAlpha = regrindT.get() ? 1 : 0.35;
      ctx.fillStyle = S.isDark() ? "#2a2d33" : "#ece9e2";
      ctx.beginPath(); ctx.arc(MILL.cx, MILL.cy, MILL.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = c.steel; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = c.steelDark; ctx.lineWidth = 2;
      const a0 = regrindT.get() ? bubT * 2 : 0;
      for (let i = 0; i < 8; i++) {
        const a = a0 + (i / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(MILL.cx + Math.cos(a) * (MILL.r - 2), MILL.cy + Math.sin(a) * (MILL.r - 2));
        ctx.lineTo(MILL.cx + Math.cos(a) * (MILL.r - 8), MILL.cy + Math.sin(a) * (MILL.r - 8)); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // product boxes
      const box = (x, y, bw, bh, title, color) => {
        ctx.fillStyle = c.surface; ctx.strokeStyle = color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, bw, bh, 8) : ctx.rect(x, y, bw, bh); ctx.fill(); ctx.stroke();
        ctx.fillStyle = c.text; ctx.textAlign = "left"; ctx.font = "600 12px system-ui, sans-serif";
        ctx.fillText(title, x + 10, y + 20);
        ctx.font = "12px system-ui, sans-serif";
      };
      const T = STREAMS.conc.t;
      box(880, 60, 115, 70, "Concentrate", c.s2);
      if (T) {
        ctx.fillStyle = c.text2; ctx.textAlign = "left";
        ctx.fillText((T.grade * 100).toFixed(1) + "% Cu", 890, 98);
        ctx.fillText(S.fmt.num(T.mass, 0) + " t/h", 890, 60 + 56);
      }
      box(880, 322, 115, 66, "Tailings", c.axis);
      if (last) {
        ctx.fillStyle = c.text2;
        ctx.fillText((last.tail * 100).toFixed(3) + "% Cu", 890, 362);
        ctx.fillText("Cu loss " + ((1 - last.rec) * 100).toFixed(1) + "%", 890, 378);
      }

      // stage labels
      ctx.fillStyle = c.text; ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Rougher bank", (RB.x0 + RB.x1) / 2, RB.bottom + 18);
      ctx.fillText(regrindT.get() ? "Regrind" : "Regrind (bypassed)", MILL.cx, MILL.cy + MILL.r + 16);
      ctx.fillText(columnT.get() ? "Cleaner column" : "Cleaner cells", (COL.x0 + COL.x1) / 2, COL.bottom + 16);
      ctx.fillText("Cleaner-scavenger", (SB.x0 + SB.x1) / 2, SB.bottom + 16);
      ctx.font = "12px system-ui, sans-serif";

      // stream labels
      ctx.fillStyle = c.text2; ctx.textAlign = "left";
      ["roughConc", "roughTail", "scavTail", "conc"].forEach((k) => {
        const s = STREAMS[k];
        if (!s.t) return;
        ctx.fillText(S.fmt.num(s.t.mass, 0) + " t/h · " + (s.t.grade * 100).toFixed(s.t.grade < 0.01 ? 2 : 1) + "% Cu", s.label[0], s.label[1]);
      });
      if (STREAMS.feed.t) { ctx.fillText("Feed", 4, 140); ctx.fillText(S.fmt.num(STREAMS.feed.t.mass, 0) + " t/h · " + (STREAMS.feed.t.grade * 100).toFixed(2) + "% Cu", 4, 156); }
      if (STREAMS.scavConc.t && last) ctx.fillText("recycle " + S.fmt.num(STREAMS.scavConc.t.mass, 0) + " t/h", 632, 160);

      // dots
      dots.forEach((d) => {
        const s = STREAMS[d.k];
        const [x, y] = s.path.at(d.s);
        ctx.fillStyle = gradeColor(c, s.t.grade);
        ctx.beginPath(); ctx.arc(x + d.j * 0.3, y + d.j * 0.3, 2.6, 0, Math.PI * 2); ctx.fill();
      });

      if (hoverZone) {
        ctx.strokeStyle = c.s1; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
        ctx.strokeRect(hoverZone.x, hoverZone.y, hoverZone.w, hoverZone.h); ctx.setLineDash([]);
      }
      ctx.restore();
    }

    S.animate(root, (dt) => { step(dt); draw(); });
    S.onThemeChange(draw);
  });
})();
