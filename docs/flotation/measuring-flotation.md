# 4. Measuring Flotation

*Reading time: about 15 minutes. How a plant knows its grade and recovery, and why the numbers are less certain than they look.*

## The problem

The quantities that matter (grade, recovery, mineral losses) are **chemical compositions of moving slurries**. Nobody can see them. A plant measures them in three ways, each with its own delay and error:

| Method | How | Delay | Comments |
|---|---|---|---|
| **Laboratory assays** (*ensayes de laboratorio*) | Automatic samplers cut the stream; samples are composited per shift, dried, and analysed (AAS, ICP, XRF) | Hours to a day | The official number for metallurgical accounting |
| **On-stream analyser** (OSA, *analizador en línea*) | XRF analyser fed by a multiplexer from several streams | Minutes; each stream measured every 10–20 min | The number used for control. Needs regular calibration against lab assays |
| **Indirect sensors** | Froth cameras, level, air, pH, density, particle size | Seconds | Not grade, but tell you fast that something changed |

## Sampling: the hidden source of error

The same [Theory of Sampling](../mining-granulometry/surface-to-volume.md) problems from the granulometry tab apply here:

- A sample cutter must take the **whole stream** for a short time, not part of it for a long time, or it is biased.
- Slurries **segregate** in pipes and launders: coarse and heavy particles travel at the bottom.
- Concentrate samples are easy (high grade). **Tailings samples are hard**: low grade, large flows, and the number you most need to be precise.

## The two-product formula in practice

The plant's recovery is usually calculated from assays with the two-product formula (see [Key concepts](key-concepts.md#grade-recovery-and-mass-pull)):

\[
R = \frac{c\,(f - t)}{f\,(c - t)}
\]

Play with the calculator below. Note how a **10% relative error in the tailings assay** moves the recovery by more than one percentage point either way. That is the same size as many "improvements" that projects claim.

<div id="sim-two-product"></div>

**Lessons for a software engineer:**

- A recovery number always has an **uncertainty band**. Ask how it was calculated (two-product formula, mass flows, reconciled?).
- Comparing two shifts or two strategies needs **many days of data** and good statistics, not two numbers.
- Plants run **metallurgical accounting** and **data reconciliation** to make all the measured flows and assays consistent with mass balances. The reconciled numbers are what management sees.

## On-stream analysers

The on-stream analyser (for example, Metso Courier, Thermo Fisher and others) uses **X-ray fluorescence** to measure Cu, Fe, Mo, Zn, As and other elements in the slurry.

- One analyser serves many streams through a **multiplexer**: feed, rougher concentrate, rougher tailings, cleaner concentrate, final tailings... Each stream is measured in turn, so each value is refreshed only every **10–20 minutes**.
- The analyser needs **calibration** against lab assays. Calibrations drift with mineralogy.
- Low-grade streams (tailings) are measured with more relative error than high-grade ones.

For control and data science this means: **values are sampled, delayed, and stepwise**, not continuous. Time alignment matters.

## Froth cameras (machine vision)

Cameras above the froth measure what operators look at:

| Froth feature | What it tells |
|---|---|
| **Froth velocity** (*velocidad de espuma*) | How much froth (and so mass) is overflowing. Correlates with mass pull and recovery |
| **Bubble size distribution** | Froth stability, frother dose, mineral loading |
| **Colour / texture** | Mineral loading; a metallic, fine-bubbled froth is usually rich |
| **Stability / bursting rate** | Collapsing froth loses recovery |

Froth velocity is the most useful variable for control. A common strategy is to control froth velocity per cell by adjusting air and level, instead of controlling air and level directly. Reviews (Aldrich et al., 2010) note that fully automated control from froth images is still harder than it looks: froth appearance depends on many things at once.

## Other instruments

| Instrument | Measures | Notes |
|---|---|---|
| Level sensors (*sensores de nivel*) | Pulp level per cell → froth depth | Float-and-target or ultrasonic; foam makes it tricky |
| Air flow meters | Air per cell | Basic loop |
| pH probes | pH in conditioning and cells | Fouled by lime scale: frequent cleaning |
| Density meters | % solids | Nuclear or other |
| Particle size monitors (PSI) | P80 of cyclone overflow | The link to grinding |
| Reagent flow meters | Dosing | Doses expressed as g/t need the ore flow |
| Gas dispersion probes | J<sub>g</sub>, bubble size, gas holdup | Used in surveys, rarely online |

## Plant surveys

To diagnose a circuit, metallurgists run **surveys** (*muestreos de circuito*): they sample every stream over a stable period, assay by size class and sometimes measure mineralogy (QEMSCAN, MLA). The result is a mass balance by size and mineral, showing **where the copper is lost** (fines? coarse composites? a particular stage?). The [Circuit simulator](lab/circuit.md) shows a chart of that kind.

!!! tip "In one sentence for a meeting"
    *"Recovery is calculated, not measured: it comes from assays of sampled streams, with real uncertainty, so we should look at trends over many shifts and at reconciled data."*
