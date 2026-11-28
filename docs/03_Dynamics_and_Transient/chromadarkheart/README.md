# ChromaDarkHeart (`v1.2.0`)

> **Living Organ Bio-Analog & Human-Engine Mandelbrot Bitcrusher / Dive**  
> 30-parameter wet-analog biological organ & bitcrush/dive processor combining a [ORGANIC] Living Organ core (Windkessel arterial sag, Stethoscope thoracic cavity, Vagal HRV breathing, Adrenaline pulse, Hard-Saturated Sub-Slam compression) with 4 ADAA drive stages, 1.0–16.0 bit crushing, +/-24 st octave pitch dive, and BS.1770 Equal-Loudness [MATCH] across 40 studio presets.

### 🎛️ Plugin Interface (`v1.2.0`)

![ChromaDarkHeart Live Interface](../../assets/ChromaDarkHeart_Screen.png)

![ChromaDarkHeart v1.2.0 Release Card](../../assets/ChromaDarkHeart_v1.2.0_Release_Card.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 [ ORGANIC ] Living Organ Engine (Windkessel + Thoracic Cavity + Vagal Adrenaline)
Instead of rigid digital steps, toggling [ORGANIC] swaps bitcrushing for living biological physics: a 2-element Windkessel arterial pressure chamber that compresses and sags pitch smoothly under load, a coupled chest-cavity + stethoscope bell acoustic chamber with warm dermal high-frequency absorption, silence-gated hemodynamic bruit turbulence, and a breathing vagal/adrenaline pulse that speeds up on intense drops and settles back cleanly.

### 🔹 ITU-R BS.1770 Equal-Loudness [MATCH] & Hard Sub-Slam Anchor
Heavy crushing and wavefolding can boost output levels or blur sub weight. [MATCH] continuously levels K-weighted loudness cleanly (+/-12 dB with a -55 dBFS noise-floor freeze), while our mono Sub-Keep anchor adds brickwall sub compression + ADAA odd/even sub saturation capped at 240 Hz so the fundamental hits like an armored club slab.

### 🔹 Bi-Phasic Human Cardiac Pulse & Fractional ZOH Crushing
Static lofi plugins repeat like stiff oscillators. ChromaDarkHeart synthesizes a bi-phasic lub-DUB cardiac curve synced to your project BPM (or resting heart rate) that breathes into Pre-Drive, ZDF post-filter cutoff, and sample-rate reduction, keeping basslines and drums alive.

---

## 🗂️ Version & Patch History

- **[`v1.2.0` (2026-11-28) — Living Organ Bio-Analog Engine, Hard Sub-Slam Compression & 40 Presets](./v1.2.0_2026-11-28.md)**
  - **[ ORGANIC ] Living Organ Core (`VESSEL`, `THORAX`, `BRUIT`)**: Models a 2-element Windkessel arterial chamber (smooth Hermite elastic sag & hydraulic compression), Stethoscope thoracic cavity resonators (`52–180 Hz` & `160–700 Hz` bell + dermal HF absorption), Vagal lung breathing HRV, and Sympathetic audio-reactive Adrenaline.
  - **Hard-Saturated & Brickwall-Compressed Sub-Bass Anchor**: Upgraded `< 110 Hz` mono `SUB KEEP` with `4 ms / 55 ms` brickwall sub leveling + asymmetric ADAA sub saturation capped at `240 Hz` so sub-bass stays glued, saturated, and rock-solid under heavy wavefolding.
  - **Wet-Lab Hemodynamic Fluid Visualizer & 40 Presets (`30 -> 40`)**: Added `8` Bio-Analog organ presets plus `Crush Overdrive 201` and `Hard Sub Slam Comp` while preserving all `30` Hybrid presets and legacy DAW chunks cleanly.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Click [ ORGANIC ] Pill` | **Switch Hybrid <-> Bio-Analog Engine** | Engages Windkessel arterial flow, Stethoscope thoracic cavity resonance, and hemodynamic fluid scope. |
  | `Click Heart or [ SLAM DIVE ]` | **Trigger Real-Time Pitch & SRR Plunge** | Plunges audio smoothly down `-24..+12 st` while sweeping filter, vessel sag, and sample rate. |
  | `Click [ MATCH ] Pill` | **Toggle Equal-Loudness Compensation** | Keeps perceived output volume consistent when auditioning hot Tube/Wavefold/Bitcrush/Organic patches. |
  | `Click Knob -> Type Number + Enter` | **Exact Numeric Value Entry** | Enter exact `%`, `bit`, `Hz`, `st`, `ms`, `BPM`, or `dB` directly on any dial (`Esc` cancels, `Spacebar` stays free for DAW transport). |


- **[`v1.1.0` (2026-11-28) — Equal-Loudness [MATCH], Phase-Aligned Dry Tap, Lock-Free Atomic Core & 30 Presets](./v1.1.0_2026-11-28.md)**
  - **K-Weighted ITU-R BS.1770-4 Equal-Loudness `[ MATCH ]` Mode**: Added a dedicated `MATCH` toggle in Filter & Master that matches wet crushed loudness to the dry signal cleanly (`±12 dB`, `-55 dBFS` room-noise freeze).
  - **Phase-Matched Parallel Wet/Dry Alignment (`ChromaDryPhaseAlign`)**: Sub-sample Lagrange fractional delay aligns the dry tap with ADAA & `2x` wavefold wet group delay, eliminating upper-mid comb filtering at `50%` parallel mix.
  - **Lock-Free Atomic Core & 30 Studio Presets**: Converted all `29` parameters to lock-free `std::atomic<float>` with `250 ms` sample-rate swap protection, trademark-clean preset bank (`24 -> 30` presets), Native Steinberg VST 3.8.1 (`47/47` PASS), Click-to-Type, CrashVault `[RECOVER]`, and `12h` `[FEEDBACK]`.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Click Heart or [ SLAM DIVE ]` | **Trigger Real-Time Pitch & SRR Plunge** | Plunges audio smoothly down `-24..+12 st` while sweeping filter & sample rate (`MS`, `BPM SYNC`, or `AUTO-ENV` / MIDI notes). |
  | `Click [ MATCH ] Pill` | **Toggle Equal-Loudness Compensation** | Keeps perceived output volume consistent when auditioning hot Tube/Wavefold/Bitcrush patches. |
  | `Click Knob -> Type Number + Enter` | **Exact Numeric Value Entry** | Enter exact `bit`, `Hz`, `st`, `ms`, `BPM`, or `dB` directly on any dial (`Esc` cancels, `Spacebar` stays free for DAW transport). |
  | `Double-Click / Right-Click Knob` | **Reset to Default** | Snaps any dial back to its calibrated baseline setting instantly. |


---

## 🛠️ Known Issues & Bug Reporting

- None currently open in v1.2.0.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
