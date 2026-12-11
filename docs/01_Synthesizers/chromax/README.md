# ChromaX (`v3.1.0`)

> **Flagship Synthesizer with 3D Keycaps & LED Jewels**  
> High-headroom polyphonic synthesizer featuring tactile 3D hardware keycaps, analog stereo voice spread, inter-stage tube ladder filtering, and studio multi-effects.

### 🎛️ Plugin Interface (`v3.1.0`)

![ChromaX Live Interface](../../assets/ChromaX_Screen.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 Analog Per-Voice Stereo Spread & VCO Thermal Drift
On a real hardware analog polysynth, every note you play in a chord goes to a separate physical voice card with slightly different analog components and stereo panning. ChromaX v2.9.0 gives each polyphonic voice its own stereo position and a tiny ±1.6-cent slow thermal pitch drift—turning flat mono chords into huge, breathing 3D hardware pads.

### 🔹 Inter-Stage Zero-DC Tube Ladder Saturation & Input-Envelope Damping
Instead of distorting your sound only at the input of the filter, a real 4-pole transistor ladder filter gently saturates between all 4 capacitor stages—rounding off harsh digital peaks while keeping deep sub-bass weight. Input-envelope damping automatically tames extreme resonance the moment you release a key so high-resonance acid patches never whistle when stopped.

### 🔹 Polyphonic Headroom Scaling
When you play a 6-note chord, 6 oscillators add together and can easily clip your master bus. ChromaX automatically balances per-voice gain so single-note leads and big 8-note chords sit at the same clean studio level.

---

## 🗂️ Version & Patch History

- **[`v3.1.0` (2026-12-16) — West-Coast Wavefold & Vector Synth Rebirth (64 Flagship Presets & 4x ADAA)](./v3.1.0_2026-12-16.md)**
  - **2× Oversampled ZDF/TPT ModularFilter & Vactrol LPG Bloom**: Nonlinear zero-delay-feedback filtering across all 6 modes with natural optocoupler transient bloom, per-voice analog thermal drift, and wired Warp/TZPM/FilterFM/Unison controls.
  - **4× Cubic-Oversampled ADAA 2-Stage West-Coast Wavefolder**: Adds `+14.7 dB` cleaner anti-aliasing alongside a true 3-voice `120°` quadrature cubic BBD Stereo Ensemble Chorus, Studio Tape Echo with BIBO ADAA feedback, and 4-channel Hadamard FDN Space Reverb.
  - **64 Handcrafted Flagship Presets & Rule-16/Rule-20 Safety**: Zero-leak preset reset, release-tail mono retrigger safety, and `21.6%` mean 8-voice CPU.

- **[`v3.0.0` (2026-11-21) — Astral Slate & Glacier Mist (P3) Redesign, Collapsible 8+8 Macros & Zero Label Collisions](./v3.0.0_2026-11-21.md)**
  - **Unified 2027 Astral Slate & Glacier Mist (P3) Chassis**: Deep midnight obsidian finish, 4x supersampled machined titanium dials, and zero by-value static GDI+ objects for 100% safe DAW plugin removal.
  - **All 5 Layout Collisions Eliminated**: Added a dedicated frequency axis strip beneath the Filter curve, docked Performer `MOD TARGET` inside the Performer header, and introduced a clean collapsible 8+8 macro bank (`+8 M9-16`).
  - **Click-to-Type, CrashVault & SEH HostShield**: Click any knob to type exact Hz/semitones/%, 1-click `[RECOVER]` session autosave, 12h rate-limited `[FEEDBACK]` shield, `audioMasterAutomate` DAW undo sync, and safe `SW_HIDE` host close.

- **[`v2.9.0` (2026-11-05) — Analog Poly Stereo Spread, VCO Thermal Drift, Tube Ladder Stages & Class-A Output](./v2.9.0_2026-11-05.md)**
  - **Analog Polyphonic Stereo Voice Panning & VCO Drift**: Every voice in a chord now occupies its own natural stereo pan position with subtle organic analog pitch drift.
  - **Inter-Stage Zero-DC Tube Ladder Saturation & Anti-Whistle Damping**: Upgraded Chroma 24 dB/oct transistor and diode ladder filters with per-stage tube saturation and input-envelope resonance damping.
  - **Class-A AnalogConsoleStage Output & Clipboard [FEEDBACK]**: Added discrete transformer output saturation with 5 Hz DC blocking, `NaN` self-healing, and 1-click Clipboard diagnostic reporting.
  - **Phase 2 Optimization (2026-11-15)**: 32-bit DIB backbuffer, `ChromaFastText`, clip culling, eased meters, and tail-aware idle bypass (`0.13%` idle, `0.02%` post-tail, `3.05 ms` live paint, `0.0/s` idle repaints).

- **[`v2.8.0` (2026-10-21) — Zero Background Noise on Clean Presets, Polyphonic Headroom Scaling & Dirty-Rect UI](./v2.8.0_2026-10-21.md)**
  - **Silent Noise Floor on Clean Patches**: Defaulted `kParamNoise1Level = 0.0f` on clean factory presets so pure keys and pads have zero background hiss.
  - **Polyphonic Headroom Scaling**: Smooth multi-voice gain compensation prevents chord clipping.
  - **60 FPS Dirty-Rect Invalidation & Shift Fine-Tune**: `0.002f` Shift-drag precision and Universal Auto-Updater Shield.

---

## 🛠️ Known Issues & Bug Reporting

- None currently open in v3.1.0.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
