# Mining: Copper Flotation — The Big Picture

*Reading time: about 10 minutes. Read this page first.*

## The one-sentence version

> Flotation (*flotación*) separates the copper minerals from the rest of the ground rock by making them **stick to air bubbles**: the bubbles carry the copper minerals up into a froth that overflows as **concentrate**, while the waste rock stays in the water and leaves as **tailings** (*relaves*).

## Where it sits in the plant

Flotation comes right after grinding. Grinding turns rock into a fine sand (most particles between 10 and 300 µm, finer than beach sand), mixed with water into a **pulp** or **slurry** (*pulpa*). Flotation takes that pulp and splits it in two.

```mermaid
flowchart LR
    A[Mine] --> B[Crushing]
    B --> C[SAG + ball mills<br/><i>molienda</i>]
    C -->|pulp, ~0.6% Cu| D[Flotation<br/><i>flotación</i>]
    D -->|~2% of the tonnes<br/>~30% Cu| E[Concentrate<br/><i>concentrado</i>]
    D -->|~98% of the tonnes<br/>~0.07% Cu| F[Tailings<br/><i>relaves</i>]
    E --> G[Smelter<br/><i>fundición</i>]
    F --> H[Tailings dam<br/><i>tranque de relaves</i>]

    style D fill:#f5e6c8,stroke:#8d6e63
```

The [Mining: Belt Granulometry](../mining-granulometry/index.md) tab covers everything before this point. The output of grinding, the **grind size P80**, is one of the most important inputs to flotation.

## Why Chile cares so much

- **Chile's copper mostly leaves as concentrate.** Copper sulphide ores, the bulk of Chile's reserves, are treated by flotation. As oxide ores (treated by leaching) run out, an increasing share of Chilean copper is produced through concentrators. See [References](../references/flotation.md).
- **Tiny percentages are huge money.** A concentrator treating 100,000 tonnes of ore per day at 0.6% Cu receives **600 tonnes of copper per day**. One percentage point of recovery is **6 t of copper per day**, about **2,200 t per year**. At around US$9,000 per tonne, that is roughly **US$20 million per year**.
- **Water.** Flotation is a water-based process in one of the driest regions on Earth. Several Chilean plants now use **seawater**, which changes the chemistry (see [The process flow](process-flow.md)).
- **Falling ore grades and harder mineralogy.** Lower grades and more complex ores (more pyrite, clays, arsenic) make flotation harder every year.

!!! warning "Verify with an expert"
    The price and the plant size above are for illustration. Copper price changes daily; ask the customer which figures they use for business cases.

## The three numbers everyone talks about

| Number | Spanish | Meaning | Typical (Chilean Cu concentrator) |
|---|---|---|---|
| **Grade** | *ley* | % Cu in a stream. Feed grade (*ley de cabeza*), concentrate grade (*ley de concentrado*), tailings grade (*ley de relave*) | Feed 0.4–0.9%, concentrate 25–32%, tailings 0.05–0.12% |
| **Recovery** | *recuperación* | % of the copper in the feed that ends up in the concentrate | 85–92% |
| **Mass pull** | *rendimiento en masa / razón de concentración* | % of the feed tonnes that go to concentrate | 1.5–3% |

**The central trade-off:** you can raise recovery by pulling more froth, but then more waste comes along and the grade falls. You can raise the grade by being more selective, but you lose copper. Every flotation decision moves along this **grade-recovery curve**. See [Key concepts](key-concepts.md).

## The basic idea of a flotation cell

A flotation cell is a tank with a rotor (impeller) at the bottom that stirs the pulp and disperses air into small bubbles.

1. **Chemistry first.** A **collector** reagent coats the copper mineral surfaces and makes them water-repellent (*hidrofóbicas*). Waste minerals stay water-loving (*hidrofílicas*).
2. **Collision and attachment.** Bubbles rise through the pulp. Copper mineral particles that hit a bubble stick to it.
3. **Froth.** A **frother** reagent makes the bubbles form a stable froth on top. The loaded froth overflows into a launder (*canaleta*): that is the concentrate.
4. **Everything else** leaves from the bottom of the cell to the next cell, and finally to tailings.

See [Inside the flotation cell](inside-the-cell.md) for the detail, and the [Flotation cell simulator](lab/cell.md) to watch it happen.

## Why the customer pays for this

```mermaid
flowchart LR
    M[Measure grade,<br/>froth, air, levels] --> U[Understand<br/>what changed]
    U --> C[Act:<br/>air, froth depth,<br/>reagents, pH,<br/>throughput]
    C --> V[More copper recovered,<br/>on-spec concentrate,<br/>less reagent cost]
```

- **Recovery:** every 0.5–1 point is worth millions per year (see above).
- **Concentrate quality:** the sales contract has a target grade and **penalties** for impurities such as arsenic. Off-spec concentrate costs money in transport and smelting charges.
- **Stability:** ore changes every few hours. A stable circuit recovers more than one that swings.
- **Reagent cost:** collectors, frothers and lime are a significant operating cost.

## What to read next

1. [Key concepts](key-concepts.md): grade, recovery, the grade-recovery curve, kinetics, reagents.
2. [The process flow](process-flow.md): rougher, regrind, cleaners, scavengers, molybdenum, tailings.
3. [Inside the flotation cell](inside-the-cell.md) and [Measuring flotation](measuring-flotation.md): the core of the topic.
4. [Variables to measure and control](variables.md): what matters for operations.
5. [Interactive lab](lab/index.md): three simulations you can play with.

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B1** Wills, B.A. & Finch, J.A. (2016). *Wills' Mineral Processing Technology*, 8th ed. Butterworth-Heinemann (Elsevier). Chapter on froth flotation. 📘
- **C1** **COCHILCO** reports on copper production by product (concentrate vs cathode) and on water use in mining. [cochilco.cl](https://www.cochilco.cl) 📘 (check the latest report)
- **C4** General industry knowledge of Chilean concentrator practice (circuits, pH, reagent doses, roles, terminology). ⚠️ Approximate, site-dependent

All sources and reliability labels: [References](../references/flotation.md).

<!-- page-sources:end -->
