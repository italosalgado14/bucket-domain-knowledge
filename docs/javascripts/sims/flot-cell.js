/*
 * Flotation cell simulator: bubbles, particles, froth. Equations in flotation-model.js.
 */
(function () {
  "use strict";
  const S = window.DKSim;

  S.onReady(function () {
    const root = S.mount("sim-flot-cell");
    if (!root || !window.DKFlotModel) return;
    const M = window.DKFlotModel;
    const rand = Math.random;
    const N_CELLS = 6;

    // ---------------- layout ----------------
    const layout = S.el("div", { class: "sim-layout" });
    const main = S.el("div"), side = S.el("div");
    layout.append(main, side);
    root.append(layout);
    const stage = S.el("div", { class: "sim-stage" });
    const canvas = S.el("canvas", { role: "img", "aria-label": "Animated flotation cell: air bubbles rise from the impeller, hydrophobic particles attach and are carried into the froth" });
    stage.append(canvas);
    main.append(stage);
    main.append(S.el("div", { class: "sim-note", text: "Particles are not to scale and minerals are over-represented so you can see them. Real feed is about 2% chalcopyrite." }));

    // ---------------- controls ----------------
    const pAir = S.panel(side, "Air and froth");
    const jg = S.slider(pAir, { label: "Air rate Jg", min: 0.3, max: 2.5, step: 0.05, value: 1.5, format: (v) => v.toFixed(2) + " cm/s", hint: "Superficial gas velocity: air flow divided by cell area.", onInput: update });
    const frother = S.slider(pAir, { label: "Frother dose", min: 0, max: 40, step: 1, value: 15, format: (v) => v.toFixed(0) + " g/t", hint: "Makes smaller bubbles and a more stable froth.", onInput: update });
    const hf = S.slider(pAir, { label: "Froth depth", min: 3, max: 40, step: 1, value: 10, format: (v) => v.toFixed(0) + " cm", hint: "Deeper froth drains more water and gangue: higher grade, lower recovery.", onInput: update });

    const pChem = S.panel(side, "Chemistry");
    const coll = S.slider(pChem, { label: "Collector dose", min: 0, max: 50, step: 1, value: 20, format: (v) => v.toFixed(0) + " g/t", hint: "Xanthate-type collector: makes sulphide surfaces water-repellent.", onInput: update });
    const ph = S.slider(pChem, { label: "pH (lime)", min: 7, max: 12, step: 0.1, value: 10, format: (v) => v.toFixed(1), hint: "High pH depresses pyrite. Chalcopyrite still floats.", onInput: update });

    const pFeed = S.panel(side, "Feed and time");
    const p80 = S.slider(pFeed, { label: "Grind size P80", min: 60, max: 350, step: 5, value: 180, format: (v) => v.toFixed(0) + " µm", onInput: update });
    const tau = S.slider(pFeed, { label: "Residence time", min: 3, max: 60, step: 1, value: 25, format: (v) => v.toFixed(0) + " min", hint: "Total time in a bank of " + N_CELLS + " cells. Lower throughput = more time.", onInput: update });
    S.button(pFeed, "Reset", () => {
      jg.set(1.5, true); frother.set(15, true); hf.set(10, true); coll.set(20, true); ph.set(10, true); p80.set(180, true); tau.set(25, true);
      update();
    });

    // ---------------- outputs ----------------
    const reads = S.readouts(main, [
      { key: "rec", label: "Copper recovery", sub: "of the Cu in the feed" },
      { key: "grade", label: "Concentrate grade", sub: "% Cu in the froth product" },
      { key: "pull", label: "Mass pull", sub: "of feed tonnes to concentrate" },
      { key: "py", label: "Pyrite recovery", sub: "unwanted: dilutes the concentrate" },
      { key: "water", label: "Water recovery", sub: "carries fine gangue (entrainment)" },
      { key: "db", label: "Bubble size / Sb", sub: "Sb = 6·Jg / db" }
    ]);
    const grid = S.el("div", { class: "sim-grid-2" });
    main.append(grid);
    const sizeTicks = [5, 10, 20, 50, 100, 200, 500];
    const cSize = new S.LineChart(grid, {
      title: "Recovery by particle size", height: 230, logX: true, xDomain: [4, 800], xTicks: sizeTicks,
      xLabel: "particle size (µm, log scale)", yDomain: [0, 1], yTicks: [0, 0.25, 0.5, 0.75, 1],
      yFormat: (v, t) => (v * 100).toFixed(0) + "%", tipX: (v) => v.toFixed(0) + " µm"
    });
    const cTime = new S.LineChart(grid, {
      title: "Recovery vs residence time", height: 230, logX: false, xDomain: [0, 60], xTicks: [0, 10, 20, 30, 40, 50, 60],
      xLabel: "residence time (min)", yDomain: [0, 1], yTicks: [0, 0.25, 0.5, 0.75, 1],
      yFormat: (v, t) => (v * 100).toFixed(0) + "%", tipX: (v) => v.toFixed(1) + " min"
    });
    const table = S.table(main, ["Size (µm)", "k chalcopyrite (1/min)", "k pyrite (1/min)", "Entrainment factor", "Cu recovery", "Pyrite recovery", "Gangue recovery"], "Show rate constants by size as a table");

    // ---------------- model ----------------
    let res = null;
    function cond() {
      return { collector: coll.get(), frother: frother.get(), pH: ph.get(), jg: jg.get(), hf: hf.get() };
    }
    function params() {
      return Object.assign({}, M.DEFAULTS, { tph: 1, p80: p80.get(), collector: coll.get(), frother: frother.get(), pH: ph.get(), jg: jg.get(), hf: hf.get() });
    }
    function update() {
      const p = params(), cd = cond();
      const F = M.feed(p);
      const B = M.bank(F, cd, tau.get(), N_CELLS);
      const fT = M.totals(F), cT = M.totals(B.conc);
      const db = M.bubbleSize(cd.frother, cd.jg);
      res = { cd, db, sb: M.sb(cd.jg, db), rec: cT.cu / fT.cu, grade: cT.grade, pull: cT.mass / fT.mass, py: cT.py / fT.py, rw: B.rw };

      reads.set("rec", S.fmt.pct(res.rec), res.rec > 0.85 ? "good" : res.rec < 0.7 ? "critical" : "warning");
      reads.set("grade", (res.grade * 100).toFixed(1) + "% Cu");
      reads.set("pull", S.fmt.pct(res.pull));
      reads.set("py", S.fmt.pct(res.py), res.py > 0.5 ? "warning" : undefined);
      reads.set("water", S.fmt.pct(res.rw));
      reads.set("db", db.toFixed(2) + " mm · " + res.sb.toFixed(0) + " /s");

      // size-recovery curves for liberated particles of each mineral
      const xs = S.logspace(4, 800, 80);
      const rw = B.rw;
      const curve = (sp) => xs.map((d) => {
        const k = M.rates(d, cd)[sp];
        const R = 1 - (1 - M.bankRecovery(k, tau.get(), N_CELLS)) * (1 - M.ent(d) * rw);
        return [d, R];
      });
      cSize.set({
        series: [
          { name: "Chalcopyrite (liberated)", color: "s2", points: curve("cpL") },
          { name: "Pyrite", color: "s1", points: curve("py") },
          { name: "Gangue (entrained only)", color: "s3", points: curve("gg") }
        ],
        vlines: [{ x: p.p80, label: "P80 " + p.p80.toFixed(0) + " µm" }]
      });

      const ts = Array.from({ length: 61 }, (_, i) => i);
      const timeCurve = (key) => ts.map((t) => {
        if (t === 0) return [0, 0];
        const b = M.bank(F, cd, t, N_CELLS);
        const c = M.totals(b.conc);
        return [t, key === "cu" ? c.cu / fT.cu : key === "py" ? c.py / fT.py : c.gg / fT.gg];
      });
      cTime.set({
        series: [
          { name: "Copper", color: "s2", points: timeCurve("cu") },
          { name: "Pyrite", color: "s1", points: timeCurve("py") },
          { name: "Gangue", color: "s3", points: timeCurve("gg") }
        ],
        vlines: [{ x: tau.get(), label: "this bank" }]
      });

      table.setRows([10, 20, 40, 75, 150, 300, 500].map((d) => {
        const k = M.rates(d, cd);
        const e = M.ent(d) * rw;
        const R = (kk) => 1 - (1 - M.bankRecovery(kk, tau.get(), N_CELLS)) * (1 - e);
        return [String(d), k.cpL.toFixed(2), k.py.toFixed(2), M.ent(d).toFixed(3), S.fmt.pct(R(k.cpL)), S.fmt.pct(R(k.py)), S.fmt.pct(e)];
      }));
    }
    update();

    // ---------------- animation ----------------
    const H = 330;
    const TYPES = [
      { sp: "cpL", w: 0.3 }, { sp: "py", w: 0.25 }, { sp: "gg", w: 0.45 }
    ];
    const sizeSample = () => {
      // sample a size from the feed PSD (Rosin-Rammler, n = 1)
      const xc = p80.get() / Math.pow(-Math.log(0.2), 1);
      return Math.min(700, Math.max(5, xc * -Math.log(1 - rand() * 0.995)));
    };
    function newParticle(geom, anywhere) {
      let r = rand(), sp = "gg";
      for (const t of TYPES) { if (r < t.w) { sp = t.sp; break; } r -= t.w; }
      return {
        sp, d: sizeSample(), shape: S.rockShape(rand),
        x: anywhere ? geom.x0 + 10 + rand() * (geom.x1 - geom.x0 - 20) : geom.x0 + 6,
        y: anywhere ? geom.froth + 10 + rand() * (geom.bottom - geom.froth - 20) : geom.froth + 30 + rand() * 60,
        vx: 0, vy: 0, state: "pulp", bubble: null, t: rand() * 10
      };
    }
    let parts = [], bubbles = [], counts = { cpL: 0, py: 0, gg: 0 }, angle = 0, spawnAcc = 0;

    function geometry(w) {
      const x0 = Math.max(40, w * 0.12), x1 = Math.min(w - 120, w * 0.72);
      const top = 40, bottom = H - 30;
      const frothPx = 12 + hf.get() * 2.2;
      return { x0, x1, top, bottom, froth: top + frothPx, cx: (x0 + x1) / 2, iy: bottom - 45, lip: top };
    }

    function step(dt) {
      if (!res) return;
      const w = stage.clientWidth;
      const g = geometry(w);
      if (parts.length === 0) parts = Array.from({ length: 90 }, () => newParticle(g, true));
      angle += dt * 6;
      const cd = res.cd;
      const db = res.db;
      const rB = 2 + db * 2.2;
      // bubble generation ∝ Jg
      spawnAcc += dt * cd.jg * 26;
      while (spawnAcc > 1) {
        spawnAcc -= 1;
        bubbles.push({ x: g.cx + (rand() - 0.5) * 60, y: g.iy, r: rB * (0.8 + rand() * 0.4), vy: -(55 + db * 12) * (0.85 + rand() * 0.3), vx: (rand() - 0.5) * 60, load: 0 });
      }
      bubbles.forEach((b) => {
        b.vx *= 0.96; b.x += b.vx * dt; b.y += b.vy * dt;
        b.x = S.clamp(b.x, g.x0 + b.r + 2, g.x1 - b.r - 2);
      });
      // bubbles burst at the pulp-froth interface
      bubbles = bubbles.filter((b) => b.y > g.froth);

      // particles
      const collector = cd.collector;
      parts.forEach((p) => {
        p.t += dt;
        if (p.state === "pulp") {
          // circulating flow: down at the walls, up in the middle, plus turbulence
          const rel = (p.x - g.cx) / ((g.x1 - g.x0) / 2);
          const settle = (p.d / 300) * 18;
          p.vx += ((rand() - 0.5) * 90 - p.vx * 1.5) * dt;
          p.vy += ((rand() - 0.5) * 90 + (Math.abs(rel) > 0.6 ? 25 : -20) + settle - p.vy * 1.5) * dt;
          p.x = S.clamp(p.x + p.vx * dt, g.x0 + 4, g.x1 - 4);
          p.y = S.clamp(p.y + p.vy * dt, g.froth + 4, g.bottom - 4);
          if (p.y > g.bottom - 8 && rand() < dt * 0.5) p.state = "out"; // leaves with the tailings
          // collision + attachment with a nearby bubble
          for (const b of bubbles) {
            if (b.load > 4) continue;
            const dx = b.x - p.x, dy = b.y - p.y;
            if (dx * dx + dy * dy < (b.r + 3) * (b.r + 3)) {
              const th = M.contactAngle(p.sp, { collector }, cd.pH);
              const pAttach = M.pa(th) * (1 - M.pd(p.d, th));
              if (rand() < pAttach * 0.6) { p.state = "attached"; p.bubble = b; b.load++; }
              break;
            }
          }
          // entrainment: fine particles near the interface swept up with water
          if (p.y < g.froth + 18 && rand() < M.ent(p.d) * res.rw * dt * 3) { p.state = "froth"; p.y = g.froth - 2; }
        } else if (p.state === "attached") {
          const b = p.bubble;
          if (!b || b.y <= g.froth + 1) {
            // reaches froth: survives with probability Rf
            if (rand() < M.rf(p.d, cd.hf, cd.frother)) { p.state = "froth"; p.y = g.froth - 2; }
            else { p.state = "pulp"; p.vy = 40; }
            p.bubble = null;
          } else {
            p.x = b.x + Math.cos(p.t * 3) * b.r; p.y = b.y + Math.sin(p.t * 3) * b.r;
          }
        } else if (p.state === "froth") {
          // froth moves up and over the lip
          p.y -= dt * (8 + cd.jg * 10);
          p.x += dt * (p.x - g.cx) * 0.4;
          if (p.y < g.lip + 4) { counts[p.sp]++; p.state = "out"; }
        }
      });
      parts = parts.filter((p) => p.state !== "out");
      while (parts.length < 90) parts.push(newParticle(g, false));
    }

    function draw() {
      const c = S.colors();
      const w = stage.clientWidth;
      const { ctx } = S.fitCanvas(canvas, H);
      const g = geometry(w);
      ctx.clearRect(0, 0, w, H);
      ctx.fillStyle = c.sky; ctx.fillRect(0, 0, w, H);
      // pulp
      ctx.fillStyle = S.isDark() ? "#3b3a36" : "#cfc6b4";
      ctx.fillRect(g.x0, g.froth, g.x1 - g.x0, g.bottom - g.froth);
      // froth: foam texture
      ctx.fillStyle = S.isDark() ? "#5b5850" : "#efe9dc";
      ctx.fillRect(g.x0, g.top, g.x1 - g.x0, g.froth - g.top);
      ctx.strokeStyle = S.isDark() ? "#77736a" : "#d8d0bf";
      ctx.lineWidth = 1;
      const fr = 2 + res.db * 2;
      for (let y = g.top + fr; y < g.froth; y += fr * 1.7) {
        for (let x = g.x0 + fr + ((y / fr) % 2) * fr; x < g.x1 - fr; x += fr * 2.1) {
          ctx.beginPath(); ctx.arc(x, y, fr, 0, Math.PI * 2); ctx.stroke();
        }
      }
      // launder (overflow) on the right
      ctx.fillStyle = c.steelDark;
      ctx.fillRect(g.x1, g.top + 6, 40, 6);
      ctx.fillStyle = c.text2; ctx.font = "11px system-ui, sans-serif"; ctx.textAlign = "left";
      ctx.fillText("froth overflows", g.x1 + 6, g.top - 4);
      ctx.fillText("→ concentrate", g.x1 + 6, g.top + 26);
      ctx.fillText("tailings →", g.x1 + 6, g.bottom - 6);
      ctx.fillText("feed →", Math.max(2, g.x0 - 38), g.froth + 40);
      // walls
      ctx.strokeStyle = c.steel; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(g.x0, g.top); ctx.lineTo(g.x0, g.bottom); ctx.lineTo(g.x1, g.bottom); ctx.lineTo(g.x1, g.top); ctx.stroke();
      // interface label
      ctx.strokeStyle = c.text2; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(g.x0 - 8, g.froth); ctx.lineTo(g.x0, g.froth); ctx.stroke(); ctx.setLineDash([]);
      ctx.textAlign = "right"; ctx.fillStyle = c.text2;
      ctx.fillText("froth " + hf.get().toFixed(0) + " cm", g.x0 - 4, (g.top + g.froth) / 2 + 4);
      ctx.fillText("pulp", g.x0 - 4, g.froth + 18);
      // shaft + impeller
      ctx.strokeStyle = c.steelDark; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(g.cx, g.top - 20); ctx.lineTo(g.cx, g.iy); ctx.stroke();
      ctx.fillStyle = c.steel;
      for (let i = 0; i < 6; i++) {
        const a = angle + (i / 6) * Math.PI * 2;
        const len = 26 * Math.abs(Math.cos(a));
        ctx.fillRect(g.cx - 2 + (Math.cos(a) < 0 ? -len : 0), g.iy - 6, len + 4, 12);
      }
      ctx.fillStyle = c.text2; ctx.textAlign = "center";
      ctx.fillText("rotor + air", g.cx, g.bottom + 16);
      // bubbles
      ctx.strokeStyle = S.isDark() ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.95)";
      ctx.fillStyle = S.isDark() ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1.2;
      bubbles.forEach((b) => { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
      // particles
      const col = { cpL: c.s2, py: c.s1, gg: c.s3 };
      parts.forEach((p) => {
        const r = 1.6 + Math.log10(p.d) * 1.3;
        S.drawRock(ctx, p.x, p.y, r, p.shape, col[p.sp]);
      });
      // counters
      ctx.textAlign = "left"; ctx.font = "12px system-ui, sans-serif";
      const total = counts.cpL + counts.py + counts.gg;
      const lines = [
        ["Chalcopyrite", counts.cpL, c.s2], ["Pyrite", counts.py, c.s1], ["Gangue", counts.gg, c.s3]
      ];
      const lx = Math.min(w - 112, g.x1 + 50);
      ctx.fillStyle = c.text; ctx.font = "600 12px system-ui, sans-serif";
      ctx.fillText("In the froth product", lx, 92);
      ctx.font = "12px system-ui, sans-serif";
      lines.forEach(([name, n, color], i) => {
        const y = 112 + i * 20;
        ctx.fillStyle = color; ctx.beginPath(); ctx.arc(lx + 5, y - 4, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c.text; ctx.fillText(name + ": " + n + (total ? " (" + Math.round((n / total) * 100) + "%)" : ""), lx + 14, y);
      });
    }

    S.button(pFeed, "Clear counters", () => (counts = { cpL: 0, py: 0, gg: 0 }));
    S.animate(root, (dt) => { step(dt); draw(); });
    S.onThemeChange(draw);
  });
})();
