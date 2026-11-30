# Interactive Lab

Moving diagrams and simulations you can change with sliders. Each one is built on the equations from the theory pages, so you can **see** what the text explains.

| Simulation | What you learn | Equations behind it |
|---|---|---|
| [Process animation](process.md) | The whole flow from pit to flotation; how crusher gap and feeder blend change what reaches the SAG mill | Rosin-Rammler product sampling, segregation on the stockpile |
| [Size curve explorer](psd-explorer.md) | How to read a PSD curve, P80, fines; why mass and count are so different | Rosin-Rammler, Swebrec, mass ∝ size³ |
| [Belt camera simulator](belt-camera.md) | Why the camera's view of the surface differs from the truth, and how the corrections and calibration work | Surface segregation model, detection limit, Rosin-Rammler extrapolation, sampling noise |
| [SAG mill simulator](sag-mill.md) | How feed size and hardness change throughput; overload; why a size measurement helps control | Bond's law, mass balance, power curve, PI control with feed-forward |

!!! warning "Teaching models, not plant models"
    These simulations are **deliberately simplified** to show cause and effect. The directions and orders of magnitude are realistic; the exact numbers are not those of any real plant. Each page lists its assumptions. Real plants use calibrated models (e.g. JKSimMet, MolyCop Tools, or vendor simulators) built from site data.

!!! tip "How to use them"
    1. Read the theory page first.
    2. Do the **"Try this"** experiments under each simulation.
    3. Try to **predict** what will happen before you move a slider. That is how you build intuition.
