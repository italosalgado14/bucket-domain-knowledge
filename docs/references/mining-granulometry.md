# References: Mining Belt Granulometry

*Written: 2026-11-29.* See [how content is generated](index.md) for the meaning of the labels.

!!! info "No videos were used"
    This content was not built from videos. The sources are books, journal and conference papers, standards, and industry knowledge. A short list of **suggested places to look for videos** is at the end.

---

## Books (start here if you want to go deeper)

| # | Reference | Used for | Label |
|---|-----------|----------|-------|
| B1 | Wills, B.A. & Finch, J.A. (2016). *Wills' Mineral Processing Technology: An Introduction to the Practical Aspects of Ore Treatment and Mineral Recovery*, 8th ed. Butterworth-Heinemann (Elsevier). | The whole process flow, crushing, grinding, SAG mills, sieving, Tyler mesh, flotation basics | 📘 |
| B2 | Napier-Munn, T.J., Morrell, S., Morrison, R.D. & Kojovic, T. (1996). *Mineral Comminution Circuits: Their Operation and Optimisation*. JKMRC Monograph Series in Mining and Mineral Processing 2, Julius Kruttschnitt Mineral Research Centre, University of Queensland. | SAG mill behaviour, critical size, feed size effect on throughput, comminution modelling | 📘 |
| B3 | Gy, P. (1979/1982). *Sampling of Particulate Materials: Theory and Practice*. Elsevier. | Theory of Sampling: sample mass versus top size, delimitation and extraction errors, why the surface is a biased sample | 📘 |
| B4 | Pitard, F.F. (2019). *Theory of Sampling and Sampling Practice*, 3rd ed. CRC Press. | Practical explanation of Gy's theory | 📘 |
| B5 | Franklin, J.A. & Katsabanis, T. (eds.) (1996). *Measurement of Blast Fragmentation: Proceedings of the FRAGBLAST 5 Workshop*, Montreal. Balkema / Taylor & Francis. | Image-based fragmentation measurement: methods, errors, validation | ✅ (volume confirmed through the WipFrag chapter, R5) |
| B6 | Gupta, A. & Yan, D.S. (2016). *Mineral Processing Design and Operations: An Introduction*, 2nd ed. Elsevier. | Comminution equipment, operating variables | 📘 |
| B7 | Gonzalez, R.C. & Woods, R.E. *Digital Image Processing* (any recent edition). Pearson. | Segmentation basics: thresholding, watershed, morphology | 📘 |

---

## Papers and classic works

| # | Reference | Used for | Label |
|---|-----------|----------|-------|
| R1 | Rosin, P. & Rammler, E. (1933). The laws governing the fineness of powdered coal. *Journal of the Institute of Fuel*, 7, 29–36. | Rosin-Rammler distribution | 📘 |
| R2 | Bond, F.C. (1952). The third theory of comminution. *Transactions AIME*, 193, 484–494. | Bond's law and Work Index | 📘 |
| R3 | Cunningham, C.V.B. (1983). The Kuz-Ram model for prediction of fragmentation from blasting. *Proc. 1st Int. Symp. on Rock Fragmentation by Blasting*, Luleå, Sweden. | Blast fragmentation modelling (Kuz-Ram) | 📘 |
| R4 | Ouchterlony, F. (2005). The Swebrec function: linking fragmentation by blasting and crushing. *Mining Technology (Trans. Inst. Min. Metall. A)*, 114(1), 29–44. DOI: 10.1179/037178405X44539 | Swebrec distribution, better fit of the fines tail | ✅ |
| R5 | Maerz, N.H., Palangio, T.C. & Franklin, J.A. (1996). WipFrag image based granulometry system. In *Proc. FRAGBLAST 5 Workshop on Measurement of Blast Fragmentation*, Montreal, pp. 91–99. | Image-based granulometry pipeline, error sources | ✅ |
| R6 | Thurley, M.J. & Ng, K.C. (2008). Identification and sizing of the entirely visible rocks from a 3D surface data segmentation of laboratory rock piles. *Computer Vision and Image Understanding*, 111(2), 170–178. DOI: 10.1016/j.cviu.2007.09.009 | Visibility/overlap problem; 3D measurement; bias from partially visible rocks | ✅ |
| R7 | Thurley, M.J. (2011). Automated online measurement of limestone particle size distributions using 3D range data. *Journal of Process Control*, 21(2), 254–262. | Online 3D measurement on conveyors, comparison with sieving | 📘 |
| R8 | Kanchibotla, S.S., Valery, W. & Morrell, S. (1999). Modelling fines in blast fragmentation and its impact on crushing and grinding. In *Proc. Explo '99*, AusIMM, Kalgoorlie. | Mine-to-Mill, importance of fines (−10 mm) for mill throughput | ⚠️ The paper exists (AusIMM / OneMine), but the online listing shows a different byline. Check the author list before citing |
| R9 | Morrell, S. (2004). Predicting the specific energy of autogenous and semi-autogenous mills from small diameter drill core samples. *Minerals Engineering*, 17(3), 447–451. | SMC test, SAG specific energy | 📘 |

---

## Standards

| # | Reference | Used for | Label |
|---|-----------|----------|-------|
| S1 | ISO 3310-1. *Test sieves — Technical requirements and testing — Part 1: Test sieves of metal wire cloth.* | Sieve openings, √2 series | 📘 |
| S2 | ASTM E11. *Standard Specification for Woven Wire Test Sieve Cloth and Test Sieves.* | US sieve series, mesh equivalents | 📘 |

---

## Chile context and industry information

| # | Source | Used for | Label |
|---|--------|----------|-------|
| C1 | **COCHILCO** (Comisión Chilena del Cobre): annual statistics and reports on copper production and energy/water use in mining. [cochilco.cl](https://www.cochilco.cl) | Chile's share of world copper, energy consumption of concentrators | 📘 (figures change yearly: check the latest report) |
| C2 | **USGS Mineral Commodity Summaries: Copper** (annual). | World mine production by country | 📘 |
| C3 | Company websites and annual reports: Codelco, BHP, Anglo American, Antofagasta Minerals, Teck. | Mine names and operators | ⚠️ Ownership changes. Verify |
| C4 | Vendor product information: Split Engineering, WipWare, Motion Metrics, Metso, FLSmidth, ABB. | Vendor landscape, product names | ⚠️ Products and ownership change. Verify |
| C5 | General industry knowledge of Chilean concentrator practice (SAG circuits, terminology, roles, shifts). | Typical numbers, glossary, customer page | ⚠️ Approximate, site-dependent |

---

## Web pages consulted during writing (citation checks)

- Thurley & Ng (2008), abstract record: [datalearner.com](https://datalearner.com:8443/academic/journal-papers/1077-3142/volumes-and-issues/139/paper-detail/69904)
- Ouchterlony (2005) and its later assessment: [Springer, Rock Mechanics and Rock Engineering (2016)](https://link.springer.com/article/10.1007/s00603-016-1094-x)
- Explo '99 fines paper: [AusIMM record](https://www.ausimm.com/publications/conference-proceedings/explo-99/modelling-fines-in-blast-fragmentation-and-its-impact-on-crushing-and-grinding/), [OneMine record](https://onemine.org/documents/modelling-fines-in-blast-fragmentation-and-its-impact-on-crushing-and-grinding)
- WipFrag (1996): [Missouri S&T Scholars' Mine](https://scholarsmine.mst.edu/geosci_geo_peteng_facwork/1218), [Taylor & Francis chapter](https://www.taylorfrancis.com/chapters/edit/10.1201/9780203747919-15/wipfrag-image-based-granulometry-system-norbert-maerz-tom-palangio-john-franklin), [N. Maerz granulometry page](https://web.mst.edu/norbert/granulom.htm)

---

## Which page uses which sources

| Page | Main sources |
|------|--------------|
| [Big picture](../mining-granulometry/index.md) | B1, B2, C1, C2 |
| [Key concepts](../mining-granulometry/key-concepts.md) | B1, B2, B3, R1, R2, R4, S1, S2 |
| [Process flow](../mining-granulometry/process-flow.md) | B1, B2, B6, R3, R8 |
| [Measuring on the belt](../mining-granulometry/measuring-on-the-belt.md) | B5, B7, R5, R6, R7, C4 |
| [From surface to whole belt](../mining-granulometry/surface-to-volume.md) | B3, B4, B5, R4, R5, R6, R7 |
| [Variables](../mining-granulometry/variables.md) | B1, B2, B6, R9 |
| [Numbers](../mining-granulometry/numbers.md) | B1, B2, C1, C5 |
| [Talking with customers](../mining-granulometry/talking-with-customers.md) | C3, C5 |
| [Where software fits](../mining-granulometry/where-software-fits.md) | C4, C5 |
| [Glossary](../mining-granulometry/glossary.md) | C5 |
| [Check yourself](../mining-granulometry/check-yourself.md) | B1, B3, R4, C5 |
| [Interactive lab](../mining-granulometry/lab/index.md) | R1, R2, R4 (equations), B2, B3 (behaviour). The segregation, detection, power-curve and control models are **simplified teaching models written for this site**, not taken from a specific source |

---

## Suggested places to look for videos (not used as sources)

These are good places to search for visual explanations. Specific video links are not listed because they may disappear or change.

- **Vendor channels** (Metso, FLSmidth, Weir, Split Engineering, WipWare, Motion Metrics): search for *"SAG mill how it works"*, *"gyratory crusher animation"*, *"online fragmentation analysis conveyor"*.
- **JKMRC / University of Queensland** and **AusIMM**: comminution webinars.
- **Chilean universities** (Universidad de Chile, PUC, Universidad de Concepción, Universidad Técnica Federico Santa María): talks on *"molienda SAG"* and *"granulometría en línea"*.
