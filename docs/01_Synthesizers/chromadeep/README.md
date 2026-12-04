# ChromaDeep (`v4.0.0`)

> **3D Fractal Geometry Lattice & 4-Engine Hybrid Synth**  
> Generative 3D fractal geometry lattice & mathematical formula cycler synthesizer built atop a 4-engine hybrid core (HD Wavetable, 1024-Partial Additive, 2-Op FM, Physical Resonator) with dual ZDF filters, studio reverb, and modular delay.

### 🎛️ Plugin Interface (`v4.0.0`)

![ChromaDeep Live Interface](../../assets/ChromaDeep_Screen.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 3D Fractal Geometry Lattice & Defined Spine
Every preset starts musical and pre-sculpted along the luminous central spine line. Turn GROWTH up (or grab any of the 12 pitch-class branch tips C..B directly in 3D) to grow recursive fractal branches across an interactive 3D mathematical manifold—each branch mutating wavetable morph, additive partials, FM index/ratio, physical resonator feedback, filter sweeps, and stereo orbit in real time.

### 🔹 8-Formula Mathematical Cycler & [PLANT SEED]
Cycle between 8 iconic mathematical surfaces—Lorenz Attractor, Fibonacci Spiral, Julia Fractal, Lissajous Torus, Clifford Chaos, Rossler Spiral, Hyperbolic Saddle, and Klein Manifold—to re-map how harmonics branch out. Find a branch timbre you love? Click [PLANT SEED] to bake its 8-gene DNA permanently into the synth spine and grow a brand-new generation from it.

### 🔹 Zero-Delay Feedback (ZDF) 4-Pole Ladder with Inter-Stage Tube Warmth
Standard digital filters have a 1-sample delay in their resonance loop that makes high resonance sound pinched and plastic. Zero-Delay Feedback solves the analog circuit instantaneously with per-stage tube saturation and automatic resonance damping when notes stop.

---

## 🗂️ Version & Patch History

- **[`v4.0.0` (2026-12-03) — 3D Fractal Geometry Lattice, 8-Formula Mathematical Cycler & Per-Note 12-Branch DNA Morphogenesis](./v4.0.0_2026-12-03.md)**
  - **New `LATTICE` Hero Stage (8-Tab Architecture)**: Opens directly into an interactive 3D wireframe mathematical landscape with a luminous defined central spine and 12 recursive fractal geometry branches (`C..B`), while keeping all 7 deep-edit engine tabs (`SYNTH`, `OSC EDIT`, `MSEG`, `MOD MATRIX`, `REVERB`, `DELAY`, `MASTER FX`) 1 click away.
  - **8 Famous Mathematical Attractors & Surfaces**: Cycle instantaneously across *Lorenz Attractor*, *Fibonacci Spiral*, *Julia Fractal*, *Lissajous Torus*, *Clifford Chaos*, *Rossler Spiral*, *Hyperbolic Saddle*, and *Klein Manifold* (`< [Formula v] >`), each reshaping both the 3D topology and per-voice harmonic DNA.
  - **Pre-Canned Until You Grow It**: Every factory preset loads with a curated formula and musical starting timbre—sweep `GROWTH`, `MUTATION`, `ATONALITY`, and `LANDSCAPE` or switch between `PER-NOTE DNA` (unique harmonic genome per pitch class) and `UNIFIED SPINE`.
  - **1-Click `[PLANT SEED]`, `[MUTATE DNA]` & `[RESET SPINE]`**: Lock any branch's evolved sound permanently into the underlying 4-engine synth core with `[PLANT SEED]`, or jump back to the pure spine line anytime.
  - **100% Backwards-Compatible & Steinberg VST 3.8.1 Certified**: Appends 7 DAW-automatable parameters (`95..101`, `102` total) with full `CHROMADEEP_V1` legacy session recall, lock-free real-time audio DSP, `-121.8 dBFS` idle silence floor, and **47/47** official Steinberg validator pass.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Drag Any Branch Tip (C..B)` | **Sculpt Branch DNA Reach** | Pull any of the 12 recursive fractal branch tips outward or inward along the 3D manifold to tailor that pitch class's timbral intensity. |
  | `Drag 3D Stage (or Shift+Drag)` | **Orbit Camera / Sweep Landscape** | Drag the 3D wireframe terrain to orbit the camera; hold Shift+Drag to sweep the mathematical LANDSCAPE phase live. |
  | `Scroll Wheel on 3D Stage` | **Smooth Fractal Growth** | Grow or retract all 12 branches symmetrically off the defined spine line without leaving the viewport. |
  | `[ PLANT SEED ] / [ MUTATE DNA ]` | **Generational Sound Evolution** | Bake the selected branch's 8-gene DNA into the 4-engine synth spine and sprout a new fractal generation, or mutate a fresh seed instantly. |


- **[`v3.0.0` (2026-11-21) — Astral Slate & Glacier Mist (P3) Redesign, Collapsible 4+4 Macros & Real SEH HostShield](./v3.0.0_2026-11-21.md)**
  - **Clean 2-Tier Astral Slate Console**: Retired legacy neon bars and stale 2026 header text in favor of calm midnight obsidian cards, 4x SSAA machined titanium dials, and clean `VOICING` / `GLIDE` readouts.
  - **Collapsible 4+4 Macro Bank (`+4 5-8`)**: Eliminated macro clipping right above the piano keyboard while keeping all 8 performance macros 1 click away.
  - **Real SEH HostShield, Click-to-Type & CrashVault**: Added SEH `__try/__except` + stack overflow recovery, direct keyboard numeric entry, CrashVault `[RECOVER]`, `[FEEDBACK]` shield, and safe `SW_HIDE` host close.

- **[`v2.9.0` (2026-11-05) — ZDF Tube Ladder Saturation, Analog Stereo Voice Spread & Class-A Transformer Output](./v2.9.0_2026-11-05.md)**
  - **Inter-Stage Tube ZDF 4-Pole Ladder & Anti-Whistle Damping**: Added per-stage tube saturation and input-envelope resonance damping to both stereo ZDF filters.
  - **Phase 2 AdditiveEngine & DIB Optimization (2026-11-15)**: Cached `AdditiveEngine` partial amplitude table with trigonometric rotation recurrence (`max_sample_diff == 0` bit-exact), paired with 32-bit DIB deck/wave caches, `ChromaFastText`, `GetUpdateRgn` culling (`0.86 ms` live paint, `0.0/s` idle), and tail-aware idle DSP bypass (`0.02%` idle CPU).
  - **Analog Per-Voice Stereo Spread & VCO Drift**: Single-voice unison patches now spread naturally across the stereo field in polyphonic mode while keeping Mono mode 100% centered.
  - **Class-A AnalogConsoleStage & Jury-Clamped Delay EQ**: Self-healing transformer output stage and rock-solid feedback EQ stability.

- **[`v2.8.0` (2026-10-21) — 7-Zone Mixing Backdrop, Highpass/Lowpass Vertical Q Drag & Auto-Updater Shield](./v2.8.0_2026-10-21.md)**
  - **7 Acoustic Mixing Zones**: Full parametric EQ with vertical `Q` resonance dragging on Highpass and Lowpass filters.
  - **Zero-Allocation 60 FPS Paint Loop**: Eliminated GDI heap allocations for zero DAW lag.

---

## 🛠️ Known Issues & Bug Reporting

- None currently open in v4.0.0.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
