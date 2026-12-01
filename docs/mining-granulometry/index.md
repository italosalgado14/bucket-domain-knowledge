# Mining: Belt Granulometry — The Big Picture

*Reading time: about 10 minutes. Read this page first.*

## The one-sentence version

> A copper mine breaks rock into smaller and smaller pieces until the valuable mineral can be separated, and **the size of the rock at each step decides how much ore the plant can process and how much energy it spends**. Granulometry (*granulometría*) is the measurement of that size, and cameras over conveyor belts are how plants measure it continuously.

## Why Chile cares so much

Chile is the world's largest copper producer (roughly a quarter of world mine output; see [References](../references/mining-granulometry.md)). Most of that copper comes from large **porphyry deposits** (*pórfidos cupríferos*): huge volumes of rock with a low concentration of copper, typically **well under 1% Cu**, and falling over time as the richer zones are mined out.

That has two consequences:

1. **You must move and grind enormous tonnages** to produce a small amount of copper. A large concentrator processes tens of thousands to well over 100,000 tonnes of ore per day.
2. **Grinding is the biggest energy consumer** of the plant. Comminution (crushing + grinding, *conminución*) commonly accounts for around half of a concentrator's energy use. Water and energy are both scarce and expensive in northern Chile.

So **a small improvement in how rock is broken and fed to the mills is worth a lot of money**. That is why granulometry matters.

## The basic idea of the process

```mermaid
flowchart LR
    A[Mine<br/><i>mina</i>] -->|blasting<br/><i>tronadura</i>| B[Run-of-mine rock<br/>up to ~1 m]
    B -->|trucks| C[Primary crusher<br/><i>chancador primario</i>]
    C -->|belt| D[Stockpile<br/><i>acopio / stock pile</i>]
    D -->|feeders + belt| E[SAG mill<br/><i>molino SAG</i>]
    E --> F[Ball mill +<br/>cyclones]
    F --> G[Flotation<br/><i>flotación</i>]
    G --> H[Copper concentrate<br/>~25–35% Cu]

    style D fill:#f5e6c8,stroke:#8d6e63
    style E fill:#f5e6c8,stroke:#8d6e63
```

Rock is reduced in size step by step:

| Stage | Typical size *in* | Typical size *out* |
|-------|-------------------|--------------------|
| Blasting | solid rock | up to ~1 m blocks |
| Primary crushing | ~1 m | ~150–250 mm (6–10 inches) |
| SAG milling | ~150–200 mm | a few mm |
| Ball milling + cyclones | a few mm | ~0.1–0.25 mm (100–250 µm) |
| Flotation | separates copper minerals from the rest | |

Each step is only good at a certain range of sizes. **If the rock arriving at a step is the wrong size, that step suffers.** The most sensitive point is usually the **SAG mill**, and the belt that feeds it is where cameras are most often installed.

!!! warning "Verify with an expert"
    Sizes above are typical ranges for Chilean copper concentrators. Each plant has its own design values. Asking *"what is your design F80 for the SAG feed?"* is a great opening question.

## What granulometry is

**Granulometry = the particle size distribution (PSD)** of a material: *how much of the mass is in each size range*.

A pile of rock is never one size. It contains boulders, gravel, sand, and dust. So we do not describe it with one number but with a **curve**: "80% of the mass is smaller than 120 mm, 50% is smaller than 45 mm, 15% is smaller than 10 mm..." The single number everyone uses as a summary is the **P80** (or **F80** when talking about the feed of a machine).

See [Key concepts](key-concepts.md) for how to read that curve.

## Why measure it on the belt

The classic way to measure size is to **take a sample and pass it through sieves** (*tamices / harneros de laboratorio*). That is accurate but:

- it takes hours and people,
- you need **tonnes** of sample when the rocks are large,
- it gives you one point in time, while the ore changes every few minutes.

A **camera (2D or 3D) mounted above the conveyor belt** gives you an estimate **every few seconds**, 24/7, without stopping anything. The trade-off is that **the camera only sees the top surface of the material on the belt**. It cannot see the fines hidden underneath or inside the pile. Estimating the full distribution from what is visible is the central technical challenge of this domain. It has its own page: [From visible surface to whole belt](surface-to-volume.md).

## Why the customer pays for this

The value chain is simple to explain:

```mermaid
flowchart LR
    M[Measure size<br/>continuously] --> U[Understand<br/>what changed]
    U --> C[Act:<br/>adjust crusher,<br/>blend feeders,<br/>change mill setpoints,<br/>tell mine about blasting]
    C --> V[More tonnes/hour,<br/>less kWh/t,<br/>more stable plant]
```

- **Throughput** (*tratamiento*, tph): the SAG mill is usually the plant bottleneck, and its throughput depends heavily on feed size and hardness.
- **Energy**: wrong feed size wastes energy.
- **Stability**: big swings in size make the mill hard to operate (overloads, spills, stops).
- **Feedback to the mine** (*Mine-to-Mill*): if the feed is too coarse, the problem often started at the blast. Size data lets the plant talk to the mine with numbers instead of opinions.

## What to read next

1. [Key concepts](key-concepts.md): PSD, P80, sieves, size curves, models.
2. [The process flow](process-flow.md): each step and where the belts and cameras are.
3. [Measuring on the belt](measuring-on-the-belt.md) and [From visible surface to whole belt](surface-to-volume.md): the core of the topic.
4. [Variables to measure and control](variables.md): what matters for operations.

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B1** Wills, B.A. & Finch, J.A. (2016). *Wills' Mineral Processing Technology: An Introduction to the Practical Aspects of Ore Treatment and Mineral Recovery*, 8th ed. Butterworth-Heinemann (Elsevier). 📘
- **B2** Napier-Munn, T.J., Morrell, S., Morrison, R.D. & Kojovic, T. (1996). *Mineral Comminution Circuits: Their Operation and Optimisation*. JKMRC Monograph Series in Mining and Mineral Processing 2, Julius Kruttschnitt Mineral Research Centre, University of Queensland. 📘
- **C1** **COCHILCO** (Comisión Chilena del Cobre): annual statistics and reports on copper production and energy/water use in mining. [cochilco.cl](https://www.cochilco.cl) 📘 (figures change yearly: check the latest report)
- **C2** **USGS Mineral Commodity Summaries: Copper** (annual). 📘

All sources and reliability labels: [References](../references/mining-granulometry.md).

<!-- page-sources:end -->
