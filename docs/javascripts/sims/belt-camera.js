/*
 * Belt camera simulator.
 * True belt PSD (Rosin-Rammler) -> surface layer (segregation) -> partial visibility
 * -> detection limit -> shape-factor error -> finite sample noise
 * -> raw camera PSD -> fines correction (RR fit above the limit, extrapolated down)
 * -> optional belt-cut calibration.
 */
(function () {
  "use strict";
  const S = window.DKSim;

  S.onReady(function () {
    const root = S.mount("sim-belt");
    if (!root) return;

    const EDGES = S.logspace(0.3, 1200, 73); // 72 bins
    const NB = EDGES.length - 1;
    const MID = Array.from({ length: NB }, (_, i) => Math.sqrt(EDGES[i] * EDGES[i + 1]));
    const UPPER = EDGES.slice(1);
    const FINES_MM = 25;
    const PARTIAL_FACTOR = 0.65; // a partly hidden rock looks ~35% smaller
    const PARTICLES_PER_FRAME = 600;
    const BELT_MM = 1800;
    const rand = Math.random;

    // ---------------- layout ----------------
    const layout = S.el("div", { class: "sim-layout" });
    const main = S.el("div"), side = S.el("div");
    layout.append(main, side);
    root.append(layout);
    const stage = S.el("div", { class: "sim-stage" });
    const canvas = S.el("canvas", { role: "img", "aria-label": "Animated conveyor belt seen from above, and its cross-section" });
    stage.append(canvas);
    main.append(stage);
    main.append(S.el("div", { class: "sim-note", text: "Left: belt seen from above. The orange frame is the camera's field of view; outlines show what it detects (dashed = partly hidden rock). Right: cross-section of the same belt. Fines sink to the bottom where the camera cannot see them." }));

    // ---------------- controls ----------------
    const pTrue = S.panel(side, "True material on the belt");
    const tP80 = S.slider(pTrue, { label: "True P80", min: 40, max: 250, step: 1, value: 120, format: (v) => v.toFixed(0) + " mm", onInput: changed });
    const tN = S.slider(pTrue, { label: "Uniformity n", min: 0.5, max: 1.8, step: 0.05, value: 0.85, format: (v) => v.toFixed(2), hint: "Lower n = more fines and more boulders.", onInput: changed });

    const pBelt = S.panel(side, "Belt conditions");
    const seg = S.slider(pBelt, { label: "Segregation (fines sink)", min: 0, max: 1.5, step: 0.05, value: 0.3, format: (v) => v.toFixed(2), hint: "0 = perfectly mixed. Higher = the top layer is coarser than the whole belt.", onInput: changed });

    const pCam = S.panel(side, "Camera");
    const det = S.slider(pCam, { label: "Detection limit", min: 2, max: 40, log: true, value: 10, format: (v) => v.toFixed(1) + " mm", hint: "Smallest rock the camera can segment reliably (pixels × resolution).", onInput: changed });
    const occ = S.slider(pCam, { label: "Partly hidden rocks", min: 0, max: 0.6, step: 0.05, value: 0.2, format: (v) => (v * 100).toFixed(0) + "%", hint: "Share of rocks overlapped by others; they look smaller than they are.", onInput: changed });
    const shape = S.slider(pCam, { label: "2D→3D shape factor error", min: 0.8, max: 1.25, step: 0.01, value: 1, format: (v) => "×" + v.toFixed(2), hint: "1.00 = shape assumption correct. Above 1 = sizes reported too big.", onInput: changed });
    const win = S.slider(pCam, { label: "Averaging window", min: 1, max: 120, log: true, value: 20, format: (v) => v.toFixed(0) + " frames", hint: "More frames → steadier number, slower response.", onInput: changed });
    const noiseT = S.toggle(pCam, { label: "Live sampling noise", value: true, onChange: changed });
    const showDet = S.toggle(pCam, { label: "Show detections", value: true });

    const pCor = S.panel(side, "Correction");
    const finesT = S.toggle(pCor, { label: "Fines correction (fit + extrapolate)", value: true, onChange: changed });
    S.button(pCor, "Do a belt cut (calibrate)", calibrate, "primary");
    S.button(pCor, "Remove calibration", () => { cal = null; changed(); });
    const calNote = S.el("div", { class: "sim-note" });
    pCor.append(calNote);

    // ---------------- outputs ----------------
    const reads = S.readouts(main, [
      { key: "tp80", label: "True P80", sub: "sieve of the whole belt" },
      { key: "rp80", label: "Camera raw P80", sub: "only what is visible" },
      { key: "ep80", label: "Estimated P80", sub: "after corrections" },
      { key: "tf", label: "True % < 25 mm" },
      { key: "ef", label: "Estimated % < 25 mm" }
    ]);
    const chart = new S.LineChart(main, {
      title: "Cumulative % passing: truth vs. what the camera reports",
      height: 330, logX: true, xDomain: [1, 1000], yDomain: [0, 1],
      xTicks: [1, 2, 5, 10, 25, 50, 100, 200, 500, 1000], yTicks: [0, 0.2, 0.4, 0.6, 0.8, 1],
      xLabel: "Particle size (mm, log scale)", yLabel: "% passing (by mass)",
      xFormat: String, yFormat: (v, tip) => (v * 100).toFixed(tip ? 1 : 0) + "%", tipX: (v) => S.fmt.mm(v)
    });
    const trend = new S.LineChart(main, {
      title: "P80 over time (what the operator sees on the screen)",
      height: 190, logX: false, xDomain: [-60, 0], yDomain: "auto",
      xTicks: [-60, -45, -30, -15, 0], xFormat: (v) => v + " s", yFormat: (v, tip) => v.toFixed(tip ? 1 : 0) + (tip ? " mm" : ""),
      xLabel: "time (s)", yLabel: "P80 (mm)", tipX: (v) => v.toFixed(0) + " s"
    });
    const table = S.table(main, ["Curve", "P20", "P50", "P80", "% < 25 mm"]);

    // ---------------- model ----------------
    let cal = null;
    let model = null;
    const trendData = [];
    let simTime = 0, sampleT = 0;

    // True material: Rosin-Rammler truncated at a top size (the crusher limits the largest rocks).
    // xc is solved so that the truncated curve has exactly the chosen P80.
    const TOP_FACTOR = 2.5;
    function trueParams() {
      const n = tN.get(), p80 = tP80.get(), xmax = TOP_FACTOR * p80;
      const Ft = (x, xc) => (x >= xmax ? 1 : S.psd.rr(x, xc, n) / S.psd.rr(xmax, xc, n));
      let lo = p80 / 20, hi = p80 * 3;
      for (let i = 0; i < 60; i++) {
        const mid = Math.sqrt(lo * hi);
        if (Ft(p80, mid) > 0.8) lo = mid; else hi = mid;
      }
      const xc = Math.sqrt(lo * hi);
      return { xc, n, xmax, F: (x) => Ft(x, xc), inv: (u) => S.psd.rrInv(u * S.psd.rr(xmax, xc, n), xc, n) };
    }

    function cumFromMass(mass) {
      const tot = mass.reduce((a, b) => a + b, 0) || 1;
      let acc = 0;
      return mass.map((m) => (acc += m) / tot);
    }

    function fitRR(cum, Lf) {
      // conditional RR fit above Lf: Pc(x) = 1 - exp(-((x/xc)^n - (Lf/xc)^n))
      const P0 = S.psd.at(UPPER, cum, Lf);
      const pts = [];
      for (let i = 0; i < NB; i++) {
        if (UPPER[i] <= Lf) continue;
        const pc = (cum[i] - P0) / Math.max(1 - P0, 1e-9);
        if (pc > 0.01 && pc < 0.995) pts.push([UPPER[i], pc]);
      }
      if (pts.length < 3) return null;
      let best = null;
      const search = (nLo, nHi, nStep, lxLo, lxHi, lxSteps) => {
        for (let n = nLo; n <= nHi + 1e-9; n += nStep) {
          for (let k = 0; k <= lxSteps; k++) {
            const xc = Math.exp(lxLo + ((lxHi - lxLo) * k) / lxSteps);
            const base = Math.pow(Lf / xc, n);
            let err = 0;
            for (const [x, p] of pts) {
              const m = 1 - Math.exp(-(Math.pow(x / xc, n) - base));
              err += (m - p) * (m - p);
            }
            if (!best || err < best.err) best = { xc, n, err };
          }
        }
      };
      search(0.35, 2.6, 0.05, Math.log(2), Math.log(2000), 90);
      const b0 = best;
      search(Math.max(0.3, b0.n - 0.05), b0.n + 0.05, 0.005, Math.log(b0.xc) - 0.08, Math.log(b0.xc) + 0.08, 40);
      return best;
    }

    function compute(withNoise) {
      const tp = trueParams();
      const F = tp.F;
      const mTrue = MID.map((_, i) => F(EDGES[i + 1]) - F(EDGES[i]));
      mTrue[NB - 1] += 1 - F(EDGES[NB]);
      mTrue[0] += F(EDGES[0]);
      const trueCum = cumFromMass(mTrue);
      const d50 = S.psd.percentile(UPPER, trueCum, 0.5);

      // surface layer (segregation enriches coarse on top)
      const sigma = seg.get();
      const surf = mTrue.map((m, i) => m * Math.pow(MID[i] / d50, sigma));
      const sTot = surf.reduce((a, b) => a + b, 0);
      const num = surf.map((m, i) => m / sTot / Math.pow(MID[i], 3));

      // camera measurement
      const L = det.get(), phi = occ.get(), k = shape.get();
      const entries = [];
      for (let i = 0; i < NB; i++) {
        entries.push([MID[i], num[i] * (1 - phi)]);
        entries.push([MID[i] * PARTIAL_FACTOR, num[i] * phi]);
      }
      const detected = entries.map(([dm, nn]) => [dm * k, nn * S.clamp((dm - L) / (0.5 * L), 0, 1)]);
      const rawMass = new Array(NB).fill(0);
      const totalN = detected.reduce((a, [, nn]) => a + nn, 0) || 1;
      const N = PARTICLES_PER_FRAME * win.get();
      detected.forEach(([dr, nn]) => {
        if (nn <= 0) return;
        let count = (nn / totalN) * N;
        if (withNoise) count = S.poisson(count, rand);
        if (count <= 0) return;
        let bi = 0;
        while (bi < NB - 1 && EDGES[bi + 1] < dr) bi++;
        rawMass[bi] += count * Math.pow(dr, 3);
      });
      const rawCum = cumFromMass(rawMass);

      // fines correction
      let est = null, estCum = rawCum;
      if (finesT.get()) {
        est = fitRR(rawCum, 1.5 * L * k);
        if (est) estCum = UPPER.map((x) => S.psd.rr(x, est.xc, est.n));
      }
      let calCum = null;
      if (cal && est) {
        calCum = UPPER.map((x) => S.psd.rr(x, est.xc * cal.a, est.n * cal.b));
      }
      return { tp, trueCum, rawCum, estCum, est, calCum, num, sigma, d50 };
    }

    function calibrate() {
      const m = compute(false);
      if (!m.est) { calNote.textContent = "Calibration needs the fines correction switched on."; return; }
      const truth = fitRR(m.trueCum, EDGES[0]);
      cal = {
        a: truth.xc / m.est.xc, b: truth.n / m.est.n,
        when: "P80 " + tP80.get().toFixed(0) + " mm, n " + tN.get().toFixed(2) + ", segregation " + seg.get().toFixed(2) + ", limit " + det.get().toFixed(1) + " mm"
      };
      changed();
    }

    // ---------------- render outputs ----------------
    function renderOutputs(m) {
      model = m;
      const P = (cum, p) => S.psd.percentile(UPPER, cum, p);
      const finalCum = m.calCum || m.estCum;
      const tp80 = P(m.trueCum, 0.8), rp80 = P(m.rawCum, 0.8), ep80 = P(finalCum, 0.8);
      const tf = S.psd.at(UPPER, m.trueCum, FINES_MM), ef = S.psd.at(UPPER, finalCum, FINES_MM);
      const errP = (ep80 - tp80) / tp80;
      const errStatus = (e) => (Math.abs(e) < 0.05 ? "good" : Math.abs(e) < 0.15 ? "warning" : "critical");
      reads.set("tp80", S.fmt.mm(tp80));
      reads.set("rp80", S.fmt.mm(rp80) + "  (" + signed((rp80 - tp80) / tp80) + ")", errStatus((rp80 - tp80) / tp80));
      reads.set("ep80", S.fmt.mm(ep80) + "  (" + signed(errP) + ")", errStatus(errP));
      reads.set("tf", S.fmt.pct(tf));
      reads.set("ef", S.fmt.pct(ef) + "  (" + (ef - tf >= 0 ? "+" : "") + ((ef - tf) * 100).toFixed(1) + " pts)", errStatus((ef - tf) / Math.max(tf, 0.01)));

      const series = [
        { name: "True belt PSD (sieving)", color: "s1", points: UPPER.map((x, i) => [x, m.trueCum[i]]) },
        { name: "Camera raw (visible only)", color: "s2", dash: [2, 3], points: UPPER.map((x, i) => [x, m.rawCum[i]]) }
      ];
      if (finesT.get()) series.push({ name: cal ? "Estimated (corrected + calibrated)" : "Estimated (fines corrected)", color: "s3", dash: [7, 4], points: UPPER.map((x, i) => [x, finalCum[i]]) });
      chart.set({
        series,
        bands: [{ x0: 1, x1: det.get(), label: "camera can't see" }],
        vlines: [{ x: FINES_MM, label: "25 mm" }],
        hlines: [{ y: 0.8, dash: [2, 4] }],
        markers: [{ x: tp80, y: 0.8, color: "s1" }]
      });

      const row = (name, cum) => [name, S.fmt.mm(P(cum, 0.2)), S.fmt.mm(P(cum, 0.5)), S.fmt.mm(P(cum, 0.8)), S.fmt.pct(S.psd.at(UPPER, cum, FINES_MM))];
      const rows = [row("True", m.trueCum), row("Camera raw", m.rawCum)];
      if (finesT.get()) rows.push(row("Estimated", finalCum));
      table.setRows(rows);

      calNote.textContent = cal
        ? "Calibrated at: " + cal.when + ". Change the conditions to see the calibration drift."
        : "Not calibrated. A belt cut compares the camera with a sieved sample of the whole belt.";
      return { tp80, ep80 };
    }
    function signed(v) { return (v >= 0 ? "+" : "") + (v * 100).toFixed(0) + "%"; }

    let pending = false;
    function changed() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        renderOutputs(compute(noiseT.get()));
        buildVisuals();
      });
    }

    // ---------------- animation ----------------
    let rocks = [], crossParticles = [], finesShare = 0.3, spawnAcc = 0, pxPerMm = 0.1, sampler = null;

    function buildVisuals() {
      if (!model) return;
      // visible-size sampler from surface count distribution (sizes drawable at this scale)
      const minMm = 2.4 / Math.max(pxPerMm, 0.01);
      const cdf = [];
      let acc = 0, areaVis = 0, areaAll = 0;
      for (let i = 0; i < NB; i++) {
        const a = model.num[i] * MID[i] * MID[i];
        areaAll += a;
        if (MID[i] >= minMm) { acc += model.num[i]; areaVis += a; }
        cdf.push(acc);
      }
      sampler = { cdf, total: acc };
      finesShare = 1 - areaVis / (areaAll || 1);
      // expected drawn area per rock
      let ea = 0;
      for (let i = 0; i < NB; i++) if (MID[i] >= minMm) ea += (model.num[i] / acc) * Math.PI * Math.pow((MID[i] * pxPerMm) / 2, 2);
      sampler.ea = ea || 1;
      buildCross();
    }

    function sampleSize() {
      const u = rand() * sampler.total;
      let i = 0;
      while (i < NB - 1 && sampler.cdf[i] < u) i++;
      return EDGES[i] * Math.pow(EDGES[i + 1] / EDGES[i], rand());
    }

    function makeRock(x, y) {
      const d = sampleSize();
      const hidden = rand() < occ.get();
      const seen = (hidden ? d * PARTIAL_FACTOR : d);
      const pDet = S.clamp((seen - det.get()) / (0.5 * det.get()), 0, 1);
      return { x, y, d, hidden, detected: rand() < pDet, shape: S.rockShape(rand), shade: Math.floor(rand() * 5) };
    }

    function buildCross() {
      const r = S.rng(7);
      crossParticles = [];
      const sigma = model.sigma;
      const tp = model.tp;
      for (let i = 0; i < 230; i++) {
        // sample by mass from the true distribution, show size and height
        const d = Math.max(4, tp.inv(Math.min(0.999, r())));
        const z = Math.log(d / model.d50) / 1.4;
        const h = sigma < 0.01 ? r() : S.clamp(0.5 + sigma * 0.3 * z + (r() - 0.5) * (1.1 - sigma * 0.45), 0.03, 0.97);
        crossParticles.push({ d, u: r() * 2 - 1, h, shape: S.rockShape(r), shade: Math.floor(r() * 5) });
      }
      crossParticles.sort((a, b) => a.h - b.h);
    }

    let geo = null;
    function layoutGeo(w) {
      const stacked = w < 640;
      const h = stacked ? 460 : 280;
      const topW = stacked ? w : Math.round(w * 0.62);
      return {
        stacked, h,
        top: { x: 0, y: 0, w: topW, h: stacked ? 260 : h },
        cross: stacked ? { x: 0, y: 260, w, h: 200 } : { x: topW, y: 0, w: w - topW, h }
      };
    }

    function step(dt) {
      if (!model || !sampler) return;
      const c = S.colors();
      const w = stage.clientWidth;
      const g = layoutGeo(w);
      if (!geo || geo.top.w !== g.top.w || geo.h !== g.h) {
        geo = g;
        const beltPx = geo.top.h - 50;
        const newPx = beltPx / BELT_MM;
        if (Math.abs(newPx - pxPerMm) > 1e-6) { pxPerMm = newPx; buildVisuals(); rocks = []; prefill(); }
      }
      const { ctx } = S.fitCanvas(canvas, geo.h);
      const T = geo.top;
      const beltY0 = T.y + 25, beltY1 = T.y + T.h - 25;
      const speedPx = 70;

      // spawn & move
      const dx = speedPx * dt;
      spawnAcc += ((beltY1 - beltY0) * (1 - finesShare) * 1.05 * dx) / sampler.ea;
      let guard = 0;
      while (spawnAcc >= 1 && guard++ < 60) {
        spawnAcc -= 1;
        if (rocks.length < 1100) rocks.push(makeRock(-30, beltY0 + rand() * (beltY1 - beltY0)));
      }
      rocks.forEach((r) => (r.x += dx));
      rocks = rocks.filter((r) => r.x < T.w + 40);

      // ---- draw top view ----
      ctx.clearRect(0, 0, w, geo.h);
      ctx.fillStyle = c.sky; ctx.fillRect(0, 0, w, geo.h);
      ctx.fillStyle = c.beltEdge; ctx.fillRect(T.x, beltY0 - 6, T.w, beltY1 - beltY0 + 12);
      ctx.fillStyle = c.belt; ctx.fillRect(T.x, beltY0, T.w, beltY1 - beltY0);
      ctx.globalAlpha = 0.35 + 0.6 * finesShare;
      ctx.fillStyle = c.fines; ctx.fillRect(T.x, beltY0 + 2, T.w, beltY1 - beltY0 - 4);
      ctx.globalAlpha = 1;
      // fines texture
      const r = S.rng(3);
      const off = (simTime * speedPx) % 40;
      ctx.fillStyle = c.rock[2];
      const dots = Math.round(finesShare * 900);
      for (let i = 0; i < dots; i++) {
        const x = (r() * (T.w + 40) + off) % (T.w + 40) - 20;
        ctx.fillRect(x, beltY0 + r() * (beltY1 - beltY0), 1.2, 1.2);
      }
      ctx.save();
      ctx.beginPath(); ctx.rect(T.x, beltY0, T.w, beltY1 - beltY0); ctx.clip();
      const radius = (rk) => Math.max(1.2, (rk.d * pxPerMm) / 2);
      rocks.forEach((rk) => { if (rk.hidden) S.drawRock(ctx, rk.x, rk.y, radius(rk), rk.shape, c.rock[rk.shade]); });
      rocks.forEach((rk) => { if (!rk.hidden) S.drawRock(ctx, rk.x, rk.y, radius(rk), rk.shape, c.rock[rk.shade], "rgba(0,0,0,0.25)", 0.6); });
      // camera frame + detections
      const fx0 = T.x + T.w * 0.52, fx1 = T.x + T.w * 0.86;
      if (showDet.get()) {
        rocks.forEach((rk) => {
          if (!rk.detected || rk.x < fx0 || rk.x > fx1) return;
          const rad = radius(rk) * (rk.hidden ? PARTIAL_FACTOR : 1) * shape.get();
          ctx.setLineDash(rk.hidden ? [3, 2] : []);
          S.drawRock(ctx, rk.x, rk.y, rad + 0.8, rk.shape, null, c.s2, 1.4);
        });
        ctx.setLineDash([]);
      }
      ctx.restore();
      ctx.strokeStyle = c.s2; ctx.lineWidth = 2; ctx.strokeRect(fx0, beltY0 - 10, fx1 - fx0, beltY1 - beltY0 + 20);
      ctx.fillStyle = c.text; ctx.font = "600 11px system-ui, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "bottom";
      ctx.fillText("📷 camera field of view", fx0, beltY0 - 12);
      ctx.fillStyle = c.text2; ctx.font = "11px system-ui, sans-serif"; ctx.textBaseline = "top";
      ctx.fillText("belt moves →   width ≈ 1.8 m", T.x + 8, beltY1 + 8);

      drawCross(ctx, c, geo.cross);
    }

    function drawCross(ctx, c, R) {
      const pad = 18;
      const cx = R.x + R.w / 2, bottom = R.y + R.h - 34;
      const halfTop = Math.min(R.w / 2 - pad, 160), halfBot = halfTop * 0.42;
      const troughH = Math.min(70, R.h * 0.3);
      const pileH = Math.min(R.h * 0.62, halfTop * 0.95);
      const csScale = (2 * halfTop) / BELT_MM;
      ctx.fillStyle = c.text; ctx.font = "600 11px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText("Cross-section (side view)", cx, R.y + 6);

      // trough belt
      ctx.strokeStyle = c.beltEdge; ctx.lineWidth = 5; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(cx - halfTop, bottom - troughH); ctx.lineTo(cx - halfBot, bottom); ctx.lineTo(cx + halfBot, bottom); ctx.lineTo(cx + halfTop, bottom - troughH); ctx.stroke();
      // material profile
      const surfY = (u) => bottom - pileH * (1 - u * u * 0.85);
      const leftAt = (y) => { const t = S.clamp((bottom - y) / troughH, 0, 1); return halfBot + (halfTop - halfBot) * t; };
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - halfBot, bottom);
      for (let i = 0; i <= 40; i++) { const u = -1 + (2 * i) / 40; const y = surfY(u); ctx.lineTo(cx + u * leftAt(y), y); }
      ctx.lineTo(cx + halfBot, bottom);
      ctx.closePath();
      ctx.fillStyle = c.fines; ctx.fill();
      ctx.clip();
      // fines density by layer: more at the bottom when segregated
      const sigma = model.sigma;
      const r = S.rng(5);
      ctx.fillStyle = c.rock[2];
      for (let i = 0; i < 1400; i++) {
        const h = r();
        const keep = 1 - sigma * 0.55 * (h - 0.35);
        if (r() > S.clamp(keep, 0.05, 1)) continue;
        const u = r() * 2 - 1;
        const y = bottom - h * pileH;
        ctx.fillRect(cx + u * leftAt(y), y, 1.3, 1.3);
      }
      crossParticles.forEach((p) => {
        const y = bottom - p.h * (bottom - surfY(p.u));
        const x = cx + p.u * leftAt(y) * 0.92;
        S.drawRock(ctx, x, y, Math.max(1.3, (p.d * csScale) / 2), p.shape, c.rock[p.shade], "rgba(0,0,0,0.25)", 0.5);
      });
      ctx.restore();
      // "camera sees" bracket
      ctx.strokeStyle = c.s2; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) { const u = -0.95 + (1.9 * i) / 40; const y = surfY(u) - 4; const x = cx + u * leftAt(y); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
      ctx.fillStyle = c.text; ctx.font = "11px system-ui, sans-serif"; ctx.textBaseline = "bottom";
      ctx.fillText("camera sees only this surface", cx, surfY(0) - 10);
      ctx.fillStyle = c.text2; ctx.textBaseline = "top";
      ctx.fillText(sigma > 0.2 ? "fines concentrated at the bottom" : "well mixed", cx, bottom + 8);
    }

    function prefill() {
      if (!geo || !sampler) return;
      const T = geo.top;
      const beltY0 = T.y + 25, beltY1 = T.y + T.h - 25;
      const count = Math.min(1000, ((beltY1 - beltY0) * (1 - finesShare) * 1.05 * (T.w + 30)) / sampler.ea);
      for (let i = 0; i < count; i++) rocks.push(makeRock(-30 + rand() * (T.w + 60), beltY0 + rand() * (beltY1 - beltY0)));
    }

    S.animate(root, (dt) => {
      simTime += dt;
      sampleT += dt;
      if (sampleT > 0.5) {
        sampleT = 0;
        const m = noiseT.get() ? compute(true) : model ? model : compute(false);
        const out = renderOutputs(m);
        trendData.push([simTime, out.tp80, out.ep80]);
        while (trendData.length && trendData[0][0] < simTime - 60) trendData.shift();
        trend.set({
          series: [
            { name: "True P80", color: "s1", points: trendData.map(([t, a]) => [t - simTime, a]) },
            { name: "Camera estimated P80", color: "s3", dash: [7, 4], points: trendData.map(([t, , b]) => [t - simTime, b]) }
          ]
        });
      }
      step(dt);
    });

    renderOutputs(compute(noiseT.get()));
    buildVisuals();
  });
})();
