/*
 * SAG mill simulator UI. Equations live in sag-model.js (window.DKSagModel).
 */
(function () {
  "use strict";
  const S = window.DKSim;

  S.onReady(function () {
    const root = S.mount("sim-sag");
    if (!root || !window.DKSagModel) return;
    const M = window.DKSagModel;
    const rand = Math.random;

    // ---------------- layout ----------------
    const layout = S.el("div", { class: "sim-layout" });
    const main = S.el("div"), side = S.el("div");
    layout.append(main, side);
    root.append(layout);
    const stage = S.el("div", { class: "sim-stage" });
    const canvas = S.el("canvas", { role: "img", "aria-label": "Animated SAG mill whose charge level follows the simulated load" });
    stage.append(canvas);
    main.append(stage);

    // ---------------- controls ----------------
    const pOre = S.panel(side, "Ore (disturbances)");
    const f80 = S.slider(pOre, { label: "Feed size F80", min: 60, max: 220, step: 1, value: 120, format: (v) => v.toFixed(0) + " mm", hint: "What the belt camera measures." });
    const wi = S.slider(pOre, { label: "Bond Work Index Wi", min: 9, max: 20, step: 0.1, value: 14, format: (v) => v.toFixed(1) + " kWh/t", hint: "Ore hardness, from lab tests / geometallurgy." });
    const varT = S.toggle(pOre, { label: "Natural ore variability", value: false });
    S.button(pOre, "Coarse ore arrives", () => (bumpF += 50));
    S.button(pOre, "Hard ore arrives", () => (bumpW += 3));

    const pMill = S.panel(side, "Mill (design)");
    const power = S.slider(pMill, { label: "SAG motor power", min: 10, max: 28, step: 0.5, value: 20, format: (v) => v.toFixed(1) + " MW" });
    const t80 = S.slider(pMill, { label: "SAG product size T80", min: 0.8, max: 4, step: 0.1, value: 2, format: (v) => v.toFixed(1) + " mm", hint: "Transfer size to the ball mills." });
    const ef = S.slider(pMill, { label: "SAG efficiency factor (EF)", min: 1, max: 4, step: 0.1, value: 2.5, format: (v) => "×" + v.toFixed(1), hint: "Real SAG mills use more energy than Bond predicts. Calibrated per site." });
    const sens = S.slider(pMill, { label: "Feed-size sensitivity s", min: 0, max: 1.5, step: 0.05, value: 0.6, format: (v) => v.toFixed(2), hint: "Empirical. 0 = pure Bond (feed size barely matters). Real SAG mills are much more sensitive." });

    const pCtl = S.panel(side, "Control");
    const mode = S.segmented(pCtl, {
      label: "Who moves the feed rate?", value: "auto",
      options: [{ value: "manual", label: "Manual" }, { value: "auto", label: "Expert system" }],
      onChange: syncMode
    });
    const feedS = S.slider(pCtl, { label: "Fresh feed (manual)", min: 500, max: 6000, step: 10, value: 2400, format: (v) => S.fmt.num(v) + " t/h" });
    const sp = S.slider(pCtl, { label: "Load setpoint", min: 0.6, max: 1.15, step: 0.01, value: 0.9, format: (v) => (v * 100).toFixed(0) + "%", hint: "Higher = more tonnes, but closer to overload." });
    const ffT = S.toggle(pCtl, { label: "Use camera F80 as feed-forward", value: true });
    const pSim = S.panel(side, "Simulation");
    const speed = S.slider(pSim, { label: "Speed", min: 1, max: 30, step: 1, value: 8, format: (v) => v.toFixed(0) + " sim-min / s" });
    const playBtn = S.button(pSim, "Pause", () => {
      if (anim.running) { anim.pause(); playBtn.textContent = "Play"; } else { anim.play(); playBtn.textContent = "Pause"; }
    }, "primary");
    S.button(pSim, "Reset", reset);

    function syncMode() {
      const auto = mode.get() === "auto";
      feedS.setEnabled(!auto);
      sp.setEnabled(auto);
      ffT.input.disabled = !auto;
      if (!auto) feedS.set(Math.round(state.feed || 2400), true);
    }

    // ---------------- outputs ----------------
    const reads = S.readouts(main, [
      { key: "w", label: "Specific energy (Bond × EF)", sub: "kWh per tonne" },
      { key: "cap", label: "Max capacity at this feed", sub: "at peak power draw" },
      { key: "tph", label: "Throughput now" },
      { key: "avg", label: "Average, last 2 h" },
      { key: "load", label: "Mill load" },
      { key: "pw", label: "Power draw" }
    ]);
    const grid = S.el("div", { class: "sim-grid-2" });
    main.append(grid);
    const common = { height: 170, logX: false, xLabel: "hours ago", xFormat: (v) => (v === 0 ? "now" : String(-v)), tipX: (v) => (-v).toFixed(1) + " h ago" };
    const cSize = new S.LineChart(grid, Object.assign({ title: "Feed size F80 (mm)", yDomain: "auto", yFormat: (v, t) => v.toFixed(0) + (t ? " mm" : "") }, common));
    const cTph = new S.LineChart(grid, Object.assign({ title: "Tonnes per hour", yDomain: "auto", yZero: true, yFormat: (v, t) => S.fmt.num(v) + (t ? " t/h" : "") }, common));
    const cLoad = new S.LineChart(grid, Object.assign({ title: "Mill load (bearing-pressure proxy, %)", yDomain: "auto", yMin: 0.5, yMax: 1.2, yFormat: (v, t) => (v * 100).toFixed(0) + (t ? "%" : "") }, common));
    const cPow = new S.LineChart(grid, Object.assign({ title: "Power draw (MW)", yDomain: "auto", yZero: true, yFormat: (v, t) => v.toFixed(1) + (t ? " MW" : "") }, common));
    const table = S.table(main, ["Hours ago", "F80 (mm)", "Wi", "Feed (t/h)", "Throughput (t/h)", "Load (%)", "Power (MW)"], "Show the last 2 hours as a table");

    // ---------------- state ----------------
    const WINDOW_H = 8;
    let state, hist, t, bumpF, bumpW, devF, devW, recAcc;
    function reset() {
      state = { x: 0.9, I: 0, feed: 2400, out: 2400, C: 2900, power: 20 };
      hist = []; t = 0; bumpF = 0; bumpW = 0; devF = 0; devW = 0; recAcc = 0;
    }
    reset();
    syncMode();

    function params() {
      const F = Math.max(40, f80.get() + bumpF + devF);
      const p = {
        Wi: Math.max(6, wi.get() + bumpW + devW), F80: F, F80meas: F * (1 + 0.04 * S.gauss(rand)),
        T80: t80.get(), s: sens.get(), EF: ef.get(), powerMW: power.get(),
        mode: mode.get(), sp: sp.get(), ff: ffT.get(), manualFeed: feedS.get()
      };
      p.designFeed = M.capacity(Object.assign({}, p, { F80: M.F80_REF, Wi: wi.get() })) * M.powerFrac(p.sp);
      return p;
    }

    function simulate(hours) {
      const dt = 10 / 3600;
      let p = params();
      for (let k = 0; k < Math.ceil(hours / dt); k++) {
        // disturbances: step bumps decay, optional random walk (Ornstein-Uhlenbeck)
        bumpF *= Math.exp(-dt / 1.0);
        bumpW *= Math.exp(-dt / 1.5);
        if (varT.get()) {
          devF += (-devF / 0.4) * dt + 18 * Math.sqrt(dt / 0.2) * S.gauss(rand) * 0.45;
          devW += (-devW / 0.6) * dt + 1.2 * Math.sqrt(dt / 0.3) * S.gauss(rand) * 0.45;
        } else { devF *= 0.98; devW *= 0.98; }
        if (k % 6 === 0) p = params();
        M.step(state, p, dt);
        t += dt;
        recAcc += dt;
        if (recAcc >= 1 / 60) {
          recAcc = 0;
          hist.push({ t, F80: p.F80, Wi: p.Wi, feed: state.feed, out: state.out, x: state.x, power: state.power, C: state.C });
        }
      }
      while (hist.length && hist[0].t < t - WINDOW_H) hist.shift();
      return p;
    }

    // ---------------- render ----------------
    let millAngle = 0, uiAcc = 0;
    const charge = Array.from({ length: 70 }, (_, i) => ({ ph: i / 70 + rand() * 0.01, rr: 0.5 + rand() * 0.45, ball: rand() < 0.3, shape: S.rockShape(rand), shade: Math.floor(rand() * 5) }));
    const stream = [];

    function drawMill(p, dt) {
      const c = S.colors();
      const w = stage.clientWidth, h = 230;
      const { ctx } = S.fitCanvas(canvas, h);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = c.sky; ctx.fillRect(0, 0, w, h);
      const cx = w * 0.55, cy = 112, r = 88;
      millAngle += dt * 1.2;

      // feed belt + falling rocks (amount ∝ feed rate, size ∝ F80)
      const beltY = 70;
      ctx.strokeStyle = c.belt; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, beltY + 30); ctx.lineTo(cx - r - 40, beltY); ctx.stroke();
      const rate = state.feed / 300;
      if (rand() < rate * dt * 4) stream.push({ s: 0, size: 2 + (p.F80 / 120) * 3.5 * (0.5 + rand()), shape: S.rockShape(rand), shade: Math.floor(rand() * 5) });
      stream.forEach((q) => (q.s += dt * 0.5));
      for (let i = stream.length - 1; i >= 0; i--) if (stream[i].s >= 1) stream.splice(i, 1);
      stream.forEach((q) => {
        const x = q.s < 0.75 ? S.lerp(0, cx - r - 40, q.s / 0.75) : S.lerp(cx - r - 40, cx - r + 18, (q.s - 0.75) / 0.25);
        const y = q.s < 0.75 ? S.lerp(beltY + 30, beltY, q.s / 0.75) - q.size : S.lerp(beltY, cy, (q.s - 0.75) / 0.25);
        S.drawRock(ctx, x, y, q.size, q.shape, c.rock[q.shade]);
      });
      ctx.fillStyle = c.text2; ctx.font = "11px system-ui, sans-serif"; ctx.textAlign = "left";
      ctx.fillText("fresh feed " + S.fmt.num(state.feed) + " t/h", 8, beltY + 50);

      // shell
      ctx.fillStyle = S.isDark() ? "#2a2d33" : "#ece9e2";
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      const x = state.x;
      const half = 0.55 + Math.min(x, 1.6) * 0.62;
      const centre = Math.PI / 2 + 0.4;
      // overloaded charge cascades less: shoulder lower relative to fill
      ctx.fillStyle = c.fines;
      ctx.beginPath(); ctx.arc(cx, cy, r - 4, centre - half, centre + half); ctx.closePath(); ctx.fill();
      const toe = centre - half, shoulder = centre + half;
      const fScale = S.clamp(p.F80 / 120, 0.5, 1.8);
      const cascade = S.clamp(1.25 - x * 0.55, 0.2, 1);
      charge.forEach((q) => {
        const ph = (q.ph + millAngle * 0.16) % 1;
        let px, py;
        if (ph < 0.7) {
          const a = toe + (shoulder - toe) * (ph / 0.7);
          px = cx + Math.cos(a) * (r - 6) * q.rr; py = cy + Math.sin(a) * (r - 6) * q.rr;
        } else {
          const tt = (ph - 0.7) / 0.3;
          const sx = cx + Math.cos(shoulder) * (r - 6) * q.rr, sy = cy + Math.sin(shoulder) * (r - 6) * q.rr;
          const tx = cx + Math.cos(toe) * (r - 10) * 0.85, ty = cy + Math.sin(toe) * (r - 10) * 0.85;
          px = S.lerp(sx, tx, tt); py = S.lerp(sy, ty, tt) - Math.sin(tt * Math.PI) * 26 * cascade;
        }
        if (q.ball) { ctx.fillStyle = c.ball; ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill(); }
        else S.drawRock(ctx, px, py, 2.5 + 3.2 * fScale * q.rr, q.shape, c.rock[q.shade]);
      });
      ctx.strokeStyle = c.steelDark; ctx.lineWidth = 3;
      for (let i = 0; i < 20; i++) {
        const a = millAngle + (i / 20) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1)); ctx.lineTo(cx + Math.cos(a) * (r - 9), cy + Math.sin(a) * (r - 9)); ctx.stroke();
      }
      ctx.lineWidth = 5; ctx.strokeStyle = c.steel;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      const st = loadStatus(x);
      if (st.status !== "good") {
        ctx.strokeStyle = st.status === "critical" ? c.critical : c.warning;
        ctx.setLineDash([7, 5]); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
      // discharge
      ctx.fillStyle = c.slurry;
      const outW = S.clamp(state.out / 800, 1, 6);
      ctx.fillRect(cx + r + 4, cy + 10, 50, outW);
      ctx.fillStyle = c.text2; ctx.textAlign = "left";
      ctx.fillText("throughput " + S.fmt.num(state.out) + " t/h", cx + r + 10, cy + 30);
      ctx.fillStyle = c.text; ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText((st.status === "critical" ? "⚠ " : st.status === "warning" ? "▲ " : "") + st.label, cx, cy + r + 20);
    }

    function loadStatus(x) {
      if (x >= 1.15) return { status: "critical", label: "Overloaded: power is falling, cut the feed!" };
      if (x >= 1.0) return { status: "warning", label: "High load: close to overload" };
      if (x < 0.55) return { status: "warning", label: "Low load: mill under-used" };
      return { status: "good", label: "Stable operation" };
    }

    function renderCharts() {
      const pts = (k) => hist.map((h) => [h.t - t, h[k]]);
      const x0 = -WINDOW_H;
      [cSize, cTph, cLoad, cPow].forEach((ch) => (ch.o.xDomain = [x0, 0], ch.o.xTicks = [-8, -6, -4, -2, 0]));
      cSize.set({ series: [{ name: "F80", color: "s1", points: pts("F80") }] });
      cTph.set({ series: [
        { name: "Fresh feed", color: "s1", points: pts("feed") },
        { name: "Throughput (mill discharge)", color: "s2", dash: [6, 4], points: pts("out") }
      ] });
      cLoad.set({
        series: [{ name: "Load", color: "s1", points: pts("x") }],
        hlines: mode.get() === "auto" ? [{ y: sp.get(), label: "setpoint", dash: [4, 4] }, { y: 1.15, label: "overload", color: "critical", dash: [2, 3] }] : [{ y: 1.15, label: "overload", color: "critical", dash: [2, 3] }]
      });
      cPow.set({ series: [{ name: "Power draw", color: "s1", points: pts("power") }] });

      const recent = hist.filter((h) => h.t >= t - 2);
      const avg = recent.reduce((a, h) => a + h.out, 0) / Math.max(1, recent.length);
      const p = params();
      reads.set("w", M.bond(p.Wi, p.F80, p.T80, p.EF).toFixed(2) + " kWh/t");
      reads.set("cap", S.fmt.num(state.C) + " t/h");
      reads.set("tph", S.fmt.num(state.out) + " t/h  (" + ((state.out * 24) / 1000).toFixed(1) + " kt/d)");
      reads.set("avg", S.fmt.num(avg) + " t/h");
      const st = loadStatus(state.x);
      reads.set("load", (state.x * 100).toFixed(0) + "%", st.status);
      reads.set("pw", state.power.toFixed(1) + " MW");
      const rows = [];
      for (let i = recent.length - 1; i >= 0; i -= 10) {
        const h = recent[i];
        rows.push([(t - h.t).toFixed(2), h.F80.toFixed(0), h.Wi.toFixed(1), S.fmt.num(h.feed), S.fmt.num(h.out), (h.x * 100).toFixed(0), h.power.toFixed(1)]);
      }
      table.setRows(rows);
    }

    // warm-up: 2 simulated hours so the trends are populated
    simulate(2);
    const anim = S.animate(root, (dt) => {
      const p = simulate((speed.get() / 60) * dt);
      if (mode.get() === "auto") feedS.set(Math.round(state.feed), true);
      drawMill(p, dt);
      uiAcc += dt;
      if (uiAcc > 0.25) { uiAcc = 0; renderCharts(); }
    });
    renderCharts();
  });
})();
