# ChromaVerb (`v3.6.0`)

> **Architectural Multi-Room FDN Reverb, Grand Halls, Cathedrals & Shimmer**  
> Lush, zero-metallic algorithmic studio reverb featuring 16 SpaceModels across 7 architectural reflection geometries (from Wood Room & Tiled Booth to Symphony Hall, Scoring Stage, Gothic Basilica, Crystal Cathedral, Deep Nebula & Abyssal Void), a 16-line unitary FDN with Jot damping, tempo-synced Pre-Delay & Pre-Reverb Echo, Pre-Tank Tone Lo/Hi-Cut filters, a 2x8 [ADVANCED] GPU cockpit, and a 112-preset 10-category VERB VAULT.

### 🎛️ Plugin Interface (`v3.6.0`)

![ChromaVerb Live Interface](../../assets/ChromaVerb_Screen.png)

![ChromaVerb v3.6.0 Release Card](../../assets/ChromaVerb_Screen.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 Architectural Room Reflections & Tempo-Synced Pre-Reverb (v3.3.0)
A vocal booth, steel plate, wood room, concert hall, and stone cathedral all scatter their first echoes on completely different time grids. ChromaVerb maps each space model to its true 16-tap reflection schedule while letting you lock Pre-Delay to project BPM (1/32 through 1/4, including dotted), feed back rhythmic Pre-Reverb Echo, or shape input mud & sibilance with Pre-Tank Tone Lo-Cut / Hi-Cut filters inside the [ADVANCED] drawer.

### 🔹 16-Line Fast Walsh-Hadamard Unitary Matrix (FDN) & Velvet Diffusion
In a real concert hall, sound bounces off thousands of surfaces cleanly. A 16-line Hadamard FDN cross-mixes echoes across 16 mutually prime delay lines with cascaded Jot damping and modulated velvet diffusers—creating an endlessly dense, silky tail without metallic ringing.

### 🔹 C1 Continuous Polynomial Hann Shimmer Window
Shimmer reverb pitches your reverb tail up by +12 semitones (one octave) by slicing audio into overlapping polynomial Hann grains so octave halos blossom smoothly like strings or choir voices.

---

## 🗂️ Version & Patch History

- **[`v3.6.0` (2026-12-19) — 112-Preset 10-Bank VERB VAULT (Vocals, Drum Loops, Synths, Bass, Halls, FX)](./v3.6.0_2026-12-19.md)**
  - **112 Studio Presets Across 10 Categories**: Added 56 curated presets organized across `Vocals & Air`, `Drums & Loops`, `Synths & Pads`, `Guitars & Keys`, `Bass & Sub-Safe`, `Rooms & Chambers`, `Halls & Cathedrals`, `Plates & Springs`, `Ambient & Shimmer`, and `FX & Special` while preserving all 56 legacy DAW presets.
  - **Non-Modal 2-Pane VERB VAULT (Direct2D + GDI+)**: Instant searchable/scrollable category & preset drawer with live audition, wheel scrolling, and `Up`/`Down`/`Esc` navigation.

- **[`v3.5.0` (2026-12-16) — Living Acoustic Physics & Vocal-Smart Hall (16/16 Prime FDN & Woodworth 3D ER)](./v3.5.0_2026-12-16.md)**
  - **Restored 16/16 Prime FWHT-16 Output Taps & Clean Hermite Interpolation**: Fixed legacy Hermite wrap-around clicks and inverted ER polarity, restoring all 16 prime FDN lines for 4× immediate echo density and `+30.3 dB` vocal plate bloom.
  - **2-Torus Irrational FDN Spin, ADAA Tank Warmth & Physical Air Absorption**: Added golden/silver-ratio tank spin, factorized-Taylor ADAA analog tank warmth with DC blockers, and distance-scaled `>6 kHz` physical air absorption.
  - **Woodworth 3D Binaural ER, Vocal-Smart Clarity & Bounded Chunks**: Adds transient/vocal clarity breathing, Rule-16 zero-leak presets, bounded `CHROMAVERB_V2/V1` chunks, and `5.63%` worst-case real-time CPU.

- **[`v3.4.0` (2026-12-02) — Grand Halls, Cathedrals & Deep-Space Expansion (16 Spaces, 7 ER Geometries & 56 Presets)](./v3.4.0_2026-12-02.md)**
  - **6 New Monumental SpaceModels (`10 -> 16`) & `7` ER Geometries**: Added `Symphony Hall`, `Scoring Stage`, `Gothic Basilica`, `Crystal Cathedral`, `Deep Nebula`, and `Abyssal Void` with longer 11–162 ms architectural reflection schedules, crystal harmonic halos, and up to `2.15x` room scale.
  - **16 Vast Hall, Cathedral & Cosmic Presets (`41..56`, Total `56`)**: Ready-to-drop presets including `41 Grand Symphony Hall`, `42 Golden Concert Hall`, `43 Epic Film Score`, `45 Gothic Stone Nave`, `47 Pipe Organ Basilica`, `48 Crystal Glass Dome`, `51 Deep Nebula Drift`, and `54 Event Horizon Void`.
  - **2×8 `[ ADVANCED ]` Room Cockpit & `CHROMAVERB_V2` Chunks**: Expanded the Direct2D `[ADVANCED]` drawer into a crisp 2-row × 8-column selector grid separating Studio/Vintage spaces from Grand Halls, Cathedrals & Deep Space, while translating legacy `CHROMAVERB_V1` 10-model chunks automatically.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Click [ ADVANCED ] Pill (Bottom Strip)` | **Toggle 16-Space & Pre-Reverb Cockpit** | Opens all 16 selectable Studio/Hall/Cathedral/Deep-Space buttons alongside Tempo-Synced Pre-Delay, Pre-Echo, ER Level, Diffusion, Pre-Tank Lo/Hi-Cut, Mod Rate, and Ducking. |
  | `MouseWheel on Space Dropdown` | **Cycle All 16 SpaceModels** | Quickly audition Studio Rooms, Symphony Halls, Cathedrals, and Deep-Space tanks over live audio. |
  | `Click Knob -> Type Number + Enter` | **Exact Numeric Value Entry** | Click any dial (Top Deck, Strip, or Advanced Drawer) and immediately type exact ms, Hz, %, or multiplier + Enter. |
  | `Double-Click / Delete EQ Node` | **Sculpt Decay & Post EQ** | Add, drag, or delete interactive Post-EQ bands directly on the 256-bin GPU spectrum. |


- **[`v3.3.0` (2026-12-02) — Architectural Room Geometries, Tempo-Synced Pre-Reverb, Pre-Tank Filters & [ADVANCED] GPU Drawer](./v3.3.0_2026-12-02.md)**
  - **5 Architectural Early Reflection Profiles (`ER LEVEL` & `DIFFUSION`)**: Differentiates Wood Studio Room (`3.8–41 ms`), Dense Steel Plate (`1.6–19 ms`), Tight Tiled Booth (`2.4–24 ms`), Plaster Chamber/Hall (`7.9–68 ms`), and Stone Cathedral Vault (`14.1–92 ms`) with continuous ER Level (`0–200%`) and Diffusion (`SLAP <-> VELVET`) shaping.
  - **Tempo-Synced Pre-Delay (`OFF`, `1/32`..`1/4`) & Warm `PRE-ECHO`**: Locks pre-delay to host DAW tempo cleanly without clicks, with optional `220 Hz–6.2 kHz` analog pre-reverb echo bloom before tank excitation.
  - **Pre-Tank Tone Filters, `MOD RATE` & `[ ADVANCED ]` GPU Cockpit (`40` Presets)**: Added pre-tank `LO-CUT` (`20–600 Hz`) and `HI-CUT` (`1.5–20 kHz`) double-precision filters, `0.25x–4.0x` Modulation Rate scaling, 8 surgical new presets (`33 Classic Bandpass Voc`..`40 Glass Shimmer Blm`), and a collapsible Direct2D drawer with 10 instant room pills.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Click [ ADVANCED ] Pill (Bottom Strip)` | **Toggle Advanced Acoustics Cockpit** | Opens all 10 instant room pills, Tempo-Synced Pre-Delay, Pre-Echo, ER Level, Diffusion, Pre-Tank Lo/Hi-Cut, Mod Rate, and Ducking. |
  | `Click Knob -> Type Number + Enter` | **Exact Numeric Value Entry** | Click any dial (Top Deck, Strip, or Advanced Drawer) and immediately type exact ms, Hz, %, or multiplier + Enter. |
  | `Right-Click Any Knob` | **Reset to Factory Default** | Instantly restores the calibrated factory baseline for that dial. |
  | `Double-Click / Delete EQ Node` | **Sculpt Decay & Post EQ** | Add, drag, or delete interactive Post-EQ bands directly on the 256-bin GPU spectrum. |


- **[`v3.2.0` (2026-11-19) — Lush Studio DSP Overhaul, Eclipse Sonar Event Horizon Stereo Wavefronts, 0-100% Knob Clamp & Click-to-Type](./v3.2.0_2026-11-19.md)**
  - **Phase-Coherent Cascaded Jot Damping + 11.5 kHz Air Silk**: Replaced parallel 1-pole band splitting inside the 16-line FDN with cascaded proportional low/high shelves, gentle 11.5 kHz air humidity absorption, and 46 Hz sub-mud control — eliminating boxy crossover notches for open, silky studio tails.
  - **16x Velvet Echo Density & Pitch-Pure Modulation**: Added orthonormal Givens stereo cross-coupling in the input diffuser cascade plus 2-stage modulated velvet output allpasses (`191/317` L, `211/349` R) and recalibrated Character modulation so `0–40%` stays glass-pure on pianos/vocals while `50–100%` opens lush vintage chorus.
  - **Constant-Power Equal-Loudness Dry/Wet Mix**: Replaced linear mix summing with smooth constant-power crossfading so turning up Mix preserves dry punch while tails bloom smoothly without a `-3 dB` mid-mix dip.
  - **Eclipse Sonar Event Horizon GPU UI (184 FPS)**: Features a solar-gold Event Horizon center with bilateral stereo wavefront echoes scaled by Stereo Width, persistent VRAM backdrop caching, and instant Space Skin switching (`Eclipse Sonar`, `Abyssal Sonar`, `Astral Vault`).
  - **0–100% Knob Clamp & Signed Drag Wrap Fix**: Fixed unsigned `HIWORD` coordinate wrap when dragging knobs above the window top, clamped `DECAY RATE` and `STEREO WIDTH` cleanly to `0%–100%`, enabled immediate first-digit Click-to-Type entry in Ableton Live (`effEditKeyDown`), and upgraded to the 12h rate-limited Feedback Shield.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Click Knob -> Type Number + Enter` | **Exact Numeric Value Entry** | Click any dial (Decay, Mix, Width, Pre-Delay, etc.) and immediately type a value + Enter to set exact % or ms. |
  | `Click Bottom-Left Space Skin Pill` | **Switch 3 GPU Space Skins** | Cycle live between Eclipse Sonar, Abyssal Sonar, and Astral Vault with zero layout shift. |
  | `Double-Click / Delete EQ Node` | **Sculpt Decay & Post EQ** | Add, drag, or delete interactive Post-EQ bands directly on the 256-bin GPU spectrum. |


- **[`v3.1.0` (2026-11-18) — Full Direct2D GPU UI (175.5 FPS), 256-Bin Persistence Cloud & Keystroke Crash Fix](./v3.1.0_2026-11-18.md)**
  - **Full Direct2D + DirectWrite Hardware-Accelerated UI**: Powered by `shared/ChromaD2DEngine.h` (**175.5 FPS / 5.7 ms frame time**) with a silky 256-bin spectral persistence cloud and interactive Decay + Post EQ canvas.
  - **Host Keystroke Stack-Overflow Fix (`0xC00000FD`)**: Eliminated recursive parent message routing via direct `effEditKeyDown/KeyUp` dispatch and added automatic `_resetstkoflw` guard-page recovery inside `ChromaHostShield.h`.
  - **Preserved High-Sample-Rate Accuracy**: Retains double-precision EQ biquads (`54,432/54,432` Ok across `44.1–192 kHz`) and the `250 ms` time-bounded sample-rate reset guard.

- **[`v2.9.3` (2026-11-17) — Double-Precision EQ Biquads Across 44.1–192 kHz (Zero Low-Shelf Shift)](./v2.9.3_2026-11-17.md)**
  - **Plain-English DSP Summary**: Very low boosted shelves and low cuts now land exactly where you set them at 88.2 to 192 kHz sessions; at 44.1 and 48 kHz the sound is unchanged.
  - **Double-Precision EQ Biquad Engine**: Upgraded EQ coefficients, filter state, design math, and magnitude display to `double` using the `1e-8` unit-circle sanitizer (`54,432/54,432` designs `Ok`, `0` nudged, `0` rejected; `20 Hz +18 dB` shelf settles at `0.0000 dB` error at `176.4/192 kHz`).
  - **Unchanged CPU & Verified Guard**: Active/idle CPU unchanged (`~1.85%` playing / `0.2%` idle), header version readout now displays `v2.9.3`, and the `250 ms` `TryApplySampleRate` guard remains verified.

- **[`v2.9.2` (2026-11-17) — 250ms Time-Bounded Sample-Rate Reset Guard, Deferred Resume & Static GDI+ Teardown Fix](./v2.9.2_2026-11-17.md)**
  - **250ms Time-Bounded `effSetSampleRate` Guard + Deferred Resume**: `TryApplySampleRate` waits up to `250 ms` (`GetTickCount64`) for `audioBusy` to drain, aborts the reset on timeout so delay lines are never reallocated while `Process` is active, stores `pendingSampleRate`, and applies it on the next `effMainsChanged` resume (`seq_cst` synchronized).
  - **Eliminated Static GDI+ Fonts & Leaked `HRGN` on Unload**: Replaced all 9 function-local `static Gdiplus::Font` objects and replaced the global `static HRGN s_updateRgn` in `HandleVerbPaint` with a stack `HRGN` + `DeleteObject`.
  - **Shield Hardening**: Rebuilt with `ChromaUpdateShield` `LifeGuard` mutex protection, module-pinned `ChromaFeedbackShield` threads, and non-static `ChromaFastText` matrices.

- **[`v2.9.1` (2026-11-05) — Jury-Stabilized Post-EQ Biquads, NaN Self-Healing & 1-Click Clipboard [FEEDBACK]](./v2.9.1_2026-11-05.md)**
  - **Jury Stability Triangle Pole Clamping**: Guaranteed z-plane pole stability across all 12 Post-EQ and Decay Rate EQ bands even under extreme `Q` and shelf sweeps.
  - **Automatic NaN/Inf Self-Healing**: Real-time biquad state protection ensures long shimmer/freeze tails never drop audio.
  - **Upgraded 1-Click Clipboard [FEEDBACK]**: Instant `Ctrl+V` diagnostic report copy for Discord and GitHub.
  - **Phase 2 Optimization (2026-11-15)**: 32-bit DIB backbuffer, `ChromaFastText`, clip culling, eased meters, and audio idle bypass (`0.25%` idle, `0.02%` post-tail, `4.73 ms` live paint, `0.0/s` idle repaints).

- **[`v2.9.0` (2026-10-22) — 8x8 Fast Walsh-Hadamard Unitary Matrix & Forward 2x Octave-Up Shimmer](./v2.9.0_2026-10-22.md)**
  - **8x8 Fast Walsh-Hadamard (FWHT_8) Unitary Matrix**: Replaced basic delay feedback with a true 8-channel unitary diffusion network with alternating sign injection and orthogonal stereo taps.
  - **Forward 2x Octave-Up Shimmer Loop**: Dual-grain pitch shifter with zero-transcendental C1 polynomial Hann windowing inside the tank.
  - **24-Band Parametric Post-EQ**: Sculpt the exact frequency curve of your reverb tail.

---

## 🛠️ Known Issues & Bug Reporting

- None currently open in v3.6.0.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
