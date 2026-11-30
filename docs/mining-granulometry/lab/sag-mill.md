---
hide:
  - navigation
  - toc
---

# SAG Mill Simulator

A dynamic simulation of a SAG mill: ore size and hardness change, the mill load responds, and either you or an expert-system controller moves the feed rate.

<div id="sim-sag"></div>

## The equations

**Specific energy (Bond's law, with a SAG efficiency factor):**

\[
W = EF \cdot 10\, W_i \left(\frac{1}{\sqrt{T_{80}}} - \frac{1}{\sqrt{F_{80}}}\right) \quad [\text{kWh/t}, \text{sizes in µm}]
\]

**Empirical feed-size effect** (site-specific, not from Bond):

\[
\eta = \left(\frac{F_{80,ref}}{F_{80}}\right)^{s}
\]

**Maximum capacity** at full power:

\[
C = \frac{P \cdot \eta}{W} \quad [\text{t/h}]
\]

**Power curve.** Power draw rises with load up to a peak near 110%, then falls. An overfilled mill stops cascading.

\[
f(x) = 1 - \left(\frac{x - 1.1}{0.9}\right)^2
\]

**Mass balance** (x = mill load relative to nominal, about 450 t):

\[
\frac{dx}{dt} = \frac{\text{Feed} - C \cdot f(x)}{M_{nom}}
\]

**Expert system** (PI controller on load, with optional feed-forward from the camera):

\[
\text{Feed} = \underbrace{C(F_{80,measured}) \cdot f(x_{sp})}_{\text{feed-forward}} + K_p (x_{sp} - x) + K_i \int (x_{sp} - x)\, dt
\]

## Why the efficiency factor and the sensitivity?

**Bond's law alone says feed size barely matters.** With F80 = 120 mm and T80 = 2 mm, changing F80 to 170 mm changes W by only about 2%. Real SAG mills are far more sensitive: coarser feed lacks fines that pass quickly, builds up critical size, and changes how the charge breaks. Plants observe throughput changes of **10–20% or more** from feed-size changes. The parameter **s** represents that empirical sensitivity. Set it to 0 to see "pure Bond".

Similarly, operating SAG mills consume more energy than Bond's lab-based law predicts for the same reduction, hence **EF**. Both values are **calibrated per site** in practice.

## Try this

1. **Coarse ore with the expert system, feed-forward ON.** Click *Coarse ore arrives*. The camera sees the change, the controller cuts the feed immediately, and the load barely moves. Throughput drops: coarse ore simply has lower capacity.
2. **Same, with feed-forward OFF.** Click *Coarse ore arrives* again. Now the controller only reacts when the load (bearing pressure) rises. The load overshoots toward the **overload** zone before recovering. **This is the value of measuring size on the belt.**
3. **Manual mode.** Set the feed at 2,800 t/h and click *Coarse ore arrives*. You are now the operator: can you save the mill before it overloads? Watch the power fall when the load passes about 110%.
4. **Raise the load setpoint** to 105–110%. More tonnes on average, but disturbances push the mill into overload. This is the everyday trade-off of SAG operation.
5. **Hardness vs size.** Compare *Hard ore arrives* (+3 kWh/t) with *Coarse ore arrives* (+50 mm). Both cut throughput. In real plants they often come together (hard rock blasts coarser).
6. **Set s = 0** (pure Bond) and repeat experiment 1. Feed size now has almost no effect, which is why Bond alone is not used to explain SAG throughput.

## What is simplified

- One state variable (load) instead of separate rock, ball and slurry charges.
- No pebble crusher, no grate or water dynamics, no ball-mill bottleneck.
- Transport delay from camera to mill is ignored; in reality the camera is upstream, which makes feed-forward even more useful.
- Controller gains and parameters are illustrative, not from a real plant.
