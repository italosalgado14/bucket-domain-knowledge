---
hide:
  - navigation
  - toc
---

# Fish Size and Biomass Estimation

A cage of 4,000 simulated fish (standing for the real 50,000) with a true weight distribution that **you** set but the farmer doesn't know. Choose a method, a stereo camera at some depth or a manual sample after crowding, and see how close the estimate gets.

<div id="sim-salmon-biomass"></div>

## The equations

**Fish weight** is log-normal with mean W̄ and coefficient of variation CV. Each fish has a condition factor around the true K (±4%), and its length follows:

\[
L = \left(\frac{100\,W}{K}\right)^{1/3} \quad [\text{cm, g}]
\]

**Depth:** bigger fish swim deeper (teaching form), with seg the extra depth of a fish twice the average weight:

\[
z = 8 + seg\left(\frac{W}{\bar{W}} - 1\right) + \varepsilon, \qquad \varepsilon \sim N(0,\ 2.5\ \text{m})
\]

**Camera:** sees fish within ±2 m of its depth, measures length with relative error σ<sub>L</sub>, and converts with the K it assumes:

\[
\hat{L} = L\,(1 + \sigma_L\,\varepsilon), \qquad \hat{W} = \frac{K_{assumed}\,\hat{L}^3}{100}
\]

**Manual sample:** n fish chosen with probability proportional to (W/W̄)<sup>−β</sup> (β = catch bias), weighed on a scale.

**Random error** of a mean from n fish:

\[
\pm\,95\% \approx \frac{1.96\, s}{\sqrt{n}}
\]

## Try this

1. **Camera at 8 m** (the middle of the school). The estimate is close. Now move it to **4 m**: the estimate falls, because bigger fish swim deeper. Move it to **12 m**: it rises. Look at the "Bias by camera depth" chart. The confidence interval stays small the whole time: **more fish do not fix bias**.
2. **Set segregation to 0.** Now the depth doesn't matter. Real fish segregate more or less depending on time of day, feeding and temperature, which is why camera estimates drift.
3. **Condition factor.** Lower the true K to 1.05 (fish thinner after a disease or fasting) but keep the K used by the software at 1.20. The camera overestimates weight by over 10%, even with perfect length.
4. **Length error.** Raise it to 8%. The measured distribution gets wider, but the mean stays almost right: random errors cancel over many fish.
5. **Manual sample.** Switch to manual with catch bias 0 and 60 fish: random error ±6%. Take several new samples and watch the estimate jump around. Now set catch bias to 1: the estimate is consistently low.
6. **Size spread.** With CV 40% the manual sample needs many more fish for the same precision.

## What is simplified

- Fish depth depends only on size plus noise; real behaviour depends on light, feeding, temperature, oxygen and crowding.
- The camera accepts a fixed share of fish in its range; real systems filter bad views and may favour some angles or sizes.
- One condition factor model; real systems may use shape (height, width) instead of length only.
- 4,000 fish are simulated; biomass errors are scaled to 50,000.
