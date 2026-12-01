# Aquaculture: Salmon Farming — The Big Picture

*Reading time: about 10 minutes. Read this page first.*

## The one-sentence version

> Salmon farming (*salmonicultura*) grows salmon from eggs on land and then for **12–18 months in floating net cages** (*jaulas* or *balsas-jaula*) in the sea, feeding them pellets until they reach harvest size. Profit depends on **how fast the fish grow, how many survive, and how much feed it takes**, and the cage is where all the risks meet: disease, parasites, algae, low oxygen, storms and sea lions.

## Why Chile cares so much

- **Chile is the world's second-largest farmed salmon producer, after Norway.** In recent years Chile has harvested roughly **one million tonnes** of salmon and trout per year, and salmon exports are worth about **US$6 billion per year**, one of the country's main exports after copper. See [References](../references/salmon-farming.md).
- **Three species:** Atlantic salmon (*salmón del Atlántico*, *Salmo salar*), coho salmon (*salmón coho*, *Oncorhynchus kisutch*) and rainbow trout (*trucha arcoíris*, *Oncorhynchus mykiss*). Atlantic salmon is the largest by volume.
- **Southern Chile depends on it:** almost all production is in **Los Lagos** (Chiloé, Puerto Montt, the inland sea), **Aysén** and **Magallanes**. It is a major employer in those regions.
- **It has had serious crises:** the **ISA virus** crisis (2007–2010) roughly cut Atlantic salmon production in half or more; the **2016 harmful algal bloom** killed about 12% of the year's production (around 27 million fish). Disease, parasites and environmental impact are permanent topics with regulators, communities and customers.

!!! warning "Verify with an expert"
    Production, export and regulatory figures change every year. Check the latest Sernapesca, Subpesca and industry reports before using numbers with a customer.

## The basic idea of the production cycle

```mermaid
flowchart LR
    A[Broodstock and eggs<br/><i>reproductores, ovas</i>] --> B[Freshwater hatchery<br/><i>piscicultura</i>]
    B -->|smolts ~100–300 g| C[Sea cages<br/><i>centro de engorda</i>]
    C -->|12–18 months| D[Harvest<br/><i>cosecha</i>, wellboat]
    D --> E[Processing plant<br/><i>planta de proceso</i>]
    E --> F[Export<br/>USA, Japan, Brazil...]

    style C fill:#f5e6c8,stroke:#8d6e63
```

The sea phase is the longest, the riskiest and where most of the money is spent (mainly on feed). That is where this tab focuses.

## The cage in one picture

A **sea farm** (*centro de cultivo*) is a group of 10–30 cages moored together in a sheltered bay or channel, with a **feed barge** or **pontoon** (*pontón*) that stores feed and blows it to each cage through pipes. Each cage is a floating ring (steel square or plastic circle) from which hangs a **net** (*red pecera*) 15–30 m deep. Around it there is usually a stronger outer net against **sea lions** (*red lobera*) and a net on top against **birds** (*red pajarera*).

See [The cage](the-cage.md) for the detail.

## The questions everyone asks about a cage

| Question | Why it matters | How hard to answer |
|---|---|---|
| **How big are the fish?** (*peso promedio*) | Decides feed amounts, treatments, harvest timing and sales | Hard: you can't weigh 50,000 fish under water |
| **How many fish are there?** | Biomass = number × mean weight | Hard: deaths, escapes, counting errors |
| **How much biomass?** (*biomasa*) | Density limits, insurance, financing, sales planning | Combines the two above |
| **Are they healthy?** | Mortality, treatments, antibiotics | Sampling, diagnostics |
| **How many lice?** | Sea lice treatments are regulated | Manual counts on sampled fish |
| **Is the water OK?** | Oxygen, temperature, algae can kill fish in hours | Sensors and water samples |

The size question has the same structure as the [belt camera problem](../mining-granulometry/surface-to-volume.md) in the mining tab: **you only see a sample** (fish passing in front of a camera, or fish caught in a net), and you need to say something about **all** the fish. See [Measuring fish size and biomass](measuring-fish.md).

## Why the customer pays for this

```mermaid
flowchart LR
    M[Measure fish size,<br/>numbers, oxygen,<br/>lice, behaviour] --> U[Understand<br/>growth and risks]
    U --> C[Act:<br/>feeding, treatments,<br/>harvest plan, alarms]
    C --> V[Better FCR, lower mortality,<br/>right harvest timing,<br/>compliance]
```

- **Feed** is about half of the production cost. Feeding the right amount, at the right time, to fish of the right size is the biggest lever.
- **Mortality** destroys value: a fish that dies at 4 kg has eaten about 5 kg of feed for nothing.
- **Biomass accuracy** matters for harvest planning, sales contracts, insurance and the regulator.
- **Early warning** (oxygen, algae, disease) can save entire cages.

## What to read next

1. [Key concepts](key-concepts.md): biomass, density, growth, FCR, condition factor, mortality.
2. [The production cycle](production-cycle.md): from egg to export.
3. [The cage](the-cage.md), [Measuring fish size and biomass](measuring-fish.md) and [Problems and risks](problems.md): the core of the topic.
4. [Variables to measure and control](variables.md).
5. [Interactive lab](lab/index.md): growth, size estimation and oxygen simulations.

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **C3** FAO GLOBEFISH and USDA FAS reports on the 2016 algal bloom. ✅
- **C4** Production and export statistics: Sernapesca / Subpesca data as reported by trade press (WorldFishing, SeafoodSource 2025) and the French Treasury aquaculture summary (2023 data). ✅ (figures differ slightly between sources)
- **R8** Asche, F., Hansen, H., Tveterås, R. & Tveterås, S. (2009). The salmon disease crisis in Chile. *Marine Resource Economics*, 24(4), 405–411. ✅

All sources and reliability labels: [References](../references/salmon-farming.md).

<!-- page-sources:end -->
