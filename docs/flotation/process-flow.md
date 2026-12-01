# 2. The Process Flow

This follows the pulp from the grinding circuit to the concentrate and tailings. The example is a typical Chilean porphyry copper-molybdenum concentrator.

## Overview

```mermaid
flowchart TB
    G[Cyclone overflow<br/>from grinding<br/>P80 ~150–220 µm] --> CO[Conditioning<br/><i>acondicionamiento</i><br/>collector, frother, lime]
    CO --> R[Rougher bank<br/><i>flotación primaria / rougher</i>]
    R -->|rougher concentrate<br/>5–12% Cu| RG[Regrind<br/><i>remolienda</i><br/>P80 ~30–75 µm]
    R -->|rougher tailings| T[Final tailings<br/><i>relave final</i>]
    RG --> C1[Cleaners<br/><i>limpieza</i><br/>columns or cells]
    C1 -->|cleaner tailings| CS[Cleaner-scavenger<br/><i>barrido de limpieza</i>]
    CS -->|concentrate: recycle| C1
    CS -->|tailings| T
    C1 -->|Cu-Mo bulk concentrate<br/>~28–32% Cu| MO[Moly plant<br/><i>planta de molibdeno</i>]
    MO -->|Cu concentrate| TH[Concentrate thickener<br/>and filters]
    MO -->|Mo concentrate| MOC[Molybdenite<br/>concentrate]
    TH --> P[Port / smelter]
    T --> TT[Tailings thickener<br/><i>espesador de relaves</i>]
    TT -->|recovered water| W[Process water]
    TT -->|thickened tailings| D[Tailings dam<br/><i>tranque de relaves</i>]

    style R fill:#f5e6c8,stroke:#8d6e63
    style C1 fill:#f5e6c8,stroke:#8d6e63
```

## Step by step

### Step 1: Conditioning (*acondicionamiento*)

The cyclone overflow from the ball mills reaches flotation at about 30–40% solids by mass. Reagents are added at several points: often lime already in the mills (to set pH), collector in the mill or a conditioning tank, frother just before the cells.

- **Key variables:** pH, reagent doses (g/t), % solids, grind size P80, flow rate.
- **What can go wrong:** wrong pH (pyrite floats or copper is depressed), coarse grind from the mills, too many clays.

### Step 2: Rougher flotation (*flotación rougher / primaria*)

The **rougher bank** is a long row of large mechanical cells (in large Chilean plants, cells of hundreds of cubic metres each, in parallel rows). Its goal is **recovery**: catch as much copper as possible, even at low grade.

- **Typical output:** rougher concentrate at 5–12% Cu, with about 8–15% of the feed mass. Rougher recovery often 88–94%.
- **Residence time:** often 20–40 minutes.
- **Levers:** air rate per cell, froth depth per cell (pulp level), collector and frother dosing, pH.
- **Profile along the bank:** the first cells give the richest froth; the last cells (sometimes called **scavengers**, *celdas scavenger / de barrido*) collect slow-floating particles.

### Step 3: Regrind (*remolienda*)

The rougher concentrate contains copper still locked in composite particles. A **regrind mill** (ball mill or vertical stirred mill) grinds this small stream (about 10% of the plant's tonnage) much finer, to a P80 of roughly 30–75 µm. Hydrocyclones close the circuit.

- **Why not grind everything that fine?** It would cost an enormous amount of energy. Regrinding only the concentrate is cheap by comparison.
- **The trade-off:** finer regrind frees more copper (higher grade), but creates fine particles that float slowly (some recovery lost) and are more easily entrained.

### Step 4: Cleaner flotation (*limpieza*)

The cleaners work for **grade**. They re-float the reground rougher concentrate, leaving behind gangue, composites and pyrite.

- **Column cells** (*celdas columnares*) are very common in Chilean cleaner circuits. They are tall (often 10–15 m), with a deep froth and **wash water** sprayed on top, which pushes entrained gangue back down.
- **More lime** in the cleaners (pH often 11–12) depresses pyrite.
- Often there are **two or three cleaning stages**. Sometimes the first is mechanical cells and the last is columns.

### Step 5: Cleaner-scavenger (*barrido de limpieza*)

The cleaner tailings still contain some copper. A **cleaner-scavenger** bank floats it again. Its concentrate goes back to the cleaner feed (a **recycle**, or **circulating load**, *carga circulante*). Its tailings go to final tailings. In some plants they return to the rougher feed instead.

**Recycles make the circuit harder to understand and to control:** a change in one stage comes back a few minutes later as a change in its own feed.

### Step 6: Molybdenum separation (*planta de molibdeno*)

In Cu-Mo plants, the cleaner concentrate is a **bulk Cu-Mo concentrate**. The moly plant:

1. Thickens it and adds **NaHS** (sodium hydrosulphide), which depresses the copper minerals.
2. Floats molybdenite in several cleaning stages (often columns), sometimes using nitrogen instead of air to save NaHS.
3. Produces a **Mo concentrate** (often around 50% Mo) and leaves the **Cu concentrate** in the tailings of this plant.

### Step 7: Concentrate handling

The Cu concentrate is thickened (*espesador de concentrado*) and filtered (*filtros*) to about 8–10% moisture. It is sent by truck, train or **concentrate pipeline** (*concentraducto*) to a port and shipped to smelters, many in Asia, or to a Chilean smelter.

### Step 8: Tailings and water

Tailings are about 97–98% of the tonnage. They are thickened (*espesadores de relaves*) to recover water, which returns to the process. The thickened tailings go to the **tailings storage facility** (*tranque* or *depósito de relaves*). Some Chilean plants use **thickened** or **paste** tailings to recover more water.

## Water: seawater in northern Chile

Water is scarce in northern Chile, and several concentrators now use **seawater**, either desalinated or raw. Examples include Sierra Gorda, Centinela and Escondida (desalinated).

Raw seawater changes the chemistry:

- **Higher lime consumption**: dissolved magnesium and other ions buffer the pH, so it takes much more lime to reach the usual pH.
- **Molybdenite is depressed** above about pH 10 in seawater, because of magnesium hydroxide precipitates. Plants therefore work at lower pH and look for other ways to depress pyrite.
- **Positive side**: salts help make small bubbles and stabilise the froth, so less frother may be needed.

!!! warning "Verify with an expert"
    The circuit above is typical, not universal. Ask *"Can you walk me through your flotation flowsheet?"* in the first meeting. Every plant has its own stages, recycles and naming.

## The size chain: why flotation depends on grinding

```mermaid
flowchart LR
    B[Blasting] --> CR[Crushing] --> SAG[SAG] --> BM[Ball mill +<br/>cyclones] -->|P80| FL[Flotation]
    SAG -.->|"coarse SAG feed → less<br/>throughput, or coarser grind"| FL
```

If the SAG mill is pushed for throughput, the grind to flotation often gets **coarser**, and flotation recovery falls. The plant-wide question is **copper produced per hour**, not tonnes treated per hour. This is the bridge between the [granulometry](../mining-granulometry/index.md) and flotation tabs.

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B1** Wills, B.A. & Finch, J.A. (2016). *Wills' Mineral Processing Technology*, 8th ed. Butterworth-Heinemann (Elsevier). Chapter on froth flotation. 📘
- **B3** Finch, J.A. & Dobby, G.S. (1990). *Column Flotation*. Pergamon Press. ✅ (book confirmed; publisher from training knowledge)
- **B5** Bulatovic, S.M. (2007). *Handbook of Flotation Reagents: Chemistry, Theory and Practice*, Vol. 1. Elsevier. 📘
- **R7** Castro, S. & Laskowski, J.S. (2011). Froth flotation in saline water. *KONA Powder and Particle Journal*, 29, 4–15. (Open access) ✅
- **R8** Castro, S., Lopez-Valdivieso, A. & Laskowski, J.S. (2016). Review of the flotation of molybdenite. Part I: Surface properties and floatability. *International Journal of Mineral Processing*, 148, 48–58. DOI: 10.1016/j.minpro.2016.01.003 ✅
- **C2** Industry press on seawater use: Centinela's full switch to seawater (E&MJ), Centinela second concentrator (Mining Weekly, 2024), Sierra Gorda seawater supply from Mejillones. ✅ (examples confirmed; details may change)

All sources and reliability labels: [References](../references/flotation.md).

<!-- page-sources:end -->
