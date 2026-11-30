# 10. Check Yourself

Try answering before opening each answer. If you can answer most of these, you are ready for a first technical meeting.

## Basics

??? question "1. In one sentence, what does flotation do?"
    It separates valuable sulphide minerals from waste by making them hydrophobic so they attach to air bubbles and rise into a froth that overflows as concentrate; the rest leaves as tailings.

??? question "2. What do collector and frother each do?"
    The **collector** adsorbs on the copper mineral surfaces and makes them hydrophobic. The **frother** keeps bubbles small and makes a stable froth.

??? question "3. Why does a chalcopyrite concentrate rarely exceed about 32% Cu?"
    Pure chalcopyrite (CuFeS₂) is only **34.6% Cu**. Some pyrite, gangue and composite particles always come along, so 28–32% is near the practical limit.

??? question "4. Why is lime added?"
    To raise the **pH**, which **depresses pyrite** (keeps it from floating) while chalcopyrite still floats. It is the cheapest and most common pyrite depressant in Chilean copper plants.

## Numbers

??? question "5. Feed 0.6% Cu, concentrate 30% Cu, tailings 0.07% Cu. What are the mass pull and recovery?"
    C/F = (0.6 − 0.07)/(30 − 0.07) = 0.53/29.93 = **1.77%**.
    R = 30 × 0.53 / (0.6 × 29.93) = 15.9/17.96 = **88.5%**.

??? question "6. A plant treats 90,000 t/d at 0.7% Cu. What is one point of recovery worth per year at US$9,000/t?"
    90,000 × 0.007 = 630 t Cu/d. 1% of that = 6.3 t/d × 365 = 2,300 t/yr × 9,000 ≈ **US$20.7 M per year**.

??? question "7. Why does a small error in the tailings assay matter so much?"
    The tailings grade t is a small number that enters the two-product formula as (f − t). A 10% relative error on t = 0.08% moves the calculated recovery by more than a percentage point. That is the same size as many claimed improvements.

## Process understanding

??? question "8. Rougher vs cleaner: what is each one's goal?"
    **Rougher: recovery.** Catch as much copper as possible, even at low grade. **Cleaners: grade.** Reject gangue and pyrite from the rougher concentrate.

??? question "9. Why regrind only the rougher concentrate and not the whole feed?"
    Regrinding frees copper locked in composites, but grinding is very energy-intensive. The rougher concentrate is only about 10% of the tonnage, so regrinding it is affordable. Grinding the whole feed that fine would not be.

??? question "10. Throughput rises by 20%. What happens to flotation?"
    **Residence time falls** by about 17% in every bank, so recovery drops, especially for slow-floating particles. Upstream, the grind often gets coarser too, which makes it worse.

??? question "11. Why does a deeper froth raise grade but lower recovery?"
    More froth means more **drainage**: water flowing down washes entrained gangue and weakly attached particles back to the pulp. Grade rises, but some copper also drops back.

??? question "12. What are the two ways particles reach the concentrate?"
    **True flotation** (selective attachment to bubbles) and **entrainment** (carried with the water, not selective, mainly fine particles).

??? question "13. Why does flotation lose both very fine and very coarse particles?"
    **Fines** rarely collide with bubbles (they follow the water). **Coarse** particles detach in turbulence, drain from the froth, and are often not liberated.

??? question "14. What is special about raw seawater flotation?"
    Ions buffer the pH, so lime consumption is much higher. Above pH ~10, magnesium precipitates depress molybdenite. Plants work at lower pH and need other ways to control pyrite. Salts also help form small bubbles.

## Measurement and data

??? question "15. The on-stream analyser measures 8 streams in sequence, each for about 90 seconds. What does this mean for your data?"
    Each stream is updated only about every **12 minutes** and holds its last value in between. Treat it as sampled data, align with delays, and filter stale values.

??? question "16. A model learns that more air reduces concentrate grade. Is that causal?"
    Maybe partly (more air can mean more entrainment), but it may also be **confounding**: operators or the expert system increase air *when* recovery falls, which often happens with low-grade or difficult ore. You need process knowledge or designed experiments.

??? question "17. Why should grade and recovery always be shown together?"
    Because they trade off. Recovery can always be raised by sacrificing grade. Only a shift of the whole **grade-recovery curve** is a real improvement.

??? question "18. What is the best first question about value for a flotation project?"
    Something like: *"Where is the copper lost today, and what would you do differently if you knew it in real time?"*
