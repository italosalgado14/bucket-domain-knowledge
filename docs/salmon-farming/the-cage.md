# 3. The Cage

*Reading time: about 15 minutes. What a cage is made of, how it behaves in the sea, and what can go wrong.*

## Anatomy of a sea farm

```mermaid
flowchart TB
    subgraph Farm["Sea farm (centro de cultivo)"]
        P[Feed barge / pontoon<br/><i>pontón</i><br/>feed silos, blowers,<br/>generators, crew, control]
        subgraph Module["Cage module (módulo de jaulas)"]
            J1[Cage 1] --- J2[Cage 2] --- J3[Cage 3] --- J4[...]
        end
        P -->|feed pipes| Module
        M[Mooring system<br/><i>sistema de fondeo</i>:<br/>anchors, chains, ropes, buoys] --- Module
    end
```

## One cage, from top to bottom

| Part | Spanish | What it does |
|---|---|---|
| **Collar / ring** | *collar, anillo, balsa* | Floating structure. In Chile, often **square steel cages** (e.g. 30×30 m) in a module with walkways, or **circular HDPE rings** (often 30–50 m diameter) |
| **Bird net** | *red pajarera* | Over the top, against birds |
| **Fish net** | *red pecera* | The net that holds the fish, 15–30+ m deep. Mesh size grows with fish size |
| **Sea lion net** | *red lobera* | Stronger outer net, keeps sea lions away from the fish net |
| **Weights / sinker tube** | *pesos, anillo de fondo* | Keep the net shape against current |
| **Mortality collector** | *sistema lift-up / copo* | Cone at the bottom where dead fish collect; pumped up daily |
| **Feed spreader** | *rotor / difusor de alimento* | Spreads pellets over the surface |
| **Underwater cameras** | *cámaras submarinas* | Watch feeding (pellet loss), fish behaviour, sometimes size |
| **Sensors** | *sensores* | Oxygen, temperature, sometimes at several depths |

## The cage is not a box: current and net deformation

A net is flexible. When the current flows, it **pushes the net downstream and lifts the bottom**:

- The **effective volume** can fall a lot in strong current, so the **real density rises** even with the same fish.
- Fish crowd in the remaining space, which affects welfare and oxygen.
- Strong current also stresses the moorings and the net.

In the [growth lab](lab/growth.md) the current slider shrinks the net volume and the density goes up.

But **current is also good**: it **renews the water**, bringing oxygen and taking away waste. Farms are sited where there is enough current but not too much.

## Water exchange and oxygen

The fish inside a cage consume oxygen all the time, more when they eat and when the water is warm. The cage gets new oxygen only from the water flowing through the net. So:

\[
\frac{dC}{dt} = k_{ex}(C_{in} - C) - \frac{MO_2 \cdot B}{V}
\]

- **k<sub>ex</sub>**: water exchange rate. Depends on current speed and how **clogged** the net is.
- **C<sub>in</sub>**: oxygen in the incoming water. Usually near saturation, but some fjords and channels in Aysén and elsewhere bring **low-oxygen water**, and algal blooms change it.
- **MO<sub>2</sub> · B / V**: fish consumption per cubic metre, proportional to density.

The dangerous moment is **slack tide** (*estoa*), when the current stops, combined with **high density**, **warm water**, **feeding** and **fouled nets**. See the [oxygen lab](lab/oxygen.md).

## Biofouling and net cleaning

Mussels, algae and hydroids grow on the nets (*fouling*, *incrustaciones*). They:

- **block water flow** (less oxygen),
- add **weight** and drag (more load on moorings),
- can harbour pathogens; hydroids sting the gills.

Nets are **cleaned in place** with high-pressure washers (*limpieza in situ*) every few weeks, or changed. In the past, copper-based antifouling paints were used on nets; their use is now restricted in many places.

## Escapes (*escapes*)

Fish can escape through holes in the net (wear, sea lion attacks, propellers, handling errors) or when a structure fails in a **storm**. Escapes are a serious **environmental** issue (farmed salmon are not native to Chile and can compete with or prey on native species) and are **regulated and reported**. Large escape events have resulted in heavy sanctions.

## Sea lions (*lobos marinos*)

The South American sea lion attacks cages to eat salmon, tearing nets (risk of escapes), stressing fish and causing mortality. Defences: sea lion nets, tensioned nets, structural designs, deterrents. Sea lions are protected, so lethal control is not allowed.

## Storms and moorings

Southern Chile has strong winter storms. The **mooring system** (anchors, chains, ropes, buoys) must hold the module in place. Failures can sink cages or cause mass escapes. Moorings are inspected and certified.

## Site selection

Good sites balance:

- **Current**: enough for oxygen and waste dispersal, not so much that nets deform or moorings fail.
- **Depth**: deep enough below the net for waste to disperse; the seabed under the farm is monitored for **anaerobic** conditions (environmental reports, INFA).
- **Shelter** from storms.
- **Distance from other farms** (disease and lice spread) and from protected areas.
- **Water quality** (oxygen, algae history, temperature, salinity).

!!! warning "Verify with an expert"
    Cage dimensions and designs vary a lot between companies and regions. Ask: *"What cages do you use, and how deep are the nets?"*

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B2** Lekang, O.-I. (2019). *Aquaculture Engineering*, 3rd ed. Wiley-Blackwell. 📘
- **R3** Remen, M., Oppedal, F., Imsland, A.K., Olsen, R.E. & Torgersen, T. (2013). Hypoxia tolerance thresholds for post-smolt Atlantic salmon: dependency of temperature and hypoxia acclimation. *Aquaculture*, 416–417, 41–47. ✅ (findings confirmed; page numbers from training knowledge)
- **C5** General industry knowledge of Chilean salmon farming practice (roles, cages, cycle times, KPIs, terminology). ⚠️ Approximate, varies by company and region

All sources and reliability labels: [References](../references/salmon-farming.md).

<!-- page-sources:end -->
