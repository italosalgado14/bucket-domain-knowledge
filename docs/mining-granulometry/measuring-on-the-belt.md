# 3. Measuring on the Belt

How online granulometry systems work: the hardware, the processing pipeline, how they are installed and calibrated, and why they are wrong in the ways they are.

---

## 3.1 The options for measuring size

| Method | Speed | Accuracy | Coverage | Comment |
|--------|-------|----------|----------|---------|
| **Manual sieving of a belt cut** | Hours to days | High (the reference) | One sample, a few tonnes | Needs the belt stopped; done for calibration and audits |
| **Automatic sampler + sieves** | Minutes to hours | High | Periodic | Practical mostly for finer material (e.g. crushed ore for leaching) |
| **2D camera image analysis** | Seconds | Medium | Continuous, surface only | Cheaper, older, widely installed |
| **3D (laser, stereo, structured light, LiDAR)** | Seconds | Medium to good | Continuous, surface only | Measures height, so it handles shadows and overlaps better |
| **Indirect / soft sensor** | Real time | Low to medium | Inferred | Estimates size from mill power, bearing pressure, noise, etc. |

**Online systems do not replace sieving. They are calibrated against it.** Their strength is the **trend**: seeing changes immediately and continuously.

---

## 3.2 Hardware: what is actually installed

```text
                  ┌─────────────────────┐
                  │  Camera / 3D sensor  │  ← mounted on a frame, 1.5–3 m above the belt
                  │  + lighting (LED)    │
                  └──────────┬──────────┘
                             │ field of view covers the belt width
           ┌─────────────────▼──────────────────┐
  ─────────┤  rock rock ROCK rock  ROCK  rock    ├────────▶  belt direction
           └────────────────────────────────────┘
                   conveyor belt (correa)

  Nearby: belt scale (pesómetro) → tph
          belt speed sensor      → m/s
          belt-loaded detector   → is there material?
          processing PC / edge server → results via OPC to DCS / historian
```

Typical components:

- **Camera(s)**: industrial area-scan or line-scan 2D cameras, or a **3D sensor** (laser triangulation profiler, stereo pair, structured light, time of flight).
- **Lighting**: strong, controlled LED lighting, because ambient light (sun, shadows from structures) causes errors. Many sites install a **hood** or cover over the measuring zone.
- **Enclosure**: dust-proof and vibration-resistant housing, sometimes with air purge to keep lenses clean. **Dust, mud and water on the lens are a top cause of bad data.**
- **Processing unit**: a PC or edge server in an electrical room, running the vendor's software.
- **Integration**: results are sent to the DCS and the **historian** (often **PI** in Chile) through **OPC** (DA or UA) or Modbus. The data then appears on operator screens and in control logic.

### Where to install

- **After the primary crusher** (camera A): to monitor crusher performance and CSS or liner wear.
- **On the SAG feed belt** (camera B): the most common and most valuable location.
- **Pebble belt**: to monitor critical size.
- **Shovels, trucks, muckpiles**: to monitor blasting, often as a separate product family.
- **Leach heap feed**: crushed ore going to agglomeration or heap stacking.

!!! warning "Verify with an expert"
    The best position on the belt matters. Close to a loading point the material is freshly mixed but the surface may be unstable; far from it the fines have already sifted to the bottom. Vendors and sites have their own rules.

---

## 3.3 The processing pipeline

Every system, old or new, follows roughly this chain:

```mermaid
flowchart LR
    A[1. Acquire<br/>image or 3D frame] --> B[2. Check validity<br/>belt loaded? clean?<br/>lighting OK?]
    B --> C[3. Segment<br/>find each particle's<br/>outline]
    C --> D[4. Measure<br/>size of each visible<br/>particle]
    D --> E[5. Convert<br/>to sieve-equivalent<br/>size and to mass]
    E --> F[6. Correct<br/>fines below resolution,<br/>overlaps, bias]
    F --> G[7. Aggregate<br/>over many frames,<br/>weight by tph]
    G --> H[8. Report<br/>P80, %fines, %coarse,<br/>full curve]
```

### 1. Acquire
Images are taken at a fixed rate, or triggered by belt movement. A 3D sensor produces a **height map** (a point cloud or depth image).

### 2. Check validity
Discard frames when:

- the belt is **empty or partially loaded**,
- the **lens is dirty**, or there is fog, dust or steam,
- the material is **wet or muddy**, so particle edges are invisible,
- there is **foreign material** (*tramp metal*, wood, rubber pieces).

A good system reports **data quality** together with the size. **A blank or frozen value is better than a confident wrong value.** This is a key requirement for any software you build here.

### 3. Segment (the hardest step)
Find the boundary of each rock. This is the classic computer-vision problem:

- **Traditional:** edge detection, thresholding, **watershed** segmentation, morphological operations.
- **Modern:** **deep-learning instance segmentation** (Mask R-CNN-style models, U-Net variants) trained on labelled images.
- **3D helps:** height discontinuities show where one rock ends and another begins, even without visual contrast.

Errors:

- **Over-segmentation**: one rock split into several. This makes the material look **finer**.
- **Under-segmentation (fusion)**: several rocks merged into one, or a cluster of fines seen as one big rock. This makes it look **coarser**.

### 4. Measure
For each particle: area, perimeter, axes of the best-fit ellipse, and so on. In 3D, also height and estimated volume.

### 5. Convert
Translate the image measurements into **sieve-equivalent size** using shape assumptions and calibration factors, then into **mass** (volume × density). See the [next page](surface-to-volume.md).

### 6. Correct
- **Fines correction**: particles smaller than a few pixels **cannot be seen**. The system estimates them by **extrapolating** a distribution model such as Rosin-Rammler or Swebrec, or by an empirical correction from calibration.
- **Overlap or partial-visibility correction**: rocks partly covered by others look smaller.
- **Edge effects**: rocks cut by the image border are biased.

### 7. Aggregate
One image is a **tiny sample**. The system combines many frames over a time window (e.g. 1–5 minutes), often **weighted by the belt scale tph**, to produce a stable value.

### 8. Report
Typical outputs every few seconds to minutes:

- **P20, P50, P80** (or other percentiles), **top size**,
- **% below** a fines size and **% above** a coarse size,
- the **full curve** (% passing per size class),
- Rosin-Rammler or Swebrec **parameters**,
- **quality or status flags**.

---

## 3.4 Calibration: how you know it is right

The plant does a **belt cut** (*corte de correa*): stop the belt, remove all the material from a measured length (e.g. 2–4 m), sieve it completely, and compare with the system reading at that moment.

Calibration problems you should know about:

- **It is expensive and rare.** A few belt cuts per year means very few points to fit the calibration against.
- **Sieving itself has error**, and the sampled length may not represent the period the camera averaged.
- **Calibration drifts**: a new ore type, a lens change or moved lighting can all break it.
- **Ore-specific calibration**: one calibration may not hold for all geological units.

Because of this, many users treat camera output as **a reliable relative indicator (trend)** and **a less reliable absolute value**. That is an honest and common view, and it is fine to say so.

!!! tip "Say it like this"
    *"How often do you do belt cuts to validate the system, and how did the last one compare?"*
    And: *"Do you trust it more for trends or for absolute values?"*

---

## 3.5 Main error sources (summary)

| Error source | Effect | Mitigation |
|--------------|--------|------------|
| Fines not visible (below resolution) | Underestimates fines, overestimates P80 | Model extrapolation, calibration |
| Fines hidden below coarse rocks (segregation) | Underestimates fines | Measurement location, correction factors |
| Overlap / occlusion | Rocks look smaller (partial view) | 3D sensing, visibility filters |
| Over- / under-segmentation | Finer / coarser bias | Better algorithms, deep learning, 3D |
| Shape assumptions (2D to 3D) | Mass conversion bias | 3D volume, calibration |
| Wet, muddy, sticky ore | Edges invisible, fines stick to rocks | Validity filters, alarms |
| Dust, dirty lens, lighting change | Garbage data | Cleaning, enclosure, auto-checks |
| Partial loading | Unrepresentative | Belt-load filter |
| Small sample per frame | Noise | Time aggregation, tph weighting |

---

## 3.6 The vendor landscape

You will hear brand names. Know them, but remain neutral:

- **Split Engineering**: *Split-Online*, *Split-Desktop* (University of Arizona origin).
- **WipWare**: *WipFrag*, *Solo*, *Reflex* (University of Waterloo origin).
- **Motion Metrics**: shovel- and belt-based systems (*ShovelMetrics*, *BeltMetrics*).
- **Metso**, **FLSmidth**, **ABB**, **Weir**, and others: systems sold within larger plant or automation offerings.
- **Chilean and regional companies and research groups**: several local firms and universities build vision and AI granulometry solutions, often with deep learning.

!!! warning "Verify with an expert"
    Product names, ownership and offerings change often (acquisitions are common). Check current information before mentioning a specific product in a meeting.

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B5** Franklin, J.A. & Katsabanis, T. (eds.) (1996). *Measurement of Blast Fragmentation: Proceedings of the FRAGBLAST 5 Workshop*, Montreal. Balkema / Taylor & Francis. ✅ (volume confirmed through the WipFrag chapter, R5)
- **B7** Gonzalez, R.C. & Woods, R.E. *Digital Image Processing* (any recent edition). Pearson. 📘
- **R5** Maerz, N.H., Palangio, T.C. & Franklin, J.A. (1996). WipFrag image based granulometry system. In *Proc. FRAGBLAST 5 Workshop on Measurement of Blast Fragmentation*, Montreal, pp. 91–99. ✅
- **R6** Thurley, M.J. & Ng, K.C. (2008). Identification and sizing of the entirely visible rocks from a 3D surface data segmentation of laboratory rock piles. *Computer Vision and Image Understanding*, 111(2), 170–178. DOI: 10.1016/j.cviu.2007.09.009 ✅
- **R7** Thurley, M.J. (2011). Automated online measurement of limestone particle size distributions using 3D range data. *Journal of Process Control*, 21(2), 254–262. 📘
- **C4** Vendor product information: Split Engineering, WipWare, Motion Metrics, Metso, FLSmidth, ABB. ⚠️ Products and ownership change. Verify

All sources and reliability labels: [References](../references/mining-granulometry.md).

<!-- page-sources:end -->
