---
hide:
  - navigation
  - toc
---

# Flotation Cell Simulator

A bank of flotation cells seen through one of them. The rotor disperses air into bubbles; particles that collide with a bubble and attach ride up into the froth; the froth overflows as concentrate. The tiles and charts come from the equations below, applied to every particle size of the feed.

<div id="sim-flot-cell"></div>

## The equations

**Bubble size** (teaching form: frother makes bubbles smaller, more air makes them larger):

\[
d_b = 0.8 + 1.6\, e^{-\text{frother}/10} + 0.3\, J_g \quad [\text{mm}]
\]

**Bubble surface area flux** and **rate constant** (Gorain et al., 1997):

\[
S_b = \frac{6\,J_g}{d_b} \qquad k = P \cdot S_b \cdot R_f
\]

**Probability of collection** for a particle of size d<sub>p</sub> and contact angle θ (d<sub>max</sub> = 120 + 6θ µm grows with hydrophobicity):

\[
P = \underbrace{A\left(\frac{d_p}{d_b}\right)^{1.2}}_{\text{collision}} \cdot \underbrace{\left(1 - e^{-(\theta/38^\circ)^3}\right)}_{\text{attachment}} \cdot \underbrace{e^{-(d_p/d_{max})^{3}}}_{1 - \text{detachment}}
\]

**Contact angle** grows with collector dose; for pyrite it is cut by high pH (lime):

\[
\theta_{cp} = 10^\circ + 65^\circ\left(1 - e^{-\text{dose}/10}\right) \qquad
\theta_{py} = \left[5^\circ + 55^\circ\left(1 - e^{-\text{dose}/10}\right)\right] \cdot \frac{1}{1 + e^{(pH - 9.8)/0.45}}
\]

**Froth recovery** falls with froth depth h<sub>f</sub> and particle size:

\[
R_f = \exp\!\left(-\frac{h_f}{\lambda}\left(1 + \left(\frac{d_p}{300}\right)^2\right)\right), \qquad \lambda \text{ grows with frother}
\]

**Bank of N = 6 cells** with total residence time τ, plus **entrainment** (Savassi et al., 1998):

\[
R_{true} = 1 - \left(1 + \frac{k\tau}{N}\right)^{-N} \qquad
R = 1 - (1 - R_{true})\,(1 - ENT \cdot R_w), \quad ENT = \frac{1}{\cosh(2.292\, d_p/45)}
\]

## Try this

1. **Turn the collector to 0.** Chalcopyrite barely floats: without collector its surface is not hydrophobic enough. Bring it back to 10 g/t and watch most of the recovery return. More than about 30 g/t adds little.
2. **Lower the pH to 8.** Pyrite floats almost as well as chalcopyrite and the concentrate grade falls. Raise it to 11: pyrite is depressed. This is why Chilean plants add lime.
3. **Remove the frother.** Bubbles become large, the bubble surface flux S<sub>b</sub> drops and recovery falls, even with the same air.
4. **Froth depth from 5 to 35 cm.** Grade rises (less water and gangue reach the overflow), recovery falls. That is the operator's everyday trade-off.
5. **Air rate.** Recovery rises with J<sub>g</sub>, but so does water recovery and entrainment. Watch the green gangue curve at small sizes.
6. **Recovery by size.** The chalcopyrite curve is an upside-down U: the finest particles (below ~10 µm) and very coarse ones (above ~500 µm) are lost even when fully liberated. Shorten the residence time or lower the air and watch the U narrow. In real ore, coarse particles are also rarely liberated, which moves the coarse losses to smaller sizes (see the [circuit simulator](circuit.md)).
7. **Residence time.** Halve it (as if throughput doubled) and see how much recovery is lost, mainly for slow particles.

## What is simplified

- One copper mineral (chalcopyrite), all particles liberated in the size curve. Composite particles are included in the tiles but not drawn.
- Collision, attachment, detachment and froth equations use **teaching forms** with realistic shapes; constants are not from a specific source.
- No pulp chemistry dynamics (oxidation, ions, clays), no froth stability model, no gas holdup.
- The animation is qualitative: particles are not to scale and minerals are over-represented.
