# ChromaFhaser (`v3.2.0`)

> **40-Stage Phaser, BBD Chorus, Tri-Ensemble & Formant Processor (160 Presets)**  
> Analog-modeled phaser, thru-zero flanger, 2-voice BBD chorus, and 3-voice ensemble with A-E-I-O-U vowel Formant Morphing, Prism 3D stereo sheen, Sub Safe mono low-end protection, Auto Gain matching, 24-band EQ, and a 160-preset 10-category FHASER VAULT.

### 🎛️ Plugin Interface (`v3.2.0`)

![ChromaFhaser Live Interface](../../assets/ChromaFhaser_Screen.png)

![ChromaFhaser v3.2.0 Release Card](../../assets/ChromaFhaser_Screen.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 All-Pass Phase Cancellation Stages
A phaser doesn't delay the whole sound like a flanger; instead, it pushes specific frequencies out of phase using 'all-pass filters'. When mixed back with your dry signal, those frequencies cancel out into deep, sweeping notches. More stages = more notches sweeping across your spectrum at once.

---

## 🗂️ Version & Patch History

- **[`v3.2.0` (2026-12-24) — Formant Vowel Morph, Prism 3D Sheen, Sub Safe, Auto Gain & 160-Preset FHASER VAULT](./v3.2.0_2026-12-24.md)**
  - **160 Producer Presets Across 10 Categories (108 -> 160)**: Added 52 new mix-ready presets across Vocal & Formant and Mix & Bass Glue banks inside the 10-category non-modal FHASER VAULT.
  - **A-E-I-O-U Formant Morph & Prism 3D Stereo Sheen**: Turn sweeps into expressive talking synth and vocal textures with live vowel morphing, and expand stereo top-end width without comb harshness.
  - **[SUB SAFE] Low-End Clarity & [MATCH] Auto Gain**: Keeps kick and bass frequencies under 140 Hz tightly centered while loudness-matching processed output levels automatically.

- **[`v3.1.0` (2026-12-19) — BBD Stereo Chorus & Tri-Ensemble Engines + 108-Preset FHASER VAULT](./v3.1.0_2026-12-19.md)**
  - **2-Voice BBD Stereo Chorus & 3-Voice Tri-Ensemble Modes**: Extended `ChromaFhaserEngine` to a 16K delay buffer with lush quadrature BBD chorus (`CHORUS`) and 3-phase lush ensemble (`ENSMB`) plus pure-chorus static allpass bypass.
  - **108 Producer Presets (56 -> 108) & Non-Modal 2-Pane FHASER VAULT**: Reorganized into 8 categories (`Chorus & Ensemble`, `Analog Phasers`, `Thru-Zero Flangers`, `Vocals & Air`, `Synths & Pads`, `Guitars & Keys`, `Drums & Bass`, `Ambient & FX`) while keeping all 56 legacy DAW presets safe.

- **[`v3.0.0` (2026-11-21) — Astral Slate & Glacier Mist (P3) Overhaul, Phase/Mod Orbit Radar & 24 Static GDI+ Fixes](./v3.0.0_2026-11-21.md)**
  - **Live Phase & Mod Orbit Radar + Clean Flanking Trims**: Added a real-time Phase & Modulation Orbit display beside the Hero Dry/Wet dial, docked IN/OUT trims cleanly, removed duplicate version badge, and fixed EQ LFO clipping.
  - **Eliminated All 24 Static GDI+ Hazards + 64-Bit EQ**: Zero `DLL_PROCESS_DETACH` teardown risk while preserving 54,432/54,432 double-precision 24-band EQ stability across `44.1–192 kHz`.
  - **Click-to-Type, CrashVault & SEH HostShield**: Direct `effEditKeyDown` numeric entry, `[RECOVER]` autosave, `[FEEDBACK]` shield, `audioMasterAutomate` sync, and safe `SW_HIDE` close.

- **[`v2.9.2` (2026-11-17) — Double-Precision 24-Band EQ Biquads Across 44.1–192 kHz](./v2.9.2_2026-11-17.md)**
  - **Plain-English DSP Summary**: Very low boosted shelves and low cuts now land exactly where you set them at 88.2 to 192 kHz sessions; at 44.1 and 48 kHz the sound is unchanged.
  - **Double-Precision EQ `Biquad`**: Moved coefficients, filter state, design math, and magnitude display to `double` with `1e-8` unit-circle sanitization (`54,432/54,432` designs `Ok`, `0` nudged, `0` rejected).
  - **Verified 50-Preset Null & Header Version**: All 50 factory presets null to `-84 dBFS` (`48 kHz`) and `-90 dBFS` (`96 kHz`), and the in-plugin header now renders `v2.9.2`.

- **[`v2.9.1` (2026-11-17) — LifeGuard Startup Update Check, Module-Pinned Diagnostics & 3-State Biquad Guard](./v2.9.1_2026-11-17.md)**
  - **`LifeGuard`-Protected Startup Update Check**: Secures `CheckForUpdateAsync()` on editor open with mutex-guarded lifetime checks so closing or removing the plugin mid-request never touches freed memory.
  - **3-State `BiquadSanitizeStatus` & Module-Pinned Feedback Shield**: Upgraded biquad coefficient sanitization and pinned background diagnostic threads against `FreeLibrary` unload races.

- **[`v2.9.0` (2026-11-05) — High-Shelf (H-SH) Biquad Fix, Jury Pole Clamping & Clipboard [FEEDBACK]](./v2.9.0_2026-11-05.md)**
  - **Fixed High-Shelf (`H-SH`) Biquad `b2` Sign Bug**: Corrected the high-shelf numerator coefficient in `Biquad::Setup` so shelf boosts/cuts maintain accurate low-end unity gain.
  - **Jury Stability Triangle Clamping**: Protected all 24 parametric EQ bands against extreme `Q` / shelf transitions.
  - **Upgraded 1-Click Clipboard [FEEDBACK]**: Instant `Ctrl+V` diagnostic report copy.
  - **Phase 2 Optimization (2026-11-15)**: Fixed linear-RMS timer trap, added 32-bit DIB backbuffer, `ChromaFastText`, clip culling, and idle audio bypass (`0.16%` idle, `0.02%` post-tail, `4.81 ms` live paint, `0.0/s` idle repaints).

- **[`v2.8.0` (2026-10-21) — 7-Zone Mixing Backdrop, DrawLines Waterfall Slices & Auto-Updater Shield](./v2.8.0_2026-10-21.md)**
  - **Up to 40 All-Pass Stages**: Go from vintage 4-stage guitar swirl to deep 40-stage sci-fi talking dispersion.
  - **Zero-Lag Waterfall Visualizer**: High-speed `DrawLines` 3D spectral waterfall.

---

## 🛠️ Known Issues & Bug Reporting

- None currently open in v3.2.0.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
