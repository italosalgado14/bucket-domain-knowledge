# 4. From Visible Surface to Whole Belt

**The central question:** a camera sees only the **top surface** of the material on the belt. How can it say anything about the **full mass** of rock passing, including what is hidden inside and underneath?

Short answer: **it cannot measure it directly. It estimates it**, by combining geometry, statistics, distribution models and calibration. Understanding each step lets you judge how much to trust the numbers.

---

## 4.1 The problem in one picture

```text
  What the camera sees (top view)          What is really on the belt (cross-section)

   ┌──────────────────────────┐                     camera ↓
   │  ◯   ⬭    ◯◯   ⬬   ◯    │              ___ROCK___  ROCK   rock ___
   │ ⬬   ROCK  ◯  ⬭    ROCK  │             /  rock  fines ROCK fines  \
   │  ◯ ⬭  ◯   ROCK  ◯  ⬭  ◯ │            / fines fines rock fines fines\
   └──────────────────────────┘           ════════════════════════════════  belt
    mostly large and medium rocks           fines concentrated at the bottom
```

There are **four distinct gaps** between what is seen and the truth:

1. **Resolution gap:** particles smaller than a few pixels are not detected at all.
2. **Visibility gap:** rocks are partly covered by other rocks, so only part of each one is seen.
3. **Dimensional gap:** a 2D image gives an **area**, but mass depends on **volume**.
4. **Representativeness gap:** the surface layer has a **different PSD** from the whole cross-section, because of segregation.

Each gap needs its own correction.

---

## 4.2 Gap 1: resolution (the invisible fines)

A camera with a 2 m field of view and 2,000 pixels across sees about **1 mm per pixel**. Reliably segmenting a particle needs perhaps **10 or more pixels across**, so the practical **detection limit** is around **10 mm** in this example, often more. On a SAG feed belt, a large part of the mass can be below that.

**Correction: model extrapolation.**

1. Measure the PSD reliably for the **coarse and medium range** (e.g. 20–300 mm).
2. Fit a distribution model to that range, typically **Rosin-Rammler** or **Swebrec**.
3. **Extend the curve downward** to estimate the fraction below the detection limit.

```text
 % passing (log)
 100 |                         ______
     |                    ___/          ● measured points
     |               ●●●/               ─ fitted model
     |            ●●/
     |         ●●/
     |       _/  ← detection limit (~10 mm)
     |    _/ ··· extrapolated (NOT measured)
     |  /··
     |/·
     +──────────────────────────────── size (log)
```

!!! warning "The big caveat"
    The fines value is **as good as the model assumption**. If the real material has a "bump" of fines (very common in blasted rock, where crushed zones near the blast holes produce many fines), a Rosin-Rammler fit will **underestimate** them. That is one reason the **Swebrec** function was proposed. Calibration against belt cuts is the only real check.

---

## 4.3 Gap 2: visibility (overlap and occlusion)

Rocks lie on top of each other. A rock that is 50% covered looks **smaller** than it is.

**Corrections:**

- **Filter**: only measure particles that are judged **fully visible** (closed contour, not touching others in depth). Thurley and Ng (2008), for example, developed methods to identify the entirely visible rocks from 3D data.
- **Statistical correction**: estimate the real size distribution from partially visible profiles using **stereology**, the mathematics of inferring 3D properties from 2D sections or projections.
- **3D sensing**: height data shows where a rock is buried under another, which makes the filter much more reliable.

---

## 4.4 Gap 3: dimension (from 2D area to 3D mass)

The camera sees an outline. To get mass you need volume, but **thickness is unknown in 2D**.

**2D approach:** assume a shape. For example, assume each rock is an ellipsoid whose third axis is proportional to the smaller visible axis. Then:

\[
V \approx \frac{\pi}{6} \cdot a \cdot b \cdot c, \quad c \approx k \cdot b
\]

where \(a\) and \(b\) are the visible major and minor axes, and \(k\) is a **calibrated shape factor**.

**3D approach:** measure the **height** of the exposed surface of each rock. That gives a better estimate of the visible volume, though the buried part is still unknown.

Then convert each particle to an **equivalent sieve size**, often derived from the **minor axes**, since sieves sort by the second-largest dimension.

Then **weight by mass**:

\[
\text{mass fraction in class } i = \frac{\sum_{j \in i} \rho V_j}{\sum_{\text{all}} \rho V_j}
\]

With constant density \(\rho\), this reduces to **volume fractions**.

!!! example "Why weighting matters"
    In one image: 900 particles of ~10 mm and 10 particles of ~150 mm.
    By **count**, 99% are "fine". By **mass**: \(900 \times 10^3 = 0.9 \times 10^6\) versus \(10 \times 150^3 = 33.75 \times 10^6\), so the fines are only **≈2.6% of the mass**.
    **The few big rocks dominate the mass curve.** A single missed or wrongly fused boulder changes the P80 a lot.

---

## 4.5 Gap 4: representativeness (the surface is not the whole)

Even with perfect particle detection, **the surface layer is a biased sample of the belt**:

- **Vertical segregation**: as the belt vibrates over idlers, fines **percolate down** and coarse rocks **rise or stay on top**, like a shaken cereal box.
- **Lateral segregation**: in many loading configurations, coarse rocks roll to the **edges** of the belt and fines stay in the **centre**, or the reverse, depending on the chute.
- **Loading pattern**: a feeder or chute can produce consistent layering. For example, the first material dropped (fines) ends up at the bottom.

This means: **the surface systematically looks coarser than the true belt content.**

From the point of view of the **Theory of Sampling** (Pierre Gy), the camera is taking a sample that violates **correct sampling**: not every particle has the same probability of being "selected" (seen). Gy calls this a **delimitation and extraction error**. Its result is a **bias**, not just noise, so **averaging more images does not remove it**.

**Corrections:**

1. **Install at a good location:** close after a transfer point or chute where the material has been **re-mixed**, before strong segregation develops.
2. **Empirical calibration:** compare the camera result with **sieved belt cuts** (the entire cross-section) and fit correction factors, for example per size class.
3. **Assume statistical stationarity:** if the segregation pattern is **consistent** (same chute, same belt, same speed), the bias is roughly **constant** and calibration can remove it. **When conditions change** (different feeder mix, different load, wetter ore), the bias changes and calibration degrades.
4. **Physical or ML models:** some approaches model the segregation or learn the correction from paired data (camera versus sieve).

---

## 4.6 Statistics: enough images and the right weighting

Even after all corrections, **one image is a small, noisy sample**. A few large rocks can swing P80 a lot.

- **Aggregate over time:** combine particles from many consecutive frames, for example 1–5 minutes of belt, into one distribution.
- **Weight by tonnage:** a frame taken when the belt is carrying 4,000 tph should count more than one at 1,500 tph. Use the **belt scale** signal.
- **Avoid double-counting:** if frames overlap (the same rocks seen twice), use **belt speed** to select non-overlapping frames.
- **Trade-off:** a **longer window** gives smoother, more reliable numbers but **slower response** for control. A shorter window responds faster but is noisy.

!!! tip "Say it like this"
    *"What averaging window are you using for the control loop versus the trend display?"*
    Often there are two: a short one for alarms and a longer one for reporting.

---

## 4.7 Putting it together

```mermaid
flowchart TB
    S["Visible surface<br/>(2D image or 3D height map)"] --> V["Detect fully visible particles<br/>→ fixes Gap 2"]
    V --> D["Estimate volume / sieve-size<br/>→ fixes Gap 3"]
    D --> M["Mass-weighted PSD of the<br/>visible, resolvable range"]
    M --> R["Fit model + extrapolate fines<br/>→ fixes Gap 1"]
    R --> C["Apply calibration from belt cuts<br/>→ fixes Gap 4 (bias)"]
    C --> T["Aggregate frames, weight by tph"]
    T --> O["Estimated PSD of the whole belt<br/>P80, % fines, % coarse"]

    style C fill:#f5e6c8,stroke:#8d6e63
```

**Most of the uncertainty is in the fines estimate and the calibration step.** P80 of coarse material is usually the most reliable output. **% fines is the least reliable**, yet it is often what the SAG mill throughput is most sensitive to. That tension explains a lot of conversations in this domain.

---

## 4.8 How to judge a system (questions for an expert or vendor)

- [ ] What is the **detection limit** (smallest reliably measured size)?
- [ ] Is the reported fines % **measured or extrapolated**? With which model?
- [ ] **2D or 3D**? How are overlaps handled?
- [ ] How is size converted to **sieve-equivalent** and to **mass**?
- [ ] When was the last **belt-cut calibration**, and what was the error per size class?
- [ ] Is calibration **per ore type** or global?
- [ ] What is the **averaging window**, and is it **tph-weighted**?
- [ ] How does it flag **invalid data** (wet, dust, empty belt)?
- [ ] Is there **lateral or vertical segregation** at the installation point?

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B3** Gy, P. (1979/1982). *Sampling of Particulate Materials: Theory and Practice*. Elsevier. 📘
- **B4** Pitard, F.F. (2019). *Theory of Sampling and Sampling Practice*, 3rd ed. CRC Press. 📘
- **B5** Franklin, J.A. & Katsabanis, T. (eds.) (1996). *Measurement of Blast Fragmentation: Proceedings of the FRAGBLAST 5 Workshop*, Montreal. Balkema / Taylor & Francis. ✅ (volume confirmed through the WipFrag chapter, R5)
- **R4** Ouchterlony, F. (2005). The Swebrec function: linking fragmentation by blasting and crushing. *Mining Technology (Trans. Inst. Min. Metall. A)*, 114(1), 29–44. DOI: 10.1179/037178405X44539 ✅
- **R5** Maerz, N.H., Palangio, T.C. & Franklin, J.A. (1996). WipFrag image based granulometry system. In *Proc. FRAGBLAST 5 Workshop on Measurement of Blast Fragmentation*, Montreal, pp. 91–99. ✅
- **R6** Thurley, M.J. & Ng, K.C. (2008). Identification and sizing of the entirely visible rocks from a 3D surface data segmentation of laboratory rock piles. *Computer Vision and Image Understanding*, 111(2), 170–178. DOI: 10.1016/j.cviu.2007.09.009 ✅
- **R7** Thurley, M.J. (2011). Automated online measurement of limestone particle size distributions using 3D range data. *Journal of Process Control*, 21(2), 254–262. 📘

All sources and reliability labels: [References](../references/mining-granulometry.md).

<!-- page-sources:end -->
