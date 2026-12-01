/*
 * Fruit growing teaching model (cherries and pears). Pure functions, no DOM; testable in Node.
 *
 * Crop load -> fruit size (teaching form of the leaf-area-to-fruit relation):
 *   W = Wpot * A / (A + A50),   A = leaf area per fruit (cm2)
 *   diameter d = k * W^(1/3)   (mm, g)
 *   sizes within a tree ~ Normal(d, sd)
 *
 * Fruit counting from images:
 *   visible fraction v_i falls with canopy density and with the tree's own fruit load (clusters hide fruit)
 *   camera count = Binomial(true * v_i, recall) + false positives
 *   calibration: factor = sum(manual) / sum(camera) on m sample trees
 *
 * Harvest timing (days relative to the reference optimum, t = 0):
 *   cherry: size, colour (CTIFL), soluble solids rise; firmness falls; rain cracking risk per day
 *   pear:   size rises; firmness falls ~0.1 lb/day; starch index rises; storage loss grows with maturity
 * All constants are illustrative teaching values, not from a specific orchard.
 */
(function (global) {
  "use strict";

  const SPECIES = {
    cherry: {
      name: "Cherry",
      Wpot: 13, A50: 50, k: 13.0, sd: 1.8, aDefault: 200, unitA: "cm² leaf per fruit",
      edges: [0, 22, 24, 26, 28, 30, 32, 99],
      labels: ["<22 (cull)", "L 22–24", "XL 24–26", "J 26–28", "XJ 28–30", "XXJ 30–32", ">32"],
      price: [0.2, 1.0, 2.5, 5.0, 7.0, 8.5, 9.5], // US$/kg, illustrative
      fruitsDefault: 900, fruitsMax: 2500, treesHa: 1000, pickCost: 0.9, Wref: 10
    },
    pear: {
      name: "Pear",
      Wpot: 320, A50: 300, k: 11.5, sd: 4.5, aDefault: 900, unitA: "cm² leaf per fruit",
      edges: [0, 55, 60, 65, 70, 75, 80, 999],
      labels: ["<55 (cull)", "55–60", "60–65", "65–70", "70–75", "75–80", ">80"],
      price: [0.05, 0.25, 0.45, 0.65, 0.8, 0.9, 0.95],
      fruitsDefault: 200, fruitsMax: 500, treesHa: 1000, pickCost: 0.06, Wref: 220
    }
  };

  function erf(x) {
    const s = Math.sign(x); x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }
  const ncdf = (x, m, s) => 0.5 * (1 + erf((x - m) / (s * Math.SQRT2)));

  const M = {
    SPECIES,

    // ------------------------------------------------ crop load
    /** p: {species, fruits (per tree), leafArea (m2 per tree), packout (0..1)} */
    cropLoad(p) {
      const sp = SPECIES[p.species];
      const A = (p.leafArea * 1e4) / Math.max(1, p.fruits); // cm2 per fruit
      const W = (sp.Wpot * A) / (A + sp.A50);
      const d = sp.k * Math.cbrt(W);
      const shares = sp.labels.map((_, i) => ncdf(sp.edges[i + 1], d, sp.sd) - ncdf(sp.edges[i], d, sp.sd));
      const yieldKg = (p.fruits * W * sp.treesHa) / 1000; // kg/ha
      // weight share by class (bigger fruit weigh more): weight ~ d^3
      const mid = sp.edges.slice(0, -1).map((e, i) => Math.min(sp.edges[i + 1], e === 0 ? sp.edges[1] - 1 : (e + sp.edges[i + 1]) / 2));
      const wShare = shares.map((s, i) => s * Math.pow(i === shares.length - 1 ? sp.edges[i] + 1 : mid[i], 3));
      const tot = wShare.reduce((a, b) => a + b, 0) || 1;
      const massShare = wShare.map((x) => x / tot);
      // over-cropped trees also give softer fruit with less sugar: export packout falls (teaching form)
      const qual = Math.min(1, Math.sqrt(A / (sp.A50 * 3)));
      const pack = p.packout * qual;
      const revenue = massShare.reduce((a, s, i) => a + s * (i === 0 ? sp.price[0] : sp.price[i] * pack + sp.price[0] * (1 - pack)), 0) * yieldKg;
      // picking cost per kg is higher for small fruit (more fruit to pick per kg)
      const pickCost = sp.pickCost * (sp.Wref / W) * yieldKg;
      return { A, W, d, shares, massShare, yieldKg, revenue, pickCost, net: revenue - pickCost, pack, sp };
    },

    // ------------------------------------------------ counting
    /** Generate an orchard row. o: {trees, mean, cv} -> [{n}] */
    orchard(rand, gauss, o) {
      return Array.from({ length: o.trees }, () => ({ n: Math.max(0, Math.round(o.mean * (1 + o.cv * gauss(rand)))) }));
    },
    /** Visible fraction for one tree from one side. density 0..1, load relative to the mean. */
    visibleFraction(density, relLoad) {
      return Math.max(0.05, Math.min(0.95, 0.85 - 0.5 * density - 0.12 * (relLoad - 1)));
    },
    /**
     * Camera counts. o: {density, sides (1|2), tracking (bool), recall, fpRate}
     * Two sides without tracking double-count fruit seen from both sides.
     */
    cameraCounts(trees, rand, o, mean) {
      return trees.map((t) => {
        // canopies differ: each tree hides a different share of its fruit (about +-15%, more in dense canopies)
        const z = (rand() + rand() + rand() + rand() - 2) * 1.73;
        const v = Math.max(0.05, Math.min(0.95, M.visibleFraction(o.density, t.n / mean) * (1 + (0.1 + 0.15 * o.density) * z)));
        let seen;
        if (o.sides === 1) {
          seen = v;
        } else {
          const union = 1 - (1 - v) * (1 - v) * 0.85; // the two sides overlap a little
          const sum = 2 * v;
          seen = o.tracking ? union : Math.min(sum, union + v * 0.8);
        }
        const expected = t.n * seen * o.recall;
        const noise = Math.sqrt(Math.max(1, expected)) * (rand() + rand() + rand() - 1.5) * 1.4;
        const fp = t.n * seen * o.fpRate;
        return Math.max(0, Math.round(expected + noise + fp));
      });
    },
    calibrate(trees, counts, idx) {
      const sm = idx.reduce((a, i) => a + trees[i].n, 0);
      const sc = idx.reduce((a, i) => a + counts[i], 0);
      return sc > 0 ? sm / sc : 1;
    },

    // ------------------------------------------------ harvest timing
    /** Maturity indices at day t (0 = reference optimum). */
    maturity(species, t) {
      if (species === "cherry") {
        return {
          d: 27 * (1 + 0.01 * Math.max(-12, Math.min(t, 6)) - 0.0004 * Math.max(0, t - 6) * 0), // grows until ~day 6
          color: Math.max(1, Math.min(7, 5 + 0.22 * t)),       // CTIFL chip
          ssc: Math.max(12, Math.min(23, 18 + 0.3 * t)),      // degrees Brix
          firm: Math.max(150, 320 - 6 * t - (t > 4 ? 4 * (t - 4) : 0)) // g/mm (FirmTech-type), teaching
        };
      }
      return {
        d: 68 * (1 + 0.004 * Math.max(-20, Math.min(t, 20))),
        firm: Math.max(8, 15 - 0.1 * t),                    // lb
        ssc: Math.max(10, Math.min(15, 12.5 + 0.06 * t)),    // degrees Brix
        starch: Math.max(1, Math.min(6, 2.5 + 0.11 * t))     // 1 (all starch) .. 6 (none)
      };
    },
    /**
     * Value of harvesting a block starting at day t0, taking `days` to pick it (uniform).
     * o: {species, t0, days, rainProb (cherry, per day), storageMonths (pear), basePrice}
     */
    harvestValue(o) {
      const n = Math.max(1, Math.round(o.days));
      let value = 0, cull = 0, sizeAcc = 0, firmAcc = 0;
      // fraction of cherries not yet cracked: ripening fruit is exposed to rain from day -10 onwards
      let surviving = 1;
      if (o.species === "cherry") for (let t = -10; t < o.t0; t++) surviving *= 1 - o.rainProb * (0.15 + 0.02 * Math.max(0, t));
      for (let k = 0; k < n; k++) {
        const t = o.t0 + k;
        const m = M.maturity(o.species, t);
        let q, price;
        if (o.species === "cherry") {
          const tooGreen = m.color < 4 ? 0.6 : m.color < 4.5 ? 0.85 : 1;            // pale fruit rejected / low value
          const tooSoft = m.firm < 220 ? Math.max(0, 1 - (220 - m.firm) / 80) : 1; // soft fruit fails 30+ days to China
          // rain: each rainy day before picking cracks a share of the remaining fruit (more when riper)
          const crackRisk = o.rainProb * (0.15 + 0.02 * Math.max(0, t));
          surviving *= 1 - crackRisk;
          q = tooGreen * tooSoft * surviving;
          const sizeFactor = Math.pow(m.d / 27, 3) * (m.d > 28 ? 1.15 : 1);
          price = o.basePrice * sizeFactor * (1 - 0.012 * t); // earlier arrival in China pays more
        } else {
          const months = o.storageMonths;
          // early: poor eating quality, scald risk in long storage; late: softer, shorter storage life
          const early = t < -6 ? Math.min(0.5, 0.02 * (-6 - t) * (1 + months / 3)) : 0;
          const late = t > 4 ? Math.min(0.8, 0.012 * (t - 4) * (1 + months)) : 0;
          q = Math.max(0, 1 - early - late);
          price = o.basePrice * Math.pow(m.d / 68, 3);
        }
        value += q * price / n;
        cull += (1 - q) / n;
        sizeAcc += m.d / n;
        firmAcc += m.firm / n;
      }
      return { value, cull, size: sizeAcc, firm: firmAcc };
    }
  };

  global.DKFruitModel = M;
  if (typeof module !== "undefined") module.exports = M;
})(typeof window !== "undefined" ? window : globalThis);
