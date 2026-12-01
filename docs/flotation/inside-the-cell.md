# 3. Inside the Flotation Cell

*Reading time: about 15 minutes. The physics behind the [Flotation cell simulator](lab/cell.md).*

## The two zones

A flotation cell has two zones with different jobs:

```mermaid
flowchart TB
    subgraph Froth["FROTH ZONE (espuma), a few cm to over 1 m"]
        F1[Bubbles packed together<br/>water drains down<br/>some particles drop back]
    end
    subgraph Pulp["PULP / COLLECTION ZONE (pulpa)"]
        P1[Rotor disperses air<br/>bubbles meet particles<br/>hydrophobic particles attach]
    end
    Air[Air] --> Pulp
    Feed[Feed pulp] --> Pulp
    Pulp -->|loaded bubbles| Froth
    Froth -->|overflow| Conc[Concentrate]
    Froth -.->|drop-back| Pulp
    Pulp -->|underflow| Tail[To the next cell / tailings]
```

1. **Collection zone (pulp):** the rotor shears air into bubbles (about 0.5–3 mm) and keeps the particles in suspension. Particles collide with bubbles; hydrophobic ones attach.
2. **Froth zone:** bubbles crowd together at the top. Water drains back down through the froth, taking loosely held and entrained particles with it. The froth overflows the lip into the launder.

**Overall recovery is the product of both zones.** A cell can collect particles well in the pulp and still recover little if the froth is unstable and drops them.

## Three steps for a particle to float

\[
P = P_c \cdot P_a \cdot (1 - P_d)
\]

| Step | Probability | Depends mostly on |
|---|---|---|
| **Collision** | P<sub>c</sub> | Particle size vs bubble size. Small particles follow the water around the bubble and miss it. P<sub>c</sub> grows roughly with (d<sub>p</sub>/d<sub>b</sub>)<sup>m</sup>, m between 1 and 2 |
| **Attachment** | P<sub>a</sub> | Surface chemistry: contact angle (collector, pH, oxidation) |
| **Detachment** | P<sub>d</sub> | Particle weight and turbulence: coarse particles are knocked off |

This explains the [size window](key-concepts.md#particle-size-and-flotation): fines fail at collision, coarse particles fail at detachment.

## Bubble surface area flux, S<sub>b</sub>

What really matters for collection is **how much bubble surface passes through the cell per second**. Researchers at the JKMRC (Gorain et al., 1997) showed that the flotation rate constant is roughly proportional to the **bubble surface area flux**:

\[
S_b = \frac{6\,J_g}{d_{32}} \qquad k = P \cdot S_b \cdot R_f
\]

- **J<sub>g</sub>** (superficial gas velocity): air flow rate divided by the cell's cross-section area. Typically 0.5–2.5 cm/s.
- **d<sub>32</sub>**: the Sauter mean bubble diameter.
- **R<sub>f</sub>**: froth recovery, the fraction of attached particles that survive the froth.

**Practical meaning:** more air gives more bubble surface, but only up to a point (bubbles get bigger, the froth gets turbulent and may collapse). **Smaller bubbles** give much more surface for the same air, which is the main job of the frother.

## Bubble size and frother

- Without frother, bubbles coalesce and become large.
- Frother adsorbs at the air-water surface and prevents coalescence, so bubbles stay small. Above a certain dose (the **critical coalescence concentration**, CCC), more frother no longer makes bubbles smaller.
- Frother also stabilises the froth. Too much gives a "wet", over-stable froth that carries water and gangue (lower grade) and can overflow launders and pumps.

## The froth

The froth is where selectivity happens:

- **Drainage:** water flowing down through the froth washes entrained gangue back to the pulp. Deeper froth = more drainage = higher grade, lower recovery.
- **Bubble coalescence** in the froth releases particles; some reattach to other bubbles, others fall back.
- **Froth stability** depends on frother, particle hydrophobicity, fine particles and salts.
- **Froth depth** (*altura de espuma*) is set by controlling the **pulp level** in the cell. It is one of the operator's main levers.

Froth appearance tells an experienced operator a lot: bubble size, colour (a copper-rich froth looks metallic yellow-grey), speed of overflow, stability. **Froth cameras** turn this into numbers; see [Measuring flotation](measuring-flotation.md).

## Entrainment

Water carried into the froth brings fine particles with it, whatever the mineral. A widely used empirical model (Savassi et al., 1998) describes the **degree of entrainment** of a particle of size d<sub>p</sub>:

\[
ENT = \frac{1}{\cosh\!\left(2.292 \, (d_p/\delta)^{\phi}\right)} \qquad R_{entrained} = ENT \cdot R_{water}
\]

δ is the size at which ENT = 20% (often a few tens of µm), and φ a drainage parameter. Fine gangue follows the water; coarse gangue drains back.

## Types of flotation machines

| Type | Description | Where used |
|---|---|---|
| **Mechanical cells** (forced-air tank cells) | Cylindrical tank, rotor-stator, blower air. Sizes from tens to several hundred m³ | Roughers, scavengers, first cleaners |
| **Column cells** (*columnas*) | Tall columns without a rotor; air through spargers at the bottom; deep froth with wash water | Cleaners, moly plant |
| **High-intensity / special cells** | Jameson cell (downcomer), fine-particle and coarse-particle machines | Fines recovery, coarse particle flotation (newer) |

Cell sizes have grown a lot: from a few m³ in the 1960s to hundreds of m³ today. Vendors include Metso (formerly Outotec), FLSmidth, and others.

## How a cell is controlled

- **Pulp level** by valves on the tailings outlet (or dart valves between cells). Level sets froth depth. Levels in a bank **interact**: opening one valve changes the level of the next cell.
- **Air flow** per cell, with flow meters and control valves.
- **Reagent dosing** by pumps, usually ratio-controlled to the flow.

Basic level and air loops are PID loops in the DCS. Above them, **expert systems** or **APC** adjust setpoints based on grade, froth appearance and other measurements. See [Variables](variables.md).

!!! tip "In one sentence for a meeting"
    *"Recovery in a cell is collection in the pulp times survival in the froth; air and bubble size drive the first, froth depth and stability drive the second."*

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B1** Wills, B.A. & Finch, J.A. (2016). *Wills' Mineral Processing Technology*, 8th ed. Butterworth-Heinemann (Elsevier). Chapter on froth flotation. 📘
- **B2** Fuerstenau, M.C., Jameson, G.J. & Yoon, R.-H. (eds.) (2007). *Froth Flotation: A Century of Innovation*. SME, Littleton, CO. ✅
- **B3** Finch, J.A. & Dobby, G.S. (1990). *Column Flotation*. Pergamon Press. ✅ (book confirmed; publisher from training knowledge)
- **R1** Gorain, B.K., Franzidis, J.-P. & Manlapig, E.V. (1997). Studies on impeller type, impeller speed and air flow rate in an industrial scale flotation cell. Part 4: Effect of bubble surface area flux on flotation performance. *Minerals Engineering*, 10(4), 367–379. DOI: 10.1016/S0892-6875(97)00014-9 ✅
- **R2** Yoon, R.-H. & Luttrell, G.H. (1989). The effect of bubble size on fine particle flotation. *Mineral Processing and Extractive Metallurgy Review*, 5(1–4), 101–122. DOI: 10.1080/08827508908952646 ✅
- **R4** Savassi, O.N., Alexander, D.J., Franzidis, J.-P. & Manlapig, E.V. (1998). An empirical model for entrainment in industrial flotation plants. *Minerals Engineering*, 11(3), 243–256. DOI: 10.1016/S0892-6875(98)00003-X ✅ (equation form from training knowledge)

All sources and reliability labels: [References](../references/flotation.md).

<!-- page-sources:end -->
