---
hide:
  - navigation
  - toc
---

# Counting Fruit with a Camera

A block of 200 cherry trees. The real number of fruits on each tree is known only to the simulation. A camera on a vehicle images the trees, a detector counts the fruit it can see, and a few trees are counted by hand to calibrate.

<div id="sim-fruit-count"></div>

## The equations

**True fruit per tree**: normal around the mean with the chosen CV.

**Visible fraction** from one side, lower for dense canopies and for heavily loaded trees (fruit hides fruit), with ±10–25% random variation between trees:

\[
v_i = \left(0.85 - 0.5\,\text{density} - 0.12\left(\frac{n_i}{\bar{n}} - 1\right)\right)(1 + \varepsilon_i)
\]

**Two sides**: fruit seen from at least one side, \(1 - (1 - v)^2 \cdot 0.85\), if fruit are **tracked**; without tracking, fruit seen from both sides are counted twice.

**Camera count** per tree:

\[
c_i = n_i \cdot \text{seen}_i \cdot \text{recall} + n_i \cdot \text{seen}_i \cdot \text{false rate} + \text{noise}
\]

**Calibration** with m hand-counted trees:

\[
f = \frac{\sum_{j \in \text{sample}} n_j}{\sum_{j \in \text{sample}} c_j}, \qquad \widehat{N} = f \sum_{i} c_i
\]

## Try this

1. **Set hand-counted trees to 0.** The raw camera count is only about 80% of the truth (two sides, tracked). Switch to **1 side**: about 60%. A raw count is **not** a yield estimate.
2. **Two sides without tracking.** The raw count goes **above** the truth: fruit seen from both sides are counted twice.
3. **Calibrate with 10 random trees.** The error drops to a few percent. Move to 3 trees and press *New orchard and sample* several times: the error jumps around (±5% or more). With 30 trees it is steady. See the right-hand chart.
4. **Best-looking trees.** Switch calibration to *Best-looking*. The error becomes **consistently positive** (around +4–5%), even with many trees: heavily loaded trees hide a larger share of their fruit, so the factor is too high for the rest of the block.
5. **Dense canopy (80%).** The camera sees much less, the factor rises, and the calibration needs more trees for the same precision.
6. **False detections.** Raise them to 10%: the raw count rises, but calibration absorbs it, **as long as** the error rate is the same on the calibration trees and the rest.

## What is simplified

- Visible fraction depends only on canopy density, tree load and random variation; real occlusion depends on canopy architecture, fruit position, variety and date.
- Detection recall is constant; real detectors miss more fruit in shadow, at the edges and in clusters.
- Size estimation from images is not included (partially hidden fruit look smaller).
- One block; real calibrations must be redone per variety, block and date.
