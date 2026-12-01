# 1. Key Concepts

*Reading time: about 15 minutes. The vocabulary of any salmon farming meeting.*

## Biomass and density

- **Biomass** (*biomasa*) = number of fish × mean weight. A cage with 50,000 fish of 4 kg holds **200 tonnes** of fish.
- **Stocking density** (*densidad de cultivo*) = biomass / net volume, in **kg/m³**. It is regulated in Chile: the usual reference is **17 kg/m³ for Atlantic salmon** and **12 kg/m³ for coho and trout** at the peak of the cycle, with lower limits in some areas depending on the sanitary performance of the neighbourhood.
- **Net volume** is not fixed: **current pushes the net** and can reduce its effective volume a lot, raising the real density.

\[
\text{Density} = \frac{N \cdot \bar{W}}{V_{net}} \qquad [\text{kg/m}^3]
\]

## Growth

Salmon are cold-blooded: **they grow faster in warmer water** (within their comfort range, roughly 8–16 °C). The industry's standard growth model is the **thermal growth coefficient (TGC)**:

\[
W_t^{1/3} = W_0^{1/3} + \frac{TGC}{1000}\sum_{days} T
\]

- W in grams, T in °C, summed over the days (**degree-days**, *grados-día*).
- Typical TGC for Atlantic salmon in the sea: about **2.5–3.5**. Higher TGC = better genetics, feed, health and welfare.
- Example: a 150 g smolt at an average 11.5 °C with TGC 2.8 reaches **5 kg in about 15 months**.

The cube root comes from geometry: weight grows with the **cube of length**, and length grows roughly linearly with degree-days.

Other common measures: **SGR** (*specific growth rate*, % body weight per day) and **daily growth** (g/day).

## Feed conversion ratio (FCR)

\[
FCR = \frac{\text{feed given (kg)}}{\text{biomass gained (kg)}}
\]

- **Biological FCR** counts the growth of the fish alive. Typical: **1.1–1.3** for Atlantic salmon.
- **Economic FCR** also counts the feed eaten by fish that later died or escaped, and wasted pellets. Typically **0.1–0.3 higher**.
- Feed is about **half of the production cost**, so 0.1 of FCR is a lot of money.

## Condition factor

How "fat" a fish is for its length:

\[
K = \frac{100 \cdot W}{L^3} \qquad (W \text{ in g},\ L \text{ in cm})
\]

- Healthy Atlantic salmon near harvest: K ≈ **1.1–1.4**.
- K falls when fish stop eating (disease, low oxygen, treatments, before harvest when they are starved for a few days).
- **Why it matters for cameras:** most camera systems measure **length** and convert it to weight with an assumed length-weight relation. If the real K changes and the system doesn't know, the weight estimate is wrong. See [Measuring fish](measuring-fish.md).

## Mortality

- **Mortality** (*mortalidad*) is counted daily: divers or **lift-up systems** remove dead fish from the bottom of the net. Causes are classified (disease, environmental, handling, predators...).
- Expressed as **% per month** or **cumulative % per cycle**. A cycle with 15–20% cumulative mortality is common in Chile; serious outbreaks or events can be much worse.
- Dead fish (*mortalidad*) are ground into **ensilage** (*ensilaje*) on the farm.

## Size distribution

The fish in a cage are not all the same size. The **coefficient of variation** (CV = standard deviation / mean) of weight is often **15–30%**. Bigger spread means:

- some fish are below harvest size when the average is ready,
- dominance: bigger fish eat first,
- a sample has more random error.

Farms sometimes **grade** (*selección / clasificación*) fish by size into different cages.

## Welfare and behaviour

Salmon welfare is now a commercial and regulatory topic, not just an ethical one. Key welfare indicators: **oxygen**, **temperature**, **density**, **handling** (treatments, crowding), **skin and fin damage**, **lice**, **mortality**. Fish behaviour (swimming depth, speed, schooling, appetite) is a valuable signal, and a target for camera analytics.

## Who regulates

| Institution | Role |
|---|---|
| **Sernapesca** (Servicio Nacional de Pesca y Acuicultura) | Health surveillance, sanitary programmes (SRS, Caligus, ISA), mortality and antibiotic reporting, enforcement |
| **Subpesca** (Subsecretaría de Pesca y Acuicultura) | Regulations: concessions, density limits, neighbourhoods (ACS), environmental rules |
| **SMA** (Superintendencia del Medio Ambiente) | Environmental compliance |
| **Armada / DIRECTEMAR** | Maritime authority: moorings, navigation, escapes reporting |

A **concession** (*concesión*) is the legal right to farm in a given sea area. Concessions are grouped into **neighbourhoods** (*agrupaciones de concesiones de salmónidos*, ACS or *barrios*) that stock and rest (**fallow**, *descanso sanitario*) in coordination to break disease cycles.

!!! tip "In one sentence for a meeting"
    *"Biomass is number times weight, both uncertain; growth depends on temperature and health; and feed, about half of the cost, is turned into fish at an FCR of about 1.2–1.4."*
