# 5. Problems and Risks

*Reading time: about 15 minutes. What goes wrong in a salmon cage, and why each problem matters for operations and data.*

## Overview

```mermaid
flowchart LR
    subgraph Bio["Biological"]
        L[Sea lice<br/><i>Caligus</i>]
        SRS[SRS<br/><i>Piscirickettsia</i>]
        ISA[ISA virus]
        O[Other diseases]
    end
    subgraph Env["Environmental"]
        HAB[Harmful algal blooms<br/><i>FAN, bloom de algas</i>]
        DO[Low oxygen<br/><i>hipoxia</i>]
        T[Temperature]
        J[Jellyfish]
    end
    subgraph Phys["Physical"]
        S[Storms]
        SL[Sea lions]
        E[Escapes]
        N[Net and mooring failures]
    end
    Bio --> M[Mortality,<br/>slow growth,<br/>treatments, cost]
    Env --> M
    Phys --> M
    M --> R[Regulation,<br/>reputation,<br/>market access]
```

## Sea lice (*piojo de mar*, *Caligus*)

In Chile the main parasite is ***Caligus rogercresseyi***, a small crustacean that feeds on the fish's skin and mucus.

- **Effects:** skin wounds, stress, slower growth, secondary infections, and possibly a role in spreading other diseases.
- **Life cycle** is temperature-dependent: faster in warm water, so lice pressure is higher in summer.
- **Spread** between farms by currents, so it is managed at neighbourhood level.
- **Regulation:** Sernapesca runs a specific sanitary programme with mandatory counts and coordinated treatment windows. Farms with high average loads of **ovigerous females** (*hembras ovígeras*, HO), with a threshold reported at **3 HO per fish** after the treatment window, are classified as **high dissemination centres** (*centros de alta diseminación*, CAD) and face restrictions.
- **Treatments:** bath treatments (in tarpaulins or wellboats), in-feed treatments, and non-chemical methods. Lice can develop **resistance** to treatments, so rotation and coordination matter.

## SRS (*piscirickettsiosis*)

**Salmonid rickettsial septicaemia**, caused by the bacterium ***Piscirickettsia salmonis***, is historically the **main infectious cause of mortality** in Chilean salmon farming, especially in Atlantic salmon and trout.

- Outbreaks can cause high mortality in a cage; it has a seasonal component.
- Vaccines exist but protection is partial.
- It is the main reason for **antibiotic use** in Chilean salmon farming, which is much higher than in Norway and is a reputational and market issue. Sernapesca publishes antibiotic use reports.

## ISA (infectious salmon anaemia)

A virus that devastated Chilean Atlantic salmon production from **2007**: Atlantic salmon output fell from around 400,000 t (2005) to an estimated 100,000 t (2010). The crisis led to the current regulatory model: **neighbourhoods**, **coordinated fallowing**, **density limits** and stronger sanitary surveillance. ISA is now monitored and outbreaks are managed under a specific programme.

## Harmful algal blooms (*floraciones algales nocivas*, FAN)

Some microalgae, when they bloom, **kill fish** by damaging the gills or producing toxins, and can also lower oxygen.

- **2016 bloom (*Pseudochattonella*)**: the largest farmed fish mortality ever recorded. About **27 million fish** died, around **100,000 t**, roughly **12% of Chile's production** that year. Losses were estimated at hundreds of millions of US dollars.
- Blooms can kill fish in **hours to days**. Early detection (water sampling, microscopy, sensors, satellite data) and fast reaction (stop feeding, use aeration or oxygenation, harvest early, tarpaulins) are key.
- Climate patterns (El Niño, warm and dry periods, stratification) increase the risk.

## Low oxygen (*hipoxia*)

- Oxygen falls when fish consume more than the current brings: **high density + slack tide + warm water + feeding + fouled nets**.
- Some channels and fjords (notably in Aysén) receive **naturally low-oxygen water** from depth.
- Below roughly **60–70% saturation** salmon start to eat less; at the **limiting oxygen saturation** (about 30–55%, higher in warmer water) they can no longer sustain their oxygen needs. Prolonged low oxygen reduces growth and welfare and can kill.
- Responses: stop feeding, oxygenation or aeration systems, lower density, better site selection, net cleaning.

## Temperature

- Warm summer water speeds growth but also lice, SRS and algae, and reduces oxygen.
- Very cold water (e.g. Magallanes winters) slows growth.

## Sea lions, storms and escapes

See [The cage](the-cage.md#escapes-escapes). They cause mortality, stress, net damage and escapes, which are regulated environmental incidents.

## Environmental impact

- **Seabed:** uneaten feed and faeces accumulate under cages. If the seabed turns **anaerobic**, the site fails its environmental report (INFA) and stocking can be restricted.
- **Antibiotics and chemicals** reaching the environment.
- **Escapes** and interactions with native species.
- **Social licence:** relations with fishing communities, tourism, indigenous communities and protected areas (several conflicts in Aysén and Magallanes).

## Why this matters for software

Each problem creates **data** and **decisions**:

| Problem | Data | Decision |
|---|---|---|
| Lice | Counts per cage per week, temperature | When and how to treat; coordinate with neighbours |
| SRS / disease | Mortality by cause, lab results, antibiotic use | Treat, harvest early, vaccinate differently next cycle |
| Algae | Water samples (cells/mL by species), satellite chlorophyll, oxygen | Stop feeding, harvest, protect cages |
| Oxygen | DO sensors at several depths, current, temperature | Stop feeding, oxygenate, reduce density |
| Escapes / sea lions | Net inspections, cameras, mortality patterns | Repair, alarms |

!!! warning "Verify with an expert"
    Sanitary programme thresholds and rules change. Check the current Sernapesca programmes (Caligus, SRS, ISA) before quoting them.

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B3** Kibenge, F.S.B. & Powell, M.D. (eds.) (2020). *Aquaculture Health Management*. Academic Press. 📘
- **C1** **Sernapesca**: annual health reports (*informes sanitarios*), antimicrobial use reports, Caligus, SRS and ISA specific sanitary programmes. [sernapesca.cl](https://www.sernapesca.cl) ✅ (CAD threshold confirmed in a company plan citing the programme; verify current version)
- **C3** FAO GLOBEFISH and USDA FAS reports on the 2016 algal bloom. ✅
- **R3** Remen, M., Oppedal, F., Imsland, A.K., Olsen, R.E. & Torgersen, T. (2013). Hypoxia tolerance thresholds for post-smolt Atlantic salmon: dependency of temperature and hypoxia acclimation. *Aquaculture*, 416–417, 41–47. ✅ (findings confirmed; page numbers from training knowledge)
- **R4** Remen, M. *et al.* (2016). The oxygen threshold for maximal feed intake of Atlantic salmon post-smolts is highly temperature-dependent. *Aquaculture*, 464, 582–592. ✅ (title and findings confirmed)
- **R8** Asche, F., Hansen, H., Tveterås, R. & Tveterås, S. (2009). The salmon disease crisis in Chile. *Marine Resource Economics*, 24(4), 405–411. ✅
- **R9** León-Muñoz, J. *et al.* (2018). Hydroclimatic conditions trigger record harmful algal bloom in western Patagonia (summer 2016). *Scientific Reports*, 8, 1330. ✅ (paper confirmed via Nature; author list from training knowledge)

All sources and reliability labels: [References](../references/salmon-farming.md).

<!-- page-sources:end -->
