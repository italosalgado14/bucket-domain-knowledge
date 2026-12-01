---
hide:
  - navigation
  - toc
---

# Crop Load and Fruit Size

One tree in a block of cherries (1,000 trees/ha) or pears (1,000 trees/ha). Change how many fruits the tree carries and how much leaf area it has, and see fruit size, size classes, yield and value.

<div id="sim-fruit-cropload"></div>

## The equations

**Leaf area per fruit** and **mean fruit weight** (teaching form of the leaf-to-fruit relation):

\[
A = \frac{\text{leaf area}}{\text{fruits}}, \qquad W = W_{pot}\,\frac{A}{A + A_{50}}
\]

Cherry: W<sub>pot</sub> = 13 g, A<sub>50</sub> = 50 cm². Pear: W<sub>pot</sub> = 320 g, A<sub>50</sub> = 300 cm².

**Diameter** from weight (weight grows with the cube of size):

\[
d = k\,W^{1/3} \qquad (\text{cherry } k = 13.0,\ \text{pear } k = 11.5;\ d \text{ in mm, } W \text{ in g})
\]

**Size distribution**: diameters on a tree are normal around d (sd 1.8 mm cherries, 4.5 mm pears); each class gets its share of the crop **by weight**.

**Packout** falls on over-cropped trees (softer, less sweet fruit):

\[
\text{packout} = \text{packout}_{0} \cdot \min\!\left(1,\ \sqrt{A / (3A_{50})}\right)
\]

**Value** = yield × Σ(weight share × price of the class), minus a picking cost per kg that grows for small fruit (more fruit to pick per kg). Prices are **illustrative**.

## Try this

1. **Find the best crop load.** With 18 m² of leaf, the cherry value peaks around 1,200 fruits per tree (about 28 mm, mostly J and XJ). Fewer fruits: big cherries, but too few kilograms. More fruits: kilograms rise but sizes drop to XL and L and the packout falls.
2. **Watch the size classes** as you add fruit: the bars move left. Each step down in calibre costs money per kilogram.
3. **More leaf area** (a vigorous, well-lit tree, 25 m²): the best crop load moves up to about 1,650 fruits. The right crop load depends on the tree, which is why counting flowers and fruit per block is useful.
4. **Pears.** Switch species: the optimum is around 230–260 fruits per tree. Pears are sold by size too, but the price steps between classes are smaller than for cherries.
5. **Packout.** Lower it to 60% (a rainy season): value falls everywhere, and the optimum shifts slightly.

## What is simplified

- One tree represents the block; real trees vary a lot.
- No effect of light distribution, water stress, or fruit position on size.
- Prices are fixed and illustrative; real prices change through the season and by market.
- Crop load also affects next year's flowering (alternate bearing, especially pears); not modelled.
