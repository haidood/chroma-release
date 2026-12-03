# ChromaCrush (`v1.0.0`)

> **Dual-Stage Spectral & Analog Bitcrusher + ADAA Waveshaper**  
> Precision dual-stage bitcrusher, sample-rate reducer, and oversampled ADAA waveshaper delivering everything from warm 12-bit vintage sampler character to surgical digital destruction with phase-matched parallel blend.

### 🎛️ Plugin Interface (`v1.0.0`)

![ChromaCrush Live Interface](../../assets/ChromaCrush_Screen.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 Bit-Depth vs. Sample-Rate Reduction (SRR)
Bit reduction lowers vertical resolution for gritty quantization texture (classic 12-bit/8-bit crunch), while Sample-Rate Reduction lowers horizontal time resolution to create metallic aliasing chimes and sci-fi ringing.

### 🔹 Oversampled ADAA Waveshaping
Anti-Derivative Anti-Aliasing smooths harsh digital foldback harmonics during heavy distortion so basslines and leads stay thick and musical instead of brittle.

---

## 🗂️ Version & Patch History

- **[`v1.0.0` (2026-11-25) — Dual-Stage Spectral/Analog Bitcrusher, 30 Studio Presets & Steinberg VST 3.8.1](./v1.0.0_2026-11-25.md)**
  - **Dual-Stage Bit/SRR + ADAA Drive Core**: Sculpt vintage 12-bit sampler warmth, asymmetric crunch, or razor-sharp digital decimation with anti-aliasing filter shaping.
  - **30 Factory Presets & Astral Slate P3 UI**: Zero static GDI+ allocations, Click-to-Type numeric entry, CrashVault `[RECOVER]`, SEH HostShield, and `47/47` Steinberg VST 3.8.1 validation.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Click Knob -> Type Number + Enter` | **Exact Numeric Value Entry** | Enter exact bit-depth, Hz, dB, or % values directly on any control (`Esc` cancels, `Spacebar` stays free for DAW transport). |
  | `Double-Click / Right-Click Knob` | **Reset to Default** | Instantly resets any dial back to its calibrated default. |


---

## 🛠️ Known Issues & Bug Reporting

- Verified 18/18 VST2 open tests and 47/47 official Steinberg VST 3.8.1 validator checks.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
