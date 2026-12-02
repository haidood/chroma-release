# ChromaDrive (`v1.0.0`)

> **Phase-Coherent 4-Band Multiband Distortion & Saturation Sculptor**  
> 47-parameter 4-band multiband distortion workstation pairing exact double-precision Linkwitz-Riley (LR4) crossovers and phase-aligned parallel Dry/Wet with 8 anti-aliased 2x ADAA distortion engines (Warm Tape, Triode Tube, Hard Clip, Diode Fuzz, Wavefold, Rectify, Bit Crush, Sub Slam), per-band Dynamics/Bias/Width/Solo/Mute, strict Sub-Bass Mono Anchor, ITU-R BS.1770 [MATCH], and 36 studio presets.

### 🎛️ Plugin Interface (`v1.0.0`)

![ChromaDrive Live Interface](../../assets/ChromaDrive_Screen.png)

![ChromaDrive v1.0.0 Release Card](../../assets/ChromaDrive_v1.0.0_Release_Card.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 Symmetric 4-Band LR4 Crossover & Phase-Matched Parallel Dry/Wet
Cheap multiband splitters smear phase when you blend Dry and Wet back together, hollowing out vocals and snares. ChromaDrive matches every crossover band with complementary double-precision allpasses and sub-sample dry alignment so 50% parallel saturation sums cleanly with zero comb-filtering.

### 🔹 8 Anti-Aliased 2x ADAA Engines + Sub Slam & Dynamic Drive
Run warm Tape on lows, sinusoidal Wavefold or Diode grit on mids, and crispy Air saturation up top simultaneously. Negative DYN compresses peaks smoothly into the saturator (bus glue), while positive DYN pushes drive dynamically on drum and synth transients.

### 🔹 ITU-R BS.1770 [MATCH] & Sub-Bass Mono Anchor
[MATCH] keeps output volume perceptually steady (`±0.7 dB`) against the raw input when switching hot presets or boosting Input Drive, while [SUB MONO] locks Band 0 cleanly to dead-center mono for club translation.

---

## 🗂️ Version & Patch History

- **[`v1.0.0` (2026-12-02) — Launch Release: 4-Band Phase-Coherent LR4 Core, 8 ADAA Topologies & 36 Presets](./v1.0.0_2026-12-02.md)**
  - **Symmetric 4-Band LR4 Crossovers (`0.0000 dB` Clean Sum)**: Drag `X1` (`40–500 Hz`), `X2` (`250–4000 Hz`), and `X3` (`1.5–14 kHz`) directly over the live 48-bin log spectrum or type exact Hz values into Master Console crossover pills.
  - **8 Per-Band Distortion Engines + `2x HQ` Oversampling**: Independently choose `WARM TAPE`, `TRIODE TUBE`, `HARD CLIP`, `DIODE FUZZ`, `WAVEFOLD`, `RECTIFY`, `BIT CRUSH`, or `SUB SLAM` (`2.5 ms / 42 ms` FET sub glue) per band, with Bias, Dynamics, Mix, Level, M/S Width, `[S]` Solo, and `[M]` Mute.
  - **Modern 6-Pillar Suite Parity**: Phase-aligned parallel `DRY / WET`, ITU-R BS.1770 K-weighted `[MATCH]`, soft-knee ADAA `-0.3 dBFS` `[CLIP]`, lock-free `47`-parameter engine, `36` presets, Click-to-Type, CrashVault `[RECOVER]`, `12h` `[FEEDBACK]`, and Steinberg VST 3.8.1 (`47/47` PASS).

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Drag X1 / X2 / X3 on Spectrum` | **Move 4-Band Crossovers Live** | Reshape low/mid/high split points directly on the live spectrum (`Shift` on knobs/pills for fine tuning). |
  | `Click Band Zone or [B1..B4]` | **Inspect Band Transfer Curve** | Updates the live $y=f(x)$ shaper transfer curve and peak tracer for that band. |
  | `Click [ MATCH ] / [ SUB MONO ]` | **Toggle Equal-Loudness & Sub Lock** | Keeps loudness calibrated to raw dry input while pinning Band 0 strictly mono. |
  | `Click Knob or Crossover Pill -> Type + Enter` | **Exact Numeric Value Entry** | Type exact `Hz`, `%`, or `dB` directly on any of the 28 knobs or 3 crossover pills (`Esc` cancels). |


---

## 🛠️ Known Issues & Bug Reporting

- None currently open in v1.0.0.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
