# 8. Where Software Fits

*Where data and software create value in flotation, and the traps to avoid.*

## The data landscape

```mermaid
flowchart LR
    I[Instruments<br/>level, air, pH, flow, density] --> DCS[DCS / PLC]
    OSA[On-stream analyser<br/>Cu, Fe, Mo, As...] --> DCS
    CAM[Froth cameras<br/>velocity, bubble size] --> DCS
    PSI[Particle size<br/>monitor] --> DCS
    DCS --> H[Historian<br/>e.g. AVEVA PI]
    LAB[Laboratory<br/>LIMS: shift assays] --> MA[Metallurgical<br/>accounting]
    H --> MA
    GEO[Mine / geometallurgy<br/>ore types, block model] --> MA
    H --> APP[Analytics, APC,<br/>dashboards, models]
    MA --> APP
    LAB --> APP
```

- **Seconds:** levels, air, pH, froth camera features.
- **Minutes:** on-stream analyser assays (each stream every 10–20 min).
- **Hours to a day:** shift composite assays, reconciled metallurgical balance.
- **Days to months:** mineralogy, surveys, geometallurgical models.

Joining these different time scales correctly is half the work.

## Use cases

| Use case | What it does | Value | Difficulty |
|---|---|---|---|
| **Froth vision + control** | Uses froth velocity/bubble size to adjust air and level per cell | Stability, recovery | Camera maintenance (lighting, dirt), feature drift with ore |
| **Expert system / APC** | Keeps grade and recovery on target by moving setpoints | 0.5–2% recovery is often claimed | Needs good base control and instruments; operator trust |
| **Soft sensors** | Estimate grade or recovery between analyser updates from fast variables | Faster control | Must be validated; can drift with ore changes |
| **Level control tuning** | Better level control along banks | Stability: a prerequisite for everything else | Interacting loops |
| **Reagent optimisation** | Dose collector/frother/lime according to ore and throughput | Cost, recovery | Effects are slow and confounded |
| **Data reconciliation / metallurgical accounting** | Consistent mass balances from noisy assays and flows | Trustworthy KPIs | Statistics and sampling knowledge |
| **Recovery prediction (geomet)** | Predict recovery per ore type from the block model | Planning, blending | Needs lab tests per ore domain |
| **Throughput vs recovery optimisation** | Plant-wide: tonnes from SAG vs grind vs recovery | Copper per hour, the real objective | Spans grinding and flotation teams |
| **Anomaly detection / alarms** | Detect failed sensors, froth collapse, analyser drift | Fewer losses | Many false alarms if naive |

## Traps for software engineers

1. **Time alignment.** Pulp takes minutes to cross a bank and the analyser has a cycle. Grade at the final concentrate responds to a rougher change **10–40 minutes later**, and recycles blur it further. Align with delays, or the correlations will be misleading.
2. **Stepwise analyser data.** A multiplexed analyser holds the last value until the next measurement. Treat it as sampled data, not a continuous signal. Check for "stale" values when the analyser is in calibration or fault.
3. **Lab vs analyser.** They disagree. The lab is the official number; the analyser is faster. Know which one your model uses and why.
4. **Confounding.** Operators change air *because* the grade dropped. A naive model learns that "more air → lower grade". You need process knowledge or experiments to find causal effects.
5. **Ore changes dominate.** Feed mineralogy explains more variance than any lever. Without ore-type information, many models fail when the ore changes.
6. **Recovery is a calculated ratio.** Its noise is large when the tailings grade is low. Prefer models of copper lost to tailings, or reconciled values, over raw shift recovery.
7. **Closed loops.** If an expert system already moves the setpoints, your historical data reflect its rules, not the plant's natural behaviour.
8. **Utilisation.** An APC that is switched off half the time produces no value. Ask about utilisation before promising anything.

## Good first projects

- A **dashboard** showing grade and recovery together with feed conditions (throughput, P80, head grade), properly time-aligned.
- **Data quality checks** for analysers, pH probes and levels: low cost, quickly useful, builds trust.
- A **grade-recovery view by ore type** from historical shifts, to discuss with the metallurgists.
- **Linking grinding and flotation**: how P80 and throughput affect recovery. This connects to the [granulometry](../mining-granulometry/where-software-fits.md) tab.

!!! tip "In one sentence for a meeting"
    *"Before any model, let's get the data aligned in time, check the analyser and lab agree, and always look at grade and recovery together with the ore that was fed."*
