# ChromaCore (`v3.0.0`)

> **Hyper-Kinetic Wavetable, FM, Resampler & Performer Workstation (256 Presets)**  
> Our high-voltage 10-tab modern workstation synthesizer built to stand completely apart from ChromaDeep: 3× 81-wavetable oscillators, Osc 4 Internal Live Resampler, audio-rate Mod Osc (RM/Phase-FM/PosMod/Filter-FM/Wavefold), true 2× oversampled Ladder/Scream/Acid filters, 16-step PERFORM curve sequencer, 16-step HARM SEQ 1-finger riff engine, 3-band Multiband Distortion, Upward/Downward MB DYN (OTT), 12-band EQ, BIBO-safe BBD Delay, per-preset named M1–M4 macros, live 60 FPS knob mod-ring comet pips, [A/B] compare, Ctrl+Z/Y undo, and 256 zero-leak presets inside the in-canvas CORE VAULT (led by #256 'Hypernova Apex Engine', 28.6% max 8v CPU, 47/47 Steinberg VST 3.8.1).

### 🎛️ Plugin Interface (`v3.0.0`)

![ChromaCore Live Interface](../../assets/ChromaCore_Screen.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 Internal Synth Resampling & Time-Stretching (Osc 4)
Producers often bounce a synth chord or bassline to audio just so they can time-stretch it, freeze grains, or layer it back underneath itself. Osc 4 ('RESAMPLE') builds that workflow directly inside ChromaCore: click [BOUNCE MIX] or [REC LIVE] to capture your active Osc 1-3 + Filter patch into a high-resolution internal stereo buffer or 64-frame wavetable, freeing up Osc 1-3 to stack even more layers on top!

### 🔹 4-Point Catmull-Rom Cubic Wavetable Interpolation
Think of a digital waveform like a connect-the-dots drawing. Basic synths draw straight lines between the dots, which creates sharp corners that sound like harsh, metallic 'digital fizz' on high notes. Cubic interpolation bends a smooth, natural curve through 4 dots at a time—making digital wavetables sound as smooth and liquid as analog tape.

### 🔹 Spectral-Adaptive 'MAGIC' Drive & Multiband Upward Piggyback
Traditional distortion boosts every frequency equally, turning chords into muddy fuzz. The MAGIC knob listens to your sound split into 3 frequency zones (Sub Bass, Musical Mids, and High Air). It gives your sub bass a tight resonant low-end punch, focuses warm tube saturation right where the human ear loves it (the midrange), and gently tames harsh treble above 6 kHz—while sneaking in upward multiband compression so quiet details jump forward.

### 🔹 Analog Polyphonic Stereo Spread & VCO Drift
On vintage analog polysynths, every voice lives on its own physical circuit board with slightly different capacitors and resistors. In STEREO mode, ChromaCore places each note of your chord at a slightly different stereo pan position and gives the left and right speakers microscopic phase differences—so a dry chord immediately sounds wide and 3D even with zero reverb or chorus.

### 🔹 Biquad Filter Poles & The 'Unit Circle' (EQ Stability)
Digital EQ filters work by feeding a tiny bit of the output sound back into the input to boost or cut specific frequencies. Mathematically, if the feedback number crosses '1.0' (leaving the 'unit circle'), the filter acts like a microphone held right up to a speaker—instantly screaming to infinity and muting your DAW. We locked every EQ shelf inside a mathematical safety cage so it can never overload.

### 🔹 One-Key Chords (Oscillators Tuned to Chord Tones)
Normally every oscillator plays the note you press. In the Space Chord presets, the second and third oscillators are tuned a few notes higher, to the other notes of a chord. Press one key and you hear the whole chord; play a simple one-finger melody and the chord follows it around.

### 🔹 Click-Free Voice Stealing (Warm Re-Trigger)
A synth can only play so many notes at once. When you play one more, it has to 'steal' a voice that is already sounding. If that voice's volume jumps suddenly, you hear a tiny tick, like a needle skipping. ChromaCore now lets the new note pick up from exactly the volume the old one had, so fast arpeggios and big chords stay perfectly smooth.

### 🔹 Exponential RC Envelope Curves
In analog synths, the volume envelope is a capacitor draining through a resistor: it drops fast at first, then slows down as it empties. That shape is why hardware plucks and basses sound punchy up front with a long natural tail. A straight-line fade sounds flat by comparison. ChromaCore's Decay and Release now follow the capacitor curve.

### 🔹 Analog Voice-Card Tolerance (Component Dispersion)
No two resistors or capacitors are exactly alike, so every voice in a hardware polysynth is tuned, filtered and timed very slightly differently. Those tiny differences are what keep a big chord from sounding like one sterile block. ChromaCore gives each voice its own small, fixed offsets in pitch, envelope timing and filter brightness.

### 🔹 Inter-Stage 4-Pole Ladder & 2-Pole State-Variable Tube Saturation
A classic 24dB 4-pole filter is built like a ladder with 4 rungs (stages). Instead of just distorting the sound before or after the filter, ChromaCore gently saturates the signal between every single rung of the ladder—giving you that thick, creamy, non-whistling analog resonance.

---

## 🗂️ Version & Patch History

- **[`v3.0.0` (2026-12-14) — Hyper-Kinetic Workstation Edition: 256 Presets (164 Kinetic Flagships), 2× Ladder/Acid/Scream, Named Macros, CORE VAULT, Mod Rings, [A/B] & Ctrl+Z](./v3.0.0_2026-12-14.md)**
  - **Unmistakable Dual-Flagship Purpose (ChromaCore vs. ChromaDeep)**: Positioned ChromaCore squarely as the high-voltage modern wavetable, FM, resampling, Performer, HARM SEQ, and multiband-hyper-compression workstation—preserving all `92` legacy DAW preset slots (`0..91`) while adding **`164` pure-`constexpr` Kinetic Flagships (`#93–#256`)** across 8 kinetic categories (`APEX & Chart Hooks`, `Neuro & Tearout`, `Performer Kinetic`, `HARM SEQ Riffs`, `Formant & Comb Lab`, `Club/House/808`, `Synthwave & Cyber`, `Resample & Grain`), led by default launch patch `#256 Hypernova Apex Engine [APEX]`.
  - **Live Signature Engine Wiring + Per-Preset Named `M1–M4` Macros**: Presets now actively drive ChromaCore's exclusive 16-step `PERFORM` curve patterns (`24` patches), 16-step 1-finger `HARM SEQ` riffs (`20` patches), 3-band `MB DYN` Up/Down OTT compression, 3-band `DISTORT`, expressive Velocity Bloom, multi-destination Mod Wheel (including automatic downward sweeps on wide-open bright patches), and bespoke named `M1–M4` macros (`NOVA`, `GROWL`, `WOBBL`, `VOWEL`, `COMB+`, `ACID`) rendered directly under the Macro dials.
  - **True `2×` Oversampled Ladder, Scream & Acid Filters + BIBO Delay & Rule-20 Safety**: Upgraded `FILT_LP24`, `FILT_SCREAM`, and `FILT_ACID` (with anti-whistle release damping) to midpoint-interpolated `2×` oversampling, added warm chest body to `FILT_FORMANT`, enforced exact unity small-signal loop saturation & EQ boost capping in `ChromaBBDDelay` & `ChromaDelayEngine` (`0` runaway tails), fixed `wasHoldingKey` mono/legato release-tail retriggering (`0` stuck mono), and enforced `0.000000` zero-leak preset isolation across all 146 parameters (`28.6%` max 8-voice CPU).
  - **In-Canvas `CORE VAULT` 256-Preset Browser + Live 60 FPS Mod-Ring Comet Pips + `[A/B]` & `Ctrl+Z/Y`**: Replaced OS gray popup menus with a theme-matched non-modal `CORE VAULT` overlay featuring engine badges (`[APEX]`, `[PERF]`, `[SEQ]`, `[OTT]`, `[NEURO]`, `[COMB]`, `[CLUB]`, `[GRAIN]`) while keeping the Header and 81-key keyboard deck live, plus luminous 60 FPS modulation comet pips on knobs, Rule-11 `[A/B]` compare, 24-step `Ctrl+Z/Y` undo/redo, and `47/47` Steinberg VST 3.8.1 certification.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Click Header or Tab 0 `PRESET` Pill` | **Open In-Canvas `CORE VAULT` (256 Presets)** | Browse 10 categories and 6 engine filters (`ALL`, `PERFORM`, `HARM SEQ`, `OTT`, `NEURO`, `COMB`) while playing the live 81-key deck underneath (`Esc` or double-click closes; Spacebar passes to DAW). |
  | `Header `[ A/B ]` Pill & `Ctrl+Z` / `Ctrl+Y`` | **Instant Compare & 24-Step Undo/Redo** | Snapshot and A/B all 146 parameters in one click, or undo/redo knob tweaks, typed values, and preset switches with live DAW automation sync. |
  | `Sweep Named `M1–M4` Macros & Mod Wheel` | **Multi-Target Kinetic Performance Control** | Every preset names and binds `M1–M4` plus dual-target Mod Wheel sweeps, animating glowing 60 FPS modulation arcs and comet pips directly on target dials. |


- **[`v2.9.8` (2026-11-19) — Concert-Pitch A=440.00 Hz Precision, Eliminated 440x Audio-Rate VCO Drift Ringing, Staggered Ladder DSP & 63 Factory Preset Fixes](./v2.9.8_2026-11-19.md)**
  - **Eliminated Critical 440x Audio-Rate VCO Thermal Drift FM Bug**: Fixed `vcoDriftPhase` multiplying by `oscBaseInc` (`440.0 / sampleRate`) instead of `invSampleRate`, which had been vibrating every voice's drift and Osc 1 stereo phase twin at `96.8–250.8 Hz` audio rate stepped every 16 samples. VCO thermal drift now glides smoothly at `0.18–0.46 Hz` (`±0.45 cents`) with zero metallic FM sidebands.
  - **Pure Concert-Pitch Polyphonic Chords (`A = 440.00 Hz`)**: Tightened hardcoded polyphonic voice-card dispersion from `±5.4 cents` (`16.4 cents` peak-to-peak chord spread) down to a genuine hardware-precision `±0.25–0.75 cents`, keeping complex jazz/dark chords (`Cm9`, `Abmaj7`, `Fm9`) crystal pure in tune.
  - **Staggered 4-Pole Ladder Filter Damping (`FILT_LP24`)**: Replaced identical cascaded double-Q SVF damping (`R^2` nasal honk around `150–200 Hz`) with staggered Butterworth-to-Ladder pole damping (`R1 / R2`), eliminating hollow cardboard low-mid ringing while preserving full sub-bass weight and creamy high-resonance squelch.
  - **25 Out-of-Tune + 38 Hard-Panned Factory Presets Fixed (`88/88` Audited)**: Migrated 25 legacy presets that accidentally placed fine chorus/Reese detune (`0.501–0.505`) on `kParamOsc2Pitch` (`+10c` to `+48c` sharp!) to exact `0 st` coarse pitch + symmetric concert-pitch-centered `Osc1Fine / Osc2Fine` (`±4c` to `±12c`), centered 38 legacy presets accidentally panned 96–100% hard L/R from the old 105-float layout, and fixed `Neon Dystopia Reese Bass` serial `HP24` Filter 2 routing that was choking `65 Hz` sub bass.
  - **Internal Reverb Anti-Ringing Polish**: Removed the accidental `kParamReverbTrebleAir -> midGainDB` assignment (up to `+18 dB` mid honk) and upgraded `LateReverbTank` to quadrature per-comb LFO phases to eliminate static comb ringing.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Click Knob -> Type Number + Enter` | **Exact Numeric Value Entry** | Click any knob (e.g. OSC 1 Pitch or Filter 1 Cutoff), type '-5', '5', '1200', or '75', and press Enter to set exact st / Hz / dB / ms / % (Esc cancels; Spacebar stays free). |
  | `Right-Click Top FX Tab / Click LED Dot` | **Instant Workflow FX Bypass** | Toggle DISTORT, EQ 12-B, BBD DELAY, HARM SEQ, MB DYN, or REVERB ON/OFF from any tab without losing your Synth view. |
  | `Click Visualizer Mode Pill / Viewport` | **Switch 4 Live Synth Views** | Cycle between 3D WT+MIX (Pilot A), ALL-IN-ONE (Wave+Mod + FFT/Filter + Stereo), 4-OSC+FILT (2x2 Mini-Oscs + Filter), and PHASE MORPH. |
  | `Click [ + 8 ] / [ - 4 ] on Macro Card` | **Expand / Collapse Macro Deck** | Toggle between compact 4-Macro + Live ADSR Curve view and full 8-Macro (M1–M8) deck. |
  | `HARM SEQ: Click & Drag 16x12 Grid` | **Draw Patterns & Chords Live** | Click and drag smoothly across steps to paint scale-locked melodies, arps, basslines, or 4-voice strummed chord pads. |
  | `HARM SEQ: Click Circle-of-5ths Wedge` | **Set Key & Audition Chord** | Click any Major (outer) or Minor (inner) wedge to switch key, illuminate its diatonic neighborhood, and audition the tonic chord. |
  | `Right-Click Any Knob` | **14-Source Mod Matrix Link** | Bind LFO 1/2, Envelopes, Velocity, Note, Mod Wheel, Chaos, Random, Performer, or Macros directly to any dial. |
  | `Double-Click / Right-Click Knob` | **Reset Parameter to Default** | Snaps the selected dial cleanly back to its calibrated factory default. |


- **[`v2.9.7` (2026-11-19) — 2027 4x AA Hardware Skin, 4-Mode Real Visualizer, Collapsible Macros + ADSR, Circle-of-5ths HARM SEQ & Click-to-Type Knobs](./v2.9.7_2026-11-19.md)**
  - **2027 4x Supersampled Anti-Aliased Knobs & Retina Typography**: Dial sprites are pre-rendered at 4x resolution and bicubic-downsampled (0.00 ms runtime hit) with machined socket collars, soft dual-layer LED arcs, and `AntiAliasGridFit` labels (eliminating dark-theme color fringing while activating `ChromaFastText` caching).
  - **4-Mode Real Interactive Top-Center Visualizer**: Switch live via the bottom mode pills (`3D WT+MIX`, `ALL-IN-ONE`, `4-OSC+FILT`, `MORPH`) or by clicking the viewport. Displays real phase-locked wavetable combinations, live Filter 1 cutoff/resonance curves, harmonic FFT, modulation trails, and a lock-free stereo width vectorscope with zero fake animation.
  - **Collapsible Macro Deck (`4-SLOT` Default + `[ + 8 ]`) & Live ADSR Curve**: Macro Control starts compact at 1 row of 4 (`M1–M4`) with a `[ + 8 ]` / `[ - 4 ]` header toggle, unlocking a real-time interactive **Amp Envelope ADSR Curve Visualizer** directly above the Attack/Decay/Sustain/Release knobs.
  - **Real Obsidian Studio `HARM SEQ` (Circle-of-5ths Polyphonic Sequencer & Pattern Painter)**: Replaces the neon Miami tab with an interactive 12-wedge Circle of 5ths wheel (6 scales, live chord audition, 6 one-click progressions), 5 pattern mode banks (`CHORD PAD`, `MELODIC LEAD`, `PLUCK ARP`, `BASSLINE`, `POLY RHYTHM`), a 16x12 click-and-drag pattern painter, 4-voice polyphonic chords with humanized strum, Chord Quality, Velocity sculpting, Ratchet (`1x–4x`), Tie, Slide, Probability, and Euclidean generation.
  - **Pilot B Recessed Cyan LED Keybed & Persistent FX Tab Workflow**: Deep recessed metallic keybed overhang with subtle cyan LED accent bar; top FX tabs now persist activation cleanly across tab switches, with **Right-Click** or **Corner LED Dot** instant bypass from any tab.
  - **Click-to-Type Keyboard Numeric Entry on Every Knob**: Click any knob to select it, type an integer or decimal (e.g. `5`, `-5`, `1200`, `75`) and press `Enter` to jump straight to exact semitones, Hz, dB, ms, or `%` (`Esc` cancels; Spacebar stays free for DAW transport).
  - **Bare Oscillator Class-A Weight & 12h Rate-Limited Feedback Shield**: Enabled subtle baseline transformer core flux and even-harmonic body at 0 dB unity gain (zero extra CPU) so bare oscillators carry full analog weight, plus hardened 12-hour per-machine rate-limited `[FEEDBACK]` telemetry.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Click Knob -> Type Number + Enter` | **Exact Numeric Value Entry** | Click any knob (e.g. OSC 1 Pitch or Filter 1 Cutoff), type '-5', '5', '1200', or '75', and press Enter to set exact st / Hz / dB / ms / % (Esc cancels). |
  | `Right-Click Top FX Tab / Click LED Dot` | **Instant Workflow FX Bypass** | Toggle DISTORT, EQ 12-B, BBD DELAY, HARM SEQ, MB DYN, or REVERB ON/OFF from any tab without losing your Synth view. |
  | `Click Visualizer Mode Pill / Viewport` | **Switch 4 Live Synth Views** | Cycle between 3D WT+MIX (Pilot A), ALL-IN-ONE (Wave+Mod + FFT/Filter + Stereo), 4-OSC+FILT (2x2 Mini-Oscs + Filter), and PHASE MORPH. |
  | `Click [ + 8 ] / [ - 4 ] on Macro Card` | **Expand / Collapse Macro Deck** | Toggle between compact 4-Macro + Live ADSR Curve view and full 8-Macro (M1–M8) deck. |
  | `HARM SEQ: Click & Drag 16x12 Grid` | **Draw Patterns & Chords Live** | Click and drag smoothly across steps to paint scale-locked melodies, arps, basslines, or 4-voice strummed chord pads. |
  | `HARM SEQ: Click Circle-of-5ths Wedge` | **Set Key & Audition Chord** | Click any Major (outer) or Minor (inner) wedge to switch key, illuminate its diatonic neighborhood, and audition the tonic chord. |
  | `Right-Click Any Knob` | **14-Source Mod Matrix Link** | Bind LFO 1/2, Envelopes, Velocity, Note, Mod Wheel, Chaos, Random, Performer, or Macros directly to any dial. |


- **[`v2.9.6` (2026-11-18) — 10 Calm Organic Pads/Plucks/Hybrids (88 Presets), Live FX Tab LEDs & -35% Audio CPU](./v2.9.6_2026-11-18.md)**
  - **88 Factory Presets (+15 New Calm, Dry & Organic Patches)**: Added 10 purpose-built calm presets exploiting independent per-oscillator envelopes, parallel dual filters (`LP12`, `HP12`, `Allpass`, `Comb+`), soft Phase FM, and ducked 15 IPS tape BBD echoes (`Staggered Dawn Pad`, `Silk Phaser Pad`, `Under-Vocal Pillow Pad`, `Wooden Breath Flute`, `Warm Rosewood Marimba`, `Nylon Harp & Comb`, `Midnight Electric Tine`, `Soft Felt Bass Pluck`, `Dewdrop Pluck into Pad`, and `Raindrop Celesta Echoes`) alongside 5 clean dry essentials.
  - **Top FX Tab Active LEDs & 1-Click Bypass**: `DISTORT`, `EQ 12-B`, `BBD DELAY`, `MIAMI SEQ`, `MB DYN`, and `REVERB` tabs now illuminate with a raised light-blue bevel and glowing red LED dot when active and support instant push-down/dot bypass.
  - **Audio-Thread CPU Overhaul (Up to -35% CPU) + LTCG**: Moved per-voice VCO thermal drift `std::sin()` to 16-sample control rate, gated Mod Osc `sin`/`exp2f` behind active target and depth, skipped wavetable lookups for muted/silent Osc 1–3, and enabled IEEE-754-safe `/Oi /Ot /GL /LTCG` compilation (`Clean Init`: `14.1% -> 9.6%`, `Marimba`: `6.3% -> 4.1%` on 8-voice 48 kHz chords).

- **[`v2.9.4` (2026-11-17) — NeuralLifeGuard Thread Safety, 192 kHz Double Biquad Guard & Module-Pinned Shields](./v2.9.4_2026-11-17.md)**
  - **`NeuralLifeGuard` Mutex-Protected AI Worker**: `RunNeuralGenerationWorker` now acquires `NeuralLifeGuard::mtx` and verifies `alive` before writing decoded audio, generated synthesis parameters, `isGeneratingAI`, or `aiStatusMsg` onto `PluginState`, and pins the DLL via `CreateThread` + `GetModuleHandleExA` + `FreeLibraryAndExitThread`.
  - **192 kHz Double-Precision Biquad Unit-Circle Guard**: Upgraded `ChromaAnalogSuite::SanitizeBiquadCoefficients` double tolerance (`m = 1e-10`, `clampTol = 1e-8`) with 3-state `BiquadSanitizeStatus` (`Ok`, `Nudged`, `Rejected`), preserving `20 Hz +18 dB` shelves at `176.4/192 kHz` without pole nudging.
  - **`ChromaUpdateShield` & `ChromaFeedbackShield` Hardening**: Added mutex-guarded `LifeGuard` to background update checks/downloads and module-pinned feedback HTTP workers against `FreeLibrary` unload races.

- **[`v2.9.3` (2026-11-11) — Official Main Release: Performance Pass, 10x Faster Screen Updates, Near-Zero Idle CPU & Dark Dial Skin](./v2.9.3_2026-11-11.md)**
  - **Promoted to Main Release (Canonical ChromaCoreVST)**: All v2.9.1, v2.9.2, and v2.9.3 performance, skin, and DSP improvements are now compiled into the canonical ChromaCoreVST binary (69 factory programs), replacing v2.9.0 with full session backwards compatibility.
  - **Phase 2 Rendering & Idle Polish (2026-11-15)**: Added 32-bit DIB backbuffer, pre-rendered cached chassis and keybed bitmap, batched wavetable/scope display, and `ChromaFastText`—achieving `1.77 ms` live paint, `0.0/s` idle repaints, and `0.02%` idle DSP CPU.
  - **Editor Freeze Fixed (replaces v2.9.2)**: v2.9.2 could freeze the plugin window shortly after a key on the on-screen keyboard was released. The knob drawing that caused it has been removed. If you installed v2.9.2, replace it with this build.
  - **Fluid Interface**: Playing a note used to redraw nearly the whole window. Now only the centre display, pressed keys and moving knobs are redrawn, and knob bodies are drawn once and reused. Screen updates while playing are roughly ten times faster.
  - **Near-Zero Idle CPU**: When no notes are sounding and effect tails have faded, the engine sleeps until the next note, so silent instances in a large session cost almost nothing.
  - **Voice CPU Leak Fixed**: Finished notes kept using CPU in the background until the plugin was reloaded. Voices now switch off when their sound has ended.
  - **Uniform Dark Dials**: Every knob on the Synth, Distortion, Delay and Reverb tabs is the same compact raised dial with a lit rim, visible side wall and soft cast shadow, on darker panels. Value boxes are gone and secondary labels appear on hover.
  - **One-Stop Modulation**: The Mod Matrix **Add Route** menu now lists every source: LFO 1 and 2, envelopes, pluck, velocity, key tracking, aftertouch, random, chaos, noise, amp follower, the Performer, Macros 1-8 and the mod wheel.
  - **Menus Open Where You Click**: Popup menus were offset at 80% and 125% zoom. Fixed.
  - **Same Sound, Layout and Parameters**: Factory presets render identically to v2.9.2. Same window size, same control positions, same 146 parameter IDs.

- **[`v2.9.2` (2026-11-11) — Fable Build: Raised 3D Titanium Knobs, Module Plates & 10 Ambient Pad / Space Chord Presets](./v2.9.2_2026-11-11.md)**
  - **Raised 3D Titanium Knobs**: Every knob now has a domed cap with an off-centre highlight and specular hotspot, a knurled skirt with lit and shaded edges, a soft cast shadow, and a recessed finger dish. All lighting follows one upper-left light source.
  - **Recessed Knob Wells**: The well around each knob has a shadowed upper wall and a light-catching lower lip, so controls read as set into the chassis.
  - **Raised Module Plates**: Panel headers gain a gloss band and a machined groove; panels gain a lit left edge and shaded bottom and right edges. Static pens and brushes only, so no extra per-frame allocations.
  - **6 New Chill Ambient Pads**: *Slow Tide Pad*, *Glass Horizon Pad*, *Velvet Drift Pad*, *Cloud Choir Pad*, *Deep Field Drone Pad*, *Morning Haze Pad*.
  - **4 New One-Key Space Chords**: *Orbit Minor Chord*, *Station Major 7 Chord*, *Nebula Sus Chord*, *Starlight Pluck Chord*. Osc 2 and Osc 3 are tuned to chord tones so a single key plays the whole voicing.
  - **No Layout or Parameter Changes**: Same window size, same control positions, same 146 parameter IDs. New presets are appended to the end of the factory list (69 programs), so existing program numbers are unchanged.
  - **Side-by-Side `ChromaCoreVST_Fable` Build**: Replaces the v2.9.1 Fable binary and includes all of its engine upgrades. The v2.9.0 `ChromaCoreVST.dll` stays untouched.

- **[`v2.9.1` (2026-11-10) — Fable Build: Click-Free Voice Stealing, Analog Voice-Card Dispersion, Cubic Osc 4 Readout & Titanium Micro-Polish](./v2.9.1_2026-11-10.md)**
  - **Side-by-Side `ChromaCoreVST_Fable` Build**: Ships as `ChromaCoreVST_Fable.dll` / `.vst3` so the v2.9.0 binary stays installed and untouched. Same window size, same knob positions, same 146 parameter IDs and presets.
  - **4-Point Cubic Hermite Readout on Osc 4**: All four resampler engines (*TIME STRETCH*, *WT RESAMPLE*, *GRAIN FREEZE*, *REV PING-PONG*) now read the captured audio with cubic interpolation instead of straight-line or whole-sample reads, removing grain and treble loss on pitched layers.
  - **Sub-Sample Accurate Mod Osc Sync Pulse**: In `SYNC` mode the sync pulse is split across the two samples around the exact wrap instant, removing the timing jitter that aliased on high notes while keeping the v2.9.0 sync tone.
  - **Per-Voice Analog Component Dispersion**: Each voice has a fixed tolerance: slow thermal pitch wander (about 1.4 cents) plus static trim, 2% decay/release timing variance, and a 1.5% filter cutoff spread that follows whichever voices are sounding.
  - **4-Pole Ladder Bass Compensation**: Resonance feedback is saturated inside the loop and the passband is level-compensated, so high resonance no longer thins the sub-bass. Cutoff pre-warp clamped below Nyquist.
  - **Click-Free Voice Stealing**: A stolen voice starts its new attack from its current level and keeps oscillator phase, eliminating the tick on fast arpeggios and dense chords.
  - **Exponential RC Decay & Release**: Decay and Release now follow a capacitor-discharge curve for punchier plucks and smoother tails.
  - **Titanium Knob & Keybed Micro-Polish**: 1px overhead glint on every knob cap, ClearType icy-slate value readouts, and a two-layer contact shadow where the front panel overhangs the keys. All new brushes and pens are static (zero per-frame allocations).

- **[`v2.9.0` (2026-11-10) — Osc 4 Internal Synth Resampler, 14-Source Right-Click Mod Matrix, Organic Interference Display & 3D Titanium UI](./v2.9.0_2026-11-10.md)**
  - **New Osc 4 (`RESAMPLE`) Internal Synth Resampler**: Capture your active Osc 1-3 + Dual Filter patch via **`[BOUNCE MIX]`** (instant offline render) or **`[REC LIVE]`** (real-time post-synth capture), then manipulate it with 4 playback engines: *TIME STRETCH*, *WT RESAMPLE* (64-frame wavetable extraction), *GRAIN FREEZE*, and *REV PING-PONG*.
  - **Universal Right-Click Modulation Matrix (14 Sources)**: Right-click **any rotary knob** on the synth to assign modulation, toggle Bipolar/Unipolar depth, or clear links across 14 modulation sources (*LFO 1*, *LFO 2*, *ENV 1–3*, *NOTE*, *VEL*, *MODW*, *AT*, *RAND*, *ALT*, *CHAOS*, *S&H*, *MACRO*).
  - **Fixed `MOD OSC` Target Routing**: Fixed parameter normalization on the Mod Osc Target selector so FM, Ring Mod, and Phase Mod route cleanly to *Osc 1*, *Osc 2*, *Osc 1+2*, *Osc 3*, *Filter 1/2*, *Vol*, *Pan*, or *Pitch*.
  - **Living Organic Wavetable & Modulation Interference Visualizer**: Top display now renders real-time harmonic interference and modulation bloom between active oscillators in cool arctic ice-blue, slate, indigo, and pearl filaments.
  - **Raised 3D Synth Deck & Recessed Keybed Overhang**: Raised all three module rows so bottom knobs sit cleanly inside the chassis, adding a 3D machined titanium overhang lip (`y=576..586`), recessed shadow trench, and 16px cast shadow onto the piano keys.
  - **Unified `ChromaCoreVST` Consolidation**: Merged `ChromaCorePro` into `ChromaCoreVST.dll` so clicking Update on any legacy instance seamlessly upgrades to the single flagship synth.

- **[`v2.8.5` (2026-11-05) — Studio EQ Shelf Fix, Live 60 FPS MIDI Keybed, [KEYS] Stealth Mode & Clipboard Feedback](./v2.8.5_2026-11-05.md)**
  - **Fixed 12-Band Parametric EQ (`L-SH`, `H-SH`, and `NOTCH`)**: Fixed a coefficient sign bug in Low-Shelf (`L-SH`) and High-Shelf (`H-SH`) filters where deep cuts or switching a band from `NOTCH` to `H-SH` could push filter feedback past 100% and mute the host audio engine.
  - **Vertical Notch Width Dragging**: Dragging a `NOTCH` node up or down on the EQ display now smoothly widens or narrows the notch `Q` (just like `HP` and `LP` cut filters) instead of storing hidden gain values.
  - **Self-Healing Audio Engine Protection**: Added automatic `NaN` / `Infinity` circuit-breakers inside every EQ biquad and the Master Analog Console output stage so extreme settings can never drop audio.
  - **Real-Time 60 FPS MIDI Keybed Highlighting**: Incoming MIDI notes played from your DAW or MIDI controller now light up the bottom 81-key keyboard in real time at 60 FPS.
  - **New `[ KEYS: ON / OFF ]` Stealth Switch**: Added a toggle button right next to `[ STEREO ]` in the top display. Turning `KEYS: OFF` collapses the bright white piano keys into a dark carbon-black **Live MIDI Monitor** bar.
  - **1-Click `[ FEEDBACK ]` Clipboard Bug Reporter**: Clicking `[ FEEDBACK ]` in the top-right bar captures your exact synth patch, EQ curve, and UI screenshot, and **copies a formatted diagnostic block straight to your Windows Clipboard** so you can press `Ctrl+V` directly in Discord or open a pre-filled GitHub report.

- **[`v2.8.4` (2026-11-04) — 'MAGIC' Spectral Fattener Knob, True Stereo/Mono Mode, Cubic Wavetables & Tube Filters](./v2.8.4_2026-11-04.md)**
  - **New `MAGIC` (Fatten) Knob**: Added next to `REVERB` in the `OUTPUT // SPACE` deck (`0%` by default). Combines 3-band spectral-adaptive saturation (sub weight, dynamic midrange warmth, silk air de-harsher) with automatic 3-Band upward/downward multiband density.
  - **New `[ STEREO ]` / `[ MONO ]` Header Switch**: Added right next to `32-POLY / LEGATO`. `STEREO` enables analog-modeled polyphonic voice pan spread and twin-VCO phase dispersion; `MONO` forces 100% phase-locked dual-mono output.
  - **4-Point Cubic Wavetable Interpolation**: Upgraded wavetable lookup from linear to 4-point Catmull-Rom cubic splines, eliminating high-note digital harshness.
  - **Unity-Gain `INTENSITY` Brightness Tilt**: Turning `INTENSITY` down now darkens harmonics like a warm analog lowpass roll-off without losing volume; turning it up adds subtle triode tube bloom.
  - **Inter-Stage Analog Filter Saturation**: Upgraded Filter 1 & Filter 2 with zero-DC asymmetric tube warmth and inter-stage ladder saturation.

- **[`v2.8.3` (2026-11-03) — Scream/Acid Filter Self-Oscillation Fix & 8 New Flagship Presets](./v2.8.3_2026-11-03.md)**
  - **Fixed Filter 1 'Scream Overdrive' & 'Acid Diode' Whistle**: Added dynamic input-envelope damping to the filter resonance feedback loop (`ChromaDualFilter`) so high-resonance patches decay to dead silence the moment you release a key instead of ringing at 1038 Hz.
  - **8 New Production Presets (Presets 56–63)**: Added *Silk Tape Keys*, *Sub Zero Bass*, *Cyberpunk Reese*, *Velvet Chords*, *Pluck Horizon*, *Neuro Bassline*, *Glass Bell Pad*, and *Analog Poly Brass*.

- **[`v2.8.2` (2026-10-23) — 8-Style Universal Modulation Oscillator Overhaul & Dual Filter Routing Fix](./v2.8.2_2026-10-23.md)**
  - **8 Modulation Oscillator Styles**: Upgraded the `MOD OSC // SHAPER & FM` deck with 8 distinct synthesis modes: *RingMod*, *PhaseFM*, *WTMorph*, *ExpoFM*, *HardSync*, *Wavefolder*, *DriveScream*, and *Tremolo*.
  - **10 Modulation Targets**: Route the Mod Osc to *Osc 1*, *Osc 2*, *Osc 1+2*, *Osc 3*, *Filter 1*, *Filter 2*, *Filter 1+2*, *Volume*, *Pan*, or *Pitch*.
  - **Filter 2 Parallel Routing Fix**: Fixed a bug where oscillators routed to Filter 2 (`F2`) were attenuated when `FilterMix` was at default.

- **[`v2.8.0` (2026-10-10) — 12-Band Studio EQ, Persistent Double-Buffering & Zero-CPU Idle Throttling](./v2.8.0_2026-10-10.md)**
  - **12-Band Dynamic Studio EQ**: Full parametric EQ with 7 acoustic mixing zone backdrops, mousewheel `Q` control, and real-time spectrum analyzer.
  - **Zero-Allocation 60 FPS GUI**: Persistent GDI+ backbuffer cache and intelligent idle repaint throttling (`0.0%` CPU when stopped in your DAW).
  - **Universal Update Shield & Crash Vault**: Built-in 1-click updater and automatic session crash recovery.

---

## 🛠️ Known Issues & Bug Reporting

- A host crash reported by a tester is not yet confirmed by a crash dump, so this release may not fix it; if it recurs, please send %APPDATA%\ChromaAudio\CrashReports\host_shield_log.txt.
- v2.9.2 (Fable build) could freeze the plugin window shortly after a key on the on-screen keyboard was released. Fixed in v2.9.3+; please replace v2.9.2.
- v2.9.4 unifies all upgrades directly into the single canonical ChromaCoreVST main release (`ChromaCoreVST.dll` / `.vst3`). Legacy `_Fable` side-by-side builds are retired.
- v2.9.1+ Decay and Release use an exponential curve, so patches with long Decay/Release times feel snappier than in v2.9.0.
- Legacy ChromaCorePro instances automatically merge into ChromaCoreVST.dll upon clicking Update.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
