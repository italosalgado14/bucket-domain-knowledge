/*
 * Dissolved oxygen in a salmon cage over tidal cycles. Equations in salmon-model.js.
 */
(function () {
  "use strict";
  const S = window.DKSim;

  S.onReady(function () {
    const root = S.mount("sim-salmon-oxygen");
    if (!root || !window.DKSalmonModel) return;
    const M = window.DKSalmonModel;
    const rand = Math.random;
    const WINDOW = 48;

    const layout = S.el("div", { class: "sim-layout" });
    const main = S.el("div"), side = S.el("div");
    layout.append(main, side);
    root.append(layout);
    const stage = S.el("div", { class: "sim-stage" });
    const canvas = S.el("canvas", { role: "img", "aria-label": "Cross-section of a salmon cage with tidal current; water colour shows oxygen saturation" });
    stage.append(canvas);
    main.append(stage);

    const pF = S.panel(side, "Fish and cage");
    const dens = S.slider(pF, { label: "Density", min: 2, max: 30, step: 0.5, value: 17, format: (v) => v.toFixed(1) + " kg/m³" });
    const wkg = S.slider(pF, { label: "Fish weight", min: 0.3, max: 6, step: 0.1, value: 4, format: (v) => v.toFixed(1) + " kg", hint: "Small fish use more oxygen per kg." });
    const temp = S.slider(pF, { label: "Water temperature", min: 6, max: 18, step: 0.5, value: 12, format: (v) => v.toFixed(1) + " °C", hint: "Warmer water: less oxygen dissolved AND more consumed." });

    const pW = S.panel(side, "Water exchange");
    const umax = S.slider(pW, { label: "Peak tidal current", min: 0.02, max: 0.5, step: 0.01, value: 0.15, format: (v) => v.toFixed(2) + " m/s" });
    const block = S.slider(pW, { label: "Net fouling (blocked)", min: 0, max: 80, step: 5, value: 20, format: (v) => v.toFixed(0) + "%", hint: "Mussels, algae and hydroids clog the mesh; nets are cleaned in situ." });
    const inSat = S.slider(pW, { label: "Incoming water O₂", min: 40, max: 105, step: 1, value: 95, format: (v) => v.toFixed(0) + "% sat", hint: "Some fjords bring low-oxygen water; algal blooms change it too." });
    S.button(pW, "Low-oxygen water arrives (8 h)", () => (eventH = 8));

    const pMg = S.panel(side, "Management");
    const feedT = S.toggle(pMg, { label: "Feed two meals a day (raises O₂ use)", value: true });
    const oxyT = S.toggle(pMg, { label: "Oxygenation / diffusers on", value: false });
    const speed = S.slider(pMg, { label: "Speed", min: 0.5, max: 8, step: 0.5, value: 2, format: (v) => v.toFixed(1) + " h / s" });
    const playBtn = S.button(pMg, "Pause", () => { if (anim.running) { anim.pause(); playBtn.textContent = "Play"; } else { anim.play(); playBtn.textContent = "Pause"; } }, "primary");

    const reads = S.readouts(main, [
      { key: "sat", label: "Oxygen now", sub: "% of saturation (mg/L)" },
      { key: "min", label: "Minimum, last 24 h" },
      { key: "u", label: "Current now", sub: "tidal" },
      { key: "ex", label: "Water exchange", sub: "cage volumes per hour" },
      { key: "use", label: "Fish O₂ use", sub: "mg/L per hour" },
      { key: "thr", label: "Thresholds at this temperature", sub: "feed intake drops / limiting (LOS)" }
    ]);
    const grid = S.el("div", { class: "sim-grid-2" });
    main.append(grid);
    const common = { height: 200, logX: false, xLabel: "hours ago", xDomain: [-WINDOW, 0], xTicks: [-48, -36, -24, -12, 0], xFormat: (v) => (v === 0 ? "now" : String(-v)), tipX: (v) => (-v).toFixed(1) + " h ago" };
    const cO = new S.LineChart(grid, Object.assign({ title: "Dissolved oxygen (% saturation)", yDomain: "auto", yMin: 20, yMax: 105, yFormat: (v, t) => v.toFixed(0) + "%" }, common));
    const cU = new S.LineChart(grid, Object.assign({ title: "Tidal current (m/s)", yDomain: "auto", yZero: true, yFormat: (v, t) => v.toFixed(2) + (t ? " m/s" : "") }, common));

    let t = 0, eventH = 0, hist = [], uiAcc = 0;
    const state = { C: M.doSat(12, 32) * 0.9 };
    function feeding(h) { const hd = h % 24; return feedT.get() && ((hd >= 8 && hd < 11) || (hd >= 15 && hd < 18)); }
    function params() {
      const ev = eventH > 0;
      return {
        T: temp.get(), S: 32, dens: dens.get(), wkg: wkg.get(), u: M.tide(t, umax.get()), block: block.get() / 100, L: 30,
        inSat: ev ? Math.min(inSat.get(), 45) : inSat.get(), feeding: feeding(t), oxy: oxyT.get() ? 1.5 : 0
      };
    }
    function simulate(hours) {
      const dt = 0.05;
      for (let k = 0; k < Math.ceil(hours / dt); k++) {
        const p = params();
        M.oxyStep(state, p, dt);
        t += dt;
        if (eventH > 0) eventH = Math.max(0, eventH - dt);
        hist.push({ t, sat: state.sat, u: p.u, C: state.C });
      }
      while (hist.length && hist[0].t < t - WINDOW) hist.shift();
    }
    simulate(WINDOW);

    function render() {
      const p = params();
      const T = temp.get();
      const los = M.los(T), ft = M.feedThreshold(T);
      const sat = state.sat;
      const st = sat < los ? "critical" : sat < ft ? "warning" : "good";
      reads.set("sat", sat.toFixed(0) + "%  (" + state.C.toFixed(1) + " mg/L)", st);
      const last24 = hist.filter((h) => h.t >= t - 24);
      const mn = Math.min(...last24.map((h) => h.sat));
      reads.set("min", mn.toFixed(0) + "%", mn < los ? "critical" : mn < ft ? "warning" : undefined);
      reads.set("u", p.u.toFixed(2) + " m/s");
      reads.set("ex", state.kex.toFixed(1) + " / h");
      reads.set("use", state.demand.toFixed(2) + " mg/L/h" + (p.feeding ? " (feeding)" : ""));
      reads.set("thr", ft.toFixed(0) + "% / " + los.toFixed(0) + "%");
      const pts = (k) => hist.filter((_, i) => i % 4 === 0).map((h) => [h.t - t, h[k]]);
      cO.set({ series: [{ name: "Oxygen", color: "s1", points: pts("sat") }],
        hlines: [{ y: ft, label: "feed intake drops", color: "warning", dash: [4, 4] }, { y: los, label: "limiting (LOS)", color: "critical", dash: [2, 3] }] });
      cU.set({ series: [{ name: "Current", color: "s1", points: pts("u") }] });
    }

    // ---------- drawing ----------
    const fish = Array.from({ length: 60 }, () => ({ x: rand(), y: rand(), dir: rand() < 0.5 ? 1 : -1, v: 0.05 + rand() * 0.08, ph: rand() * 6 }));
    const particles = Array.from({ length: 40 }, () => ({ x: rand(), y: rand() }));
    function draw(dt) {
      const c = S.colors();
      const w = stage.clientWidth, H = 260;
      const { ctx } = S.fitCanvas(canvas, H);
      ctx.clearRect(0, 0, w, H);
      // water colour from saturation (good = blue, low = orange/red)
      const T = temp.get();
      const sat = state.sat, los = M.los(T), ft = M.feedThreshold(T);
      const bad = S.clamp((ft - sat) / Math.max(1, ft - los), 0, 1);
      const blue = S.isDark() ? [30, 60, 85] : [200, 226, 240];
      const red = S.isDark() ? [95, 45, 35] : [245, 200, 175];
      const mix = blue.map((b, i) => Math.round(b + (red[i] - b) * bad));
      ctx.fillStyle = `rgb(${mix[0]},${mix[1]},${mix[2]})`; ctx.fillRect(0, 28, w, H - 28);
      ctx.fillStyle = c.sky; ctx.fillRect(0, 0, w, 28);
      // current particles
      const u = M.tide(t, umax.get());
      ctx.fillStyle = S.isDark() ? "rgba(255,255,255,0.35)" : "rgba(40,60,80,0.35)";
      particles.forEach((pp) => {
        pp.x += u * dt * 0.9; if (pp.x > 1) pp.x -= 1;
        ctx.fillRect(pp.x * w, 34 + pp.y * (H - 44), 6, 1.5);
      });
      // cage
      const x0 = w * 0.3, x1 = w * 0.7, top = 36, bot = H - 30;
      ctx.fillStyle = c.steel; ctx.fillRect(x0 - 6, top - 8, x1 - x0 + 12, 5);
      ctx.strokeStyle = S.isDark() ? "rgba(220,220,220,0.55)" : "rgba(60,60,60,0.5)";
      ctx.lineWidth = 1 + block.get() / 20;
      ctx.strokeRect(x0, top, x1 - x0, bot - top);
      if (block.get() > 0) {
        ctx.fillStyle = S.isDark() ? "rgba(120,160,90,0.6)" : "rgba(80,120,60,0.55)";
        const nDots = block.get();
        for (let i = 0; i < nDots; i++) {
          const side = i % 4, f = ((i * 37) % 100) / 100;
          const px = side === 0 ? x0 : side === 1 ? x1 : x0 + f * (x1 - x0);
          const py = side < 2 ? top + f * (bot - top) : bot;
          ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2); ctx.fill();
        }
      }
      // fish: slower and near the surface when oxygen is low
      const lazy = 1 - 0.7 * bad;
      fish.forEach((f) => {
        f.x += f.v * f.dir * dt * lazy; if (f.x > 1) { f.x = 1; f.dir = -1; } if (f.x < 0) { f.x = 0; f.dir = 1; }
        const targetY = bad > 0.5 ? f.y * 0.35 : f.y;
        const xx = x0 + 10 + f.x * (x1 - x0 - 20), yy = top + 10 + targetY * (bot - top - 20) + Math.sin(t * 2 + f.ph) * 2;
        const len = 10 + Math.cbrt(wkg.get()) * 6;
        ctx.save(); ctx.translate(xx, yy); ctx.scale(f.dir, 1);
        ctx.fillStyle = c.s2;
        ctx.beginPath(); ctx.ellipse(0, 0, len / 2, len / 6.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-len / 2 + 1, 0); ctx.lineTo(-len / 2 - len / 4, -len / 6); ctx.lineTo(-len / 2 - len / 4, len / 6); ctx.closePath(); ctx.fill();
        ctx.restore();
      });
      if (oxyT.get()) {
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        for (let i = 0; i < 12; i++) { const ph = (t * 0.8 + i / 12) % 1; ctx.beginPath(); ctx.arc(x0 + ((i * 53) % 100) / 100 * (x1 - x0), bot - ph * (bot - top), 1.8, 0, Math.PI * 2); ctx.fill(); }
      }
      // labels
      ctx.fillStyle = c.text; ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "left";
      const hd = t % 24;
      ctx.fillText("Time " + String(Math.floor(hd)).padStart(2, "0") + ":" + String(Math.floor((hd % 1) * 60)).padStart(2, "0") + (feeding(t) ? "  · feeding" : ""), 10, 18);
      ctx.textAlign = "right";
      ctx.fillText("O₂ " + sat.toFixed(0) + "%" + (sat < los ? "  ⚠ below limiting level" : sat < ft ? "  ▲ fish eat less" : ""), w - 10, 18);
      ctx.font = "12px system-ui, sans-serif"; ctx.fillStyle = c.text2; ctx.textAlign = "left";
      ctx.fillText("current " + u.toFixed(2) + " m/s →", 10, H - 10);
      if (eventH > 0) { ctx.textAlign = "right"; ctx.fillText("low-oxygen water mass passing", w - 10, H - 10); }
    }

    const anim = S.animate(root, (dt) => {
      simulate(speed.get() * dt);
      draw(dt);
      uiAcc += dt;
      if (uiAcc > 0.25) { uiAcc = 0; render(); }
    });
    render();
  });
})();
