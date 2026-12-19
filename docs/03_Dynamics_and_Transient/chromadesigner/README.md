# ChromaDesigner (`v3.1.0`)

> **Dual-Band Transient & Sustain Shaper / Acoustic De-Roomer**  
> Surgical 500-series component sculptor that separates punchy attacks from room reverb and tonal sustain — adding drum snap, vocal de-rooming, warm stereo sustain bloom, sidechain targeting, and a transparent soft-clip peak ceiling.

### Plugin Interface (`v3.1.0`)

![ChromaDesigner Live Interface](../../assets/ChromaDesigner_Screen.png)

![ChromaDesigner v3.1.0 Release Card](../../assets/ChromaDesigner_Screen.png)

---

## Tech-to-Music Translator (How It Actually Works in Plain English)

### Transient vs. Sustain Sculpting
Transients are the initial snap and pick/stick attack of a sound, while sustain is the body and room reverb tail that follows. Shaping them independently lets you pull boxy room echoes out of vocals or add punchy crack to drums without fighting a compressor threshold.

---

## Version & Patch History

- **[`v3.1.0` (2026-12-19) — Dual-Band Component Sculptor, Acoustic De-Roomer, Soft-Clip Ceiling & 30 Studio Presets](./v3.1.0_2026-12-19.md)**
  - **Surgical De-Rooming & Transient Clarity**: Independently tighten noisy room tails or boost crisp stick/pick attack regardless of input level — with rock-solid unity bypass and clean low end.
  - **Warm Stereo Sustain Bloom & Soft-Clip Peak Ceiling**: Add rich harmonic body and lush stereo depth to sustained tails while keeping hot peaks transparently tamed with zero DC drift.
  - **Sidechain Focus, Solo Audition, External Aux 3/4 & A/B/C/D Banks**: Filter and audition the sidechain, key from another track, switch stereo-link or dual-mono, compare 4 slots instantly, and explore 30 studio presets.

- **[`v3.0.0` (2026-11-21) — Astral Slate & Glacier Mist (P3) 500-Series Rack, 24-Preset Browser & Live D.E.T. Envelope](./v3.0.0_2026-11-21.md)**
  - **Live D.E.T. Envelope Diagram & Dual CV Meters**: Replaced the redundant `POWER` button with a live Differential Envelope response curve and Attack/Sustain CV meters, plus a full 24-preset header browser.
  - **Crisp 4x SSAA Machined Dials & Zero Tick Collisions**: Fixed radial ticks piercing titles, sanitized `+0.0 dB` readouts, and ensured zero static GDI+ teardown hazards.
  - **Click-to-Type, CrashVault & SEH HostShield**: Direct keyboard numeric entry, `[RECOVER]` session vault, `[FEEDBACK]` shield, `audioMasterAutomate` DAW sync, and safe `SW_HIDE` close.

- **[`v2.9.0` (2026-11-05) — ChromaAnalogSuite Stability Integration & 1-Click Clipboard [FEEDBACK]](./v2.9.0_2026-11-05.md)**
  - **2x Oversampled ADAA Analog Console Stage**: Eliminates foldback aliasing when cascading Slot A and Slot B harmonic drive stages.
  - **Upgraded 1-Click Clipboard [FEEDBACK] Shield**: Instant `Ctrl+V` diagnostic report copy and pre-filled GitHub Issue.
  - **Phase 2 Optimization & Monitor Scaling (2026-11-15)**: 32-bit DIB cache, `ChromaFastText`, dirty-rect clipping, idle audio bypass (`0.03%` idle, `0.29 ms` live paint, `0.0/s` idle repaints), monitor-aware `ChromaDpiScale` scaling across laptops to 4K displays, and the sleek dark GDI+ Update Panel.

- **[`v2.8.0` (2026-10-21) — Dual 500-Series D.E.T. Rack UI, Active Knob Dirty-Rects & Auto-Updater Shield](./v2.8.0_2026-10-21.md)**
  - **Dual 500-Series Hardware Rack**: Cascade two independent analog coloration stages with fine drive and mix control.

---

## Known Issues & Bug Reporting

- None currently open in v3.1.0.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
