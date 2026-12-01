---
hide:
  - navigation
  - toc
---

# Growth and Cage Density

One cage over one sea cycle, from stocking to harvest. The animation replays the cycle: fish grow, some die, the water warms and cools with the seasons, and the net bends with the current.

<div id="sim-salmon-growth"></div>

## The equations

**Growth** (thermal growth coefficient, daily step, with no growth below about 2 °C):

\[
W_{d+1}^{1/3} = W_d^{1/3} + \frac{TGC}{1000}\,\max(0,\ T_d - 2)
\]

**Water temperature** over the year (warmest around mid-February):

\[
T_d = \bar{T} + A \cos\!\left(\frac{2\pi (d - 45)}{365}\right)
\]

**Survival** from a constant monthly mortality m, plus an optional bloom that kills 30% on day 200:

\[
N_{d+1} = N_d\,(1 - m)^{1/30}
\]

**Feed** = biological FCR × daily biomass gain of the surviving fish. The **economic FCR** in the tiles is total feed / net biomass gained, so it rises when fish die.

**Density** uses the net volume reduced by the current (teaching form):

\[
V_{eff} = V \left(1 - \min(0.45,\ 1.8\,u^2)\right) \qquad \text{Density} = \frac{N\,W}{V_{eff}}
\]

## Try this

1. **Press "Max smolts for this limit".** It finds how many smolts you can stock so the density at harvest just reaches the limit. This is a real planning calculation.
2. **Colder water.** Set the mean temperature to 8.5 °C (Magallanes-like). The cycle gets months longer, and more fish die along the way because they are at sea longer.
3. **Bigger smolts.** Raise the smolt weight from 150 g to 400 g. The sea phase gets shorter: this is why the industry invests in land-based RAS smolts.
4. **Stocking month.** For a 15-month Atlantic cycle, stocking in October or April changes little: each cycle includes both a summer and a winter. Now set the harvest weight to 3 kg (coho-like) and the seasonal swing to ±4 °C: stocking in October (spring) gives a cycle about two weeks shorter than stocking in April (autumn). Season matters more when the cycle is short.
5. **Mortality.** Go from 1.2% to 2.5% per month. Harvest biomass falls by about 20% and the economic FCR rises: dead fish ate feed.
6. **Algal bloom.** Turn on the bloom. One event changes the economics of the whole cycle.
7. **Current.** Raise the current to 0.4 m/s with the same fish. The net loses volume and the density goes over the limit, without a single extra fish.

## What is simplified

- One cage, one constant TGC (in reality it changes with fish size, health and feed).
- Constant mortality rate, no disease dynamics, no treatments or handling effects.
- The net deformation formula is a teaching form; real deformation depends on net design, weights and current profile.
- No partial harvests, grading or splitting.
