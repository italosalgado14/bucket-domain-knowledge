# 1. Key Concepts

The core ideas to master, in order. Each one builds on the previous one.

---

## 1.1 Particle size: what does "size" even mean?

Rocks are irregular, so "size" has to be defined by **how it is measured**:

| Definition | How it is measured | Who uses it |
|------------|-------------------|-------------|
| **Sieve size** | The smallest square sieve opening the particle passes through | The lab, the reference standard |
| **Projected-area size** | Diameter of a circle with the same area as the particle's outline in a photo | 2D image systems |
| **Ferret / caliper size** | Distance between two parallel lines touching the particle outline | Image analysis |
| **Best-fit ellipse / rectangle** | Minor axis of the ellipse or rectangle fitted to the outline | Image systems that try to imitate sieving |
| **Volume-equivalent size** | Diameter of a sphere of the same volume | 3D systems, models |

**Key point:** these give different numbers for the same rock. A flat, elongated rock can pass a 50 mm sieve while appearing 90 mm long in a photo. **Image systems are calibrated to imitate sieve size**, because sieve size is what plant engineers trust.

!!! tip "Say it like this"
    *"When you say 120 mm, is that equivalent sieve size, or the raw size from the image?"*
    This one question shows you understand the most common source of confusion.

---

## 1.2 Particle size distribution (PSD)

A rock sample contains every size from boulders to dust. The **PSD** describes **what fraction of the total mass is in each size range**.

It is almost always plotted as a **cumulative passing curve** (*curva granulométrica, % pasante acumulado*):

- X axis: size, **logarithmic scale** (because sizes span from microns to metres).
- Y axis: **% of mass passing** (smaller than) that size, from 0 to 100%.

```text
 % passing
 100 |                                   ________
     |                              ___/
  80 |- - - - - - - - - - - - - - -/  <- P80 = 120 mm
     |                          __/
  50 |- - - - - - - - - - - - _/  <- P50 = 45 mm
     |                     __/
     |                 ___/
     |           _____/
   0 |__________/________________________________
      1      10      45    120   300  1000   size (mm, log scale)
```

!!! example "Reading the curve"
    "P80 = 120 mm" means **80% of the mass** of the rock is smaller than 120 mm, and 20% is larger.

**The curve is the real information. P80 is just a summary.** Two materials can have the same P80 and very different behaviour if one has many more fines. That is why experts also ask about the **fines fraction** and the **coarse fraction**.

---

## 1.3 The summary numbers

| Name | Meaning | Why people use it |
|------|---------|-------------------|
| **P80 / F80** | 80% passing size. P = product, F = feed | The industry standard for sizing equipment and energy (Bond's law uses F80 and P80) |
| **P50 (X50)** | Median size | Common in blasting models |
| **P20, P10** | Size of the finer part | Describes fines |
| **% passing a given size** | e.g. "% −25 mm" or "% −1 inch" | A direct fines indicator |
| **% retained above a size** | e.g. "% +100 mm" or "% +4 inches" | A direct coarse indicator |
| **Top size (Xmax)** | Largest particle size (often P95–P100) | Risk of blocking chutes and crushers |
| **Uniformity / spread (n)** | How wide the distribution is | Rosin-Rammler model parameter |

!!! tip "Say it like this"
    Chilean plants mix units. You will hear *"el F80 está en 5 pulgadas"* ("F80 is at 5 inches") and *"el porcentaje bajo media pulgada"* ("percentage under half an inch") as often as millimetres. 1 inch = 25.4 mm.

---

## 1.4 Mass basis vs. count or area basis

This concept is **essential for understanding image systems**.

- The lab reports PSD **by mass**: "15% of the *kilograms* are below 10 mm."
- A camera **counts particles** and sees **areas**. A pile can have 10,000 small particles and 10 big ones, and the 10 big ones can weigh much more.

Mass grows with the **cube** of size: a 100 mm rock weighs about **1,000 times** more than a 10 mm rock of the same shape and density.

\[
m \propto \rho \cdot d^3
\]

So converting what the camera sees (count, area) into what engineers want (mass) requires assumptions about shape, thickness and density. It is a major source of error. See [From visible surface to whole belt](surface-to-volume.md).

---

## 1.5 Fines and coarse: why both ends matter

- **Fines** (*finos*): the small fraction, for example below 10–25 mm at the SAG feed. Fines move quickly through the SAG mill and can **raise throughput**, but they are hardest for cameras to see.
- **Coarse** (*gruesos*): the big rocks, for example above 100–150 mm. The SAG mill needs **some** of them as grinding media (they act like balls), but too many overload the mill.
- **Critical size** (*tamaño crítico*): an intermediate range, roughly 25–75 mm in many SAG mills, that is **too small to act as grinding media and too big to be broken quickly**. It accumulates inside the mill and limits throughput. Plants remove it through grates and **pebble ports** and send it to a **pebble crusher** (*chancador de pebbles*).

!!! warning "Verify with an expert"
    The critical size range depends on mill size, grate design, ball charge and ore. Always ask what the site considers its critical size.

---

## 1.6 Distribution models: fitting the curve with a formula

Engineers often describe a PSD with a **mathematical model** that has two or three parameters. This makes it easy to compare samples and to **extrapolate** into sizes that were not measured, such as the fines a camera cannot see.

**Rosin-Rammler (also called Weibull)**, the most common:

\[
P(x) = 1 - \exp\left[-\left(\frac{x}{x_c}\right)^n\right]
\]

- \(P(x)\): fraction passing size \(x\)
- \(x_c\): characteristic size (where 63.2% passes)
- \(n\): uniformity index. **High n means narrow, uniform material**; low n means a wide spread with many fines and many boulders.

**Swebrec function** (Ouchterlony, 2005): designed to fit blasted and crushed rock better, especially the fines tail. It uses \(x_{50}\), \(x_{max}\) and a shape parameter \(b\).

**Gates-Gaudin-Schuhmann**: a simple power law, used for the fine end.

!!! tip "Why software engineers should care"
    When an image system reports "fines %" below its detection limit, the number usually comes **from a fitted model, not from a measurement**. Ask: *"Is the % under 10 mm measured or extrapolated?"*

---

## 1.7 Sieving: the reference method

The lab method:

1. Take a sample.
2. Pass it through a **stack of sieves** (*mallas / tamices*) with decreasing openings. Common series follow a √2 ratio, e.g. 150, 106, 75, 53, 37.5, 26.5, 19, 13.2, 9.5, 6.7 mm, and so on.
3. Weigh what is retained on each sieve.
4. Compute the cumulative % passing.

Fine sizes are often expressed in **Tyler mesh**, the number of openings per inch. For example, **#100 mesh ≈ 150 µm**, and **#200 mesh ≈ 75 µm**. Flotation feed is often described as *"% +100 mesh"* or *"P80 in microns"*.

Large rocks are measured by hand or with big **sizing screens** (*harneros*).

**How much sample?** Sampling theory says the minimum mass grows roughly with the **cube of the top size**. For SAG feed with 200+ mm rocks, a representative sample can mean **several tonnes**. That is why plants do it rarely (a "belt cut", *corte de correa*, with the belt stopped) and why cameras are attractive.

---

## 1.8 Comminution energy: why size equals money

**Bond's law** links energy to size reduction:

\[
W = 10 \cdot W_i \left( \frac{1}{\sqrt{P_{80}}} - \frac{1}{\sqrt{F_{80}}} \right)
\]

- \(W\): specific energy, in kWh/t
- \(W_i\): **Bond Work Index**, a property of the ore's hardness measured in the lab
- \(F_{80}, P_{80}\): in **microns**

What this means in practice:

- **Harder ore or coarser feed means more energy per tonne.** With fixed mill power (MW), that means **fewer tonnes per hour**.
- Reducing the F80 (finer feed) lowers the energy needed in the mill, so more tonnes can be processed with the same power.

SAG mills are not described perfectly by Bond's law. The industry also uses specific tests such as **SPI** and **JK Drop Weight / SMC Test**. The direction is the same, though: **feed size and ore hardness are the two big drivers of SAG throughput.**

---

## 1.9 Ore variability: hardness and size are linked

Size is not independent of the rock:

- **Harder, more competent rock** (high UCS, few fractures, high RQD) blasts into **coarser** fragments **and** is harder to grind. It is a double penalty.
- **Softer or more fractured rock** blasts finer and grinds more easily.

So when the camera sees the F80 increase, it often means **the ore type changed**, not just that "the crusher is badly adjusted". Experts connect granulometry with **geometallurgy** (*geometalurgia*), the mapping of ore properties from the geological model.

---

## 1.10 Segregation: the enemy of representative measurement

**Segregation** (*segregación*) is the natural tendency of particles of different sizes to separate:

- On a **stockpile**, big rocks roll to the base and the edges, while fines stay at the centre, below the discharge point.
- On a **vibrating belt**, fines sift down to the bottom over distance.
- In **chutes** and transfer points, trajectories separate by size.

Consequences:

- **The feeders under the stockpile deliver different sizes** depending on their position. Operators use this to blend coarse and fine feed. This is a real control lever.
- **The top surface of the belt is not representative** of the whole cross-section. This is a central topic of [From visible surface to whole belt](surface-to-volume.md).

---

## Summary

| Concept | One-line takeaway |
|---------|-------------------|
| Size | Depends on the method; sieve size is the reference |
| PSD | A cumulative curve by mass, on a log scale |
| P80 / F80 | The standard summary number, not the whole story |
| Mass basis | Cameras see count/area; engineers want mass (∝ size³) |
| Fines / coarse / critical size | Each one affects the SAG mill differently |
| Models (Rosin-Rammler, Swebrec) | Fit the curve and extrapolate the invisible fines |
| Sieving | Accurate, slow, needs large samples |
| Bond's law | Coarser or harder feed means more kWh/t and fewer tph |
| Variability | Size changes because the ore changes |
| Segregation | Material separates by size; the surface is not representative |

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B1** Wills, B.A. & Finch, J.A. (2016). *Wills' Mineral Processing Technology: An Introduction to the Practical Aspects of Ore Treatment and Mineral Recovery*, 8th ed. Butterworth-Heinemann (Elsevier). 📘
- **B2** Napier-Munn, T.J., Morrell, S., Morrison, R.D. & Kojovic, T. (1996). *Mineral Comminution Circuits: Their Operation and Optimisation*. JKMRC Monograph Series in Mining and Mineral Processing 2, Julius Kruttschnitt Mineral Research Centre, University of Queensland. 📘
- **B3** Gy, P. (1979/1982). *Sampling of Particulate Materials: Theory and Practice*. Elsevier. 📘
- **R1** Rosin, P. & Rammler, E. (1933). The laws governing the fineness of powdered coal. *Journal of the Institute of Fuel*, 7, 29–36. 📘
- **R2** Bond, F.C. (1952). The third theory of comminution. *Transactions AIME*, 193, 484–494. 📘
- **R4** Ouchterlony, F. (2005). The Swebrec function: linking fragmentation by blasting and crushing. *Mining Technology (Trans. Inst. Min. Metall. A)*, 114(1), 29–44. DOI: 10.1179/037178405X44539 ✅
- **S1** ISO 3310-1. *Test sieves — Technical requirements and testing — Part 1: Test sieves of metal wire cloth.* 📘
- **S2** ASTM E11. *Standard Specification for Woven Wire Test Sieve Cloth and Test Sieves.* 📘

All sources and reliability labels: [References](../references/mining-granulometry.md).

<!-- page-sources:end -->
