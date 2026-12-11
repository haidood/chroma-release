# ChromaScramble (`v3.1.0`)

> **10-Module MSEG Rhythmic Glitch & Multi-FX Sequencer**  
> Zero-latency 10-module rhythm and glitch workstation with 96 rhythmic presets across 8 categories, an in-canvas 2-pane SCRAMBLE VAULT, and beat-locked curve editing across time, pitch, tape, filter, drive, space, and panning.

### 🎛️ Plugin Interface (`v3.1.0`)

![ChromaScramble Live Interface](../../assets/ChromaScramble_Screen.png)

![ChromaScramble v3.1.0 Release Card](../../assets/ChromaScramble_Screen.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 MSEG (Multi-Segment Envelope Generator)
Instead of a simple repeating LFO wave (like a sine or triangle), an MSEG lets you draw your own custom rhythmic curve across a 16-step bar—so your filter, volume, or pitch can bounce, stutter, and ramp in exact lockstep with your drum beat.

---

## 🗂️ Version & Patch History

- **[`v3.1.0` (2026-12-10) — 96 Rhythmic Presets, 8 New Curve Shapes & Non-Modal SCRAMBLE VAULT](./v3.1.0_2026-12-10.md)**
  - **96 Musical Rhythm Presets (8 Categories)**: Expanded from 12 to 96 curated presets spanning Stutters & Gates, Tape & Vinyl, Half-Time & Swing, Filter Grooves, Pitch & Formant, Glitch & Lo-Fi, Space & Delay Throws, and Full Mix Chains (keeping presets #01–#20 intact).
  - **8 New Rhythmic Curve Shapes**: Added Half-Speed, Triplets 1/8T, Vinyl Spinback, Syncopated Chop, Swell Rise, Offbeat Pump, Accelerating Bounce, and Staircase Step shapes.
  - **Non-Modal 2-Pane SCRAMBLE VAULT**: Replaced the tiny dropdown with a responsive category-and-preset Vault (`Esc` / `Up` / `Down` supported, DAW Spacebar stays free).

- **[`v3.0.0` (2026-11-21) — Astral Slate & Glacier Mist (P3) Overhaul, Beat-Aligned Waveform Backdrop & 12-Preset Bank](./v3.0.0_2026-11-21.md)**
  - **Beat-Aligned Live Waveform MSEG Canvas**: Displays a translucent live audio silhouette locked to `1/4`, `1/2`, `3/4`, and `1 BAR` behind every editable curve, plus an expanded 12-preset browser.
  - **Spacious 10-Module Strip & Unified 4x SSAA Dials**: Non-colliding Glacier LEDs across all 10 tabs (`TIME` through `SCRAM`), single-line transport, and zero static GDI+ teardown hazards.
  - **Full Curve CrashVault, Click-to-Type & SEH HostShield**: `[RECOVER]` saves both all 65 parameters and all MSEG curves; direct keyboard numeric entry, `[FEEDBACK]` shield, and safe `SW_HIDE` close.

- **[`v2.9.0` (2026-11-10) — Low-Color Hardware Theme, 3D Protruding Titanium Knobs, Bold Typography & [FEEDBACK] Shield](./v2.9.0_2026-11-10.md)**
  - **Low-Color Slate / Ice-Cyan / Warm Amber Hardware Palette**: Replaced bright rainbow lane colors with a cohesive studio-grade titanium slate, glacier blue, and warm amber aesthetic.
  - **3D Protruding Titanium Rotary Knobs**: Upgraded all module rotary controls with multi-layer drop shadows, machined collars, and a clean single-row layout with zero overlapping labels.
  - **High-Contrast Bold Typography**: Larger, bolder `Segoe UI Bold` lane headers, step badges, and parameter readouts.
  - **2x Oversampled ADAA Analog Stage & 1-Click Clipboard [FEEDBACK]**: Smooth anti-aliased console output stage and instant `Ctrl+V` diagnostic report copy.
  - **Phase 2 Optimization (2026-11-15)**: 32-bit DIB curve cache, `ChromaFastText`, `GetUpdateRgn` culling, and tail-aware idle bypass (`0.02%` idle, `2.8 ms` full repaint, `0.0/s` idle repaints).

- **[`v2.8.0` (2026-10-21) — 10-Module Zero-Latency MSEG Engine & Targeted Dirty-Rects](./v2.8.0_2026-10-21.md)**
  - **10 Tempo-Synced Articulation Modules**: Transform static loops into evolving rhythmic hooks.

---

## 🛠️ Known Issues & Bug Reporting

- None currently open in v3.1.0.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
