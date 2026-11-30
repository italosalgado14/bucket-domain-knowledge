---
hide:
  - navigation
  - toc
---

# Belt Camera Simulator

The core of this domain: a camera sees only the **surface** of the material on the belt. This simulator follows the four gaps from [From visible surface to whole belt](../surface-to-volume.md) and lets you control each one.

<div id="sim-belt"></div>

## What the simulator does, step by step

```mermaid
flowchart LR
    T["True belt PSD<br/>(Rosin-Rammler)"] --> SEG["Surface layer<br/>coarse-enriched by segregation"]
    SEG --> OCC["Partly hidden rocks<br/>look 35% smaller"]
    OCC --> DET["Detection limit<br/>small rocks invisible"]
    DET --> SH["Shape factor<br/>2D→3D error"]
    SH --> N["Sampling noise<br/>finite rocks per window"]
    N --> RAW["Camera raw PSD"]
    RAW --> FIT["Fit RR above the limit,<br/>extrapolate the fines"]
    FIT --> CAL["Belt-cut calibration<br/>(optional)"]
```

| Step | Equation used |
|---|---|
| True PSD | Rosin-Rammler \(P(x) = 1 - e^{-(x/x_c)^n}\), truncated at a top size of 2.5 × P80 (the crusher limits the largest rocks); \(x_c\) is solved so that P80 matches the slider |
| Segregation | surface mass in class \(i\): \(s_i \propto m_i \,(d_i / d_{50})^{\sigma}\) |
| Count | \(N_i \propto s_i / d_i^{3}\) |
| Partial visibility | a fraction φ of rocks is measured at 0.65 × true size |
| Detection | probability ramps from 0 at size L to 1 at 1.5 L |
| Shape error | reported size = k × measured size |
| Noise | Poisson-distributed count per class, about 600 rocks per frame × number of frames |
| Fines correction | least-squares fit of a Rosin-Rammler curve conditional on \(x > 1.5\,L\), then extrapolated below |
| Calibration | stores \(a = x_{c,true}/x_{c,est}\), \(b = n_{true}/n_{est}\) and applies them later |

## Try this

1. **Turn everything off:** segregation 0, hidden rocks 0%, shape ×1.00, fines correction off. The raw camera curve starts at 0 at the detection limit: **the fines are simply missing**, and the raw P80 is too high.
2. **Turn the fines correction on.** The extrapolated curve recovers the fines almost perfectly, because the true material really is Rosin-Rammler. *In real life it is not always.*
3. **Add segregation** (0.6–1.0). Now even with the correction, the estimate is **too coarse**. Averaging more frames does not fix it: it is a **bias**, not noise.
4. **Do a belt cut (calibrate).** The estimate snaps onto the truth.
5. **Now change the conditions after calibrating**: raise segregation, or change the true n (a different ore type). Watch the calibrated estimate **drift away**. This is why calibration must be repeated, and why it is often done per ore type.
6. **Averaging window**: set 1 frame and watch the P80 trend jump. Set 100 frames: smooth, but in a real plant it would also react more slowly.
7. **Detection limit 30 mm**: the fines estimate depends entirely on the extrapolation. Watch "Estimated % < 25 mm".

## What is simplified

- Segregation is a single power-law enrichment of the coarse on the surface; real segregation depends on chutes, belt length, moisture and loading.
- Rocks are measured as if each were a single equivalent size; real systems measure shapes in pixels.
- The true material is always Rosin-Rammler, which flatters the fines correction. Real blasted ore often has *more* fines than Rosin-Rammler predicts (see Swebrec).
