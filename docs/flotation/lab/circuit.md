---
hide:
  - navigation
  - toc
---

# Flotation Circuit Simulator

One row of a Chilean copper flotation circuit: **rougher bank → regrind → cleaner column → cleaner-scavenger**, with the scavenger concentrate recycled to the cleaner. Every slider recalculates the steady-state mass balance. Dots move along each stream: their number follows the tonnage and their colour the copper grade. **Hover over any equipment** to read what it does.

<div id="sim-flot-circuit"></div>

## The equations

**Residence time** in a bank of N cells of volume V, for solids flow Q<sub>s</sub> (t/h) at a given % solids:

\[
\tau = \frac{N \cdot V \cdot (1 - \varepsilon_g)}{Q_{pulp}}, \qquad Q_{pulp} = \frac{Q_s}{\rho_s} + Q_s\,\frac{100 - \%s}{\%s}
\]

with ε<sub>g</sub> = 0.15 (gas holdup) and ρ<sub>s</sub> = 3.0 t/m³. More throughput → less τ in every stage.

**Each bank** splits each particle class with the [cell model](cell.md):

\[
R_{true} = 1 - \left(1 + \tfrac{k\tau}{N}\right)^{-N} \qquad R = 1 - (1 - R_{true})\,(1 - ENT\cdot R_w)
\]

Column cleaners: wash water reduces entrainment to 10% of a mechanical cell's.

**Recycle.** Cleaner feed = reground rougher concentrate + scavenger concentrate. For each class, with stage recoveries R<sub>C</sub> (cleaner) and R<sub>S</sub> (scavenger), the closed loop gives:

\[
\text{Cleaner feed} = \frac{\text{Rougher concentrate}}{1 - R_S\,(1 - R_C)}
\]

Residence times depend on the circulating flow, so the balance is iterated until it settles.

**Regrind** redistributes the rougher concentrate to a new size distribution (P80 set by the slider) and re-liberates the copper.

## Try this

1. **Pin a baseline, then raise the throughput** from 2,500 to 3,500 t/h. Rougher residence time drops and recovery falls, but copper produced per day may still rise. Plant-wide optimisation is about **copper per day**, not recovery alone.
2. **Turn off the regrind.** The grade drops by about 4 points (composites are not freed) while recovery barely changes. Regrind finer (40 µm): grade rises, recovery falls (fines). The orange curve in the grade-recovery chart shows this lever.
3. **Lower the cleaner pH to 9.** Pyrite floats in the cleaners, the concentrate grade collapses and the pyrite tile turns to a warning.
4. **Switch columns off** (mechanical cleaners). Entrainment of fine gangue rises and grade falls. This is why Chilean plants use columns in cleaning.
5. **Cleaner froth depth** (blue curve): the classic grade-recovery trade-off in one lever.
6. **Grind coarser** (P80 = 280 µm) and look at the "Where the copper is lost" chart: losses move to the coarse classes. Then grind finer and see them move to the fines.
7. **Look at the recycle.** Lower the cleaner froth depth: the scavenger concentrate and the circulating load change. Recycles make cause and effect harder to see in a real plant.

## What is simplified

- One row, steady state. No dynamics, level control or delays (a real circuit takes tens of minutes to settle).
- One cleaning stage represents what is often two or three stages in a real plant.
- No moly plant, no clays, no water chemistry, a single copper mineral.
- Parameters are illustrative, not from a real plant.
