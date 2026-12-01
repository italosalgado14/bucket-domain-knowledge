# 8. Where Software Fits

A map of the systems, data, and integration points, and of where software projects in this domain usually succeed or fail.

---

## 8.1 The automation stack in a Chilean plant

```mermaid
flowchart TB
    subgraph L4["Level 4: Business"]
        ERP["ERP (e.g. SAP)<br/>production reports, costs"]
    end
    subgraph L3["Level 3: Operations / data"]
        HIST["Historian (often AVEVA PI)<br/>time series of all tags"]
        LIMS["LIMS<br/>lab results: sieving, assays"]
        MES["Production / metallurgical<br/>accounting systems"]
        AN["Analytics, dashboards,<br/>ML platforms, cloud"]
    end
    subgraph L2["Level 2: Supervisory control"]
        DCS["DCS / SCADA<br/>operator screens"]
        APC["APC / expert system"]
    end
    subgraph L1["Level 1: Control & devices"]
        PLC["PLCs"]
        CAM["Granulometry system<br/>(camera + vendor PC)"]
        INST["Instruments: belt scales,<br/>pressure, power, speed"]
    end

    CAM -->|"OPC / Modbus"| DCS
    INST --> PLC --> DCS
    DCS <--> APC
    DCS --> HIST
    CAM -.->|"sometimes direct"| HIST
    HIST --> AN
    LIMS --> AN
    HIST --> MES --> ERP
```

**What a software engineer should take from this:**

- **The historian is the centre of gravity for data.** Almost every analysis starts with pulling tags from PI or a similar system.
- **The granulometry system is usually a vendor black box.** You get its outputs (P80, fines, status) as tags, sometimes images on a separate network. Raw images may not be stored, or only for a short time.
- **There is a strict separation between OT (operations technology) and IT networks**, often with DMZs and firewalls. Cloud access to real-time control is restricted. Cybersecurity is a serious topic.

---

## 8.2 The data you will work with

| Data | Source | Frequency | Typical issues |
|------|--------|-----------|----------------|
| Size tags (P80, %fines, %coarse) | Camera system → DCS / PI | seconds to minutes | Frozen values, invalid periods, recalibration jumps |
| Data quality / status tags | Camera system | seconds | Often missing or not used |
| Belt tonnage, speed | Instruments | seconds | Scale drift, zero errors |
| SAG power, bearing pressure, speed, water | DCS | seconds | Good quality usually |
| Feeder speeds | DCS | seconds | |
| Lab sieving, belt cuts | LIMS / spreadsheets | rare | **Spreadsheets in someone's laptop**, inconsistent formats |
| Ore type / blast origin | Mine planning, fleet management | per shift / truck | Hard to trace through the stockpile |
| Grind P80, recovery | Analysers, lab | minutes / shift | |
| Images / 3D frames | Camera system | seconds | Very large volume, often not stored |

!!! warning "The traceability problem"
    The stockpile **mixes** material from many trucks and blasts, with residence times of hours. **Linking a specific blast to the SAG feed** is uncertain. Treat any claim of precise blast-to-mill traceability with care.

---

## 8.3 Typical software opportunities

| Opportunity | Description | Value | Difficulty |
|-------------|-------------|-------|------------|
| **Data quality monitoring** | Detect frozen, invalid, drifting size signals; alert maintenance | High, simple, often missing | Low |
| **Unified dashboards** | F80, fines, tph, bearing pressure, aligned for transport delay | High for operators and metallurgists | Low–medium |
| **Calibration management** | Store belt cuts, compare with camera, track drift over time | Builds trust | Medium |
| **Throughput / soft-sensor models** | Predict SAG tph from size, hardness, operating variables | High | Medium–high |
| **Feeder blending advisor** | Recommend feeder ratios to hit a target PSD | High | Medium–high |
| **Feed-forward to APC** | Use size as a measured disturbance in control | Very high | High (needs control engineers and site trust) |
| **Mine-to-Mill analytics** | Link blast designs and ore types to plant performance | Very high | High (traceability) |
| **Better image analysis (ML)** | Improve segmentation, fines estimation, 3D | High | High (needs labelled data, calibration) |

---

## 8.4 Why projects fail here (and how to avoid it)

1. **Ignoring the measurement's limits.** Building models on the camera's fines % as if it were truth. → *Ask how it is calibrated; model uncertainty.*
2. **Not aligning time.** Correlating camera data with mill data without the transport delay. → *Always compute and apply delays.*
3. **Ignoring invalid data.** Training on periods when the lens was dirty or the belt was empty. → *Use status tags; build validity filters.*
4. **Optimising the wrong objective.** Maximising tph while recovery drops. → *Agree the objective with metallurgists.*
5. **No operator buy-in.** A tool the night shift doesn't trust will be ignored. → *Involve operators early; keep it simple and explainable.*
6. **Too few reference samples.** ML models of fines with five belt cuts. → *Be honest about what the data supports.*
7. **Integration delays.** OT network access, cybersecurity approvals, vendor black boxes. → *Plan months, not weeks, for access.*
8. **Regime changes.** A model trained on one ore type fails when the mine moves to another zone. → *Monitor drift; retrain; segment by ore type.*

!!! tip "Say it like this"
    *"Before building any model, I'd like to check data quality and the transport delay, and agree with you what the objective is."*
    This makes metallurgists and control engineers trust you quickly.

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **C4** Vendor product information: Split Engineering, WipWare, Motion Metrics, Metso, FLSmidth, ABB. ⚠️ Products and ownership change. Verify
- **C5** General industry knowledge of Chilean concentrator practice (SAG circuits, terminology, roles, shifts). ⚠️ Approximate, site-dependent

All sources and reliability labels: [References](../references/mining-granulometry.md).

<!-- page-sources:end -->
