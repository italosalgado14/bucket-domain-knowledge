---
hide:
  - navigation
  - toc
---

# Harvest Timing

Maturity indices change every day. Choose when to start picking a block and how many days it takes, and see what you lose by picking too early or too late. Switch between **cherries** (rain risk, firmness for a long trip to China) and **pears** (storage time).

<div id="sim-fruit-harvest"></div>

## The equations

Day 0 is the **reference maturity date** of the block. All curves are teaching forms with typical directions and orders of magnitude.

**Cherry** (non-climacteric, picked at eating maturity):

\[
\text{colour} = 5 + 0.22\,t \ (\text{CTIFL } 1\text{–}7), \quad \text{°Brix} = 18 + 0.3\,t, \quad \text{firmness} \approx 320 - 6t \ (\text{g/mm, faster softening after day 4})
\]

Diameter grows about 1% per day until day +6. Fruit is downgraded if pale (colour below about 4.5) or soft (below about 220 g/mm, too soft for a 30+ day trip). Each day from day −10, rain can **crack** part of the remaining fruit:

\[
\text{surviving} = \prod_{days} \Big(1 - p_{rain}\,(0.15 + 0.02\max(0, t))\Big)
\]

Earlier arrival pays a little more (price falls about 1.2% per day of delay), as in the run-up to Chinese New Year.

**Pear** (climacteric, picked mature but unripe):

\[
\text{firmness} = 15 - 0.1\,t \ (\text{lb}), \quad \text{starch} = 2.5 + 0.11\,t \ (1\text{–}6), \quad \text{°Brix} = 12.5 + 0.06\,t
\]

Early fruit loses value from poor eating quality and storage disorders (worse with longer storage); late fruit loses storage life (much worse with longer storage).

**Value** = average over the picking days of quality × price × size factor (weight ∝ diameter³).

## Try this

1. **Cherries, start at day 0 with 6 picking days.** Then find the best start: around day +4 with little rain. Waiting gains size, colour and sugar.
2. **Start at day −10.** Pale, small fruit: over 40% lost or downgraded. **Start at day +12**: soft fruit that won't survive the trip, plus cracking: almost half lost.
3. **Rain.** Raise the daily chance of rain to 20%: the best start moves earlier and the value falls a lot. This is why rain covers (*techos*) are spreading in southern Chile.
4. **Slow picking.** Set 15 days to pick the block: the best start moves earlier (around day −2), because the last trees would otherwise be overripe. More pickers or more passes recover value.
5. **Pears, 4 months of storage, 12 picking days.** The best start is several days **before** the reference date. Now set storage to 0 months (sell soon after harvest): the best start moves to after the reference date.
6. **Pears, 8 months of storage.** Picking late becomes very expensive. Long-storage fruit must be picked firm.

## What is simplified

- One variety per species, one block, uniform maturity across the trees (real blocks ripen unevenly, hence several passes).
- Rain is a daily probability, not a real forecast; covers and cracking-resistant varieties are not modelled.
- Prices, quality penalties and storage losses are illustrative.
- No labour constraints between blocks: in reality, crews and packing capacity are shared across many blocks.
