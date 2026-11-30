---
hide:
  - navigation
  - toc
---

# Process Animation

The whole concentrator in motion. **Hover over (or tap) any equipment** to see what it does.

<div id="sim-process"></div>

## Try this

1. **Close the crusher gap** (CSS from 165 to 120 mm). Watch the rocks on the belts get smaller, camera B's F80 fall, and the SAG load go down.
2. **Open the gap** to 230 mm, as if the crusher liners were badly worn. The F80 rises and the SAG load climbs to a warning.
3. **Move the feeder blend** to 100% centre. The centre feeder delivers finer ore because of segregation in the stockpile, so the F80 falls without touching the crusher. Then go to 0% centre (only edge feeders).
4. Watch the **stockpile level**: it is a buffer. The trucks and crusher stop and start, but the mill is fed continuously.

## What is simplified

- Each rock on the belts represents the **same tonnage**, so the 80th percentile of the rocks passing camera B approximates the mass-based F80.
- Crusher product follows a Rosin-Rammler distribution with P80 ≈ CSS. Real crusher product depends on ore, liner condition and feed.
- The SAG load shown here responds directly to feed size. For a real mass balance, use the [SAG mill simulator](sag-mill.md).
- Ball mill, cyclones and flotation are shown only to complete the picture.
