# 3. Counting and Sizing Fruit

*Reading time: about 15 minutes. Why growers count and measure fruit, how they do it, and why it is hard.*

## Why count and size

| Who | Needs | Because |
|---|---|---|
| **Grower / farm manager** | Fruits per tree, early | Decide thinning and pruning; plan crews |
| **Exporter / packing house** | Kilograms and size distribution per block, per week | Book packing capacity, boxes, cold storage, ships or planes; plan sales by size |
| **Sales team** | Volume by size class and date | Commit to buyers (China wants volumes before Chinese New Year) |
| **Finance / insurance** | Expected revenue | Credit, insurance, investment |

**A yield forecast that is off by 20% is expensive**: too few pickers means fruit overripens or cracks on the tree; too many means paying idle crews. Packing lines and ships are booked in advance.

**Size distribution matters as much as kilograms**, because price depends on size class. Ten tonnes of XJ cherries and ten tonnes of L cherries are very different businesses.

## The traditional way: manual sampling

1. Choose a few **sample trees** per block (*árboles muestra*).
2. Count fruit on them (sometimes on a few branches and scale up).
3. Measure the diameter of a sample of fruit with **calipers** (*pie de metro*) or rings.
4. Multiply: trees/ha × mean fruits per tree × estimated final weight.

**Problems:**

- **Few trees**: trees vary a lot (often ±30% or more), so a handful of trees gives a large random error.
- **Biased choice**: people tend to pick "representative" trees that are actually the nicer ones.
- **Counting is tedious and error-prone** on a tree with 1,000+ cherries.
- **Final size must be predicted**, not measured: fruit keeps growing until harvest.

## Camera and sensor methods

```mermaid
flowchart LR
    A[Camera on tractor,<br/>quad bike or drone] --> B[Detect fruit<br/>in images]
    B --> C[Track fruit across<br/>frames, both sides]
    C --> D[Count per tree<br/>and per block]
    D --> E[Correct for hidden fruit<br/>with manual counts]
    E --> F[Yield and size forecast]
```

Deep-learning detectors (for example YOLO-type models) find fruit in images. Reviews of the field (Koirala et al., 2019) highlight the central problem: **occlusion**. Fruit hidden behind leaves, branches or other fruit is not seen, so the camera count is always a **fraction** of the truth.

**The gaps between what the camera sees and the true count** (same structure as the [mining belt camera](../mining-granulometry/surface-to-volume.md) and the [salmon biomass camera](../salmon-farming/measuring-fish.md)):

| Gap | What happens | How it is handled |
|---|---|---|
| **Occlusion** | Hidden fruit is never seen. Dense canopies and big clusters hide more | Image both sides; **calibrate** with manual counts on sample trees |
| **Double counting** | The same fruit seen in several frames or from both sides | **Tracking** across frames (multi-object tracking, 3D position) |
| **Detection errors** | Missed fruit (low recall) and false detections (leaves, spurs, shadows) | Better models, more training data, tuned thresholds |
| **Calibration bias** | The visible fraction differs between trees, blocks, varieties and dates | Calibrate per block and date, with **randomly** chosen trees |
| **Lighting and timing** | Sun, shadows, night imaging with flash, fruit colour change | Consistent capture conditions |

**Key lesson:** a raw camera count can be 40% below the truth and still be useful, **if** it is calibrated well. A calibrated count can still be biased if the calibration trees are not representative.

Try it in the [counting lab](lab/counting.md).

## Measuring fruit size

- **In the orchard**: calipers on tagged fruit every week give **growth curves** that predict final size. Cameras with depth (stereo, LiDAR) can measure fruit diameter, but partially hidden fruit looks smaller.
- **Fruit growth sensors** (dendrometer-type) on a few fruits give continuous growth data.
- **On the packing line**: optical sorters measure every fruit's size, colour and defects. This gives the **true** size distribution, but only after harvest. It is the best data for **calibrating next season's forecasts**.

## Forecasting final size

Fruit grows until harvest. For cherries, size can still rise by tens of percent in the last weeks. Forecasts combine:

- the current diameter (from samples or cameras),
- typical growth curves for the variety,
- crop load (more fruit, less growth),
- weather and water.

## How good is good enough?

Ask the customer: *"How far off were your forecasts in the last seasons, and what did it cost?"* Many growers are happy to go from ±20–30% to ±10%. Packing houses care most about **weekly volume by size class**, not just a seasonal total.

!!! tip "In one sentence for a meeting"
    *"Counting fruit is about planning and crop load; sizing fruit is about price. Cameras count well only after calibration with manual counts, and the final size has to be forecast because fruit keeps growing."*

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **R1** Koirala, A., Walsh, K.B., Wang, Z. & McCarthy, C. (2019). Deep learning – Method overview and review of use for fruit detection and yield estimation. *Computers and Electronics in Agriculture*, 162, 219–234. ✅
- **R2** Maheswari, P. *et al.* (2021). Intelligent fruit yield estimation for orchards using deep learning based semantic segmentation techniques: a review. *Frontiers in Plant Science*, 12, 684328. ✅
- **R3** Washington State University Tree Fruit, *Sweet Cherry Maturity and Harvest* (web article). ✅

All sources and reliability labels: [References](../references/fruit-growing.md).

<!-- page-sources:end -->
