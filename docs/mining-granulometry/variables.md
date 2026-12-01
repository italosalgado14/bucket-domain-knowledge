# 5. Variables to Measure and Control

Domain engineers think in three categories. Learn to sort every variable into one of them:

| Category | Meaning | Example |
|----------|---------|---------|
| **Measured (PV, process variable)** | What instruments tell you | Feed F80, bearing pressure, power |
| **Manipulated (MV)** | What the operator or control system can change | Feed rate setpoint, feeder ratio, mill speed, water |
| **Disturbances (DV)** | What changes by itself and you must react to | Ore hardness, feed size, ore type, moisture |

**Feed size is usually a disturbance** for the SAG mill: it arrives, and the mill must cope. But it can be **partly controlled upstream** (blasting, crusher CSS, feeder blending). That makes it both a disturbance and something you can partly steer.

---

## 5.1 Granulometry variables (what the camera gives you)

| Variable | Unit | Why it matters |
|----------|------|----------------|
| **F80** of SAG feed | mm or inches | The main size summary; strongly linked to throughput |
| **F50**, **F20** | mm | Shape of the distribution |
| **% fines** (e.g. −25 mm or −½") | % mass | Fines pass quickly; more fines usually means more tph |
| **% coarse** (e.g. +100 mm or +4") | % mass | Grinding media for the SAG; too much can overload |
| **% critical size** (e.g. 25–75 mm) | % mass | Accumulates in the mill and limits tph |
| **Top size** | mm | Risk to chutes, crushers, and belt |
| **Rosin-Rammler n, xc** | — / mm | Compact description of the curve |
| **Data quality / status** | flag | Whether the number can be trusted right now |

---

## 5.2 Variables of the conveyor and stockpile

| Variable | Unit | Type | Comment |
|----------|------|------|---------|
| **Belt tonnage** (*pesómetro*) | tph | PV | Needed for weighting size data and for mass balance |
| **Belt speed** | m/s | PV | Frame spacing, transport delay calculations |
| **Feeder speeds / ratio** | % or rpm | **MV** | Main lever for blending coarse and fine material |
| **Stockpile level** | % or m | PV | Low pile means less buffer and more segregation effects |
| **Ore moisture** | % | DV | Wet or sticky ore causes chute blockages and camera errors |
| **Transport delay** | s / min | — | Time from feeder or camera to the mill; essential for control |

!!! tip "Why transport delay matters for software"
    If the camera is 300 m before the mill on a 3 m/s belt, the material it sees arrives about **100 seconds later**. Any correlation or control model must **shift time series by that delay**, or relationships will look weaker than they are.

---

## 5.3 Variables of the primary crusher

| Variable | Unit | Type | Comment |
|----------|------|------|---------|
| **CSS (closed side setting)** | mm | **MV** (adjusted occasionally) | Smaller gap gives finer product and less capacity |
| **Crusher power / current** | kW / A | PV | Load and ore hardness indicator |
| **Mantle position / hydraulic pressure** | mm / bar | PV | Shows liner wear and setting |
| **Liner wear** | mm / h of operation | DV | Product gets coarser as liners wear |
| **Throughput** | tph | PV | |

---

## 5.4 Variables of the SAG mill (where size has its impact)

| Variable | Unit | Type | Comment |
|----------|------|------|---------|
| **Fresh feed rate** (*alimentación fresca*) | tph | **MV** | Main production lever |
| **Bearing pressure** (*presión de descansos*) | bar / psi | PV | **Proxy for mill load (weight)**; watched closely |
| **Mill power** | MW | PV | Rises with load up to a point, then can fall (overload sign) |
| **Mill speed** | rpm or % critical | **MV** (variable-speed drives) | Changes impact energy |
| **Water addition** | m³/h, % solids | **MV** | Controls slurry density and transport |
| **Ball charge level** | % volume | Slow MV | Topped up by adding balls (*recarga de bolas*) |
| **Pebble recycle rate** | tph | PV | Indicator of critical-size build-up |
| **Specific energy** | kWh/t | KPI | Power ÷ throughput |
| **Acoustic / vibration sensors** | — | PV | Detect liner impacts and estimate charge behaviour |

### How feed size affects the SAG mill

```mermaid
flowchart LR
    F[Feed gets COARSER<br/>F80 ↑, fines ↓] --> L[Mill load builds up<br/>bearing pressure ↑]
    L --> P[Power may rise,<br/>then fall if overloaded]
    L --> A[Operator / APC<br/>cuts feed rate]
    A --> T[Throughput ↓]
    F2[Feed gets FINER<br/>fines ↑] --> L2[Material passes faster<br/>load ↓]
    L2 --> A2[Room to increase<br/>feed rate]
    A2 --> T2[Throughput ↑]
```

!!! warning "Not always linear"
    Too few coarse rocks can also hurt: the mill loses grinding media and becomes less efficient, especially in AG or low-ball-charge mills. The best feed is often described as **"consistent"** rather than simply "fine". Ask the metallurgist what their ideal feed looks like.

---

## 5.5 Downstream variables (results)

| Variable | Unit | Comment |
|----------|------|---------|
| **Grind P80 to flotation** | µm | Measured by slurry particle size analysers; affects recovery |
| **% +100# or +65#** | % | Common grind indicators in Chile |
| **Copper recovery** (*recuperación*) | % | The real objective, together with throughput |
| **Concentrate grade** (*ley de concentrado*) | % Cu | |
| **Feed grade** (*ley de cabeza*) | % Cu | |

---

## 5.6 Control strategy: who uses size data, and how

**Level 1: operator awareness.** The size trend on the DCS screen, with alarms on high F80 or low fines. This is the most common use and has real value.

**Level 2: feeder blending.** Automatic or semi-automatic adjustment of the **feeder ratio** to keep the SAG feed PSD within a target band.

**Level 3: Advanced Process Control (APC) / expert systems.** Size enters the SAG control strategy as a **feed-forward** signal (a measured disturbance). The controller reacts **before** the bearing pressure rises. Common platforms include vendor expert systems, model predictive control (MPC) and fuzzy-logic systems.

**Level 4: Mine-to-Mill / plant-wide optimisation.** Size data is linked back to **blast designs** and **ore types** to change powder factor or blast patterns, and forward to throughput forecasting.

!!! tip "Say it like this"
    *"Is the size signal used only for display, or does it enter the expert system or APC as feed-forward?"*
    This immediately tells you how mature the site is.

---

## 5.7 What makes the process "good quality"

Experts judge granulometry-related performance with a mix of:

- **Stability**: low variance of F80 and % fines over time (not just a good average).
- **On target**: feed PSD within the band the mill was designed for.
- **Throughput vs. target** (tph), and **availability** (*disponibilidad*, % of time running).
- **Specific energy** (kWh/t): lower is better at the same grind.
- **Grind size** and **recovery**: throughput gains that hurt recovery are not real gains.
- **Measurement health**: % of time the camera data is valid.

A good KPI view for granulometry usually combines: **F80 and % fines trend + tph + bearing pressure + data quality**, aligned in time with the transport delay.

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B1** Wills, B.A. & Finch, J.A. (2016). *Wills' Mineral Processing Technology: An Introduction to the Practical Aspects of Ore Treatment and Mineral Recovery*, 8th ed. Butterworth-Heinemann (Elsevier). 📘
- **B2** Napier-Munn, T.J., Morrell, S., Morrison, R.D. & Kojovic, T. (1996). *Mineral Comminution Circuits: Their Operation and Optimisation*. JKMRC Monograph Series in Mining and Mineral Processing 2, Julius Kruttschnitt Mineral Research Centre, University of Queensland. 📘
- **B6** Gupta, A. & Yan, D.S. (2016). *Mineral Processing Design and Operations: An Introduction*, 2nd ed. Elsevier. 📘
- **R9** Morrell, S. (2004). Predicting the specific energy of autogenous and semi-autogenous mills from small diameter drill core samples. *Minerals Engineering*, 17(3), 447–451. 📘

All sources and reliability labels: [References](../references/mining-granulometry.md).

<!-- page-sources:end -->
