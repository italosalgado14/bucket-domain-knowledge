# 9. Where Software Fits

*Where data and software create value in cherry and pear growing, and the traps to avoid.*

## The data landscape

```mermaid
flowchart LR
    W[Weather stations,<br/>forecasts] --> AN[Analytics,<br/>forecasts, apps]
    CAM[Orchard cameras,<br/>drones] --> AN
    FS[Field sampling:<br/>counts, calipers,<br/>maturity] --> AN
    HR[Harvest records:<br/>bins, crews, block] --> TR[Traceability:<br/>block → lot → container]
    PK[Packing sorter:<br/>size, colour, defects] --> TR
    AR[Arrival reports<br/>at destination] --> TR
    TR --> AN
    ERP[ERP / sales<br/>programmes] --> AN
```

## Use cases

| Use case | What it does | Value | Difficulty |
|---|---|---|---|
| **Yield estimation by camera** | Counts fruit per tree and block; calibrated with manual counts | Better planning of crews, packing, sales | Occlusion, tracking, calibration per block |
| **Size forecasting** | Measures fruit diameter over time and projects final size distribution | Sales by size class | Growth depends on weather and crop load |
| **Crop load decision support** | Flower/fruit counts → thinning recommendation | Size and value | Needs local response data |
| **Maturity monitoring** | Digitises field QC (colour, firmness, °Brix, starch); non-destructive sensors (DA meter, NIR) | Better harvest timing | Sampling design, variety differences |
| **Harvest planning** | Which block to pick each day, crews, passes | Value, labour efficiency | Many constraints, changing weather |
| **Traceability block → packing → arrival** | Links field data to packing results and arrival quality | Learn which blocks/practices give good arrivals | Data in different systems, lot mixing |
| **Frost and rain alerts** | Weather-based alarms | Protect crop | Microclimate, false alarms |
| **Labour management** | Picker productivity, payment per bin/box | Cost, fairness | Field connectivity, adoption |
| **Packing line analytics** | Packout, defects by grower and block | Quality, payments | Sorter calibration |

## Traps for software engineers

1. **Hidden fruit.** A camera never sees all the fruit. Without calibration, counts are biased low; with careless calibration (nice-looking trees), biased high. See the [counting lab](lab/counting.md).
2. **Double counting.** Imaging both sides or many frames without tracking inflates counts.
3. **Final size is a forecast.** Fruit keeps growing; a measurement two weeks before harvest is not the harvest size.
4. **Season-to-season variation.** Chill, frost, rain and crop load change everything. A model trained on one season may not transfer.
5. **Variety matters.** Indices, growth curves and targets are variety-specific.
6. **Traceability gaps.** Bins from several blocks get mixed in packing lots; linking packing data to blocks may be approximate.
7. **Harvest is the worst time to ask for extra work.** Tools must save time during harvest, not add it.
8. **Connectivity.** Many orchards have poor coverage: plan offline capture and later sync.

## Good first projects

- **Forecast vs real dashboard**: past seasons' estimates vs packed kilograms per block. It shows where forecasting fails and gives a baseline.
- **Digital field QC app**: maturity samples with photos and GPS, offline-first.
- **Block-to-packing traceability** for one exporter and a few growers.
- **Camera count pilot** on a few blocks with careful manual calibration and validation against packing data.

!!! tip "In one sentence for a meeting"
    *"Let's first measure how good your current forecasts are against packing data; then any camera or model has to beat that, block by block and size by size."*
