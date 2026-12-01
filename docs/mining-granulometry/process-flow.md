# 2. The Process Flow

This follows the rock from the mine to the flotation cells, with a focus on **where size matters** and **where belts and cameras usually are**. The example is a typical Chilean open-pit copper sulphide concentrator with a SAG circuit.

!!! note "Not the only layout"
    **Oxide ores** in Chile often go to **heap leaching** (*lixiviación en pilas*) instead of a concentrator. In that circuit, crushing to a target size (e.g. P80 ≈ ½–¾ inch) is important for leach recovery and heap permeability, and cameras are also used. This page focuses on the concentrator because it is where belt granulometry is most widespread.

## Overview

```mermaid
flowchart TB
    subgraph MINE["MINE (mina)"]
        D[Drilling<br/><i>perforación</i>] --> B[Blasting<br/><i>tronadura</i>]
        B --> L[Loading & hauling<br/><i>carguío y transporte</i>]
    end
    subgraph CRUSH["CRUSHING (chancado)"]
        PC[Primary gyratory crusher<br/><i>chancador primario giratorio</i>]
    end
    subgraph STOCK["STOCKPILE"]
        SP[Coarse ore stockpile<br/><i>acopio / stock pile</i>]
        F1[Feeders<br/><i>alimentadores</i>]
    end
    subgraph GRIND["GRINDING (molienda)"]
        SAG[SAG mill]
        PEB[Pebble crusher]
        BM[Ball mills<br/><i>molinos de bolas</i>]
        CY[Hydrocyclones<br/><i>hidrociclones</i>]
    end
    FL[Flotation<br/><i>flotación</i>]

    L -->|trucks, ROM| PC
    PC -->|"belt — 📷 camera A"| SP
    SP --> F1
    F1 -->|"SAG feed belt — 📷 camera B (most common)"| SAG
    SAG -->|"pebbles — 📷 sometimes"| PEB
    PEB --> SAG
    SAG --> BM
    BM --> CY
    CY -->|coarse underflow| BM
    CY -->|fine overflow, P80 ~150–250 µm| FL

    LOADCAM["📷 Shovel / truck cameras<br/>(fragmentation of blast)"] -.-> L
```

---

## Step by step

### Step 1: Drilling and blasting (*perforación y tronadura*)

- **What happens:** holes are drilled in a pattern, filled with explosive, and fired. The rock mass breaks into fragments.
- **Main size levers:** **powder factor** (*factor de carga*, kg of explosive per tonne or m³), hole spacing and burden (*espaciamiento y burden*), explosive type, initiation timing (electronic detonators).
- **Size result:** **ROM fragmentation**, from fine dust to boulders around 1 m or more. Oversize boulders (*colpas*) must be broken again (*reducción secundaria*), which costs time and money.
- **Why it matters downstream:** this is the **first and cheapest** place to reduce size. Explosive energy is much cheaper per unit of size reduction than mill energy. This is the core idea of **Mine-to-Mill**.
- **Measurement:** photos or 3D scans of the muckpile (*pila tronada*), cameras on shovels (*palas*) or trucks (*camiones*), or drones.

### Step 2: Primary crushing (*chancado primario*)

- **Equipment:** a **gyratory crusher** (*chancador giratorio*), huge, taking trucks of 300+ tonnes directly.
- **Main size lever:** **CSS (closed side setting)**, the minimum gap between the mantle and the concave. A smaller CSS gives finer product but lower crusher capacity and more wear.
- **Size result:** product P80 around **150–250 mm**, with a top size near the OSS.
- **Things that go wrong:** liner wear (*desgaste de revestimientos*) gradually opens the gap, so the product gets coarser over weeks; blockages from boulders; wet sticky material.
- **Measurement:** camera on the **crusher discharge belt** (camera A). It tells you whether the crusher is doing its job.

### Step 3: Coarse ore stockpile (*acopio de gruesos*)

- **What it does:** acts as a **buffer** between the mine and crusher (which stop often) and the mills (which should run continuously). It holds hours to a couple of days of feed.
- **Size effect:** **segregation**. When the belt drops material on the pile, coarse rocks roll to the outside and fines stay in the centre.
- **Feeders:** under the pile there are several **apron feeders** (*alimentadores de placa*) in a line. Central feeders tend to deliver **finer** material and peripheral feeders **coarser** material. The level of the pile also changes things.
- **Control lever:** the operator or the control system changes the **feeder ratio** (*razón de alimentadores*) to blend coarse and fine material for the SAG mill.

!!! example "Example"
    The camera on the SAG feed belt shows F80 rising from 110 mm to 150 mm over 30 minutes. The SAG mill bearing pressure starts to climb. The operator moves the feed split from the outer feeders toward the central feeders to bring in more fines. **That decision is only possible because the size is measured.**

### Step 4: SAG feed belt, the key measurement point

- The belt carrying material from the feeders to the SAG mill. It is often wide (around 1.5–2.4 m) and moves at a few metres per second.
- Equipped with a **belt scale** (*pesómetro*) that measures tph, and very often a **granulometry camera** (camera B).
- This is the **most valuable point** for size measurement because the SAG mill is usually the **bottleneck**, and nothing changes the size after this point.

### Step 5: SAG mill (*molino SAG*)

- **What it is:** a very large rotating drum (often 36–40 ft in diameter in Chile, around 20+ MW). Rock tumbles and breaks itself (autogenous), helped by a charge of steel balls (semi-autogenous, often **8–15% of the mill volume**).
- **Why feed size matters so much:**
    - Needs **coarse rocks** as grinding media.
    - Needs **fines** to pass quickly and raise throughput.
    - Suffers from **critical size** accumulation.
    - Changes in feed size change the **mill load**, measured through **bearing pressure** (*presión de descansos*). If the load becomes too heavy, the mill can overload (*embancarse*) and throughput must be cut.
- **Discharge:** through **grates** (*parrillas*) and a **trommel** or screen. Oversize pebbles go to the pebble crusher and back.

### Step 6: Pebble crushing (*chancado de pebbles*)

- Cone crushers that break the critical-size pebbles and send them back to the SAG mill (or forward to the ball mill).
- Pebble flow rate is an indicator of how much critical-size material is building up.

### Step 7: Ball milling and classification (*molienda de bolas y clasificación*)

- Ball mills grind further. **Hydrocyclones** separate fine material (overflow, to flotation) from coarse material (underflow, back to the mill).
- The target is the **flotation feed P80**, often **150–250 µm** in Chilean copper plants. Here size is measured with **particle size analysers on slurry** (e.g. laser or ultrasonic instruments, or the "PSI" type on a sample stream), not with cameras.

### Step 8: Flotation (*flotación*)

- Separates copper sulphide minerals (chalcopyrite, chalcocite, bornite...) from the gangue (waste rock) using air bubbles and reagents.
- **Grind size affects recovery**: too coarse and the copper minerals are still locked inside rock (not **liberated**) and are lost; too fine and particles behave poorly and energy was wasted.

---

## The size chain: why every step depends on the one before

```mermaid
flowchart LR
    Blast["Blast fragmentation"] --> Crush["Crusher product"]
    Crush --> Feed["SAG feed PSD"]
    Feed --> TPH["SAG throughput (tph)"]
    TPH --> Grind["Grind P80 to flotation"]
    Grind --> Rec["Copper recovery (%)"]
```

A common trade-off: pushing the SAG mill to process **more tonnes per hour** often results in a **coarser grind** to flotation, which lowers **recovery**. **The real objective is copper produced, not tonnes ground.** Experts will push back if software only optimises tph.

!!! tip "Say it like this"
    *"What is the trade-off between throughput and grind size here, and who decides the target?"*
    Often the answer involves both the **plant manager** (*superintendente de planta*) and **metallurgists** (*metalurgistas*).

<!-- page-sources:start (generated by scripts/sync_page_refs.py, do not edit) -->

---

## Sources for this page

- **B1** Wills, B.A. & Finch, J.A. (2016). *Wills' Mineral Processing Technology: An Introduction to the Practical Aspects of Ore Treatment and Mineral Recovery*, 8th ed. Butterworth-Heinemann (Elsevier). 📘
- **B2** Napier-Munn, T.J., Morrell, S., Morrison, R.D. & Kojovic, T. (1996). *Mineral Comminution Circuits: Their Operation and Optimisation*. JKMRC Monograph Series in Mining and Mineral Processing 2, Julius Kruttschnitt Mineral Research Centre, University of Queensland. 📘
- **B6** Gupta, A. & Yan, D.S. (2016). *Mineral Processing Design and Operations: An Introduction*, 2nd ed. Elsevier. 📘
- **R3** Cunningham, C.V.B. (1983). The Kuz-Ram model for prediction of fragmentation from blasting. *Proc. 1st Int. Symp. on Rock Fragmentation by Blasting*, Luleå, Sweden. 📘
- **R8** Kanchibotla, S.S., Valery, W. & Morrell, S. (1999). Modelling fines in blast fragmentation and its impact on crushing and grinding. In *Proc. Explo '99*, AusIMM, Kalgoorlie. ⚠️ The paper exists (AusIMM / OneMine), but the online listing shows a different byline. Check the author list before citing

All sources and reliability labels: [References](../references/mining-granulometry.md).

<!-- page-sources:end -->
