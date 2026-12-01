# 5. Variables to Measure and Control

*Reading time: about 15 minutes. Use this page as a checklist when you read a customer's tag list or P&ID.*

## The control vocabulary

| Term | Meaning in flotation |
|---|---|
| **Controlled variable (CV)** | What you want to keep at a target: concentrate grade, tailings grade, pulp levels, pH |
| **Manipulated variable (MV)** | What you can move: air flow per cell, level setpoints, reagent pump speed, lime addition, wash water |
| **Disturbance (DV)** | What changes without asking: feed grade, mineralogy, throughput, grind size, clays, water quality |
| **Setpoint (SP)** | The target value for a controlled variable |

## Disturbances: what comes in from upstream

| Variable | Typical source of change | Effect |
|---|---|---|
| **Throughput** (*tratamiento*, t/h) | SAG mill performance | Less residence time → lower recovery |
| **Grind size P80** | Ball mill / cyclone operation, SAG throughput push | Coarser → coarse copper lost; finer → slimes, entrainment |
| **Feed grade** (*ley de cabeza*) | Mine plan, blending | Changes mass pull needed; concentrate grade follows |
| **Mineralogy** | Chalcopyrite vs chalcocite/bornite; pyrite; enargite (As) | Changes floatability, grade, impurities |
| **Clays** (*arcillas*) | Altered zones of the deposit | High viscosity, slime coatings, froth problems: recovery falls |
| **Oxidation** | Weathered or stockpiled ore | Oxidised copper floats poorly |
| **Water quality** | Recycled water ions, seawater, residual reagents | Affects pH, froth, reagent demand |
| **% solids** | Grinding circuit water balance | Changes residence time and froth behaviour |

## Manipulated variables: the operator's levers

| Lever | Spanish | What it does | Side effects |
|---|---|---|---|
| **Air flow** per cell | *flujo de aire* | More bubble surface → more recovery | Too much: turbulent, unstable froth, more water and gangue |
| **Pulp level / froth depth** | *nivel de pulpa / altura de espuma* | Deeper froth → higher grade, lower recovery | Levels interact along the bank |
| **Collector dose** | *dosis de colector* | More hydrophobicity | Overdose floats pyrite and gangue; costs money |
| **Frother dose** | *dosis de espumante* | Smaller bubbles, more stable froth | Overdose: wet, overflowing froth, lower grade |
| **Lime / pH** | *cal / pH* | Depresses pyrite | Very high pH can depress copper; lime cost; scaling |
| **Wash water** (columns) | *agua de lavado* | Removes entrained gangue | Too much dilutes and reduces recovery |
| **Regrind** size | *molienda de remolienda* | Liberation in cleaners | Energy; fines |
| **Circuit configuration** | *configuración* | Where streams go (e.g. scavenger tails to rougher or to tailings) | Usually changed only in projects |

## Controlled variables and KPIs

| Variable | Why it matters | How it is measured |
|---|---|---|
| **Final concentrate grade** | Sales contract target, transport and smelting cost | On-stream analyser, shift assays |
| **Final tailings grade** | Copper lost forever | On-stream analyser, shift assays |
| **Global recovery** | The main KPI | Calculated (two-product formula / reconciled balance) |
| **Rougher recovery** | Diagnoses the first stage | Calculated from rougher assays |
| **Impurities** in concentrate (As, Zn, Pb, Hg...) | Penalties or rejection by smelters | Lab assays |
| **Mo grade and recovery** | Second product | Analyser and assays |
| **Concentrate moisture** | Transport cost and safety limits for shipping | Lab, after filters |
| **Reagent consumption** (g/t) | Cost | Flow meters + throughput |
| **Pulp levels, air flows, pH** | Stability of the basic loops | DCS instruments |

## The control hierarchy

```mermaid
flowchart TB
    O[Optimisation<br/>economic targets: Cu price, grade vs recovery]
    A[Advanced / expert control<br/>grade, recovery, froth velocity, mass pull]
    B[Base-level control in the DCS<br/>pulp level, air flow, reagent ratio, pH loops]
    I[Instruments and actuators<br/>level sensors, flow meters, valves, pumps, analysers]
    O --> A --> B --> I
```

This follows the classic structure described in flotation control reviews (Shean & Cilliers, 2011):

1. **Instrumentation:** if sensors are bad, nothing above works. pH probes and level sensors need constant maintenance.
2. **Base-level control:** PID loops for levels and air. **Level control in a bank is the classic hard problem**: every cell's outflow is the next cell's inflow, so loops interact and disturbances propagate down the bank.
3. **Advanced control:** expert systems (rule-based), model predictive control, or froth-velocity control. These adjust level and air setpoints to keep grade and recovery on target.
4. **Optimisation:** chooses the targets themselves, such as how much grade to give up for recovery at today's copper price and contract terms.

## Cause and effect cheat sheet

| If... | Then usually... |
|---|---|
| Throughput ↑ | Residence time ↓ → rougher recovery ↓ |
| Grind coarser | Copper lost in coarse composites; rougher recovery ↓ |
| Feed grade ↑ | Concentrate grade ↑ at the same settings; mass pull must rise to keep recovery |
| Pyrite ↑ or pH ↓ | Concentrate grade ↓ (pyrite floats); mass pull ↑ |
| Clays ↑ | Recovery ↓, froth problems, higher reagent demand |
| Air ↑ (moderately) | Recovery ↑, grade ↓ |
| Froth depth ↑ | Grade ↑, recovery ↓ |
| Frother ↑ | Smaller bubbles; recovery ↑ up to a point; grade can ↓ |

Test these with the [Circuit simulator](lab/circuit.md).

!!! warning "Verify with an expert"
    Directions above are typical. Some plants behave differently because of their ore or circuit. Ask the metallurgist *"What is the first thing you change when the concentrate grade drops?"*

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B1** Wills, B.A. & Finch, J.A. (2016). *Wills' Mineral Processing Technology*, 8th ed. Butterworth-Heinemann (Elsevier). Chapter on froth flotation. 📘
- **R6** Shean, B.J. & Cilliers, J.J. (2011). A review of froth flotation control. *International Journal of Mineral Processing*, 100(3–4), 57–71. DOI: 10.1016/j.minpro.2011.05.002 ✅

All sources and reliability labels: [References](../references/flotation.md).

<!-- page-sources:end -->
