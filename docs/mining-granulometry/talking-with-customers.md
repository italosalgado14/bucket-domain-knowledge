# 7. Talking with Customers

The most practical page. It covers who you will meet, what they care about, the questions that open good conversations, and what to avoid.

---

## 7.1 Who you will meet

| Role (EN) | Role (Chile) | What they care about | What they want from you |
|-----------|--------------|----------------------|-------------------------|
| Plant manager / superintendent | *Gerente de planta / Superintendente de concentradora* | Copper produced, cost, safety, meeting the budget | Proof of value in tph, kWh/t or $ |
| Metallurgist (process engineer) | *Metalurgista / Ingeniero de procesos* | Grind size, recovery, throughput, understanding why things changed | Trustworthy data and good analysis tools |
| Control / automation engineer | *Ingeniero de control / automatización* | DCS, APC, signal reliability, integration | Clean OPC tags, uptime, no extra work |
| Operator (control room) | *Operador de sala de control* | Keeping the mill stable through the shift | Simple, reliable signals and clear alarms |
| Maintenance / instrumentation | *Mantención / Instrumentación* | Equipment uptime, lens cleaning, spare parts | Low-maintenance hardware, easy diagnostics |
| Drill-and-blast engineer | *Ingeniero de perforación y tronadura* | Fragmentation vs. explosive cost | Feedback on whether blast changes worked |
| Geometallurgist | *Geometalurgista* | Ore types and their behaviour | Size data linked to geology |
| IT / OT | *TI / TO* | Cybersecurity, networks, data platforms | Compliance with their architecture |

---

## 7.2 Their typical pains

- **"The camera says one thing and the belt cut says another."** Trust in the absolute value is low.
- **"We have the data but nobody uses it."** The signal is displayed but not used in decisions.
- **"The mill throughput dropped and we don't know why."** Was it hardness, size, or an operating decision?
- **"Mine and plant blame each other."** The mine says the plant is not processing; the plant says the mine sends coarse, hard rock. Size data is the referee.
- **"The lens is dirty again."** Maintenance burden and dead periods.
- **"Every vendor has a different number."** Different definitions, calibrations and conversions.
- **"We can't stop the plant for belt cuts."** Calibration is rare.
- **Lower grades and harder ore over time** mean more tonnes for the same copper, so throughput and energy pressure keep growing.

---

## 7.3 Good questions to ask

**To understand the site:**

1. *"Where is the bottleneck of the plant right now: crushing, SAG, ball mills, or flotation?"*
2. *"What is the design F80 of the SAG feed, and where is it usually running?"*
3. *"What ore types are you processing now, and how differently do they behave in the SAG?"*
4. *"How do you blend feed from the stockpile? Is the feeder ratio manual or automatic?"*

**To understand the measurement:**

5. *"Where are the cameras installed, and how long have they been running?"*
6. *"Do you trust them more for trends or for absolute values?"*
7. *"When was the last belt cut, and how did it compare?"*
8. *"Is the fines percentage measured or extrapolated?"*
9. *"What percentage of the time is the data valid?"*

**To understand the use and the value:**

10. *"Who looks at the size data, and what decisions do they make with it?"*
11. *"Does the size signal enter the expert system or APC?"*
12. *"If you knew the feed size perfectly, what would you do differently?"* (This one is often the best question of the meeting.)
13. *"How do you share size data with the mine, the drill-and-blast team?"*
14. *"How do you measure success: tph, kWh/t, stability, recovery?"*

---

## 7.4 Things that make you sound inexperienced

| Avoid | Why | Say instead |
|-------|-----|-------------|
| "The camera measures the size of the material." | It **estimates** from the surface | "It estimates the PSD from the visible surface." |
| "Finer is always better." | SAG needs coarse media; consistency matters | "What does an ideal feed look like for your mill?" |
| "Let's maximise throughput." | Recovery and grind matter too | "How do you balance tph and grind size?" |
| "We can use AI to fix the measurement." | Sounds like a buzzword without understanding the physics | "Calibration against belt cuts is the limit. How can we get more reference data?" |
| Talking about "the average size" | Experts think in distributions | "P80", "% fines", "the curve" |
| Mixing count and mass | A basic error | "Mass-weighted distribution" |
| Ignoring the transport delay | Makes correlations meaningless | "Are the series aligned for transport time?" |
| Promising exact values | Sieving itself has error | "Within the calibration accuracy" |

---

## 7.5 Phrases that work

!!! tip "Say it like this"
    - *"The trend is clear even if the absolute value has bias."*
    - *"Size is a disturbance for the SAG, but you can partly control it upstream."*
    - *"Is the feed F80 change coming from the ore, the crusher or the feeders?"*
    - *"The fines are where the uncertainty is."*
    - *"Let's align the data with the transport delay first."*

## 7.6 Cultural notes for Chile

- Mining is a **core industry** in Chile with deep local expertise. Many engineers have decades of experience, and some have **implemented and abandoned** several camera systems before. Respect that history.
- Large operations include **Codelco** (state-owned: Chuquicamata, El Teniente, Andina, Radomiro Tomic, Ministro Hales, and others) and private companies such as **BHP** (Escondida, Spence), **Anglo American** (Los Bronces, Collahuasi joint venture), **Antofagasta Minerals** (Los Pelambres, Centinela), and **Teck** (Quebrada Blanca 2).
- Operations run **24/7 in shifts** (*turnos*, often 7×7 or 4×4 rosters). Changes must be explained to all shifts.
- **Safety** (*seguridad*) comes first in every meeting and site visit. Expect inductions and strict access rules.
- Spanish technical speech mixes English terms freely: *"el F80"*, *"el SAG"*, *"el overflow"*, *"los pebbles"*.

!!! warning "Verify with an expert"
    Ownership and operating companies change. Check before naming who operates which mine.

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **C3** Company websites and annual reports: Codelco, BHP, Anglo American, Antofagasta Minerals, Teck. ⚠️ Ownership changes. Verify
- **C5** General industry knowledge of Chilean concentrator practice (SAG circuits, terminology, roles, shifts). ⚠️ Approximate, site-dependent

All sources and reliability labels: [References](../references/mining-granulometry.md).

<!-- page-sources:end -->
