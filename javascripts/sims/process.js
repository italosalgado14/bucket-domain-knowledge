/*
 * Animated process overview: pit -> trucks -> primary crusher -> belt -> stockpile
 * -> feeders -> SAG feed belt (camera) -> SAG mill -> ball mill -> cyclone -> flotation.
 * Each drawn rock on the belts represents the same tonnage, so the P80 of the drawn
 * rocks approximates the mass-based F80.
 */
(function () {
  "use strict";
  const S = window.DKSim;

  S.onReady(function () {
    const root = S.mount("sim-process");
    if (!root) return;

    const VW = 1000, VH = 420, GROUND = 345;

    // ---------------- layout ----------------
    const layout = S.el("div", { class: "sim-layout sim-wide" });
    const left = S.el("div"), right = S.el("div");
    layout.append(left, right);
    root.append(layout);
    const stage = S.el("div", { class: "sim-stage" });
    const canvas = S.el("canvas", { role: "img", "aria-label": "Animated diagram of a copper concentrator, from mine to flotation" });
    stage.append(canvas);
    left.append(stage);
    const info = S.el("div", { class: "sim-info" });
    left.append(info);
    const reads = S.readouts(left, [
      { key: "f80", label: "Camera B: SAG feed F80", sub: "from rocks passing under the camera" },
      { key: "load", label: "SAG mill load", sub: "illustrative response to feed size" },
      { key: "pile", label: "Stockpile level", sub: "buffer between mine and mill" }
    ]);

    const ctlPanel = S.panel(right, "Controls");
    const playBtn = S.button(ctlPanel, "Pause", () => {
      if (anim.running) { anim.pause(); playBtn.textContent = "Play"; }
      else { anim.play(); playBtn.textContent = "Pause"; }
    }, "primary");
    const speed = S.slider(ctlPanel, { label: "Animation speed", min: 0.25, max: 3, step: 0.25, value: 1, format: (v) => v.toFixed(2) + "×" });
    const css = S.slider(ctlPanel, {
      label: "Crusher gap (CSS)", min: 110, max: 230, step: 5, value: 165,
      format: (v) => v.toFixed(0) + " mm",
      hint: "Smaller gap → finer crusher product. Watch the rock sizes on the belts and camera B."
    });
    const blend = S.slider(ctlPanel, {
      label: "Feeder blend (edge ↔ centre)", min: 0, max: 1, step: 0.05, value: 0.4,
      format: (v) => (v * 100).toFixed(0) + "% centre",
      hint: "Because of segregation, centre feeders give finer ore and edge feeders coarser ore."
    });
    const labelsT = S.toggle(ctlPanel, { label: "Show labels", value: true });
    ctlPanel.append(S.el("div", { class: "sim-note", text: "Hover over (or tap) any equipment to read what it does." }));

    // ---------------- equipment info ----------------
    const ZONES = [
      { x: 0, y: 330, w: 150, h: 70, t: "Open pit and blasting (tronadura)", d: "Rock is drilled and blasted. Blast design (powder factor, pattern) sets the first size distribution, often with boulders up to ~1 m. Fines created here help the SAG mill: this is the Mine-to-Mill idea." },
      { x: 150, y: 250, w: 70, h: 95, t: "Haul trucks (CAEX)", d: "Trucks of 200–400 t carry run-of-mine rock to the primary crusher. Material from different blasts and ore types gets mixed along the way." },
      { x: 220, y: 245, w: 70, h: 100, t: "Primary gyratory crusher", d: "Breaks ROM rock to roughly 150–250 mm. The closed side setting (CSS) controls the product size; liner wear opens the gap over weeks." },
      { x: 290, y: 200, w: 90, h: 90, t: "Camera A: crusher product", d: "Monitors whether the crusher is doing its job (CSS, liner wear, blockages)." },
      { x: 360, y: 160, w: 280, h: 185, t: "Coarse ore stockpile (acopio)", d: "A buffer of hours to days. Material segregates as it is dumped: coarse rocks roll to the edges, fines stay in the centre." },
      { x: 400, y: 345, w: 200, h: 25, t: "Apron feeders (alimentadores)", d: "Feeders under the pile. Centre feeders deliver finer ore, edge feeders coarser ore. Changing the feeder ratio blends the SAG feed." },
      { x: 610, y: 345, w: 100, h: 50, t: "Camera B: SAG feed belt", d: "The most valuable measurement point. The camera sees only the top surface of the moving material and estimates the full size distribution." },
      { x: 735, y: 165, w: 130, h: 140, t: "SAG mill", d: "Large rotating drum where rock breaks itself, helped by steel balls. Usually the plant bottleneck. Coarser or harder feed → load builds up → throughput must be cut." },
      { x: 865, y: 300, w: 50, h: 50, t: "Ball mill", d: "Grinds the SAG product further, down to the flotation size (P80 ≈ 150–250 µm)." },
      { x: 905, y: 195, w: 40, h: 90, t: "Hydrocyclones", d: "Classify the slurry: fine overflow goes to flotation, coarse underflow returns to the ball mill." },
      { x: 940, y: 290, w: 60, h: 65, t: "Flotation cells", d: "Air bubbles carry copper sulphide minerals into the froth; the rest becomes tailings (relaves)." }
    ];
    function showInfo(z) {
      info.textContent = "";
      if (!z) {
        info.append(S.el("strong", { text: "Copper concentrator, from mine to flotation" }),
          S.el("span", { text: "Rocks are drawn so that each one represents the same tonnage. Change the crusher gap or the feeder blend and see what reaches the SAG mill." }));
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
    let hoverZone = null;

    // ---------------- geometry ----------------
    const roadPath = new S.Path([[60, 376], [132, 376], [160, 345], [200, 254], [214, 254]]);
    const belt1 = new S.Path([[258, 338], [500, 150]]);
    const belt2 = new S.Path([[420, 380], [705, 380], [745, 262]]);
    const slurryPath = new S.Path([[868, 252], [874, 300], [885, 320], [908, 333], [921, 333], [922, 214], [925, 207], [960, 207], [968, 300]]);
    const camA = { belt: belt1, at: 0.4 };
    const camBx = [630, 680]; // FOV on belt2 (x-range of horizontal section)
    const feeders = [
      { x: 448, factor: 1.3 },
      { x: 500, factor: 0.72 },
      { x: 552, factor: 1.3 }
    ];
    const mill = { cx: 800, cy: 235, r: 60, angle: 0 };

    // ---------------- state ----------------
    const rand = Math.random;
    const trucks = [
      { s: 0, dir: 1, state: "drive", t: 0 },
      { s: roadPath.len * 0.55, dir: -1, state: "drive", t: 0 }
    ];
    let crusherQueue = 40;
    let pileLevel = 0.75; // 0..1
    let millLoad = 0.75, millAngle = 0;
    const falling = []; // ROM rocks falling into crusher
    const onBelt1 = [], dropping = [], onBelt2 = [], drops = [];
    const camSizes = [];
    let spawn1 = 0, spawn2 = 0, spawnSlurry = 0, blastT = 0;
    const puffs = [];
    const bubbles = Array.from({ length: 18 }, () => ({ x: 945 + rand() * 48, y: 300 + rand() * 45, v: 10 + rand() * 12 }));

    // pile texture (segregated): fixed seed so it looks stable
    const pileRocks = [];
    (function () {
      const r = S.rng(11);
      for (let i = 0; i < 420; i++) {
        const u = r() * 2 - 1; // -1..1 across pile
        const v = r();
        const edge = Math.abs(u);
        const size = 1 + Math.pow(edge, 1.6) * 5.5 * (0.5 + r());
        pileRocks.push({ u, v, size, shape: S.rockShape(r), shade: Math.floor(r() * 5) });
      }
    })();
    // mill charge particles
    const charge = Array.from({ length: 46 }, (_, i) => ({
      ph: i / 46 + Math.random() * 0.02, rr: 0.55 + Math.random() * 0.38, ball: Math.random() < 0.3,
      shape: S.rockShape(Math.random), shade: Math.floor(Math.random() * 5)
    }));

    // crusher product: Rosin-Rammler, P80 ≈ CSS (simplified), sampled by mass
    const N_CRUSH = 0.9;
    function sampleCrusherSize() {
      const p80 = css.get();
      const xc = p80 / Math.pow(-Math.log(0.2), 1 / N_CRUSH);
      return S.psd.rrInv(Math.min(0.999, rand()), xc, N_CRUSH);
    }
    const radiusPx = (mm) => Math.min(13, 1.2 + mm / 30);

    function newRock(size) {
      return { size, shape: S.rockShape(rand), shade: Math.floor(rand() * 5), s: 0, jitter: (rand() - 0.5) * 4 };
    }

    // ---------------- update ----------------
    function update(dt) {
      dt *= speed.get();

      // blasting
      blastT += dt;
      if (blastT > 9) {
        blastT = 0;
        for (let i = 0; i < 14; i++) puffs.push({ x: 40 + rand() * 50, y: 355, vx: (rand() - 0.5) * 60, vy: -40 - rand() * 60, life: 1.6, r: 4 + rand() * 6 });
      }
      puffs.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; p.life -= dt; p.r += 6 * dt; });
      for (let i = puffs.length - 1; i >= 0; i--) if (puffs[i].life <= 0) puffs.splice(i, 1);

      // trucks
      trucks.forEach((tk) => {
        if (tk.state === "drive") {
          tk.s += tk.dir * 55 * dt;
          if (tk.dir > 0 && tk.s >= roadPath.len) { tk.s = roadPath.len; tk.state = "dump"; tk.t = 0; }
          if (tk.dir < 0 && tk.s <= 0) { tk.s = 0; tk.state = "load"; tk.t = 0; }
        } else if (tk.state === "dump") {
          tk.t += dt;
          if (tk.t < 1.4 && rand() < dt * 18) falling.push({ x: 222 + rand() * 10, y: 250, vy: 0, size: 250 + rand() * 600, shape: S.rockShape(rand), shade: Math.floor(rand() * 5) });
          if (tk.t > 1.8) { tk.state = "drive"; tk.dir = -1; crusherQueue += 30; }
        } else if (tk.state === "load") {
          tk.t += dt;
          if (tk.t > 1.5) { tk.state = "drive"; tk.dir = 1; }
        }
      });
      falling.forEach((f) => { f.vy += 260 * dt; f.y += f.vy * dt; f.x += 18 * dt; });
      for (let i = falling.length - 1; i >= 0; i--) if (falling[i].y > 300) falling.splice(i, 1);

      // crusher -> belt 1
      spawn1 += dt * 5.5;
      while (spawn1 >= 1) {
        spawn1 -= 1;
        if (crusherQueue > 0) { crusherQueue -= 1; onBelt1.push(newRock(sampleCrusherSize())); }
      }
      advance(onBelt1, belt1, 62 * dt, (r) => {
        // fall onto pile: bigger rocks roll farther from the apex
        const big = NS_clamp(r.size / (css.get() * 1.4), 0, 1);
        const side = rand() < 0.5 ? -1 : 1;
        const u = side * NS_clamp(0.12 + big * 0.8 + (rand() - 0.5) * 0.35, 0, 0.98);
        dropping.push({ size: r.size, shape: r.shape, shade: r.shade, x: 500, y: 152, u, phase: 0 });
        pileLevel = Math.min(1, pileLevel + 0.0009);
      });
      dropping.forEach((d) => { d.phase += dt * 1.1; });
      for (let i = dropping.length - 1; i >= 0; i--) if (dropping[i].phase >= 1) dropping.splice(i, 1);

      // feeders -> belt 2
      spawn2 += dt * 5.2;
      const b = blend.get();
      while (spawn2 >= 1) {
        spawn2 -= 1;
        if (pileLevel < 0.08) break;
        const pick = rand();
        const f = pick < b ? feeders[1] : pick < b + (1 - b) / 2 ? feeders[0] : feeders[2];
        const rock = newRock(sampleCrusherSize() * f.factor);
        rock.s = f.x - 420;
        onBelt2.push(rock);
        pileLevel = Math.max(0, pileLevel - 0.00085);
      }
      advance(onBelt2, belt2, 58 * dt, () => { /* enters the mill */ });

      // camera B: rocks crossing the field of view (each rock = equal mass)
      onBelt2.forEach((r) => {
        const [x] = belt2.at(r.s);
        if (!r.seen && x >= camBx[0] && x <= camBx[1]) {
          r.seen = true;
          camSizes.push(r.size);
          if (camSizes.length > 220) camSizes.shift();
        }
      });

      // SAG mill: illustrative first-order response of load to feed F80
      const f80 = camF80();
      const target = NS_clamp(0.75 + 0.75 * (f80 / 160 - 1), 0.35, 1.35);
      millLoad += (target - millLoad) * Math.min(1, dt / 4);
      millAngle += dt * 0.9;

      // slurry
      spawnSlurry += dt * 9;
      while (spawnSlurry >= 1) { spawnSlurry -= 1; drops.push({ s: 0 }); }
      drops.forEach((d) => { d.s += 70 * dt; });
      for (let i = drops.length - 1; i >= 0; i--) if (drops[i].s >= slurryPath.len) drops.splice(i, 1);
      bubbles.forEach((bb) => { bb.y -= bb.v * dt; if (bb.y < 300) { bb.y = 348; bb.x = 945 + rand() * 48; } });
    }
    const NS_clamp = S.clamp;

    function advance(list, path, ds, onEnd) {
      for (let i = list.length - 1; i >= 0; i--) {
        list[i].s += ds;
        if (list[i].s >= path.len) { onEnd(list[i]); list.splice(i, 1); }
      }
    }

    function camF80() {
      if (camSizes.length < 20) return css.get();
      const s = camSizes.slice().sort((a, b) => a - b);
      return s[Math.floor(0.8 * (s.length - 1))];
    }

    // ---------------- draw ----------------
    function draw() {
      const c = S.colors();
      const w = stage.clientWidth;
      const scale = w / VW;
      const { ctx } = S.fitCanvas(canvas, VH * scale);
      ctx.save();
      ctx.scale(scale, scale);
      ctx.clearRect(0, 0, VW, VH);
      ctx.fillStyle = c.sky; ctx.fillRect(0, 0, VW, VH);

      // ground and pit
      ctx.fillStyle = c.ground;
      ctx.beginPath();
      ctx.moveTo(0, GROUND); ctx.lineTo(8, GROUND); ctx.lineTo(18, 360); ctx.lineTo(32, 360); ctx.lineTo(42, 378); ctx.lineTo(140, 378);
      ctx.lineTo(150, 360); ctx.lineTo(150, GROUND); ctx.lineTo(VW, GROUND); ctx.lineTo(VW, VH); ctx.lineTo(0, VH); ctx.closePath(); ctx.fill();
      // ramp to crusher
      ctx.beginPath(); ctx.moveTo(140, 378); ctx.lineTo(200, 256); ctx.lineTo(220, 256); ctx.lineTo(220, GROUND); ctx.lineTo(150, GROUND); ctx.closePath(); ctx.fill();
      // tunnel under the stockpile
      ctx.fillStyle = S.isDark() ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0.10)";
      ctx.fillRect(395, 348, 320, 46);

      // muckpile in pit
      for (let i = 0; i < 26; i++) {
        const rr = S.rng(100 + i);
        S.drawRock(ctx, 45 + rr() * 60, 372 - rr() * 8, 2 + rr() * 5, S.rockShape(rr), c.rock[i % 5]);
      }
      // shovel
      ctx.fillStyle = c.steelDark; ctx.fillRect(18, 352, 22, 14);
      ctx.strokeStyle = c.steelDark; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(36, 354); ctx.lineTo(52, 338); ctx.lineTo(60, 356); ctx.stroke();
      // blast puffs
      puffs.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life / 1.6) * 0.5; ctx.fillStyle = c.fines; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); });
      ctx.globalAlpha = 1;

      // trucks
      trucks.forEach((tk) => drawTruck(ctx, c, tk));

      // crusher
      ctx.fillStyle = c.steel;
      ctx.beginPath(); ctx.moveTo(220, 250); ctx.lineTo(288, 250); ctx.lineTo(268, 300); ctx.lineTo(240, 300); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c.steelDark; ctx.fillRect(232, 300, 44, 34);
      const wob = Math.sin(performance.now() / 120) * 2;
      ctx.fillStyle = c.steel;
      ctx.beginPath(); ctx.moveTo(254 + wob, 266); ctx.lineTo(266 + wob, 318); ctx.lineTo(242 + wob, 318); ctx.closePath(); ctx.fill();
      falling.forEach((f) => S.drawRock(ctx, f.x, f.y, radiusPx(f.size), f.shape, c.rock[f.shade]));

      // belt 1 + camera A
      drawBelt(ctx, c, belt1);
      onBelt1.forEach((r) => drawBeltRock(ctx, c, belt1, r));
      drawCameraOnPath(ctx, c, belt1, camA.at, "A");

      // stockpile
      const apexY = 345 - 170 * (0.55 + 0.45 * pileLevel);
      const halfW = 140 * (0.6 + 0.4 * pileLevel);
      ctx.fillStyle = c.fines;
      ctx.beginPath();
      ctx.moveTo(500 - halfW, 345);
      ctx.quadraticCurveTo(500 - halfW * 0.35, apexY + 10, 500, apexY);
      ctx.quadraticCurveTo(500 + halfW * 0.35, apexY + 10, 500 + halfW, 345);
      ctx.closePath(); ctx.fill();
      pileRocks.forEach((p) => {
        const x = 500 + p.u * halfW;
        const topY = 345 - (345 - apexY) * (1 - Math.pow(Math.abs(p.u), 1.25));
        const y = topY + (345 - topY) * p.v;
        if (y > 343) return;
        S.drawRock(ctx, x, y, p.size, p.shape, c.rock[p.shade]);
      });
      dropping.forEach((d) => {
        const ph = d.phase;
        const tx = 500 + d.u * halfW * 0.92;
        const ty = 345 - (345 - apexY) * (1 - Math.pow(Math.abs(d.u), 1.25)) - 3;
        let x, y;
        if (ph < 0.25) { x = 500; y = NS_lerp(152, apexY - 4, ph / 0.25); }
        else { const t = (ph - 0.25) / 0.75; x = NS_lerp(500, tx, t); y = NS_lerp(apexY - 4, ty, t); }
        S.drawRock(ctx, x, y, radiusPx(d.size), d.shape, c.rock[d.shade]);
      });
      // feeders
      feeders.forEach((f, i) => {
        ctx.fillStyle = c.steelDark; ctx.fillRect(f.x - 14, 350, 28, 12);
        const share = i === 1 ? blend.get() : (1 - blend.get()) / 2;
        ctx.fillStyle = c.text2; ctx.font = "9px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText((share * 100).toFixed(0) + "%", f.x, 371);
      });

      // belt 2 + camera B
      drawBelt(ctx, c, belt2);
      onBelt2.forEach((r) => drawBeltRock(ctx, c, belt2, r));
      // camera B
      ctx.fillStyle = S.isDark() ? "rgba(231,102,36,0.18)" : "rgba(244,114,48,0.16)";
      ctx.beginPath(); ctx.moveTo(655, 357); ctx.lineTo(camBx[0], 377); ctx.lineTo(camBx[1], 377); ctx.closePath(); ctx.fill();
      drawCamera(ctx, c, 655, 354, "B");

      // SAG mill
      drawMill(ctx, c);

      // ball mill, cyclone, flotation
      ctx.fillStyle = c.steel;
      ctx.beginPath(); ctx.ellipse(890, 333, 22, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = c.steelDark; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(922, 333); ctx.lineTo(922, 214); ctx.stroke();
      ctx.fillStyle = c.steel;
      ctx.beginPath(); ctx.moveTo(912, 205); ctx.lineTo(938, 205); ctx.lineTo(938, 222); ctx.lineTo(927, 270); ctx.lineTo(923, 270); ctx.lineTo(912, 222); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(925, 207); ctx.lineTo(962, 207); ctx.lineTo(962, 298); ctx.stroke();
      // flotation cell
      ctx.fillStyle = c.slurry; ctx.fillRect(940, 300, 58, 48);
      ctx.fillStyle = S.isDark() ? "#cfc6a8" : "#efe6c7"; ctx.fillRect(940, 296, 58, 7);
      ctx.strokeStyle = c.steelDark; ctx.lineWidth = 2; ctx.strokeRect(940, 296, 58, 52);
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      bubbles.forEach((bb) => { ctx.beginPath(); ctx.arc(bb.x, bb.y, 1.6, 0, Math.PI * 2); ctx.fill(); });
      // slurry droplets
      ctx.fillStyle = c.slurry;
      drops.forEach((d) => { const [x, y] = slurryPath.at(d.s); ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); });

      // labels
      if (labelsT.get()) {
        ctx.font = "600 11px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillStyle = c.text; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
        const L = (t, x, y) => ctx.fillText(t, x, y);
        L("Pit & blasting", 75, 405);
        L("Trucks", 175, 240);
        L("Primary crusher", 255, 242);
        ctx.textAlign = "left"; L("Stockpile", 540, apexY + 10); ctx.textAlign = "center";
        L("Feeders", 500, 410);
        L("SAG mill", mill.cx, mill.cy - mill.r - 12);
        L("Ball mill", 890, 365);
        L("Cyclones", 925, 196);
        L("Flotation", 969, 366);
        ctx.font = "11px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillStyle = c.text2;
        L("belt (correa)", 345, 330);
        L("SAG feed belt", 655, 404);
      }

      // hover highlight
      if (hoverZone) {
        ctx.strokeStyle = c.s1; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
        ctx.strokeRect(hoverZone.x, hoverZone.y, hoverZone.w, hoverZone.h);
        ctx.setLineDash([]);
      }
      ctx.restore();

      // readouts
      const f80 = camF80();
      reads.set("f80", f80.toFixed(0) + " mm");
      const loadPct = millLoad * 100;
      reads.set("load", loadPct.toFixed(0) + "%", loadPct > 110 ? "critical" : loadPct > 95 ? "warning" : "good");
      reads.set("pile", (pileLevel * 100).toFixed(0) + "%", pileLevel < 0.2 ? "warning" : undefined);
    }
    const NS_lerp = S.lerp;

    function drawBelt(ctx, c, path) {
      ctx.strokeStyle = c.beltEdge; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); path.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + 3) : ctx.moveTo(x, y + 3))); ctx.stroke();
      ctx.strokeStyle = c.belt; ctx.lineWidth = 4;
      ctx.beginPath(); path.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + 2) : ctx.moveTo(x, y + 2))); ctx.stroke();
      ctx.lineCap = "butt";
    }
    function drawBeltRock(ctx, c, path, r) {
      const [x, y] = path.at(r.s);
      const rad = radiusPx(r.size);
      S.drawRock(ctx, x + r.jitter * 0.3, y - rad * 0.8, rad, r.shape, c.rock[r.shade]);
    }
    function drawCamera(ctx, c, x, y, label) {
      ctx.fillStyle = c.s2;
      ctx.fillRect(x - 9, y - 7, 18, 11);
      ctx.fillStyle = c.surface;
      ctx.beginPath(); ctx.arc(x, y - 1.5, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c.text; ctx.font = "600 10px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("📷 " + label, x, y - 12);
    }
    function drawCameraOnPath(ctx, c, path, frac, label) {
      const [x, y] = path.at(path.len * frac);
      const cx = x - 26, cy = y - 34;
      ctx.fillStyle = S.isDark() ? "rgba(231,102,36,0.18)" : "rgba(244,114,48,0.16)";
      ctx.beginPath(); ctx.moveTo(cx, cy + 3); ctx.lineTo(x - 18, y + 8); ctx.lineTo(x + 18, y - 20); ctx.closePath(); ctx.fill();
      drawCamera(ctx, c, cx, cy, label);
    }
    function drawTruck(ctx, c, tk) {
      const [x, y] = roadPath.at(tk.s);
      const [x2, y2] = roadPath.at(tk.s + 4);
      const ang = Math.atan2(y2 - y, x2 - x);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      if (tk.dir < 0) ctx.scale(-1, 1);
      ctx.fillStyle = "#d9a21b";
      ctx.fillRect(-16, -14, 22, 9);
      ctx.save();
      const tilt = tk.state === "dump" ? Math.min(0.6, tk.t * 0.9) : 0;
      ctx.translate(-16, -5); ctx.rotate(-tilt);
      ctx.fillStyle = "#e6b02a"; ctx.fillRect(0, -12, 20, 12);
      if (tk.state !== "dump" && tk.dir > 0) { ctx.fillStyle = c.rock[1]; ctx.beginPath(); ctx.arc(10, -12, 8, Math.PI, 0); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = "#2b2b2b";
      ctx.beginPath(); ctx.arc(-11, -3, 4, 0, Math.PI * 2); ctx.arc(3, -3, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    function drawMill(ctx, c) {
      const { cx, cy, r } = mill;
      // supports and motor
      ctx.fillStyle = c.steelDark;
      ctx.fillRect(cx - r - 6, cy + r - 6, 18, GROUND - cy - r + 6);
      ctx.fillRect(cx + r - 12, cy + r - 6, 18, GROUND - cy - r + 6);
      // feed chute
      ctx.fillStyle = c.steel;
      ctx.beginPath(); ctx.moveTo(738, 256); ctx.lineTo(752, 252); ctx.lineTo(cx - r + 6, cy + 4); ctx.lineTo(cx - r + 6, cy + 14); ctx.closePath(); ctx.fill();
      // shell
      ctx.fillStyle = S.isDark() ? "#2a2d33" : "#e9e6df";
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      // charge (kidney shape: shifted towards the rising side, counter-clockwise rotation)
      const fill = S.clamp(millLoad, 0.3, 1.4);
      const half = 0.75 + fill * 0.55; // half-angle of the charge
      const centre = Math.PI / 2 + 0.45; // bottom, pushed toward the left (rising side)
      ctx.fillStyle = c.fines;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 3, centre - half, centre + half);
      ctx.closePath(); ctx.fill();
      // tumbling particles: ride up the shell, then cascade back to the toe
      const shoulder = centre + half, toe = centre - half;
      const fScale = S.clamp(camF80() / 160, 0.6, 1.5);
      charge.forEach((p) => {
        const ph = (p.ph + millAngle * 0.18) % 1;
        let x, y;
        if (ph < 0.72) {
          const a = toe + (shoulder - toe) * (ph / 0.72);
          x = cx + Math.cos(a) * (r - 4) * p.rr;
          y = cy + Math.sin(a) * (r - 4) * p.rr;
        } else {
          const t = (ph - 0.72) / 0.28;
          const sx = cx + Math.cos(shoulder) * (r - 4) * p.rr, sy = cy + Math.sin(shoulder) * (r - 4) * p.rr;
          const tx = cx + Math.cos(toe) * (r - 8) * 0.9, ty = cy + Math.sin(toe) * (r - 8) * 0.9;
          x = NS_lerp(sx, tx, t);
          y = NS_lerp(sy, ty, t) - Math.sin(t * Math.PI) * 10;
        }
        if (p.ball) { ctx.fillStyle = c.ball; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill(); }
        else S.drawRock(ctx, x, y, 2.2 + 2.6 * fScale * p.rr, p.shape, c.rock[p.shade]);
      });
      // lifters
      ctx.strokeStyle = c.steelDark; ctx.lineWidth = 3;
      for (let i = 0; i < 16; i++) {
        const a = millAngle + (i / 16) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1));
        ctx.lineTo(cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7));
        ctx.stroke();
      }
      ctx.lineWidth = 4; ctx.strokeStyle = c.steel;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      // trommel
      ctx.fillStyle = c.steel; ctx.fillRect(cx + r, cy + 6, 14, 12);
      // load colour ring
      const st = millLoad > 1.1 ? c.critical : millLoad > 0.95 ? c.warning : null;
      if (st) { ctx.strokeStyle = st; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    }

    const anim = S.animate(root, (dt) => { update(dt); draw(); });
    // warm-up so the scene starts populated
    for (let i = 0; i < 400; i++) update(0.05);
    draw();
  });
})();
