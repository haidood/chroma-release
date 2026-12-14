# ChromaDelay (`v3.2.0`)

> **8-Engine Spatial, Reverse & Freeze Stereo Delay (128 Presets)**  
> Eight-model stereo delay studio spanning warm BBD, 15 IPS Tape, Oil-Can, Digital, Octave Shimmer, Dual-Grain Reverse Mirror, Diffuse Halo, and Dub Resonator—paired with infinite Freeze Hold, independent L/R Offset, Diffusion, Drift Modulation, Echo Orbit display, 8-band Feedback EQ, and a 128-preset DELAY VAULT.

### 🎛️ Plugin Interface (`v3.2.0`)

![ChromaDelay Live Interface](../../assets/ChromaDelay_Screen.png)

![ChromaDelay v3.2.0 Release Card](../../assets/ChromaDelay_Screen.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 BBD (Bucket-Brigade Device) vs. 15 IPS Tape Delay
Before digital memory existed, analog pedals passed audio through a chain of thousands of tiny capacitors like firefighters passing buckets of water—each pass slightly darkened the treble and added warm clock warmth (BBD). Tape delay records your sound onto a moving loop of magnetic tape, adding natural compression ('tape bump') and gentle pitch wobble ('wow & flutter').

---

## 🗂️ Version & Patch History

- **[`v3.2.0` (2026-12-24) — 8 Delay Engines, Infinite [FREEZE], Echo Orbit & 128-Preset DELAY VAULT](./v3.2.0_2026-12-24.md)**
  - **Three New Spatial & Character Engines (5 -> 8 Models)**: Added Reverse Mirror (smooth backwards echoes), Diffuse Halo (lush smeared cloud echoes), and Dub Resonator (spring-inspired dub echo with warm tape body) alongside BBD, 15 IPS Tape, Oil-Can, Digital, and Shimmer.
  - **Infinite [FREEZE] Hold, L/R Offset, Diffusion & Drift Mod**: Lock any echo tail in place forever without runaway distortion, shift left/right timing apart for instant stereo groove, smear repeats into atmospheric pads, and dial in tape/ensemble drift.
  - **128-Preset DELAY VAULT & Live Echo Orbit**: Replaced OS popup menus with a searchable 8-category visual Vault browser and added a live stereo Echo Orbit bounce indicator.

- **[`v3.1.0` (2026-12-16) — Holographic Analog & Infinite Space Delay (5-Model Physics & 40 Studio Presets)](./v3.1.0_2026-12-16.md)**
  - **Complete 5-Model Physics Overhaul**: Delay-time-linked 4th-order BBD clock darkening (`+29.2 dB`), 15 IPS Studio Tape (`70 Hz` `+3.1 dB` head-bump, dual wow+flutter, `0.45 ms` azimuth & B-H ADAA hysteresis), 3-head Oil-Can Echo, Studio Rack Digital with golden-ratio allpass sheen, and dual-head Hann granular `+12st/+7st` Shimmer Cloud.
  - **Double-Precision Orfanidis BIBO Feedback Protection**: Self-oscillation safe at `110%` feedback + `+15 dB` EQ boost alongside vocal-smart RMS/peak ducking (`-23.4 dB` GR with smooth bloom).
  - **40 Gain-Matched Studio Presets & Rule-16 Isolation**: Zero-leak preset loading running at `3.86–4.90%` real-time CPU.

- **[`v3.0.0` (2026-11-21) — Astral Slate & Glacier Mist (P3) Overhaul, Live Ducking/I/O Meter Well & 67 Static GDI+ Fixes](./v3.0.0_2026-11-21.md)**
  - **Live Ducking Attenuation & Stereo I/O Meter Well**: Filled the empty right panel and retired solid neon bars with real-time ducking and stereo level telemetry, plus fixed logarithmic `MID FREQ` display (`1.2 kHz`).
  - **Eliminated All 67 Static GDI+ Teardown Hazards**: Removed every file/function-static GDI+ object for 100% safe `DLL_PROCESS_DETACH` Ableton scanning, paired with 4x SSAA machined dials and 7-zone P3 Acoustic EQ.
  - **Direct `effEditKeyDown`, SEH HostShield & CrashVault**: Replaced unsafe `SendMessage(WM_KEYDOWN)` with direct Click-to-Type entry, added real SEH fault isolation, `[RECOVER]` session autosave, and safe `SW_HIDE` close.

- **[`v2.9.0` (2026-11-05) — Self-Healing Feedback Loop Biquads & Upgraded Clipboard [FEEDBACK]](./v2.9.0_2026-11-05.md)**
  - **Self-Healing Feedback EQ Biquads**: Added `std::isfinite` state recovery inside the delay feedback loop so aggressive self-oscillating dub throws never blow up or mute the bus.
  - **Upgraded 1-Click Clipboard [FEEDBACK] Shield**: Instant diagnostic snapshot and clipboard copy.
  - **Phase 2 Optimization (2026-11-15)**: 32-bit DIB cache, `ChromaFastText`, dirty-rect clipping, and idle audio bypass (`0.13%` idle, `0.02%` post-tail, `1.87 ms` live paint, `0.0/s` idle repaints).

- **[`v2.8.0` (2026-10-21) — Flat 0.0 dB Default EQ Bands, 7 Mixing Zones & Zero Heap Allocations](./v2.8.0_2026-10-21.md)**
  - **5 Authentic Delay Character Models**: BBD Analog, 15 IPS Studio Tape, Vintage Oil-Can, 12-Bit Vintage PCM, and Shimmer Pitch Cascade.
  - **Interactive Feedback EQ & Ducking**: Built-in sidechain ducking keeps echoes out of the way while your lead vocal or synth is playing, then blooms when the phrase stops.

---

## 🛠️ Known Issues & Bug Reporting

- None currently open in v3.2.0.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
