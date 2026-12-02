# ChromaDrive (`v1.1.0`)

> **Phase-Coherent 4-Band Multiband Distortion & Filter-Drive Reactor**  
> 47-parameter 4-band multiband reactor pairing exact double-precision Linkwitz-Riley (LR4) crossovers and phase-aligned parallel Dry/Wet with 16 non-redundant anti-aliased distortion & resonant filter-drive engines (Warm Tape, Triode Tube, Hard Clip, Diode Fuzz, Wavefold, Rectify, Bit Crush, Sub Slam + Creamy Filter, Acid Scream, Iron Transformer, Reso Grind, Phase Warp, Chebyshev, Class-B Crossover & Cyber Comb), Dark Blood-Red Reactor UI, ITU-R BS.1770 [MATCH], strict Sub-Bass Mono Anchor, and 52 studio presets.

### 🎛️ Plugin Interface (`v1.1.0`)

![ChromaDrive Live Interface](../../assets/ChromaDrive_Screen.png)

![ChromaDrive v1.1.0 Release Card](../../assets/ChromaDrive_v1.1.0_Release_Card.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 Symmetric 4-Band LR4 Crossover & Phase-Matched Parallel Dry/Wet
Cheap multiband splitters smear phase when you blend Dry and Wet back together, hollowing out vocals and snares. ChromaDrive matches every crossover band with complementary double-precision allpasses and sub-sample dry alignment so 50% parallel saturation sums cleanly with zero comb-filtering.

### 🔹 16 Anti-Aliased Distortion & Resonant Filter-Drive Engines
Run warm Tape on lows, sinusoidal Wavefold or Diode grit on mids, and crispy Air saturation up top simultaneously. Negative DYN compresses peaks smoothly into the saturator (bus glue), while positive DYN pushes drive dynamically on drum and synth transients.

### 🔹 ITU-R BS.1770 [MATCH] & Sub-Bass Mono Anchor
[MATCH] keeps output volume perceptually steady (`±0.7 dB`) against the raw input when switching hot presets or boosting Input Drive, while [SUB MONO] locks Band 0 cleanly to dead-center mono for club translation.

---

## 🗂️ Version & Patch History

- **[`v1.1.0` (2026-12-02) — Dark Blood-Red Reactor UI, 16 Distortion/Filter-Drive Engines & 52 Presets](./v1.1.0_2026-12-02.md)**
  - **Dark Blood-Red Reactor UI (`BLOOD REACTOR`)**: Redesigned blood-obsidian chassis, glowing crimson-to-ember transfer curve and stereo peak meters, and a grouped 16-engine band shaper selector with zero static GDI+ allocations.
  - **8 New Non-Redundant Distortion & Filter-Drive Engines (`16` Total)**: Added Liquid TPT `Creamy Filter`, Envelope `Acid Scream`, hysteresis `Iron Transformer`, reactive `Reso Grind`, self-FM `Phase Warp`, `Chebyshev` odd/even harmonic multiplier, Class-B `Crossover` pinch, and 256-sample `Cyber Comb` — all verified `< -110 dBFS` idle silence.
  - **16 New 2027 Club Bass & Winding Grinding Presets (`52` Total) + `V1`/`V2` Chunks**: Includes presets `#37`–`#52` (`2027 Winding Bass`, `Club Grinder Sub`, `Blood Reactor Bass`, `Hydraulic Neuro Wnd`, `Cyber Comb Growl`, `UK Bassline Grind`) with seamless `CHROMADRIVE_V1` 8-mode session recall.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Drag X1 / X2 / X3 Handles` | **Move Crossover Frequencies** | Drag vertical crossover lines (`Lo/Mid`, `Mid/Hi`, `Hi/Air`) directly over the live log spectrum or click a `B1..B4` pill to inspect that band's transfer curve. |
  | `Click Band Shaper `< Engine >`` | **Cycle or Pick 16 Engines** | Step through all 16 distortion and filter-drive topologies per band (`01..08` classics + `09..16` filter-drive/flux/comb) via arrows or popup menu. |
  | `Click [ MATCH ] Pill` | **Toggle ITU-R BS.1770 Auto-Gain** | Locks perceived output loudness (`+/-12 dB` slew, `-55 dBFS` freeze) when driving hot saturation or switching presets. |
  | `Click Knob -> Type Value + Enter` | **Exact Numeric Value Entry** | Type exact `Hz`, `dB`, or `%` directly on any dial or crossover handle (`Esc` cancels, `Spacebar` stays free for DAW transport). |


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

- None currently open in v1.1.0.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
