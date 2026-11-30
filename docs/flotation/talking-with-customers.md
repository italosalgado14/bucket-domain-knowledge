# 7. Talking with Customers

*How to have a useful first conversation with a Chilean concentrator team about flotation.*

## Who you will meet

| Role | Spanish | Cares about | Speaks in |
|---|---|---|---|
| **Plant superintendent / manager** | *superintendente / gerente de planta* | Copper produced, cost, safety, budget | t/d, US$, KPIs, monthly results |
| **Process / metallurgy engineer** | *metalurgista, ingeniero de procesos* | Recovery, grade, reagents, surveys, ore types | %, g/t, grade-recovery curves, P80 |
| **Process control engineer** | *ingeniero de control de procesos* | Loops, expert system, APC, instruments | Tags, PID, setpoints, DCS screens |
| **Control room operator** | *operador de sala de control* | A stable plant during the shift, alarms | Levels, air, froth "looks", pump trips |
| **Shift supervisor** | *jefe de turno* | Shift production, people, problems | Tonnes, stops, handover notes |
| **Metallurgical laboratory** | *laboratorio metalúrgico / químico* | Sample quality, assays, flotation tests | Assays, sample IDs, turnaround |
| **Geometallurgist** | *geometalurgista* | How ore types will behave in the plant | Ore domains, hardness, recovery models |
| **Maintenance / instrumentation** | *mantención / instrumentación* | Sensors, analysers, valves, availability | Work orders, calibration |

## Words that make you sound prepared

| Say | Instead of |
|---|---|
| *"recuperación"* and *"ley de concentrado"* together | only "efficiency" |
| *"rougher, limpieza, barrido"* | "first tank, second tank" |
| *"colector, espumante, cal"* | "chemicals" |
| *"altura de espuma"* / *"nivel"* | "how full the tank is" |
| *"carga circulante"* | "the loop" |
| *"ensayes"* | "lab results" |
| *"analizador en línea"* (often called by its brand name, e.g. *"el Courier"*) | "the sensor" |
| *"relave"* | "waste" |

## Good first questions

1. *"Can you walk me through the flowsheet? How many rougher rows, cleaning stages, columns?"*
2. *"What are your current recovery and concentrate grade, and what limits them?"*
3. *"Where is the copper lost: fines, coarse composites, a particular ore type?"* (They may have survey data.)
4. *"What does the on-stream analyser measure, and how often? How do you calibrate it?"*
5. *"Do you have an expert system or APC on flotation? What does it control, and what is its utilisation?"* (Many are switched off.)
6. *"How do you decide the trade-off between grade and recovery? Does it change with copper price or contract terms?"*
7. *"Which disturbances hurt you most: clays, pyrite, throughput changes, water?"*
8. *"How do you measure the effect of a change? How many days of data do you need to believe it?"*

## What the metallurgist will be sceptical about

- **"AI will increase recovery by 3%."** They have heard it before. Bring a method to **measure** the improvement (on/off trials, statistics), not only a promise.
- **Models trained on correlations** that ignore ore type: flotation results depend heavily on mineralogy, which is often not measured online.
- **Ignoring delays:** analyser cycle times, transport time through banks, lab results arriving hours later.
- **Recommending "more air" or "more collector"** without the side effects (grade, froth overflow, cost).

## How to present data

- Always show **grade and recovery together**, ideally on a grade-recovery plot.
- Show the **feed conditions** (head grade, throughput, grind) next to any result.
- Show **uncertainty** or ranges, and the number of shifts behind each figure.
- Use their units: % Cu, g/t, t/h, µm, minutes.

!!! tip "A respectful opening"
    *"I'm not a metallurgist. I want to understand how you run flotation and where the decisions are hard, so the software helps with your actual problems."* This works much better than leading with a solution.
