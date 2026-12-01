# 4. Measuring Fish Size and Biomass

*Reading time: about 15 minutes. The core problem: how much fish is in the cage?*

## Why it is hard

You cannot weigh 50,000 live fish swimming in a net 20 m deep. Every method looks at **some** fish, or at an **indirect** signal, and infers the rest. This is the same problem as the [belt camera in mining](../mining-granulometry/surface-to-volume.md): what you see is a sample, and the sample may not be representative.

Biomass needs two uncertain numbers:

\[
B = N \times \bar{W}
\]

- **N (number of fish):** counted at stocking (counters on the transfer pipe), then reduced by recorded mortality. Errors accumulate: counting errors at stocking, unrecorded deaths (eaten by sea lions, decomposed), escapes. An error of a few percent is common.
- **W̄ (mean weight):** estimated by sampling or cameras. Errors of several percent are common too.

**A 5% error on 200 tonnes is 10 tonnes**, worth tens of thousands of dollars, and it affects feeding, harvest planning, sales and density compliance.

## Method 1: Manual sampling (*muestreo de peso*)

The traditional method: crowd part of the fish, net a few dozen to a few hundred, anaesthetise and weigh them (and often measure length and count lice at the same time).

**Problems:**

- **Stress and handling**: crowding hurts welfare and can trigger disease or reduce appetite for days. So sampling is done rarely (e.g. monthly).
- **Selection bias**: the fish you catch are not random. Smaller or weaker fish may be easier to crowd and net; fish near the surface are caught more. Bias does not go away with more fish.
- **Random error**: with a CV of 25% and 60 fish, the 95% interval for the mean is about **±6%**. You need ~400 fish for ±2.5%.

\[
\pm\,95\%\ \text{interval} \approx \frac{1.96 \cdot CV}{\sqrt{n}}
\]

## Method 2: Frame and camera systems in the cage

**Biomass frames** (*marcos de biomasa*): fish swim through a frame with infrared light curtains or a camera that measures their silhouette as they pass. **Stereo cameras** (two cameras, like human eyes) measure the **length and depth** of fish in 3D as they swim by. Some systems also estimate weight directly from body shape.

Typical pipeline:

```mermaid
flowchart LR
    A[Video from<br/>stereo camera] --> B[Detect fish]
    B --> C[Keep only good views:<br/>side-on, whole fish,<br/>in range]
    C --> D[Measure length<br/>and height in 3D]
    D --> E[Convert to weight<br/>W = a·L^b or shape model]
    E --> F[Distribution and<br/>mean weight<br/>of thousands of fish]
```

**Strengths:** thousands of fish per day, no handling, continuous trends (growth curve, condition), size distribution.

**The gaps between what the camera sees and the truth:**

| Gap | What happens | Effect |
|---|---|---|
| **Representativeness (depth)** | Fish **segregate by size in depth**, and position changes with light, feeding, temperature, oxygen. A camera at one depth sees a biased sample | Systematic bias: shallow camera may see smaller fish |
| **Measurement error** | Length error from calibration, angle, partial views, water clarity | Weight ∝ L³, so **a 3% length error is about 9% in weight** for one fish. Random part averages out over many fish |
| **Length-weight conversion** | Weight is calculated from length with an assumed relation (K or a model). If the real condition changes (fasting, disease), the estimate is wrong | Systematic bias that averaging doesn't fix |
| **Behaviour** | Some fish avoid the camera or frame; sick fish behave differently | Bias |

Studies report good accuracy when systems are well placed and calibrated (errors of a few percent on mean weight), but also sensitivity to **size segregation by depth** (see [References](../references/salmon-farming.md)). Reviews of non-intrusive biomass estimation conclude that accuracy still needs to improve to fully meet the industry's needs.

Try these effects in the [biomass estimation lab](lab/biomass.md).

## Method 3: Feed-based estimates

Biomass can be **projected** from the last sample using a growth model (TGC) and the feed given (FCR). It is cheap and continuous, but errors accumulate between samples: if the FCR assumption is wrong by 0.1, the biomass projection drifts.

In practice farms **combine**: counting at stocking, daily mortality, growth model projections, camera trends, and occasional manual samples to check.

## Method 4: Counting at harvest

The final truth: fish are counted and weighed at harvest, so the **"closing" of the cycle** tells how good the estimates were. Comparing harvest numbers with what the system said is the best way to evaluate a biomass method, and a good question to ask a vendor.

## Other measurements on the fish

| Measurement | How | Why |
|---|---|---|
| **Sea lice count** | Manual: count lice on sampled fish (by stage: juveniles, adults, ovigerous females). Cameras are being developed | Regulatory thresholds, treatment decisions |
| **Health** | Necropsies, lab tests (PCR) | Diagnose SRS, ISA, other diseases |
| **Appetite** | Feeding cameras, pellet loss detection | Feeding control, early warning |
| **Behaviour** | Cameras, echo sounders | Welfare, stress, oxygen problems |
| **Skin and fin damage, wounds** | Visual scoring, cameras | Welfare, quality |

!!! tip "In one sentence for a meeting"
    *"Biomass is count times mean weight; the count drifts with unrecorded losses, and the mean weight depends on which fish the camera or the net actually sees, so we need to check bias, not just the number of fish measured."*

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **R5** Li, D., Hao, Y. & Duan, Y. (2020). Nonintrusive methods for biomass estimation in aquaculture with emphasis on fish: a review. *Reviews in Aquaculture*, 12(3), 1390–1411. DOI: 10.1111/raq.12388 ✅
- **R6** University of Bergen master's thesis (2021) on stereo-camera weight estimation of Atlantic salmon (BORA repository). ✅ (record found; author not listed here)
- **R7** "An affordable and easy-to-use tool for automatic fish length and weight estimation in mariculture", *Scientific Reports* 12 (2022). DOI: 10.1038/s41598-022-19932-9 ✅

All sources and reliability labels: [References](../references/salmon-farming.md).

<!-- page-sources:end -->
