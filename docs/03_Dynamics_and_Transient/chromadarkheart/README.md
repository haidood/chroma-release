# ChromaDarkHeart (`v1.1.0`)

> **Human-Engine Mandelbrot Bitcrusher, 2x Wavefolder, Sub Stack & Cardiac Pitch-Dive**  
> 29-parameter analog-grit and rhythmic plunge processor featuring 4 ADAA drive stages (Tube, 2x Wavefold, Diode, Rectifier), continuous 1.0–16.0 bit quantization (Linear, Mu-Law, Asymmetric), jittered sample-rate reduction, dual-head pitch dive with +/-12/24 st octave stack, ITU-R BS.1770 K-weighted Equal-Loudness [MATCH], and phase-aligned parallel dry/wet blending.

### 🎛️ Plugin Interface (`v1.1.0`)

![ChromaDarkHeart Live Interface](../../assets/ChromaDarkHeart_Screen.png)

![ChromaDarkHeart v1.1.0 Release Card](../../assets/ChromaDarkHeart_v1.1.0_Release_Card.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 ITU-R BS.1770 Equal-Loudness [MATCH] & Phase-Aligned Parallel Blend
Heavy bitcrushing and wavefolding can suddenly boost perceived volume by +8 dB or smear stereo highs via ADAA filter delay when mixed 50/50 with the dry signal. Toggling [MATCH] continuously measures K-weighted loudness on both paths (freezing safely below -55 dBFS) while fractional Lagrange delay aligns the dry tap so parallel grit punches cleanly with zero comb hollowing.

### 🔹 Bi-Phasic Human Cardiac Pulse & Fractional ZOH Crushing
Static lofi plugins repeat like stiff oscillators. ChromaDarkHeart synthesizes a bi-phasic lub-DUB / P-QRS-T cardiac curve synced to your project BPM (or resting heart rate) that subtly breathes into Pre-Drive, ZDF post-filter cutoff, and sample-rate reduction, keeping basslines and drums organic while holding sub-bass mono below 110 Hz.

---

## 🗂️ Version & Patch History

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

- None currently open in v1.1.0.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
