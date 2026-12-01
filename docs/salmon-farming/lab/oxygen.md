---
hide:
  - navigation
  - toc
---

# Oxygen in the Cage

A cross-section of one cage over tidal cycles. The water colour shows dissolved oxygen: blue is fine, orange means the fish eat less, red means they are below the limiting level. The simulation runs continuously; the charts show the last 48 hours.

<div id="sim-salmon-oxygen"></div>

## The equations

**Oxygen balance** of the water in the cage (well-mixed box):

\[
\frac{dC}{dt} = k_{ex}\,(C_{in} - C) \;-\; \frac{MO_2 \cdot \rho_{fish}}{1000} \;+\; O_{added}
\]

**Water exchange** (cage volumes per hour), from the tidal current u through a net of length L = 30 m with a fraction blocked by fouling, plus a small background mixing:

\[
k_{ex} = 0.4 + \frac{3600\,u\,(1 - \text{blocked})}{L}
\]

**Tidal current**: semi-diurnal (12.42 h) with spring-neap modulation (14.8 days), so it falls almost to zero at each slack tide.

**Oxygen consumption** of the fish (mg O₂ per kg per hour), higher for small fish, in warm water (Q₁₀ = 2.7, Remen et al. 2013) and during feeding:

\[
MO_2 = 220\,W^{-0.2}\,2.7^{(T - 12)/10} \times (1.4 \text{ when feeding})
\]

**Saturation** in seawater (salinity 32) falls with temperature, e.g. about 8.8 mg/L at 12 °C.

**Thresholds** (percent of saturation): the **limiting oxygen saturation** (LOS) from Remen et al. (2013), about 30%, 39%, 47% and 55% at 6, 12, 16 and 18 °C, and a teaching threshold where appetite drops (about 65–75%).

## Try this

1. **Default conditions.** Oxygen dips at each slack tide and during meals but stays in the blue zone.
2. **Summer.** Raise the temperature to 16 °C. Less oxygen dissolves and the fish use more: the dips get deeper and the thresholds get higher.
3. **Fouled nets.** Keep 16 °C, add 60% fouling, and lower the peak current to 0.05 m/s (a quiet site or neap tide). Now every slack tide pushes oxygen below the appetite threshold. **No single factor causes the problem; the combination does.**
4. **Push the density to 25 kg/m³** with the conditions above. Oxygen goes below the limiting level. Now turn on oxygenation: it helps, but only buys time.
5. **Feeding.** Watch the "Fish O₂ use" tile jump by 40% during meals. When a meal falls on a slack tide (the tide shifts by about 50 minutes per day, so this happens every few days), the dip is deeper. That is why farms watch oxygen and tides, and stop feeding first when oxygen falls.
6. **Low-oxygen water.** Click *Low-oxygen water arrives*. With the incoming water at 45% saturation, nothing inside the cage can compensate. This is what happens in some fjords and during some algal blooms.
7. **Small fish.** Set fish weight to 0.5 kg: per kilogram, small fish use more oxygen, so the same density is more demanding.

## What is simplified

- The cage is one well-mixed box; real cages have oxygen gradients with depth and from the upstream to the downstream side.
- The water exchange formula ignores net deformation, the effect of other cages upstream, and wind mixing.
- Oxygen consumption is a teaching form fitted to typical values; real consumption depends on activity, stress and feeding intensity.
- Thresholds come from post-smolt studies; larger fish may differ.
