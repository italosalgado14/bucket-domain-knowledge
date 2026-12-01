# 10. Check Yourself

Try answering before opening each answer. If you can answer most of these, you are ready for a first technical meeting.

## Basics

??? question "1. What does 'F80 = 125 mm' mean?"
    80% of the **mass** of the feed passes (is smaller than) 125 mm. "F" means it is the **feed** of a machine; "P" would be its product.

??? question "2. Why is the size curve plotted with a logarithmic x-axis?"
    Because sizes span several orders of magnitude, from microns to metres. A linear axis would squeeze all the fine sizes into an unreadable corner.

??? question "3. Why is the SAG feed belt the most common place for a camera?"
    The SAG mill is usually the plant **bottleneck**, its throughput is very sensitive to feed size, and nothing changes the size between that belt and the mill.

??? question "4. Name three ways a plant can change the SAG feed size."
    - **Blasting** design (powder factor, patterns) at the mine.
    - **Primary crusher CSS** (and liner condition).
    - **Feeder ratio** from the stockpile (blending coarse and fine material).

## Process understanding

??? question "5. Feed F80 rises suddenly. What will likely happen in the SAG mill, and what would an operator do?"
    The mill load builds up: **bearing pressure rises**, power may rise and then become unstable. The operator (or APC) will **reduce fresh feed rate** and/or **change the feeder ratio** to bring in more fines. Throughput drops.

??? question "6. Why is 'finer feed is always better' wrong?"
    The SAG mill needs **coarse rocks as grinding media**. Without them it loses efficiency. Also, **critical size** material can be a problem. What matters is a **consistent** feed in the range the mill is designed for.

??? question "7. A software proposal maximises SAG tph. What objection would a metallurgist raise?"
    Higher throughput often means a **coarser grind** to flotation, which lowers **copper recovery**. The objective should be copper produced (and cost), not just tonnes.

??? question "8. Why might feed size get coarser over several weeks without any change in the mine?"
    **Crusher liner wear** gradually opens the gap (CSS), so the product gets coarser until the crusher is adjusted or relined.

## Measurement

??? question "9. What are the four gaps between what the camera sees and the true belt PSD?"
    1. **Resolution**: fines below the detection limit are invisible.
    2. **Visibility**: overlap and occlusion make rocks look smaller.
    3. **Dimension**: 2D area must be converted to volume and mass.
    4. **Representativeness**: segregation makes the surface coarser than the whole.

??? question "10. In an image: 900 particles of 10 mm, 10 particles of 150 mm. What fraction of the MASS is fines?"
    Mass ∝ size³: \(900 \times 10^3 = 0.9 \cdot 10^6\); \(10 \times 150^3 = 33.75 \cdot 10^6\). Fines ≈ **2.6%** of the mass, even though they are 99% of the count.

??? question "11. Why doesn't averaging more images fix segregation bias?"
    Segregation causes a **systematic bias** (the surface always looks coarser), not random noise. Averaging only reduces random error. Bias needs **calibration** against belt cuts or a better installation point.

??? question "12. A vendor reports '% under 10 mm' with a 15 mm detection limit. What does that tell you?"
    That value is **extrapolated** from a distribution model (e.g. Rosin-Rammler / Swebrec), **not measured**. Its accuracy depends on the model assumption and calibration.

??? question "13. What is a belt cut, and why is it rare?"
    Stopping the belt, removing all material from a measured length, and sieving it fully. It is the reference for calibration. It's rare because it **stops production**, needs people and safety controls, and requires sieving **tonnes** of coarse material.

??? question "14. Over-segmentation versus under-segmentation: which bias does each produce?"
    **Over-segmentation** (one rock split into many) makes the material look **finer**. **Under-segmentation** (several rocks merged) makes it look **coarser**.

## Data and software

??? question "15. The camera is 450 m before the mill on a belt at 3 m/s. What must you do before correlating camera and mill data?"
    Shift the series by the **transport delay**: 450 / 3 = **150 seconds**. Without it, correlations will look weaker than they are.

??? question "16. Name three data-quality conditions you would filter before training a model on size data."
    Any three of: empty or partially loaded belt; dirty lens or dust; wet or muddy ore; frozen values; recalibration jumps; plant stops; invalid status flags.

??? question "17. Where does almost all time-series plant data live, and how do camera systems typically connect?"
    In the **historian** (often **AVEVA PI** in Chile). Camera systems typically connect to the **DCS** through **OPC** (DA/UA) or Modbus, and from there tags go to the historian.

??? question "18. What is the single best question to ask a customer about value?"
    Something like: *"If you knew the feed size perfectly, what would you do differently?"* It reveals whether the data can drive decisions and where the value really is.

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B1** Wills, B.A. & Finch, J.A. (2016). *Wills' Mineral Processing Technology: An Introduction to the Practical Aspects of Ore Treatment and Mineral Recovery*, 8th ed. Butterworth-Heinemann (Elsevier). 📘
- **B3** Gy, P. (1979/1982). *Sampling of Particulate Materials: Theory and Practice*. Elsevier. 📘
- **R4** Ouchterlony, F. (2005). The Swebrec function: linking fragmentation by blasting and crushing. *Mining Technology (Trans. Inst. Min. Metall. A)*, 114(1), 29–44. DOI: 10.1179/037178405X44539 ✅
- **C5** General industry knowledge of Chilean concentrator practice (SAG circuits, terminology, roles, shifts). ⚠️ Approximate, site-dependent

All sources and reliability labels: [References](../references/mining-granulometry.md).

<!-- page-sources:end -->
