# 9. Where Software Fits

*Where data and software create value in salmon farming, and the traps to avoid.*

## The data landscape

```mermaid
flowchart LR
    F[Feeding system<br/>per cage, per meal] --> P[Production system<br/>e.g. Fishtalk, Mercatus,<br/>in-house, Excel]
    MO[Mortality records<br/>by cause] --> P
    S[Samples: weight,<br/>length, lice] --> P
    CAM[Cameras:<br/>feeding, biomass,<br/>behaviour] --> AN[Analytics,<br/>dashboards, models]
    ENV[Sensors: O₂, temp,<br/>salinity, current] --> AN
    LAB[Lab: health,<br/>algae counts] --> P
    P --> AN
    P --> REG[Reports to<br/>Sernapesca]
    SAT[Satellite and<br/>weather data] --> AN
```

- **Seconds to minutes:** sensors, feeding cameras.
- **Daily:** feed per cage, mortality, camera biomass.
- **Weekly:** lice counts.
- **Monthly:** manual weight samples, health checks.
- **Per cycle:** harvest closing, environmental reports.

## Use cases

| Use case | What it does | Value | Difficulty |
|---|---|---|---|
| **Biomass estimation** (cameras, frames) | Continuous mean weight and distribution | Feeding, harvest planning, fewer manual samples | Depth bias, calibration, condition factor, fouling of the camera |
| **Feeding control** (pellet detection, appetite) | Stops feeding when pellets fall uneaten; adjusts to appetite | FCR, less waste | Camera visibility, night, turbid water |
| **Oxygen and environment alarms** | Alerts on low oxygen, temperature, salinity changes | Avoid mass mortality | Sensor maintenance, false alarms |
| **Algal bloom early warning** | Combines water samples, sensors, satellite | Time to react | Few events to learn from |
| **Lice counting by camera** | Counts lice on fish passing the camera | Frequent counts without handling | Small objects, stages, image quality |
| **Growth and harvest planning** | TGC models + temperature forecasts | Sales, logistics | Model drift, disease effects |
| **Mortality analytics** | Patterns by cause, cage, neighbourhood | Early warning of outbreaks | Data quality of cause classification |
| **Welfare monitoring** | Behaviour, swimming, wounds from video | Welfare, certification | Defining good indicators |
| **Remote operations** | Feeding and monitoring from a central room | Fewer people at sea, safety | Connectivity |
| **Regulatory reporting** | Automates Sernapesca reports | Compliance, time | Changing formats |

## Traps for software engineers

1. **The sample is not the population.** Cameras see fish at one depth; nets catch certain fish. Check bias, not only sample size. The [biomass lab](lab/biomass.md) shows it.
2. **Weight is often calculated, not measured.** Camera systems usually measure length or shape and convert it. A change in condition factor biases the result.
3. **The count of fish drifts.** Mortality not found, eaten by sea lions, escapes, counting errors at stocking. Biomass = count × weight inherits both errors.
4. **Hardware in the sea is hard.** Biofouling on lenses and sensors, storms, power, divers to maintain. Plan for data gaps and drift.
5. **Connectivity is limited.** Many sites have limited bandwidth: process video on site (edge), send results.
6. **Few labelled events.** Big algal blooms or outbreaks are rare; models trained on them have little data. Combine with domain rules and expert knowledge.
7. **Seasonality and site effects dominate.** Compare cages and cycles at similar temperature and time, not raw.
8. **Data in many systems.** Feeding, production, lab and sensors often don't share IDs or time stamps. Integration is often the first project.

## Good first projects

- A **cage dashboard** combining feed, mortality, weight, temperature and oxygen, with growth against degree-days.
- **Data quality checks** for oxygen sensors (stuck values, fouling drift) and camera biomass jumps.
- A **biomass reconciliation**: compare stocking counts, mortality, camera weights and harvest closing for past cycles to measure real accuracy.
- An **oxygen risk view**: tide, temperature, density and recent minimum oxygen per cage.

!!! tip "In one sentence for a meeting"
    *"Before any AI, let's put feed, mortality, weights and sensors on the same timeline per cage, and check our biomass against the last harvest closings."*
