/*
 * Copper flotation teaching model (pure functions, no DOM). Used by the flotation lab pages
 * and testable in Node (module.exports).
 *
 * Species tracked in every size class:
 *   cpL  liberated chalcopyrite (CuFeS2, 34.6% Cu)
 *   cpC  composite (locked) particles: LOCK_CP chalcopyrite + gangue
 *   py   pyrite (FeS2), floats with collector unless depressed by high pH (lime)
 *   gg   gangue (silicates), hydrophilic: only recovered by entrainment
 *
 * Collection zone (Gorain et al. 1997; Yoon & Luttrell 1989; Trahar & Warren 1976):
 *   Sb  = 6 Jg / db                         bubble surface area flux [1/s]
 *   P   = Pc * Pa * (1 - Pd)                 probability of collection
 *   Pc  = A (dp/db)^m,  m = 1.2              collision. Published models give m between 1 (Sutherland,
 *                                            potential flow) and 2 (Yoon & Luttrell, intermediate Re)
 *   Pa  = 1 - exp(-(theta / 38)^3)           attachment, from contact angle (teaching form)
 *   Pd  = 1 - exp(-(dp / dmax)^3)            detachment of coarse particles (teaching form)
 * Froth zone:
 *   Rf  = exp(-(hf / lambda) (1 + (dp/300)^2))   froth recovery (teaching form)
 * Overall rate:     k = P * Sb * Rf             [1/min]   (Gorain: k = P Sb Rf)
 * Bank of N perfectly mixed cells, total residence tau:  R = 1 - (1 + k tau / N)^-N
 * Batch test (plug flow):                                R = 1 - exp(-k t)
 * Entrainment (Savassi et al. 1998):  ENT = 1 / cosh(2.292 (dp / delta)^phi),  R_ent = ENT * Rw
 *
 * Every "teaching form" is a simplified shape chosen to give realistic directions and orders
 * of magnitude. It is not a calibrated plant model.
 */
(function (global) {
  "use strict";

  const CP_CU = 0.346;   // Cu mass fraction in chalcopyrite
  const LOCK_CP = 0.5;   // chalcopyrite mass fraction inside a composite particle
  const RHO_S = 3.0;     // average solids density used for volumetric flows [t/m3]
  const SPECIES = ["cpL", "cpC", "py", "gg"];

  // size classes: geometric edges 3 .. 1000 um
  const NCLS = 18;
  const EDGES = Array.from({ length: NCLS + 1 }, (_, i) => 3 * Math.pow(1000 / 3, i / NCLS));
  const SIZES = EDGES.slice(0, -1).map((a, i) => Math.sqrt(a * EDGES[i + 1]));

  const DEFAULTS = {
    tph: 2500,         // fresh feed to the row [t/h]
    head: 0.6,         // feed grade [% Cu]
    pyrite: 4,         // pyrite in feed [% mass]
    p80: 180,          // grind P80 [um]
    grain: 150,        // chalcopyrite grain size (liberation scale) [um]
    collector: 20,     // [g/t]
    frother: 15,       // [g/t]
    pH: 10,            // rougher pH
    jg: 1.5,           // superficial gas velocity [cm/s]
    hf: 10,            // froth depth [cm]
    solids: 35,        // rougher % solids by mass
    nR: 9, vR: 300,    // rougher cells and volume [m3]
    regrind: true, p80r: 60,
    nC: 5, vC: 100, jgC: 1.2, hfC: 25, pHC: 11.5, solidsC: 22, column: true,
    nS: 6, vS: 150
  };

  const M = {
    CP_CU, LOCK_CP, SPECIES, SIZES, EDGES, DEFAULTS,

    rr(x, p80, n) {
      const xc = p80 / Math.pow(-Math.log(0.2), 1 / n);
      return 1 - Math.exp(-Math.pow(x / xc, n));
    },

    /** Mass fraction of each size class for a Rosin-Rammler PSD with the given P80. */
    sizeFractions(p80, n) {
      n = n || 1.0;
      return SIZES.map((_, i) => {
        const lo = i === 0 ? 0 : M.rr(EDGES[i], p80, n);
        const hi = i === NCLS - 1 ? 1 : M.rr(EDGES[i + 1], p80, n);
        return hi - lo;
      });
    },

    liberation(d, grain) { return 1 / (1 + Math.pow(d / grain, 1.5)); },

    /** Feed stream: array over size classes of species mass flows [t/h]. */
    feed(p) {
      const w = M.sizeFractions(p.p80);
      const cpTot = p.head / 100 / CP_CU;
      const pyTot = p.pyrite / 100;
      return SIZES.map((d, i) => {
        const L = M.liberation(d, p.grain);
        const cpLocked = w[i] * cpTot * (1 - L);
        const cpC = cpLocked / LOCK_CP;
        return {
          cpL: p.tph * w[i] * cpTot * L,
          cpC: p.tph * cpC,
          py: p.tph * w[i] * pyTot,
          gg: Math.max(0, p.tph * (w[i] * (1 - cpTot - pyTot) - (cpC - cpLocked)))
        };
      });
    },

    /** Grind a stream to a new P80, re-liberating chalcopyrite. */
    regrind(stream, p80, grain) {
      const t = M.totals(stream);
      const cp = t.cpL + t.cpC * LOCK_CP;
      const nonCp = t.cpC * (1 - LOCK_CP) + t.gg;
      const w = M.sizeFractions(p80, 1.3);
      return SIZES.map((d, i) => {
        const L = M.liberation(d, grain);
        const cpLocked = w[i] * cp * (1 - L);
        const cpC = cpLocked / LOCK_CP;
        return { cpL: w[i] * cp * L, cpC, py: w[i] * t.py, gg: Math.max(0, w[i] * nonCp - (cpC - cpLocked)) };
      });
    },

    // ---------------- surface chemistry ----------------
    collectorEffect(dose) { return 1 - Math.exp(-dose / 10); },
    /** Pyrite depression by lime: 1 at low pH, near 0 above pH ~11 */
    pyriteActive(pH) { return 1 / (1 + Math.exp((pH - 9.8) / 0.45)); },
    /** Composites: the exposed copper-mineral surface shrinks as particles get coarser. */
    contactAngle(species, p, pH, dp) {
      const c = M.collectorEffect(p.collector);
      if (species === "cpL") return 10 + 65 * c;
      if (species === "cpC") return (0.6 * (10 + 65 * c)) / (1 + Math.pow((dp || 100) / 300, 2));
      if (species === "py") return (5 + 55 * c) * M.pyriteActive(pH);
      return 0;
    },

    // ---------------- hydrodynamics ----------------
    bubbleSize(frother, jg) { return 0.8 + 1.6 * Math.exp(-frother / 10) + 0.3 * jg; }, // mm
    sb(jg, db) { return (6 * jg) / (db / 10); }, // 1/s  (jg cm/s, db mm -> cm)
    pc(dp, db) { return Math.min(1, 1.4 * Math.pow(dp / 1000 / db, 1.2)); },
    pa(theta) { return 1 - Math.exp(-Math.pow(theta / 38, 3)); },
    pd(dp, theta) { return 1 - Math.exp(-Math.pow(dp / (120 + 6 * theta), 3)); },
    frothLambda(frother) { return 10 + 30 * (1 - Math.exp(-frother / 12)); },
    rf(dp, hf, frother) { return Math.exp(-(hf / M.frothLambda(frother)) * (1 + Math.pow(dp / 300, 2))); },
    /** water recovery rate [1/min] */
    kw(jg, hf, frother) { return 0.006 * jg * (1 + frother / 20) * Math.pow(15 / (hf + 5), 2); },
    ent(dp) { return 1 / Math.cosh(2.292 * (dp / 45)); },

    /** Rate constants for one size class. cond: {collector, frother, pH, jg, hf} */
    rates(dp, cond) {
      const db = M.bubbleSize(cond.frother, cond.jg);
      const sb = M.sb(cond.jg, db);
      const pc = M.pc(dp, db);
      const rf = M.rf(dp, cond.hf, cond.frother);
      const out = {};
      SPECIES.forEach((s) => {
        const th = M.contactAngle(s, cond, cond.pH, dp);
        const P = pc * M.pa(th) * (1 - M.pd(dp, th));
        out[s] = P * sb * rf;
      });
      return out;
    },

    bankRecovery(k, tau, n) { return n ? 1 - Math.pow(1 + (k * tau) / n, -n) : 1 - Math.exp(-k * tau); },

    /** Split a stream in a bank. Returns {conc, tail, rw}. n = 0 means batch / plug flow. */
    bank(stream, cond, tau, n) {
      const rw = M.bankRecovery(M.kw(cond.jg, cond.hf, cond.frother), tau, n);
      const entFactor = cond.column ? 0.1 : 1;
      const conc = [], tail = [];
      stream.forEach((cls, i) => {
        const d = SIZES[i];
        const k = M.rates(d, cond);
        const e = M.ent(d) * rw * entFactor;
        const c = {}, t = {};
        SPECIES.forEach((s) => {
          const R = 1 - (1 - M.bankRecovery(k[s], tau, n)) * (1 - e);
          c[s] = cls[s] * R;
          t[s] = cls[s] * (1 - R);
        });
        conc.push(c); tail.push(t);
      });
      return { conc, tail, rw };
    },

    totals(stream) {
      const t = { cpL: 0, cpC: 0, py: 0, gg: 0 };
      stream.forEach((c) => SPECIES.forEach((s) => (t[s] += c[s])));
      t.mass = t.cpL + t.cpC + t.py + t.gg;
      t.cu = (t.cpL + t.cpC * LOCK_CP) * CP_CU;
      t.grade = t.mass > 0 ? t.cu / t.mass : 0;
      t.pyPct = t.mass > 0 ? t.py / t.mass : 0;
      return t;
    },
    cuOf(c) { return (c.cpL + c.cpC * LOCK_CP) * CP_CU; },
    add(a, b) { return a.map((c, i) => { const o = {}; SPECIES.forEach((s) => (o[s] = c[s] + b[i][s])); return o; }); },
    scale(a, f) { return a.map((c) => { const o = {}; SPECIES.forEach((s) => (o[s] = c[s] * f)); return o; }); },

    /** Residence time [min] of a bank for a solids flow [t/h] at a given % solids. */
    residence(n, v, solidsTph, solidsPct) {
      const q = (solidsTph / RHO_S + (solidsTph * (100 - solidsPct)) / solidsPct) / 60; // m3/min
      return (n * v * 0.85) / Math.max(q, 1e-6);
    },

    /** Batch (lab) test: cumulative results at each time. */
    batch(p, times) {
      const f = M.feed(Object.assign({}, p, { tph: 1 }));
      const ft = M.totals(f);
      const cond = { collector: p.collector, frother: p.frother, pH: p.pH, jg: p.jg, hf: p.hf };
      return times.map((t) => {
        const r = M.bank(f, cond, t, 0);
        const c = M.totals(r.conc);
        return {
          t, cuRec: c.cu / ft.cu, pyRec: c.py / ft.py, ggRec: c.gg / ft.gg,
          massPull: c.mass / ft.mass, grade: c.grade, rw: r.rw
        };
      });
    },

    /**
     * Full circuit: rougher bank -> (regrind) -> cleaner bank; cleaner tail -> cleaner-scavenger;
     * scavenger conc recycles to the cleaner feed; rougher tail + scavenger tail = final tailings.
     */
    circuit(p) {
      const F = M.feed(p);
      const rCond = { collector: p.collector, frother: p.frother, pH: p.pH, jg: p.jg, hf: p.hf };
      const tauR = M.residence(p.nR, p.vR, p.tph, p.solids);
      const R = M.bank(F, rCond, tauR, p.nR);
      const rc = p.regrind ? M.regrind(R.conc, p.p80r, p.grain) : R.conc;
      const cCond = { collector: p.collector, frother: p.frother, pH: p.pHC, jg: p.jgC, hf: p.hfC, column: p.column };
      const sCond = { collector: p.collector, frother: p.frother, pH: p.pHC, jg: p.jg, hf: 10 };

      // recycle: iterate on residence times (they depend on the circulating flow)
      let cfeedT = M.totals(rc).mass * 1.5, ctailT = cfeedT * 0.6;
      let C, S, cfeed;
      for (let it = 0; it < 8; it++) {
        const tauC = M.residence(p.nC, p.vC, cfeedT, p.solidsC);
        const tauS = M.residence(p.nS, p.vS, ctailT, p.solidsC);
        // per species/size: cleaner feed = rc / (1 - Rs (1 - Rc))  (closed form of the recycle)
        const unitC = M.bank(rc.map(() => ({ cpL: 1, cpC: 1, py: 1, gg: 1 })), cCond, tauC, p.nC);
        const unitS = M.bank(rc.map(() => ({ cpL: 1, cpC: 1, py: 1, gg: 1 })), sCond, tauS, p.nS);
        cfeed = rc.map((c, i) => {
          const o = {};
          SPECIES.forEach((s) => {
            const Rc = unitC.conc[i][s], Rs = unitS.conc[i][s];
            o[s] = c[s] / Math.max(1e-9, 1 - Rs * (1 - Rc));
          });
          return o;
        });
        C = M.bank(cfeed, cCond, tauC, p.nC);
        S = M.bank(C.tail, sCond, tauS, p.nS);
        cfeedT = M.totals(cfeed).mass;
        ctailT = M.totals(C.tail).mass;
        C.tau = tauC; S.tau = tauS;
      }
      const conc = C.conc;
      const tails = M.add(R.tail, S.tail);
      const fT = M.totals(F), cT = M.totals(conc), tT = M.totals(tails);
      const rcT = M.totals(R.conc), cfT = M.totals(cfeed), sT = M.totals(S.conc);
      return {
        feed: F, conc, tails, roughConc: R.conc, roughTail: R.tail, cleanerFeed: cfeed,
        cleanerTail: C.tail, scavConc: S.conc, scavTail: S.tail,
        tauR, tauC: C.tau, tauS: S.tau,
        T: { feed: fT, conc: cT, tails: tT, roughConc: rcT, roughTail: M.totals(R.tail), cleanerFeed: cfT,
             cleanerTail: M.totals(C.tail), scavConc: sT, scavTail: M.totals(S.tail) },
        cuRec: cT.cu / fT.cu,
        roughRec: rcT.cu / fT.cu,
        massPull: cT.mass / fT.mass,
        circLoad: sT.mass / Math.max(rcT.mass, 1e-9)
      };
    }
  };

  global.DKFlotModel = M;
  if (typeof module !== "undefined") module.exports = M;
})(typeof window !== "undefined" ? window : globalThis);
