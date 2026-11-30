---
hide:
  - navigation
  - toc
---

# Kinetics and Grade-Recovery

A laboratory **batch flotation test**: a few kilograms of ground ore floated in a small cell while the froth is scraped into trays at 0.5, 1, 2, 4, 8 and 15 minutes. Each tray is assayed. From those six points the metallurgist builds the recovery-time and grade-recovery curves.

<div id="sim-flot-kinetics"></div>

## The equations

**Each particle class** (size × mineral × liberated or composite) floats with first-order kinetics. In a batch test (plug flow):

\[
R_i(t) = 1 - e^{-k_i t}
\]

with k<sub>i</sub> from the same collection model as the [cell simulator](cell.md). The **cumulative copper recovery** sums all classes weighted by their copper:

\[
R_{Cu}(t) = \frac{\sum_i m_i\, g_i\, R_i(t)}{\sum_i m_i\, g_i}
\qquad
\text{grade}(t) = \frac{\sum_i m_i\, g_i\, R_i(t)}{\sum_i m_i\, R_i(t)}
\]

**Liberation** of chalcopyrite in a particle of size d, for a mineral grain size g (teaching form):

\[
L(d) = \frac{1}{1 + (d/g)^{1.5}}
\]

Non-liberated copper sits in composite particles (50% chalcopyrite) that float more slowly.

**Fitted first-order model.** The dashed line fits a single class to the six lab points:

\[
R(t) = R_\infty \left(1 - e^{-k t}\right)
\]

The fitted R∞ and k are the two numbers metallurgists use to compare ores and reagents.

## Try this

1. **Move the flotation time** and watch the marker slide down the grade-recovery curve: more time, more recovery, lower grade.
2. **Pin the curve, then grind finer** (P80 from 180 to 120 µm). The curve **reaches further right**: coarse composite particles are freed, so the maximum recovery rises. At short times the grade is slightly lower, because the extra fines are entrained more. Now try P80 = 80 µm: copper floats more slowly (fines collide less with bubbles), so you need more time for the same recovery.
3. **Fine-grained ore.** Set the grain size to 50 µm. Recovery and grade both fall at the same grind. This is the "difficult ore" metallurgists talk about. Grinding finer helps, at a cost in energy.
4. **pH 8 vs pH 11.** At low pH the pyrite curve rises and the grade-recovery curve drops. Recovery barely changes.
5. **Head grade.** Raise it from 0.6% to 1.2%: the concentrate grade rises at the same recovery. Always look at the feed before judging a result.
6. **The fit.** Notice that the single-class fit doesn't follow the curve perfectly: real ore is a mixture of fast and slow particles. That is why simulators use several floatability classes.

## What is simplified

- Same assumptions as the cell simulator. Composite particles have a fixed 50% chalcopyrite content.
- No froth removal technique effects, water recovery fixed by the cell conditions.
- A real test also measures mass and water in each tray and is repeated to estimate error.
