/*
 * Salmon farming teaching model (pure functions, no DOM). Used by the salmon lab pages and
 * testable in Node (module.exports).
 *
 * Growth (thermal growth coefficient, Iwama & Tautz 1981; Cho 1992):
 *   W(t)^(1/3) = W0^(1/3) + (TGC / 1000) * sum(T_day)          W in g, T in degC
 * Mortality: constant monthly rate m -> daily survival (1 - m)^(1/30)
 * Feed: feed_day = FCR * biomass gain_day (biological FCR)
 * Density: biomass / effective net volume; the net deforms with current (teaching form)
 *
 * Size and weight:  condition factor K = 100 W / L^3   (W in g, L in cm)
 *
 * Oxygen in a cage (well-mixed box, teaching form):
 *   dC/dt = k_ex (C_in - C) - MO2 * B / V
 *   k_ex  = k_0 + u (1 - blockage) / L_cage          [1/h]
 *   MO2   = 220 * W_kg^-0.2 * 2.7^((T - 12)/10) * (1.4 when feeding)   [mg O2 / kg / h]
 *   Q10 = 2.7 for oxygen consumption follows Remen et al. (2013) for post-smolts.
 *   Limiting oxygen saturation (LOS) by temperature from Remen et al. (2013): 30, 39, 47, 55 %
 *   at 6, 12, 16, 18 degC.
 */
(function (global) {
  "use strict";

  const M = {
    // ---------------------------------------------------------------- growth
    temperature(day, mean, amp, warmestDay) {
      return mean + amp * Math.cos((2 * Math.PI * (day - warmestDay)) / 365);
    },

    /** Effective volume fraction left when current pushes the net (teaching form). */
    netVolumeFactor(currentMs) { return 1 - Math.min(0.45, 1.8 * currentMs * currentMs); },

    cageVolume(p) {
      const v = p.shape === "circle" ? Math.PI * Math.pow(p.size / 2, 2) * p.depth : p.size * p.size * p.depth;
      return v;
    },

    /**
     * Simulate one sea cycle in daily steps.
     * p: {n0, w0, tgc, tMean, tAmp, startDay, mort, fcr, harvest, size, depth, shape, current, maxDays,
     *     eventDay, eventLoss}
     * Returns {days:[{d, T, w, n, b, dens, feed, cumFeed, deaths}], harvestDay, ...}
     */
    cycle(p) {
      const V = M.cageVolume(p) * M.netVolumeFactor(p.current || 0);
      const surv = Math.pow(1 - p.mort / 100, 1 / 30);
      let w = p.w0, n = p.n0, cumFeed = 0, cumDead = 0, degreeDays = 0;
      const days = [];
      let harvestDay = null;
      for (let d = 0; d <= (p.maxDays || 720); d++) {
        const doy = (p.startDay + d) % 365;
        const T = M.temperature(doy, p.tMean, p.tAmp, 45);
        const b = (n * w) / 1e6; // tonnes
        days.push({ d, T, w, n, b, dens: (b * 1000) / V, cumFeed, cumDead });
        if (harvestDay === null && w >= p.harvest) { harvestDay = d; break; }
        // growth
        const Teff = Math.max(0, T - 2);
        const w2 = Math.pow(Math.pow(w, 1 / 3) + (p.tgc / 1000) * Teff, 3);
        // mortality (+ optional event)
        let n2 = n * surv;
        if (p.eventDay !== undefined && p.eventDay !== null && d === p.eventDay) n2 *= 1 - p.eventLoss / 100;
        cumDead += n - n2;
        const gain = Math.max(0, (n2 * w2 - n2 * w) / 1e6); // t of growth of the survivors
        cumFeed += gain * p.fcr;
        degreeDays += Teff;
        w = w2; n = n2;
      }
      const last = days[days.length - 1];
      return {
        days, V, harvestDay, final: last,
        survival: last.n / p.n0,
        maxDens: Math.max(...days.map((x) => x.dens)),
        econFcr: last.cumFeed / Math.max(1e-9, last.b - (p.n0 * p.w0) / 1e6)
      };
    },

    /** Number of smolts that reach exactly the density limit at harvest (no event). */
    maxSmolts(p, limit) {
      let lo = 1000, hi = 400000;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2;
        const r = M.cycle(Object.assign({}, p, { n0: mid, eventDay: null }));
        if (r.maxDens > limit) hi = mid; else lo = mid;
      }
      return lo;
    },

    // ---------------------------------------------------------------- size and weight
    lengthFromWeight(wg, K) { return Math.cbrt((100 * wg) / K); },
    weightFromLength(lcm, K) { return (K * lcm * lcm * lcm) / 100; },

    /**
     * Population of fish in a cage. Returns arrays w (g), L (cm), z (depth m).
     * Bigger fish swim deeper by `seg` metres per +100% weight (teaching form).
     */
    population(rand, gauss, o) {
      const N = o.n || 4000;
      const s = Math.sqrt(Math.log(1 + o.cv * o.cv));
      const mu = Math.log(o.mean) - (s * s) / 2;
      const fish = [];
      for (let i = 0; i < N; i++) {
        const w = Math.exp(mu + s * gauss(rand));
        const K = o.K * (1 + 0.04 * gauss(rand));
        const L = M.lengthFromWeight(w, K);
        const z = Math.max(0.5, o.depthMean + o.seg * (w / o.mean - 1) + o.depthSd * gauss(rand));
        fish.push({ w, L, z });
      }
      return fish;
    },

    /** Camera at depth zc sees fish within +-range m. Measures length with relative error sd. */
    cameraSample(fish, rand, gauss, o) {
      const seen = fish.filter((f) => Math.abs(f.z - o.zc) < o.range && rand() < o.passProb);
      return seen.slice(0, o.max || 3000).map((f) => {
        const Lm = f.L * (1 + o.lenErr * gauss(rand));
        return { trueW: f.w, L: Lm, w: M.weightFromLength(Lm, o.Kassumed) };
      });
    },

    /** Manual sample of n fish after crowding: catch probability proportional to w^-beta. */
    manualSample(fish, rand, n, beta) {
      const wmean = fish.reduce((a, f) => a + f.w, 0) / fish.length;
      const weights = fish.map((f) => Math.pow(f.w / wmean, -beta));
      const total = weights.reduce((a, b) => a + b, 0);
      const out = [];
      const used = new Set();
      while (out.length < Math.min(n, fish.length)) {
        let r = rand() * total, i = 0;
        while (r > weights[i] && i < fish.length - 1) { r -= weights[i]; i++; }
        if (used.has(i)) continue;
        used.add(i);
        out.push({ trueW: fish[i].w, L: fish[i].L, w: fish[i].w * (1 + 0.01 * (rand() - 0.5)) }); // scale error ~0.5%
      }
      return out;
    },

    stats(xs) {
      const n = xs.length;
      if (!n) return { n: 0, mean: NaN, sd: NaN, ci: NaN };
      const mean = xs.reduce((a, b) => a + b, 0) / n;
      const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) * (b - mean), 0) / Math.max(1, n - 1));
      return { n, mean, sd, ci: (1.96 * sd) / Math.sqrt(n) };
    },

    // ---------------------------------------------------------------- oxygen
    /** Oxygen saturation in seawater, mg/L (fit valid ~5-20 degC, salinity ~25-34). */
    doSat(T, S) { return (14.6 - 0.39 * T + 0.007 * T * T) * (1 - 0.006 * S); },
    /** Limiting oxygen saturation (%) by temperature, interpolated from Remen et al. 2013. */
    los(T) {
      const pts = [[6, 30], [12, 39], [16, 47], [18, 55]];
      if (T <= 6) return 30 - (6 - T) * 1.5;
      for (let i = 1; i < pts.length; i++) {
        if (T <= pts[i][0]) {
          const [a, ya] = pts[i - 1], [b, yb] = pts[i];
          return ya + ((T - a) / (b - a)) * (yb - ya);
        }
      }
      return 55 + (T - 18) * 4;
    },
    /** Saturation below which feed intake drops (teaching form, ~70% at 16 degC). */
    feedThreshold(T) { return Math.min(85, 45 + 1.6 * T); },
    mo2(wkg, T, feeding) { return 220 * Math.pow(wkg, -0.2) * Math.pow(2.7, (T - 12) / 10) * (feeding ? 1.4 : 1); },

    /**
     * One step of the cage oxygen balance. state {C (mg/L)}; p {T, S, dens (kg/m3), wkg, u (m/s),
     * block (0..1), L (m), inSat (%), feeding (bool), oxy (mg/L/h added)}; dtH hours.
     */
    oxyStep(state, p, dtH) {
      const sat = M.doSat(p.T, p.S);
      const cin = (sat * p.inSat) / 100;
      const kex = 0.4 + (p.u * 3600 * (1 - p.block)) / p.L; // 1/h
      const demand = (M.mo2(p.wkg, p.T, p.feeding) * p.dens) / 1000; // mg/L/h
      const dC = kex * (cin - state.C) - demand + (p.oxy || 0);
      // integrate with small sub-steps for stability
      const n = Math.max(1, Math.ceil(kex * dtH * 4));
      for (let i = 0; i < n; i++) {
        const d = kex * (cin - state.C) - demand + (p.oxy || 0);
        state.C = Math.max(0, state.C + (d * dtH) / n);
      }
      state.sat = (100 * state.C) / sat;
      state.kex = kex; state.demand = demand; state.dC = dC;
      return state;
    },
    /** Tidal current speed (m/s): semi-diurnal, 12.42 h period, with spring-neap modulation. */
    tide(hours, umax) {
      const springNeap = 0.75 + 0.25 * Math.cos((2 * Math.PI * hours) / (14.77 * 24));
      return umax * springNeap * Math.abs(Math.sin((2 * Math.PI * hours) / 12.42)) + 0.01;
    }
  };

  global.DKSalmonModel = M;
  if (typeof module !== "undefined") module.exports = M;
})(typeof window !== "undefined" ? window : globalThis);
