---
hide:
  - navigation
  - toc
---

# Size Curve Explorer

Change the parameters of the distribution models and see the cumulative curve, P80, fines and coarse fractions, and the difference between **mass** and **particle count**.

<div id="sim-psd"></div>

## The equations

**Rosin-Rammler:**

\[
P(x) = 1 - \exp\left[-\left(\frac{x}{x_c}\right)^n\right]
\]

**Swebrec** (Ouchterlony, 2005):

\[
P(x) = \frac{1}{1 + \left[\dfrac{\ln(x_{max}/x)}{\ln(x_{max}/x_{50})}\right]^b}, \quad x < x_{max}
\]

**Count from mass**: in each size class, number of particles ∝ mass / (mean size)³.

## Try this

1. **Same P80, different fines.** Pin the default curve. Then lower **n** to 0.6 and move **xc** until P80 is back to the same value. Compare **% fines**: same P80, much more fines. This is why experts never look at P80 alone.
2. **Mass vs count.** Look at the two bar charts. Almost all *particles* are tiny, but almost all the *mass* is in the large classes. A camera counts particles; an engineer wants mass.
3. **Swebrec tail.** Switch to Swebrec, set **xmax** to 300 mm (a crusher gap) and change **b**. Watch how the fines tail changes while the coarse end stays capped at xmax.
4. **Change the thresholds.** Set "fines below" to 12.7 mm (½ inch), a common Chilean definition, and see how the number changes. Always ask *"fines below what size?"*
