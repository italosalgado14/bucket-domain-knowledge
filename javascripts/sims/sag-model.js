/*
 * SAG mill teaching model (pure functions, no DOM). Used by sag-mill.js and testable in Node.
 *
 *  Bond:        W   = EF * 10 * Wi * (1/sqrt(T80_um) - 1/sqrt(F80_um))     [kWh/t]
 *               EF = SAG efficiency factor: real SAG mills use more energy than Bond predicts
 *               for the same reduction (operating work index > lab work index). Site-calibrated.
 *  Feed effect: eta = (F80_ref / F80)^s   (empirical, site-specific; s = 0 means pure Bond)
 *  Capacity:    C   = P_kW * eta / W                                        [t/h at full power draw]
 *  Load x = M / M_nominal (bearing-pressure proxy)
 *  Power draw fraction f(x) peaks near x = 1.1, then falls (overloaded charge stops cascading)
 *  Throughput:  out = C * f(x) * min(1, x / 0.35)
 *  Mass balance: dx/dt = (Feed - out) / M_nominal
 */
(function (global) {
  "use strict";
  const M = {
    F80_REF: 120,      // mm
    M_NOM: 450,        // t of ore held in the mill at nominal load
    X_PEAK: 1.1,
    X_WIDTH: 0.9,
    FEED_MAX: 6000,    // t/h feeder capacity
    X_MAX: 1.6,        // mill physically full (spilling / trip)

    bondPure(Wi, F80mm, T80mm) {
      return 10 * Wi * (1 / Math.sqrt(T80mm * 1000) - 1 / Math.sqrt(F80mm * 1000));
    },
    bond(Wi, F80mm, T80mm, EF) {
      return (EF || 1) * 10 * Wi * (1 / Math.sqrt(T80mm * 1000) - 1 / Math.sqrt(F80mm * 1000));
    },
    eta(F80mm, s) { return Math.pow(M.F80_REF / F80mm, s); },
    capacity(p, F80) { const f = F80 || p.F80; return (p.powerMW * 1000 * M.eta(f, p.s)) / M.bond(p.Wi, f, p.T80, p.EF); },
    powerFrac(x) { return Math.max(0.2, 1 - Math.pow((x - M.X_PEAK) / M.X_WIDTH, 2)); },
    throughput(x, C) { return C * M.powerFrac(x) * Math.min(1, x / 0.35); },

    /** Advance the state by dtH hours. state: {x, I, feed}; p: params incl. mode, sp, manualFeed, ff */
    step(state, p, dtH) {
      const C = M.capacity(p);
      let feed;
      if (p.mode === "auto") {
        const e = p.sp - state.x;
        // feed-forward from the measured size (if enabled) or a fixed design value
        const bias = p.ff ? M.capacity(p, p.F80meas || p.F80) * M.powerFrac(p.sp) : p.designFeed;
        const Kp = 1500, Ki = 2500; // t/h per unit load, t/h per unit load per hour
        const raw = bias + Kp * e + state.I;
        feed = Math.min(M.FEED_MAX, Math.max(0, raw));
        // anti-windup: only integrate when not saturated (or when it helps unsaturate)
        if (feed === raw || (raw > M.FEED_MAX && e < 0) || (raw < 0 && e > 0)) state.I += Ki * e * dtH;
      } else {
        feed = p.manualFeed;
        state.I = 0;
      }
      const out = M.throughput(state.x, C);
      state.x = Math.min(M.X_MAX, Math.max(0.02, state.x + ((feed - out) / M.M_NOM) * dtH));
      state.feed = feed;
      state.out = out;
      state.C = C;
      state.power = p.powerMW * M.powerFrac(state.x);
      return state;
    }
  };
  global.DKSagModel = M;
  if (typeof module !== "undefined") module.exports = M;
})(typeof window !== "undefined" ? window : globalThis);
