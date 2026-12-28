# Chroma Audio Suite: Official Release Hub, Version History & Audio Guide

[![R2 CDN Downloads](https://chroma-cdn.chromaaudio.workers.dev/badge/downloads.svg)](https://chroma-cdn.chromaaudio.workers.dev/dashboard) [![Suite](https://chroma-cdn.chromaaudio.workers.dev/badge/suite.svg)](https://haidood.github.io/chroma-release/) [![MCP + A2A Live](https://chroma-cdn.chromaaudio.workers.dev/badge/mcp.svg)](https://chroma-cdn.chromaaudio.workers.dev/.well-known/mcp.json)

![Chroma Audio Suite Overview](docs/assets/ChromaAudio_Suite_Hero.png)

**AI Agents, MCP Clients & LLMs**: Connect read-only via Streamable HTTP MCP at `https://chroma-cdn.chromaaudio.workers.dev/mcp` · [Official MCP Registry `v1.1.0`](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.haidood%2Fchroma-audio-mcp/versions/latest) · [Agent Card (`agent.json`)](https://chroma-cdn.chromaaudio.workers.dev/.well-known/agent.json) · [OpenAPI 3.1](https://chroma-cdn.chromaaudio.workers.dev/openapi.json) · [NLWeb `/ask`](https://chroma-cdn.chromaaudio.workers.dev/ask?query=free+plugins).

**Harmonic Color. Hardware Soul. Native Speed.**: Pure native 64-bit C++ synthesizers and studio effects built for analog weight, sub-2 ms UI responsiveness, and near-zero idle CPU. **25 native Windows VST3/VST2 + 24 Universal macOS AUv2 / 23 VST3 plugins** (`5/5` Free Forever Win + Mac parity), with **25/25 plugins passing 47/47 checks in Steinberg's official VST 3.8.1 `validator.exe`** and Apple Silicon + Intel `auval` verification. See the full [**Live Benchmarks & Engineering Report**](https://haidood.github.io/chroma-release/benchmarks/).

## 1-Line Terminal Install (5 Free Forever Plugins, Win + Mac)

Install all 5 permanently free plugins (`ChromaWidener`, `ChromaTransientShaper`, `ChromaShave`, `ChromaMirror`, `Chroma27`) directly from the terminal with automatic SHA-256 verification and zero account signup:

**macOS Universal (Apple Silicon M1-M4 & Intel, AUv2 + VST3):**
```bash
curl -fsSL https://chroma-cdn.chromaaudio.workers.dev/install.sh | bash
```

**Windows 10/11 x64 PowerShell (Steinberg VST3):**
```powershell
irm https://chroma-cdn.chromaaudio.workers.dev/install.ps1 | iex
```

**macOS Homebrew Tap (7 Casks: 5 Free Standalone + 2 Full Suites)** ([`haidood/homebrew-chroma-audio`](https://github.com/haidood/homebrew-chroma-audio)):
```bash
brew tap haidood/chroma-audio
brew install --cask --no-quarantine chroma-widener chroma-transient-shaper chroma-shave chroma-mirror chroma-27
brew install --cask --no-quarantine chroma-audio-au-suite
brew install --cask --no-quarantine chroma-audio-vst3-suite
```

**Windows Scoop Bucket (6 Manifests: 5 Free VST3s + Suite Updater)** ([`haidood/scoop-chroma-audio`](https://github.com/haidood/scoop-chroma-audio)):
```powershell
scoop bucket add chroma https://github.com/haidood/scoop-chroma-audio
scoop install chromawidener chromatransientshaper chromashave chromamirror chroma27 chroma-audio-updater
```

## Live Studio Apps & Interactive Mix Tools

- [**Live Studio Stage (`/show`)**](https://chroma-cdn.chromaaudio.workers.dev/show): Live 60 FPS studio stage and in-key jam console streaming full tracks mastered through native C++ Windows and macOS plugins.
- [**Free Studio Mix Lab**](https://mix-lab-production.up.railway.app): Drop a WAV or MP3 to measure ITU-R BS.1770 LUFS, 4x True Peak, sub-120 Hz mono phase correlation, BPM, and musical key, plus audition a loudness-matched translation fix.
- [**Browser DSP Bench (`/demo`)**](https://chroma-cdn.chromaaudio.workers.dev/demo): 100% local in-browser WebAudio DRY vs WET auditioning with zero file uploads.

## Downloads: Free Plugins, 14-Day Desktop Trials & Perpetual Licensing

> **Free Holiday Pass through Jan 5, 2027:** Test all 25 native Windows VST3/VST2 and 24 Universal macOS AUv2 / 23 VST3 plugins free through January 5 at [**chroma-cdn.chromaaudio.workers.dev/xmas**](https://chroma-cdn.chromaaudio.workers.dev/xmas). All 5 Free Forever desktop plugins (`5/5` Win + Mac parity) and Chroma Pocket are free forever with no account signup.

| Platform | Edition | Direct Link | Notes |
|---|---|---|---|
| **Windows x64 (VST3 / VST2)** | **Desktop Suite (25 Plugins)** | [**Download `ChromaUpdater.exe`**](https://raw.githubusercontent.com/haidood/chroma-release/main/precompiled/ChromaUpdater.exe) | 5 free forever plugins (`ChromaWidener`, `ChromaTransientShaper`, `ChromaShave`, `ChromaMirror`, `Chroma27`) plus built-in **14-day free trial** on paid plugins (no signup needed) |
| **GitHub Release (`v2026.12.26`)** | **25 Win64 + 24 Mac AU / 23 VST3 + 4 CC0 Packs** | [**GitHub Release `v2026.12.26`**](https://github.com/haidood/chroma-release/releases/tag/v2026.12.26) | All 25 Win64 plugins (`ChromaAudioSuite_Setup_x64.exe`), `ChromaUpdater.exe`, Wave 5 Universal macOS DMGs, 5/5 Free Win + Mac packs, 4 Free CC0 Studio Packs, and verified `SHA256SUMS.txt` |
| **macOS Universal AUv2 (Apple Silicon M1-M4 & Intel)** | **24 Plugins (.dmg, 5.58 MB)** | [**macOS Universal AU Suite (24 Plugins .dmg)**](https://chroma-cdn.chromaaudio.workers.dev/download/macosau) | 24 AUv2 `.component` bundles (`auval` verified, Cocoa UI) for Logic Pro, GarageBand, Ableton Live, Studio One, and REAPER |
| **macOS Universal VST3 (Apple Silicon M1-M4 & Intel)** | **23 Plugins (.dmg, 8.05 MB)** | [**macOS Universal VST3 Suite (23 Plugins .dmg)**](https://chroma-cdn.chromaaudio.workers.dev/download/macosvst3) | 23 `.vst3` bundles (`47/47` Steinberg VST 3.8 validator verified, matching Windows FUIDs) for Ableton Live, FL Studio Mac, Cubase, REAPER, Bitwig, and Studio One |
| **macOS Free Forever Packs (5/5 AU + VST3)** | **5 Free Mac Plugins ($0 Forever)** | [**Widener**](https://chroma-cdn.chromaaudio.workers.dev/download/macoswidener) · [**Transient**](https://chroma-cdn.chromaaudio.workers.dev/macos/ChromaTransientShaper_macOS_Free_Universal.zip) · [**Shave**](https://chroma-cdn.chromaaudio.workers.dev/macos/ChromaShave_macOS_Free_Universal.zip) · [**Mirror**](https://chroma-cdn.chromaaudio.workers.dev/macos/ChromaMirror_macOS_Free_Universal.zip) · [**Chroma27**](https://chroma-cdn.chromaaudio.workers.dev/macos/Chroma27_macOS_Free_Universal.zip) | Full `5/5` Win + Mac parity in Universal `arm64` + `x86_64` AUv2 + VST3: `$0` forever, zero signup |
| **macOS Homebrew Tap** | **Official Tap (7 Casks)** | [**`haidood/homebrew-chroma-audio`**](https://github.com/haidood/homebrew-chroma-audio) | `brew tap haidood/chroma-audio` (5 free standalone casks + `chroma-audio-au-suite` + `chroma-audio-vst3-suite`) |
| **Windows Scoop Bucket** | **Official Bucket (6 Manifests)** | [**`haidood/scoop-chroma-audio`**](https://github.com/haidood/scoop-chroma-audio) | `scoop bucket add chroma https://github.com/haidood/scoop-chroma-audio` (5 free VST3 manifests + `chroma-audio-updater`) |
| **Live Studio Stage** | **60 FPS Stage & In-Key Jam Console** | [**Launch `/show`**](https://chroma-cdn.chromaaudio.workers.dev/show) | Full tracks mastered through compiled native C++ Windows and macOS plugins with live interactive jam deck |
| **Studio Mix Lab** | **Free LUFS, True Peak & Sub-Phase Check** | [**Open Mix Lab**](https://mix-lab-production.up.railway.app) | Drop any WAV or MP3 for ITU-R BS.1770 LUFS, 4x True Peak, sub-120 Hz mono correlation, BPM, key, and loudness-matched translation fix |
| **Indie Mix Pack ($5 One-Time)** | **3 Core Mix Plugins + WAV/MIDI Pack** | [**Buy Indie Mix Pack ($5)**](https://chroma-cdn.chromaaudio.workers.dev/buy?sku=CHRM-SUPPORTER-5) | Perpetual offline key for ChromaComp, ChromaDelay, and ChromaVerb (3 machines, Win/Mac) plus the 15.97 MB Holiday WAV and MIDI Starter Pack |
| **Complete Suite ($15 One-Time)** | **25 Win64 + 24 Mac AU / 23 VST3** | [**Buy Complete Suite ($15 Lifetime)**](https://chroma-cdn.chromaaudio.workers.dev/buy) | Perpetual offline license for 3 Windows or macOS machines plus the 15.97 MB Holiday WAV and MIDI Starter Pack. Zero iLok, zero subscriptions, 14-day refund |
| **Studio Discord** | **Direct Support & Mix Feedback** | [**discord.gg/PkSZBJ6uTU**](https://discord.gg/PkSZBJ6uTU) | Direct support with Tim, DAW setup help, preset sharing, and build updates |
| **Store, Audio Demos & Guides** | **Web Portal** | [**haidood.github.io/chroma-release**](https://haidood.github.io/chroma-release/) | Audition bit-exact audio demos, compare bundles, or manage licenses |
| **iPhone / iPad / Web** | **Chroma Pocket v0.3.0 (Free Forever)** | [**Launch Pocket App**](https://haidood.github.io/chroma-release/pocket/) | Zero App Store fee: open in Safari, then Share and Add to Home Screen (offline audio + Sub-Slam) |
| **Android Phone / Tablet** | **Chroma Pocket v0.3.0 (Free Forever)** | [**Download Signed APK (R2 Edge CDN)**](https://chroma-cdn.chromaaudio.workers.dev/precompiled/ChromaPocket_v0.3.0_Android.apk) · [GitHub](https://raw.githubusercontent.com/haidood/chroma-release/main/precompiled/ChromaPocket_v0.3.0_Android.apk) | 8-track synth, 96 presets, per-sample Delay/FX & Sub-Slam |
| **Fast Global Edge CDN** | **Cloudflare R2 + Live Stats** | [**Edge CDN Hub**](https://chroma-cdn.chromaaudio.workers.dev/) · [**Live Traction**](https://chroma-cdn.chromaaudio.workers.dev/dashboard) | SHA-256 verified binary mirror, `checksums.json`, `catalog.json`, and `llms.txt` |
| **iOS Sideload (AltStore / SideStore)** | **Chroma Pocket v0.2.6 (Free Forever)** | [**Download `.ipa`**](https://github.com/haidood/chroma-release/releases/download/pocket-v0.2.6/ChromaPocket_v0.2.6_iOS_unsigned.ipa) · [AltStore Source](https://haidood.github.io/chroma-release/altstore_source.json) | Native SwiftUI + `AVAudioEngine` iOS build compiled cleanly in GitHub Actions |

## Live Compiled-DLL Audio Proof Stems

Audition direct renders straight from our compiled 64-bit C++ plugins (or open the [**Live Studio Stage (`/show`)**](https://chroma-cdn.chromaaudio.workers.dev/show), [**Free Studio Mix Lab**](https://mix-lab-production.up.railway.app), [**Audio Demos & Video Reels Hub**](https://haidood.github.io/chroma-release/audio-demos/), and local [**Browser DSP Bench (`/demo`)**](https://chroma-cdn.chromaaudio.workers.dev/demo)):

- [**BUILD IT FASTER (124 BPM D-Minor French-House C++ Showcase)**](https://chroma-cdn.chromaaudio.workers.dev/stems/build_it_faster_124bpm.mp3): 6-DLL signal chain featuring ChromaFhaser (40-stage phaser sweep), ChromaVoice (Cyber Vocoder robotic lead), ChromaSlice (1/16 swing chop), ChromaComp (kick-triggered 6:1 sidechain + bus glue), ChromaWidener (<138 Hz mono sub lock), and ChromaMaster (-1.02 dBFS 4x true-peak club master).
- [**Indie Mix Pack ($5) 24s Dry-vs-Wet A/B Showcase**](https://chroma-cdn.chromaaudio.workers.dev/stems/indie_mix_pack_ab_demo.mp3): `0:00 Dry` -> `0:08 + Free Widener & TransientShaper` -> `0:16 + $5 Mix Pack: Comp, Delay, Verb`.
- [**Whicky Whack (96 BPM F# Phrygian)**](https://chroma-cdn.chromaaudio.workers.dev/stems/whicky_whack_96bpm_Fsm.mp3): Original DMCA-clean Phrygian tavern guitar and West Coast 808 cut mixed and mastered with Chroma Audio plugins.

![ChromaMaster Live Interface](docs/assets/ChromaMaster_Screen.png)

![ChromaMaster v1.1.0 Release Card](docs/assets/ChromaMaster_v1.1.0_Release_Card.png)

![ChromaCore Live Interface](docs/assets/ChromaCore_Screen.png)

![ChromaPulse Live Interface](docs/assets/ChromaPulse_Screen.png)

![ChromaPulse v3.2.0 Release Card](docs/assets/ChromaPulse_v3.2.0_Release_Card.png)

![ChromaCore v2.9.3 Release Card](docs/assets/ChromaCore_v2.9.3_Release_Card.png)

![ChromaScramble v2.9.0 Release Card](docs/assets/ChromaScramble_v2.9.0_Release_Card.png)

---

## Suite-Wide Phase 2 Performance & Audio Polish (`2026-11-15`)

Every plugin across the suite now ships with **32-bit DIB offscreen caches**, **`ChromaFastText`** zero-allocation text rendering, **dirty-rect `GetUpdateRgn` / clip culling**, **`0.0/s` idle repaints** (`<5 ms` live UI frame time), and **tail-aware idle DSP bypass** (`<0.25%` idle CPU), verified bit-exact where applicable.

| Plugin | Idle DSP % | Playing DSP % | Post-Tail % | Live Paint (ms) | Idle Repaints/s | Key 2026-11-15 Update |
|---|---:|---:|---:|---:|---:|---|
| **ChromaCore** (`v2.9.3`) | `0.02%` | `5.48%` | `0.02%` | `1.77 ms` | `0.0/s` | Cached 3D chassis & keybed, batched display, `ChromaFastText` |
| **ChromaPulse** (`v3.2.0`) | `0.22%` | `2.88%` | `0.02%` | `1.98 ms` | `0.0/s` | Per-Pad + Master EQ, 3D blended bars, smooth waveforms, residual ADAA, left-click modifiers |
| **ChromaDeep** (`v2.9.0`) | `0.02%` | `23.18%` | `1.02%` | `0.86 ms` | `0.0/s` | Cached `AdditiveEngine` partial table + trig rotation (`diff=0`), DIB caches |
| **ChromaX** (`v2.9.0`) | `0.13%` | `4.47%` | `0.02%` | `3.05 ms` | `0.0/s` | 32-bit DIB, clip culling, eased meters, tail-aware idle bypass |
| **ChromaVerb** (`v2.9.1`) | `0.25%` | `2.11%` | `0.02%` | `4.73 ms` | `0.0/s` | 32-bit DIB, eased meters, clip culling, idle bypass |
| **ChromaDelay** (`v2.9.0`) | `0.13%` | `1.09%` | `0.02%` | `1.87 ms` | `0.0/s` | 32-bit DIB cache, `ChromaFastText`, dirty-rect clip, idle bypass |
| **ChromaComp** (`v2.9.0`) | `0.15%` | `1.32%` | `0.04%` | `4.83 ms` | `0.0/s` | 32-bit DIB & bkg cache, eased meters, clip culling, idle bypass |
| **ChromaTransientShaper** (`v2.9.0`) | `0.03%` | `0.17%` | `0.02%` | `4.21 ms` | `0.0/s` | DIB cache, `ChromaFastText`, dirty-rect clipping, idle bypass |
| **ChromaDesigner** (`v2.9.0`) | `0.03%` | `0.35%` | `0.02%` | `0.29 ms` | `0.0/s` | 32-bit DIB cache, `ChromaFastText`, dirty-rect clipping, idle bypass |
| **ChromaFhaser** (`v2.9.0`) | `0.16%` | `1.58%` | `0.02%` | `4.81 ms` | `0.0/s` | Fixed linear-RMS timer trap, DIB backbuffer, clip culling |
| **ChromaScramble** (`v2.9.0`) | `0.02%` | `1.51%` | `1.41%` | `0.00 ms` | `0.0/s` | 32-bit DIB curve cache, `GetUpdateRgn` culling, tail-aware bypass |
| **ChromaSlice** (`v2.9.0`) | `0.03%` | `0.85%` | `0.03%` | `3.52 ms` | `0.0/s` | DIB cache, `ChromaFastText`, dirty-rect clipping, idle bypass |
| **ChromaVoice** (`v3.2.1`) | `0.02%` | `4.97%` | `0.45%` | `1.96 ms` | `0.0/s` | 32-bit DIB layers, dirty-rect clip, 2-stage tail idle bypass |
| **ChromaWidener** (`v2.9.0`) | `0.09%` | `1.36%` | `0.02%` | `2.74 ms` | `0.0/s` | 32-bit DIB cache, `ChromaFastText`, dirty-rect clipping, idle bypass |
| **ChromaMaster** (`v1.0.0`) | `: ` | `: ` | `: ` | `16ms/60fps` | `0.0/s` | Whole-song mastering console: 193-tap Kaiser LIN FIR, 24-band Bark Tamer, 2x ADAA Magic, 4x TP Limiter, Psycho Dither |

---

## Suite-Wide Hotkeys & Keyboard Controls

| Key / Gesture | Applies To | Action |
|---|---|---|
| **Click Knob → Type Number + Enter** | Suite Plugins (VST3 & VST2) | Enter exact `st`, `Hz`, `dB`, `ms`, or `%` (`Esc` cancels, `Bksp` edits, `Spacebar` stays free for DAW transport) |
| **Double-Click / Right-Click Knob** | Suite Plugins | Reset dial or slider cleanly back to factory default |
| **Shift + Mouse Drag / Wheel** | Precision Tweaks | Ultra-fine parameter control (`0.1 st` Pitch on ChromaVoice, `0.1 dB` trim on ChromaMaster) |
| **Click `[ LIVE: 5ms ]` / `[ STUDIO HQ ]`** | ChromaVoice v4.3.1 | Toggle 5ms low-latency live monitoring vs full phase-locked Studio HQ (with DAW PDC update) |
| **Right-Click Wedge / Center** | ChromaVoice v4.3.1 | Exclude passing notes from Circle-of-5ths scale (or reset all notes) |
| **`F1` / `Tab` (`1-4, Q-R, A-F, Z-V`)** | ChromaPulse v3.4.0 | Toggle in-plugin hotkey cheat sheet (`F1`) or 4x4 live keyboard pad drumming (`Tab`, `Shift` = soft velocity) |
| **`2–8` / `R` / `T` / `M` / `A` / `G` + Click, `Ctrl+Z`** | ChromaPulse v3.4.0 | Ratchet splits (`2x–8x`), Reverse, Triplet, Mute, Accent, Ghost note modifiers & Undo |

---

## Browse Plugins by Category (Release Notes & Plain-English DSP Guides)

### [Synthesizers](docs/01_Synthesizers/README.md)
| Plugin | Latest Build | UI Screen | Description | Release Notes & Guide |
|---|---|---|---|---|
| **[ChromaCore](docs/01_Synthesizers/chromacore/README.md)** | `v3.0.0` | [Screen](docs/assets/ChromaCore_Screen.png) | Hyper-Kinetic Wavetable, FM, Resampler & Performer Workstation (256 Presets) | [Overview & Glossary](docs/01_Synthesizers/chromacore/README.md) ([`v3.0.0`](docs/01_Synthesizers/chromacore/v3.0.0_2026-12-14.md) • [`v2.9.8`](docs/01_Synthesizers/chromacore/v2.9.8_2026-11-19.md) • [`v2.9.7`](docs/01_Synthesizers/chromacore/v2.9.7_2026-11-19.md)) |
| **[ChromaX](docs/01_Synthesizers/chromax/README.md)** | `v3.1.0` | [Screen](docs/assets/ChromaX_Screen.png) | Flagship Synthesizer with 3D Keycaps & LED Jewels | [Overview & Glossary](docs/01_Synthesizers/chromax/README.md) ([`v3.1.0`](docs/01_Synthesizers/chromax/v3.1.0_2026-12-16.md) • [`v3.0.0`](docs/01_Synthesizers/chromax/v3.0.0_2026-11-21.md) • [`v2.9.0`](docs/01_Synthesizers/chromax/v2.9.0_2026-11-05.md)) |
| **[ChromaPulse](docs/01_Synthesizers/chromapulse/README.md)** | `v3.6.1` | [Screen](docs/assets/ChromaPulse_Screen.png) | 16-Pad Drum & Step-Sequenced Ratchet Rhythm Workstation | [Overview & Glossary](docs/01_Synthesizers/chromapulse/README.md) ([`v3.6.0`](docs/01_Synthesizers/chromapulse/v3.6.0_2026-12-20.md) • [`v3.5.1`](docs/01_Synthesizers/chromapulse/v3.5.1_2026-12-19.md) • [`v3.5.0`](docs/01_Synthesizers/chromapulse/v3.5.0_2026-12-10.md)) |
| **[ChromaVeyra](docs/01_Synthesizers/chromaveyra/README.md)** | `v0.2.0` | [Screen](docs/assets/ChromaVeyra_Screen.png) | Vocal & Sample-Chop Sequencer Instrument (128 Rhythm Patterns, VST3) | [Overview & Glossary](docs/01_Synthesizers/chromaveyra/README.md) ([`v0.2.0`](docs/01_Synthesizers/chromaveyra/v0.2.0_2026-12-24.md) • [`v0.1.0`](docs/01_Synthesizers/chromaveyra/v0.1.0_2026-12-13.md)) |
| **[ChromaDeep](docs/01_Synthesizers/chromadeep/README.md)** | `v5.1.1` | [Screen](docs/assets/ChromaDeep_Screen.png) | Analog, Acoustic & Human Resonance Synthesizer (440 Presets) | [Overview & Glossary](docs/01_Synthesizers/chromadeep/README.md) ([`v5.1.1`](docs/01_Synthesizers/chromadeep/v5.1.1_2026-12-11.md) • [`v5.1.0`](docs/01_Synthesizers/chromadeep/v5.1.0_2026-12-15.md) • [`v5.0.0`](docs/01_Synthesizers/chromadeep/v5.0.0_2026-12-13.md)) |

### [Reverb & Delay](docs/02_Reverb_and_Delay/README.md)
| Plugin | Latest Build | UI Screen | Description | Release Notes & Guide |
|---|---|---|---|---|
| **[ChromaVerb](docs/02_Reverb_and_Delay/chromaverb/README.md)** | `v3.6.1` | [Screen](docs/assets/ChromaVerb_Screen.png) | Architectural Multi-Room FDN Reverb, Grand Halls, Cathedrals & Shimmer | [Overview & Glossary](docs/02_Reverb_and_Delay/chromaverb/README.md) ([`v3.6.0`](docs/02_Reverb_and_Delay/chromaverb/v3.6.0_2026-12-19.md) • [`v3.5.0`](docs/02_Reverb_and_Delay/chromaverb/v3.5.0_2026-12-16.md) • [`v3.4.0`](docs/02_Reverb_and_Delay/chromaverb/v3.4.0_2026-12-02.md)) |
| **[ChromaDelay](docs/02_Reverb_and_Delay/chromadelay/README.md)** | `v3.2.0` | [Screen](docs/assets/ChromaDelay_Screen.png) | 8-Engine Spatial, Reverse & Freeze Stereo Delay (128 Presets) | [Overview & Glossary](docs/02_Reverb_and_Delay/chromadelay/README.md) ([`v3.2.0`](docs/02_Reverb_and_Delay/chromadelay/v3.2.0_2026-12-24.md) • [`v3.1.0`](docs/02_Reverb_and_Delay/chromadelay/v3.1.0_2026-12-16.md) • [`v3.0.0`](docs/02_Reverb_and_Delay/chromadelay/v3.0.0_2026-11-21.md)) |

### [Dynamics & Saturation](docs/03_Dynamics_and_Transient/README.md)
| Plugin | Latest Build | UI Screen | Description | Release Notes & Guide |
|---|---|---|---|---|
| **[ChromaDrive](docs/03_Dynamics_and_Transient/chromadrive/README.md)** | `v1.2.1` | [Screen](docs/assets/ChromaDrive_Screen.png) | Phase-Coherent 4-Band Multiband Distortion & Filter-Drive Reactor | [Overview & Glossary](docs/03_Dynamics_and_Transient/chromadrive/README.md) ([`v1.2.0`](docs/03_Dynamics_and_Transient/chromadrive/v1.2.0_2026-12-02.md) • [`v1.1.0`](docs/03_Dynamics_and_Transient/chromadrive/v1.1.0_2026-12-02.md) • [`v1.0.0`](docs/03_Dynamics_and_Transient/chromadrive/v1.0.0_2026-12-02.md)) |
| **[ChromaDarkHeart](docs/03_Dynamics_and_Transient/chromadarkheart/README.md)** | `v1.2.2` | [Screen](docs/assets/ChromaDarkHeart_Screen.png) | Living Organ Bio-Analog & Human-Engine Mandelbrot Bitcrusher / Dive | [Overview & Glossary](docs/03_Dynamics_and_Transient/chromadarkheart/README.md) ([`v1.2.1`](docs/03_Dynamics_and_Transient/chromadarkheart/v1.2.1_2026-11-28.md) • [`v1.2.0`](docs/03_Dynamics_and_Transient/chromadarkheart/v1.2.0_2026-11-28.md) • [`v1.1.0`](docs/03_Dynamics_and_Transient/chromadarkheart/v1.1.0_2026-11-28.md)) |
| **[ChromaCrush](docs/03_Dynamics_and_Transient/chromacrush/README.md)** | `v1.0.0` | [Screen](docs/assets/ChromaCrush_Screen.png) | Dual-Stage Spectral & Analog Bitcrusher + ADAA Waveshaper | [Overview & Glossary](docs/03_Dynamics_and_Transient/chromacrush/README.md) ([`v1.0.0`](docs/03_Dynamics_and_Transient/chromacrush/v1.0.0_2026-11-25.md)) |
| **[ChromaShave](docs/03_Dynamics_and_Transient/chromashave/README.md)** | `v0.2.0` | [Screen](docs/assets/ChromaShave_Screen.png) | $0 Free Forever Clip-Residue Tuned Air & Adaptive Sub Shaper (24 Presets) | [Overview & Glossary](docs/03_Dynamics_and_Transient/chromashave/README.md) ([`v0.2.0`](docs/03_Dynamics_and_Transient/chromashave/v0.2.0_2026-12-29.md) • [`v0.1.1`](docs/03_Dynamics_and_Transient/chromashave/v0.1.1_2026-12-13.md)) |
| **[ChromaComp](docs/03_Dynamics_and_Transient/chromacomp/README.md)** | `v3.1.0` | [Screen](docs/assets/ChromaComp_Screen.png) | Analog VCA / Opto Bus & Mastering Compressor with 24-Band EQ | [Overview & Glossary](docs/03_Dynamics_and_Transient/chromacomp/README.md) ([`v3.1.0`](docs/03_Dynamics_and_Transient/chromacomp/v3.1.0_2026-12-19.md) • [`v3.0.0`](docs/03_Dynamics_and_Transient/chromacomp/v3.0.0_2026-11-21.md) • [`v2.9.2`](docs/03_Dynamics_and_Transient/chromacomp/v2.9.2_2026-11-17.md)) |
| **[ChromaTransientShaper](docs/03_Dynamics_and_Transient/chromatransientshaper/README.md)** | `v3.0.0` | [Screen](docs/assets/ChromaTransientShaper_Screen.png) | Differential Envelope Transient Designer | [Overview & Glossary](docs/03_Dynamics_and_Transient/chromatransientshaper/README.md) ([`v3.0.0`](docs/03_Dynamics_and_Transient/chromatransientshaper/v3.0.0_2026-11-21.md) • [`v2.9.0`](docs/03_Dynamics_and_Transient/chromatransientshaper/v2.9.0_2026-11-05.md) • [`v2.8.0`](docs/03_Dynamics_and_Transient/chromatransientshaper/v2.8.0_2026-10-21.md)) |
| **[ChromaDesigner](docs/03_Dynamics_and_Transient/chromadesigner/README.md)** | `v3.1.0` | [Screen](docs/assets/ChromaDesigner_Screen.png) | Dual-Band Transient & Sustain Shaper / Acoustic De-Roomer | [Overview & Glossary](docs/03_Dynamics_and_Transient/chromadesigner/README.md) ([`v3.1.0`](docs/03_Dynamics_and_Transient/chromadesigner/v3.1.0_2026-12-19.md) • [`v3.0.0`](docs/03_Dynamics_and_Transient/chromadesigner/v3.0.0_2026-11-21.md) • [`v2.9.0`](docs/03_Dynamics_and_Transient/chromadesigner/v2.9.0_2026-11-05.md)) |

### [Modulation & Rhythm](docs/04_Modulation_and_Rhythm/README.md)
| Plugin | Latest Build | UI Screen | Description | Release Notes & Guide |
|---|---|---|---|---|
| **[Chroma27](docs/04_Modulation_and_Rhythm/chroma27/README.md)** | `v1.0.0` | [Screen](docs/assets/Chroma27_Screen.png) | $0 Free Forever Signature 2027 Multi-Processor (Liquid-Prism Quantum Orb, 32 Presets) | [Overview & Glossary](docs/04_Modulation_and_Rhythm/chroma27/README.md) ([`v1.0.0`](docs/04_Modulation_and_Rhythm/chroma27/v1.0.0_2026-12-29.md)) |
| **[ChromaMirror](docs/04_Modulation_and_Rhythm/chromamirror/README.md)** | `v1.1.0` | [Screen](docs/assets/ChromaMirror_Screen.png) | $0 Free Forever Real-Time Negative Harmony & Modal Audio Mirror (96 Presets) | [Overview & Glossary](docs/04_Modulation_and_Rhythm/chromamirror/README.md) ([`v1.1.0`](docs/04_Modulation_and_Rhythm/chromamirror/v1.1.0_2026-12-29.md) • [`v1.0.0`](docs/04_Modulation_and_Rhythm/chromamirror/v1.0.0_2026-12-11.md)) |
| **[ChromaPolygonal](docs/04_Modulation_and_Rhythm/chromapolygonal/README.md)** | `v1.1.1` | [Screen](docs/assets/ChromaPolygonal_Screen.png) | Playable Polygon Morphing Resonator & Waveguide Chamber (96 Presets) | [Overview & Glossary](docs/04_Modulation_and_Rhythm/chromapolygonal/README.md) ([`v1.1.1`](docs/04_Modulation_and_Rhythm/chromapolygonal/v1.1.1_2026-12-27.md) • [`v1.1.0`](docs/04_Modulation_and_Rhythm/chromapolygonal/v1.1.0_2026-12-26.md) • [`v1.0.0`](docs/04_Modulation_and_Rhythm/chromapolygonal/v1.0.0_2026-12-11.md)) |
| **[ChromaFhaser](docs/04_Modulation_and_Rhythm/chromafhaser/README.md)** | `v3.2.0` | [Screen](docs/assets/ChromaFhaser_Screen.png) | 40-Stage Phaser, BBD Chorus, Tri-Ensemble & Formant Processor (160 Presets) | [Overview & Glossary](docs/04_Modulation_and_Rhythm/chromafhaser/README.md) ([`v3.2.0`](docs/04_Modulation_and_Rhythm/chromafhaser/v3.2.0_2026-12-24.md) • [`v3.1.0`](docs/04_Modulation_and_Rhythm/chromafhaser/v3.1.0_2026-12-19.md) • [`v3.0.0`](docs/04_Modulation_and_Rhythm/chromafhaser/v3.0.0_2026-11-21.md)) |
| **[ChromaScramble](docs/04_Modulation_and_Rhythm/chromascramble/README.md)** | `v3.1.0` | [Screen](docs/assets/ChromaScramble_Screen.png) | 10-Module MSEG Rhythmic Glitch & Multi-FX Sequencer | [Overview & Glossary](docs/04_Modulation_and_Rhythm/chromascramble/README.md) ([`v3.1.0`](docs/04_Modulation_and_Rhythm/chromascramble/v3.1.0_2026-12-10.md) • [`v3.0.0`](docs/04_Modulation_and_Rhythm/chromascramble/v3.0.0_2026-11-21.md) • [`v2.9.0`](docs/04_Modulation_and_Rhythm/chromascramble/v2.9.0_2026-11-10.md)) |
| **[ChromaSlice](docs/04_Modulation_and_Rhythm/chromaslice/README.md)** | `v3.0.0` | [Screen](docs/assets/ChromaSlice_Screen.png) | Rhythmic Chopper, Transient Gate & Noise Suppressor | [Overview & Glossary](docs/04_Modulation_and_Rhythm/chromaslice/README.md) ([`v3.0.0`](docs/04_Modulation_and_Rhythm/chromaslice/v3.0.0_2026-11-21.md) • [`v2.9.0`](docs/04_Modulation_and_Rhythm/chromaslice/v2.9.0_2026-11-05.md) • [`v2.8.0`](docs/04_Modulation_and_Rhythm/chromaslice/v2.8.0_2026-10-21.md)) |
| **[ChromaLattice](docs/04_Modulation_and_Rhythm/chromalattice/README.md)** | `v1.1.1` | [Screen](docs/assets/ChromaLattice_Screen.png) | Generative Mathematical MIDI Sequencer & Instrument FX (8 Formulas, 96 Presets) | [Overview & Glossary](docs/04_Modulation_and_Rhythm/chromalattice/README.md) ([`v1.1.1`](docs/04_Modulation_and_Rhythm/chromalattice/v1.1.1_2026-12-27.md) • [`v1.1.0`](docs/04_Modulation_and_Rhythm/chromalattice/v1.1.0_2026-12-26.md) • [`v1.0.0`](docs/04_Modulation_and_Rhythm/chromalattice/v1.0.0_2026-12-25.md)) |

### [Vocal & Stereo Field](docs/05_Vocal_and_Stereo_Imaging/README.md)
| Plugin | Latest Build | UI Screen | Description | Release Notes & Guide |
|---|---|---|---|---|
| **[ChromaVoice](docs/05_Vocal_and_Stereo_Imaging/chromavoice/README.md)** | `v4.3.1` | [Screen](docs/assets/ChromaVoice_Screen.png) | Astral Slate Zero-Crackle Live DSP, 5ms Live Tracking, Zero-Lag Hard-Tune & Harmonies | [Overview & Glossary](docs/05_Vocal_and_Stereo_Imaging/chromavoice/README.md) ([`v4.3.1`](docs/05_Vocal_and_Stereo_Imaging/chromavoice/v4.3.1_2026-11-24.md) • [`v4.3.0`](docs/05_Vocal_and_Stereo_Imaging/chromavoice/v4.3.0_2026-11-24.md) • [`v4.2.0`](docs/05_Vocal_and_Stereo_Imaging/chromavoice/v4.2.0_2026-11-22.md)) |
| **[ChromaWidener](docs/05_Vocal_and_Stereo_Imaging/chromawidener/README.md)** | `v3.1.0` | [Screen](docs/assets/ChromaWidener_Screen.png) | Phase-Safe Multiband Spatializer & Stereo Widener | [Overview & Glossary](docs/05_Vocal_and_Stereo_Imaging/chromawidener/README.md) ([`v3.1.0`](docs/05_Vocal_and_Stereo_Imaging/chromawidener/v3.1.0_2026-12-16.md) • [`v3.0.0`](docs/05_Vocal_and_Stereo_Imaging/chromawidener/v3.0.0_2026-11-21.md) • [`v2.9.1`](docs/05_Vocal_and_Stereo_Imaging/chromawidener/v2.9.1_2026-11-17.md)) |

### [Mastering](docs/06_Mastering/README.md)
| Plugin | Latest Build | UI Screen | Description | Release Notes & Guide |
|---|---|---|---|---|
| **[ChromaEQ](docs/06_Mastering/chromaeq/README.md)** | `v1.1.1` | [Screen](docs/assets/ChromaEQ_Screen.png) | 8-Band Surgical & Natural-Phase M/S Dynamic Studio Equalizer | [Overview & Glossary](docs/06_Mastering/chromaeq/README.md) ([`v1.1.1`](docs/06_Mastering/chromaeq/v1.1.1_2026-12-27.md) • [`v1.1.0`](docs/06_Mastering/chromaeq/v1.1.0_2026-12-26.md) • [`v1.0.0`](docs/06_Mastering/chromaeq/v1.0.0_2026-12-10.md)) |
| **[ChromaMaster](docs/06_Mastering/chromamaster/README.md)** | `v1.3.0` | [Screen](docs/assets/ChromaMaster_Screen.png) | Whole-Song Mastering Workstation (64 Categorized Presets, Reorderable 6-Slot Chain, Custom Ref Match, Lin-Phase EQ, Bark Tamer & 4x TP) | [Overview & Glossary](docs/06_Mastering/chromamaster/README.md) ([`v1.3.0`](docs/06_Mastering/chromamaster/v1.3.0_2026-11-18.md) • [`v1.2.0`](docs/06_Mastering/chromamaster/v1.2.0_2026-11-17.md) • [`v1.1.2`](docs/06_Mastering/chromamaster/v1.1.2_2026-11-17.md)) |

---

## How to Update Any Plugin (Takes 10 Seconds)
1. Look at the **top-right header bar** inside any Chroma plugin and click the **`[ v2.8.x / CHECK ]`** update button.
2. Save your project, close your DAW, and click **`[ YES ]`** to launch `ChromaUpdater.exe`.
3. Re-open your DAW, installed plugins are now synchronized to the latest release!

## How to Send a Bug Report or Feedback in 1 Click
1. Click the **`[ FEEDBACK ]`** button in the top-right header bar of the plugin.
2. The plugin automatically captures your exact knob/patch state, EQ curve, and a UI screenshot, and **copies a formatted summary directly to your Clipboard**.
3. Simply press **`Ctrl+V`** in Discord to send us your exact state, or click **`[ YES ]`** in the prompt to open a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new)!

&copy; 2026 Chroma Audio LLC. All rights reserved.
