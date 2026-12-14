# ChromaEQ (`v1.1.1`)

> **8-Band Surgical & Natural-Phase M/S Dynamic Studio Equalizer**  
> A complete mixing and mastering parametric EQ housed in bead-blasted anodized aluminum with knurled metal dials, 1-swipe plot band creation, forgiving node targets, Natural Analog Air (NAT 2X), TIGHT adaptive dynamic carving, 6-96 dB/oct brickwall slopes, Stereo/Mid/Side/Left/Right routing & soloing, [MATCH], 2048-pt FFT peak hold, and 64 studio presets.

### 🎛️ Plugin Interface (`v1.1.1`)

![ChromaEQ Live Interface](../../assets/ChromaEQ_Screen.png)

![ChromaEQ v1.1.1 Release Card](../../assets/ChromaEQ_Screen.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 Per-Band Mid/Side, Left/Right & Stereo Routing
Shape any of the 8 bands in Stereo, Mid (center kick/snare/vocal), or Side (stereo air and width) cleanly without touching the opposite channel.

### 🔹 Per-Band Dynamic EQ & Loudness [MATCH]
Pull down harsh resonances or open up punch only when the signal peaks, while [MATCH] keeps volume calibrated when toggling your curve.

---

## 🗂️ Version & Patch History

- **[`v1.1.1` (2026-12-27) — Anodized Aluminum Hardware Skin & Effortless Clicking Ergonomics](./v1.1.1_2026-12-27.md)**
  - **Fluid EQ Graph & Button Clicking**: Added 1-swipe click-drag band creation on empty space, enlarged 24px node hitboxes, disabled-selected band click-to-enable, vertical Q dragging on HPF/LPF/Notch nodes, zero dropped rapid clicks, and live hover highlights on every button.
  - **Machined Aluminum Rack Chassis & Knurled Dials**: Neutralized UI to dark brushed aluminum with tactile LED switches, 24-flute knurled knobs in counterbore wells, sunken value slots, and restrained Signal Amber & Brushed Silver curves.

- **[`v1.1.0` (2026-12-26) — Natural Analog Air (NAT 2X), TIGHT Dynamic Carving, 6–96 dB/oct Slopes & Stereo Solo](./v1.1.0_2026-12-26.md)**
  - **Natural Analog High-End (`[NAT 2X]`)**: Adds silky, uncramped analog curves up past 20 kHz so top-end shelves and air bells open up cleanly without harsh digital squeezing.
  - **TIGHT Adaptive Curves & `6–96 dB/oct` Brickwall Slopes**: `[TIGHT]` automatically focuses resonance on boosts and dynamic cuts to isolate resonant spikes without scooping neighboring body; expands cut slopes from gentle `6 dB/oct` up to razor-sharp `96 dB/oct` and Q up to `36`.
  - **Stereo Band Solo + High-Res 2048-pt Analyzer**: Audition isolated stereo image cleanly on any band, backed by a sharp 2048-point live FFT analyzer with peak-hold trace and full backwards project compatibility.

- **[`v1.0.0` (2026-12-10) — Launch Release: 8-Band M/S & Dynamic EQ + 64-Preset Bus Vault](./v1.0.0_2026-12-10.md)**
  - **8 Parametric M/S & Dynamic Bands**: Bell, Low/High Shelf, HPF/LPF (`12–48 dB/oct`), Notch, and Tilt shapes with instant `STEREO / MID / SIDE / L / R` routing.
  - **64 Studio Presets in 10 Categories**: Ready-made curves for Master Bus, Mix Bus, Drum Bus, Synth & Keys, Vocal Bus, Bass & 808, Kick & Snare, Guitars & Strings, Mid/Side, and Surgical.
  - **Studio Hardware Workflow**: Direct node dragging (`Shift` fine), wheel Q, double-click to add bands, `[MATCH]` loudness calibration, `A/B`, `Ctrl+Z`, Click-to-Type numbers, CrashVault, and VST 3.8.1 certification.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Double-Click / Drag Node` | **Create & Sculpt Bands** | Double-click empty canvas to activate a band, drag nodes (`Shift` fine), mousewheel Q, right-click node to cycle ST/MID/SIDE/L/R. |
  | `Click Knob -> Type + Enter` | **Exact Numeric Value Entry** | Type `Hz`, `dB`, `Q`, or `%` on any dial (`Esc` cancels, `Spacebar` stays free for DAW transport). |


---

## 🛠️ Known Issues & Bug Reporting

- None currently open in v1.1.1.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
