# 1. Key Concepts

*Reading time: about 20 minutes. This is the vocabulary you need for any flotation meeting.*

## Hydrophobic and hydrophilic

Everything in flotation comes down to one property of a particle's **surface**:

- **Hydrophobic** (*hidrofóbico*, water-repelling): water does not wet the surface well. A hydrophobic particle prefers to touch air, so it **sticks to a bubble**.
- **Hydrophilic** (*hidrofílico*, water-loving): water wets the surface. The particle stays in the water.

The measure of this is the **contact angle** θ: the angle a water drop makes on the mineral surface. θ near 0° means fully wetted (hydrophilic). Higher θ means more hydrophobic. Useful flotation needs a contact angle of tens of degrees.

Very few minerals are naturally hydrophobic. **Molybdenite** (MoS₂) is one, which is why it floats easily. Copper sulphides need help from a **collector** reagent.

## The minerals

| Mineral | Formula | % Cu | Notes |
|---|---|---|---|
| **Chalcopyrite** (*calcopirita*) | CuFeS₂ | 34.6% | The most common copper mineral in Chilean porphyries. Its Cu content caps the concentrate grade around 30–32% |
| **Bornite** (*bornita*) | Cu₅FeS₄ | 63% | Richer; raises concentrate grade |
| **Chalcocite** (*calcosina*) | Cu₂S | 80% | Typical of the "enriched" (supergene) zone near the surface |
| **Covellite** (*covelina*) | CuS | 66% | Also supergene |
| **Molybdenite** (*molibdenita*) | MoS₂ | 0% Cu (60% Mo) | Valuable by-product in many Chilean mines |
| **Pyrite** (*pirita*) | FeS₂ | 0% | Iron sulphide. Floats with copper unless **depressed**; dilutes the concentrate |
| **Gangue** (*ganga*) | quartz, feldspars, micas, clays | 0% | Waste rock, over 95% of the feed. Clays cause many operating problems |
| **Enargite** (*enargita*) | Cu₃AsS₄ | 48% | Contains **arsenic**: a penalty element in concentrate contracts |

**Why the concentrate grade can't reach 100% Cu:** even perfectly pure chalcopyrite is only 34.6% copper. A Chilean chalcopyrite concentrate at 28–30% Cu is already about 85% chalcopyrite.

## Liberation

A copper mineral grain is useful for flotation only if enough of its surface is **exposed**. Grinding breaks rock into particles of three kinds:

- **Liberated** particles: almost pure copper mineral. They float well.
- **Composite** or **locked** particles (*partículas mixtas*): part copper mineral, part gangue. They float slowly and dilute the concentrate.
- **Gangue** particles: no copper mineral.

**Liberation depends on the grind size compared with the mineral grain size.** Finer grinding frees more copper but costs more energy and creates very fine particles that float badly. That is why plants grind to a P80 of about 150–220 µm before flotation, and then **regrind** only the small concentrate stream (see [The process flow](process-flow.md)).

## Reagents

| Reagent type | Spanish | What it does | Examples |
|---|---|---|---|
| **Collector** | *colector* | Adsorbs on sulphide surfaces and makes them hydrophobic | Xanthates (PAX, SIPX), dithiophosphates, thionocarbamates |
| **Frother** | *espumante* | Makes small bubbles and a stable froth | MIBC, polyglycol ethers |
| **pH modifier** | *modificador de pH* | Sets the pH. In copper plants this is almost always **lime** (*cal*) | Lime (CaO / Ca(OH)₂) |
| **Depressant** | *depresante* | Stops an unwanted mineral from floating | Lime (high pH) depresses pyrite; NaHS depresses copper in the moly plant |
| **Dispersant / others** | *dispersante* | Deals with clays and slimes | Sodium silicate, others |

Doses are small: tens of grams of collector and frother per tonne of ore, and from hundreds of grams to a few kilograms of lime per tonne. See [Numbers](numbers.md).

## Grade, recovery and mass pull

For a simple split into concentrate (C) and tailings (T) from feed (F), with assays f, c, t (% Cu):

\[
\text{Recovery } R = \frac{C \cdot c}{F \cdot f}
\qquad
\text{Mass pull} = \frac{C}{F}
\]

**The two-product formula.** Tonnages are hard to measure in a slurry, but assays are easy. Because mass is conserved (F = C + T and F·f = C·c + T·t), you can calculate recovery from **assays alone**:

\[
\frac{C}{F} = \frac{f - t}{c - t}
\qquad
R = \frac{c\,(f - t)}{f\,(c - t)}
\]

Example: f = 0.60%, c = 28%, t = 0.08% gives C/F = 1.86% and R = 86.9%.

This formula is used every shift in every concentrator. It is also why the **tailings assay matters so much**: t is a small number, and a small error in it changes the recovery a lot. Try the calculator in [Measuring flotation](measuring-flotation.md).

**Enrichment ratio** (*razón de enriquecimiento*) = c / f. In the example, 28 / 0.6 ≈ 47.

## The grade-recovery curve

If you collect the froth from a flotation test in time intervals, the first concentrates are the richest (the fastest-floating, best-liberated copper). Later concentrates add more copper but also more pyrite, composites and entrained gangue. Plotting **cumulative grade** against **cumulative recovery** gives a curve that falls to the right.

```
grade
 (%Cu)
 30 |*
    |  *
 20 |     *
    |         *
 10 |              *  *
    |                     *
  0 +--------------------------- recovery
     50%   70%    85%   92%
```

- **Every operating point lies on a curve like this.** Moving along it (more or less froth) trades grade for recovery.
- **A better process shifts the whole curve up and to the right**: more grade at the same recovery. Better liberation, better chemistry, column cells or a better circuit design do this.
- **"We improved recovery by 2%"** means little unless you also say **at what grade**. Always ask.

Explore this in the [Kinetics and grade-recovery lab](lab/kinetics.md).

## Flotation kinetics

Flotation is a **rate process**: in each instant, a fraction of the floatable particles is collected. The simplest and most used model is **first order**:

\[
R(t) = R_\infty \left(1 - e^{-k t}\right)
\]

- **k** (*constante cinética*, 1/min): how fast the mineral floats. Liberated chalcopyrite of medium size: about 1–3 /min. Pyrite with lime: much lower.
- **R∞**: the maximum recovery reachable with infinite time. Below 100% because some copper is locked in gangue or too fine or too coarse.

In a plant, the pulp flows through a **bank** of N well-mixed cells in series, each with residence time τ/N. Then:

\[
R = 1 - \left(1 + \frac{k \tau}{N}\right)^{-N}
\]

which is lower than the batch result for the same total time. **This is why rougher banks have many cells in series**, not one giant tank. And it is why **throughput matters**: more tonnes per hour means less residence time τ and lower recovery.

## Particle size and flotation

Flotation works best in a **size window**, roughly 20–150 µm for copper sulphides:

- **Too fine** (below about 10–20 µm, *finos / lamas*): particles follow the water around bubbles and rarely collide with them. They float slowly. Fine gangue is also carried up by water (**entrainment**), lowering grade.
- **Too coarse** (above about 200–300 µm): particles are heavy, often not liberated, and **fall off** the bubbles in the turbulence or drain out of the froth.

The recovery-by-size curve looks like an upside-down U. This shape links flotation directly to grinding: a coarse grind loses copper in the coarse fractions, and over-grinding loses it in the fines. See the [Flotation cell simulator](lab/cell.md).

## True flotation and entrainment

Particles reach the concentrate in two ways:

1. **True flotation:** selective attachment to bubbles. Good.
2. **Entrainment** (*arrastre*): particles carried up with the water between bubbles into the froth, **without selectivity**. It affects fine particles (below about 30–50 µm) of every mineral. Entrainment is roughly proportional to the **water recovered** with the froth.

Deep froths, washing water on column cells and less water in the froth all reduce entrainment, raising grade.

## Molybdenum: a second product

Many Chilean porphyries also contain molybdenite. It floats together with the copper minerals into a **bulk Cu-Mo concentrate**. A separate **moly plant** (*planta de molibdeno*) then depresses the copper minerals (usually with **NaHS**, sodium hydrosulphide) and floats the molybdenite. Molybdenum can be a significant share of revenue for mines such as those of Codelco, Los Pelambres and Sierra Gorda.

!!! tip "In one sentence for a meeting"
    *"Flotation recovery depends on liberation (grind), surface chemistry (reagents and pH), and hydrodynamics (air, bubbles, froth); and it always trades off against concentrate grade."*

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B1** Wills, B.A. & Finch, J.A. (2016). *Wills' Mineral Processing Technology*, 8th ed. Butterworth-Heinemann (Elsevier). Chapter on froth flotation. 📘
- **B2** Fuerstenau, M.C., Jameson, G.J. & Yoon, R.-H. (eds.) (2007). *Froth Flotation: A Century of Innovation*. SME, Littleton, CO. ✅
- **B5** Bulatovic, S.M. (2007). *Handbook of Flotation Reagents: Chemistry, Theory and Practice*, Vol. 1. Elsevier. 📘
- **R3** Trahar, W.J. & Warren, L.J. (1976). The floatability of very fine particles: a review. *International Journal of Mineral Processing*, 3(2), 103–131. DOI: 10.1016/0301-7516(76)90029-6 ✅
- **R4** Savassi, O.N., Alexander, D.J., Franzidis, J.-P. & Manlapig, E.V. (1998). An empirical model for entrainment in industrial flotation plants. *Minerals Engineering*, 11(3), 243–256. DOI: 10.1016/S0892-6875(98)00003-X ✅ (equation form from training knowledge)
- **R9** Klimpel, R.R. (1980). Selection of chemical reagents for flotation. In *Mineral Processing Plant Design*, 2nd ed., SME. 📘

All sources and reliability labels: [References](../references/flotation.md).

<!-- page-sources:end -->
