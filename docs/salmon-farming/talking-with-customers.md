# 8. Talking with Customers

*How to have a useful first conversation with a Chilean salmon farming team.*

## Who you will meet

| Role | Spanish | Cares about | Speaks in |
|---|---|---|---|
| **Production / area manager** | *gerente de producción, jefe de área* | Biomass, costs, FCR, mortality across many farms | t, US$/kg, KPIs |
| **Farm manager** | *jefe de centro* | Daily operation of one farm: feeding, mortality, staff, boats, weather | Cages, kg, shifts (*turnos*, often 7×7 or 14×14 on site) |
| **Feeding operator** | *operador de alimentación* | Feeding each cage well, from the barge or a remote centre | Cameras, kg per meal, appetite |
| **Veterinarian / fish health** | *médico veterinario, salud de peces* | Disease, lice, treatments, vaccines, welfare, reporting to Sernapesca | Mortality causes, lab results, HO counts |
| **Environment / compliance** | *medio ambiente, cumplimiento* | INFA, escapes, permits, regulator | Regulations, reports |
| **Planning / harvest** | *planificación, cosecha* | When and what size to harvest; sales | Size classes, weeks |
| **Divers and net service** | *buzos, servicio de redes* | Mortality removal, net inspection and repair | Daily tasks |
| **Technology / innovation** | *innovación, tecnología* | Pilots, vendors, data platforms | Use cases, ROI |

## Words that make you sound prepared

| Say | Instead of |
|---|---|
| *"centro de cultivo"* / *"centro"* | "farm" (in Spanish) |
| *"jaula"*, *"módulo"*, *"pontón"* | "tank", "platform" |
| *"siembra"* and *"cosecha"* | "start" and "end" |
| *"biomasa"*, *"peso promedio"* | "how much fish" |
| *"mortalidad"* (also used for the dead fish themselves) | "deaths" |
| *"FCR"*, *"factor de conversión"* | "feed efficiency" |
| *"Caligus"*, *"piojo"*, *"HO"* | "parasites" |
| *"SRS"*, *"Piscirickettsia"* | "disease" |
| *"FAN"*, *"bloom"* | "algae problem" |
| *"barrio"*, *"ACS"*, *"descanso"* | "zone", "break" |

## Good first questions

1. *"How do you estimate biomass today, and how close are you at harvest?"* (The harvest closing is the truth.)
2. *"How often do you sample weights by hand, and why not more often?"*
3. *"What makes you stop feeding a cage?"*
4. *"What were the main causes of mortality in your last cycles?"*
5. *"Where does your data live? Feeding system, mortality records, lice counts, sensors, lab?"* (Often in different systems, and Excel.)
6. *"How is connectivity at the farm?"* (Remote sites, satellite or radio links: real constraints for cameras and cloud software.)
7. *"Which decisions would change if you knew the biomass with ±2% instead of ±5%?"*
8. *"How do you handle algal bloom alerts today?"*

## What they will be sceptical about

- **"Our camera gives ±1% accuracy."** They have seen camera estimates drift. Ask and offer: *"How did you validate it against harvest data?"*
- **Solutions that need more handling** of fish: anything that adds stress is a cost.
- **Hardware at sea**: biofouling, storms, power, connectivity, maintenance by divers. Anything in the water must survive months.
- **Ignoring the regulator**: Sernapesca reporting is mandatory; software that helps compliance is valued.
- **Generic AI** without site knowledge: each farm, season and cycle is different.

## How to present data

- Show **biomass with an uncertainty band**, not a single number.
- Show growth against **temperature** (degree-days), not only against time.
- Separate **mortality by cause**.
- Use their units: kg, t, kg/m³, °C, % sat, HO/fish.

!!! tip "A respectful opening"
    *"I'm not a biologist or a farmer. I'd like to understand how you run a centre day to day and which decisions are hard, so the software helps with real problems."*
