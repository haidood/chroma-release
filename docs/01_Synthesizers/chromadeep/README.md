# ChromaDeep (`v5.1.0`)

> **Monolith + Human Resonance Edition — 2× Analog/FM Fractal Lattice Synth (440 Presets)**  
> Flagship monochrome obsidian & brushed-titanium synthesizer featuring true 2× oversampled 4-pole inter-stage tube Ladder filtering, 2× oversampled 2-Op FM, sub-protected (>140 Hz) quadrature BBD Analog Stereo Ensemble Chorus, 8×8 Fast Walsh-Hadamard Unitary Modulated Shimmer Reverb (+12 st), live 60 FPS animated knob modulation arcs, instant [A/B] compare, 24-step Ctrl+Z/Ctrl+Y undo/redo, Concept K/L/M/N architectural 3D worlds, and 440 Grammy & Human Resonance zero-leak presets inside the in-canvas DEEP VAULT (82.7/100 mean, 276/440 >=80, 32.1% max 8v CPU, 18/18 DSP tests, 47/47 Steinberg VST 3.8.1).

### 🎛️ Plugin Interface (`v5.1.0`)

![ChromaDeep Live Interface](../../assets/ChromaDeep_Screen.png)

---

## 📚 Tech-to-Music Translator (How It Actually Works in Plain English)

### 🔹 2× Oversampled ZDF Tube Ladder, 2× FM, BBD Chorus & 8×8 Hadamard Shimmer
True 2× oversampled 4-pole inter-stage tube Ladder filtering and 2× oversampled 2-Op FM eliminate high-octave aliasing and Nyquist cramping, backed by a sub-protected (>140 Hz) quadrature BBD Analog Stereo Ensemble Chorus, constant-power Parallel Air Prism, and an 8×8 Fast Walsh-Hadamard FDN reverb with click-free +12 st Hann-windowed octave shimmer.

### 🔹 440 Presets: #385 APEX, 15 Crown Jewels & 40 Human Resonance Patches (#401–#440)
Every preset is wired across 10 expressive studio archetypes with bespoke 16-slot velocity-bloom, Mod Wheel, keytrack, dual irrational LFO (down to 0.10 Hz human HRV breathing), and dual non-looping MSEG matrices—led by #385 Aether Monolith [APEX], 15 [CROWN] flagships (#386–#400), and 40 soul-stirring [HUMAN] patches (#401–#440: Voice/Choir, Organic Wood/Guitar/Cello/Felt, Biophysical Solfeggio/432/528 Hz Sanctuaries & Storytelling), achieving an 82.7/100 studio audit mean (276/440 >= 80, peak 32.1% 8-voice CPU).

### 🔹 Live 60 FPS Knob Mod Rings, [A/B] Compare, Ctrl+Z & DEEP VAULT
Real-time animated outer modulation sweep arcs and comet pips ride on the 3D knurled obsidian dials while playing; compare tweaks instantly with [A/B] or step back/forward with 24-step Ctrl+Z/Ctrl+Y, and audition all 440 presets across 15 categories inside the non-modal in-canvas DEEP VAULT.

---

## 🗂️ Version & Patch History

- **[`v5.1.0` (2026-12-15) — Human Resonance Edition: 440 Presets (+40 Soul-Stirring Voice, Acoustic, Heart-Coherence & Storytelling Patches) & 14 // HUMAN RESONANCE Vault](./v5.1.0_2026-12-15.md)**
  - **40 New Human Resonance Presets (`#401–#440`, Expanding `DEEP VAULT` to `440` Presets — A=440 Hz Symmetry)**: Added 4 balanced 10-preset pillars in pure-`constexpr` `ChromaDeepPresetBank.h` — *Human Voice, Breath & Choir* (`Warm Chest Hum`, `Whispered Alto Lullaby`, `Cathedral Breath Choir`, `Tibetan Overtone Chant`), *Organic Acoustic, Wood & Real-Touch* (`Porch Rhythm Guitar`, `Nylon Fingerstyle Warm`, `Cedar Chest Cello`, `Intimate Felt Lullaby`, `Hammered Cedar Dulcimer`), *Biophysical & Heart-Coherence Sanctuaries* (`528 Hz Heart Coherence`, `174 Hz Vagus Grounding`, `432 Hz Alpha Flow`, `432 Hz Midnight Empathy`, full Solfeggio `285..963 Hz`), and *Emotional Human Storytelling* (`Nostalgia Tape Memory`, `Quiet Tears Cello`, `Ocean Breath Strings`, `Homecoming Warm Brass`).
  - **Biological Breath LFO Preservation (`0.08–0.24 Hz`) & Studio Archetype Precision**: Exempted `#401–#440` from the `0.28 Hz` LFO floor so genuine human lung breathing (`4–10s` per breath) and `0.10 Hz` HRV coherence sweeps breathe untouched, refined `ApplyGrammyStudioArchitecture` for acoustic guitar/dulcimer/upright/vocal formants, and lifted the full 440-preset Grammy audit mean from `82.06` → **`82.69 / 100`** (`276/440 >= 80`, `0` clips `> 1.45`, `32.1%` peak 8-voice CPU).
  - **15-Category `DEEP VAULT` (`14 // HUMAN RESONANCE`) + `[HUMAN]` Badges & Full Certification**: Expanded the non-modal in-canvas `DEEP VAULT` rail cleanly to 15 zero-scroll categories (`VAULT_CAT_ROW = 29 px`), added luminous `[HUMAN]` card pills, wired all 11 biophysical/432/Solfeggio human presets into the `HEALING` filter, and verified `18/18` lattice tests, `18/18` suite VST2 smoke, and `47/47` Steinberg VST 3.8.1 certification.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `DEEP VAULT -> `14 // HUMAN RESONANCE`` | **40 New Human-Resonating Patches (`#401–#440`)** | Audition 4 pillars of deeply human sound — Voice & Choir Formants, Organic Wood/Guitar/Cello/Felt Keys, Biophysical Heart-Coherence & Solfeggio Sanctuaries, and Emotional Storytelling — badged `[HUMAN]`. |
  | `Play `#421 528 Hz Heart Coherence`` | **0.10 Hz HRV Breathing + Schumann 7.83 Hz** | Engineered around the 6-breaths/minute (`0.10 Hz`) heart-rate-variability coherence cadence paired with `528 Hz` Miracle tuning and `7.83 Hz` Earth binaural resonance. |
  | `Play `#401–#440` Soft -> Hard` | **89.0/100 Mean Musicality Across New Bank** | All 40 Human Resonance presets respond organically to velocity and Mod Wheel, with `#440 Homecoming Warm Brass` (`97.2/100`) and `#402 Whispered Alto Lullaby` (`96.9/100`) entering the all-time Top 10. |


- **[`v5.0.0` (2026-12-13) — Monolith Flagship Edition: 2× Oversampled Ladder & FM, BBD Stereo Chorus, 400 Presets (15 Crown Jewels), Live Mod Rings, [A/B] & Ctrl+Z](./v5.0.0_2026-12-13.md)**
  - **True `2×` Oversampled ZDF 4-Pole Tube Ladder & `2×` Oversampled 2-Op FM**: Upgraded `AnalogFilter` with midpoint-interpolated `2×` oversampling (`tan(π·fc/(2·sr))` + inter-stage tube saturation) to eliminate Nyquist cramping and glassy high-register resonance, and upgraded `FM2OpCore` to `2×` oversampled modulation for alias-free high-octave FM bells, brass, and basses.
  - **Sub-Protected (`> 140 Hz`) Quadrature BBD Analog Stereo Ensemble Chorus**: Zero-allocation dual-tap 90° quadrature analog BBD ensemble with a `140 Hz` high-pass sub-protection filter—giving pads, strings, choirs, keys, and leads wide vintage stereo silk while keeping mono basses and 808s laser-focused.
  - **400 Presets (+15 Handcrafted Grammy Crown Jewels `#386–#400`) & 82.1/100 Audit**: Added 15 album-anchor Crown Jewels pinned directly beneath `#385 Aether Monolith [APEX]` inside `DEEP VAULT` (`#386 Sovereign Brass Monolith`, `#387 Velvet Midnight Tines`, `#388 Platinum 808 Earthquake`, `#389 Cathedral Choir Eternal`, `#390 Obsidian Piano Noir`, `#400 Omega Supernova Finale` & more), pushing the 400-preset studio audit to **`82.06 / 100`** (`242/400 >= 80`, `360/400 >= 70`, peak `30.4%` 8-voice CPU under the `45%` ceiling).
  - **Live 60 FPS Animated Knob Modulation Rings + `[A/B]` Compare + `24-Step Ctrl+Z/Ctrl+Y`**: Added lock-free post-modulation telemetry driving glowing outer sweep arcs and comet pips on `CUTOFF`, `RESONANCE`, `DRIVE`, `SPACE`, and `GROWTH`, a Rule-11 mutually exclusive `[A/B]` pill in Tier 1, and a 24-step undo/redo stack — verified `18/18` lattice tests, `18/18` suite VST2 smoke, and `47/47` Steinberg VST 3.8.1 validation.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Tier 1 `[ A/B ]` Pill` | **Instant A/B Patch Compare** | Snapshots all 109 parameters so you can A/B sound-design edits against your baseline in one click without losing your spot. |
  | ``Ctrl+Z` / `Ctrl+Y`` | **24-Step Undo / Redo History** | Step cleanly backward or forward through knob tweaks, preset switches, and mutations with automatic DAW automation sync. |
  | `DEEP VAULT -> `[APEX]` & `[CROWN]`` | **400 Record-Ready Presets (15 New Flagships)** | Audition `#385 Aether Monolith [APEX]` and 15 new Grammy Crown Jewels (`#386 Sovereign Brass Monolith` through `#400 Omega Supernova Finale`) with live 60 FPS modulation rings on the obsidian dials. |


- **[`v4.9.0` (2026-12-12) — Grammy Edition: 385 Re-Engineered Expressive Presets, 8×8 Hadamard Shimmer Reverb & True Octave Phases](./v4.9.0_2026-12-12.md)**
  - **True 8×8 Fast Walsh-Hadamard Modulated FDN Reverb + Click-Free `+12 st` Shimmer**: Upgraded `ChromaStudioReverb` to a unitary orthogonal 8×8 Hadamard matrix with dual-quadrature modulation (zero metallic ringing), 6 real acoustic space geometries (`Room`, `Chamber`, `Hall`, `Cathedral`, `Plate`, `Ambient`), real `LowCut`/`HighCut` tone shaping, and dual-Hann crossfaded `+12 st` octave shimmer.
  - **All 385 Presets Re-Engineered Across 10 Grammy Production Archetypes**: Wired bespoke 16-slot modulation matrices (velocity-to-cutoff/FM/drive/morph, multi-destination Mod Wheel, keytracking, irrational-ratio LFO2, non-looping MSEG1+2, dynamic reverb-energy delay damping), constant-power `-3 dB` Parallel Air Prisms, stereo counter-panning, and space-matched reverbs/ducked delays — jumping the 385-preset studio audit from `69.83` → **`81.29 / 100`** (`>= 80` elite tier `66 → 223 / 385`).
  - **True Independent Octave Phases (`Additive` & `FM`) + Enhanced `Formant` Filter**: Fixed `AdditiveEngine` (Gen 2) and `FM2OpCore` (Gen 3) independent phase accumulators so `-12/+7/+12` octave layering is 100% pitch-exact, upgraded `FILTER_FORMANT` to blend warm chest fundamental + resonant vocal formants, and verified `17/17` tests, `0/385` runaway tails, `0/385` retrigger bugs, and `47/47` Steinberg VST 3.8.1 validation.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Play Soft -> Hard Velocity` | **16-Slot Expressive Velocity Bloom** | All 385 presets now respond organically to touch—velvet warmth at low velocity, blooming ladder/FM brilliance and drive when you dig in. |
  | `Ride Mod Wheel (CC1)` | **Multi-Destination Grammy Performance Macro** | Push Mod Wheel during choruses or drops to simultaneously sweep filter cutoff, FM index / wavetable morph, and analog drive (89.4/100 avg Mod Wheel drama). |
  | `DEEP VAULT -> 14 Categories / 5 Filters` | **385 Record-Ready Zero-Leak Presets** | Audition 223 elite-tier (`>= 80/100`) pads, bells, tape keys, mono subs/808s, cinema brass, 57 Crystal Morph Arps, and 41 Healing/Solfeggio sanctuaries. |


- **[`v4.8.0` (2026-12-11) — Concept K/L/M/N Overhaul, #385 Aether Monolith (APEX), DEEP VAULT (385 Presets) & DSP Stability](./v4.8.0_2026-12-11.md)**
  - **Full Concept K / L / M / N Architectural Visual Overhaul**: Custom wide geometric vector `CHROMADEEP` wordmark, dark brushed-aluminum header, top-lit brushed-titanium 8-knob console, 3D 19-flute knurled obsidian knobs with platinum collars, sculpted gunmetal keyboard & cylindrical Pitch/Mod rollers (0% per-frame cached deck), plus upgraded 3D stages (`42×18` U-canyon Seismic Topography w/ mirror reflections, razor 9-string Monolith Harp w/ 9-ring contours, unobstructed floating 32×32 Chladni Plate, and 18-rib double-truss Architectural Vault w/ 6-layer Gaussian laser aisle).
  - **#385 `Aether Monolith` (APEX Deep-Learned Flagship) & 385-Preset `DEEP VAULT`**: Expanded from 56 to 385 zero-leak presets inside a non-modal, double-buffered in-canvas browser (57 Crystal Morph Arps, 41 Healing/Solfeggio sanctuaries, 19 Humanity Pulse 2026, 128 Abyssal Deep Vault), led by `#385 Aether Monolith` discovered via a 5-Model Deep Residual Neural Surrogate + 20-Dim CMA-ES over 1,400+ live renders (`24.1%` 8-voice CPU).
  - **BIBO Delay Feedback Stability Guard & 0/385 Mono Retrigger Fix**: Normalized `DELAY_TAPE` (`×0.80`) & `DELAY_BBD` (`×0.87`) small-signal saturation to exact unity with an automatic BIBO loop-gain ceiling for positive Delay EQ boosts (0/385 runaway tails), and fixed mono release-tail envelope retriggering across all 385 presets (`17/17` lattice tests + `47/47` Steinberg VST3 validator pass).

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Click Preset Pill -> DEEP VAULT` | **In-Canvas 385-Preset Browser** | Browse 14 categories and 5 instant filters (`ALL`, `CRYSTAL ARP`, `HEALING`, `PULSE 26`, `ABYSSAL`) with #385 `Aether Monolith` pinned at the top while playing the live keyboard deck underneath. |
  | `Tier 2 `< SHAPE >` & `[ ARP ]`` | **Concept K–N Worlds & 57 Crystal Arps** | Switch across 12 acoustic shapes (including Seismic Topography, Monolith Harp, Chladni Plate, Ferrofluid Spike & Architectural Vault) and 6 Crystal Morph Arp engines (`#105–#108`). |
  | `Click Any 3D Knob -> Type Value` | **Machined Knobs + Click-to-Type** | 3D jet-obsidian knurled dials with brushed platinum bevel collars; type exact values (`Enter` commits, `Esc` cancels, DAW Spacebar passes through cleanly). |


- **[`v4.3.0` (2026-12-04) — 12 Organic Geometric Shapes, 432 Hz/Solfeggio Tunings, Binaural Entrainment & 56 Zero-Leak Presets](./v4.3.0_2026-12-04.md)**
  - **12 DAW-Automatable Organic Geometric Shapes (`Shape` Param #102)**: Replaced static stage tabs with 12 sculptural geometric cores (`Obsidian Prism`, `Chladni Plate`, `Basalt Origami`, `Nautilus Spiral`, `Ferrofluid Spikes`, `Voronoi Cells`, `Architectural Vault`, `Torsion Helix`, `Radiolaria Shell`, `Geodesic Dome`, `Coral Branch`, `Tectonic Monolith`) wired directly into `AcousticBodyCore` modal ratios, dispersion stereo boost, and drive bias.
  - **432 Hz, Full Solfeggio Healing Tunings (`Tuning` #103) & True-Stereo Binaural Entrainment (`BinHz` #104)**: Added 12 exact-ratio tuning standards (`440 Hz`, `432 Hz`, `174 Hz Grounding`, `285 Hz Renewal`, `396 Hz Liberation`, `417 Hz Transform`, `528 Hz Solar Harmony`, `639 Hz Emotional Connection`, `741 Hz Awakening`, `852 Hz Clarity`, `963 Hz Crown`, `444 Hz Crystal`) and 9 phase-continuous L/R frequency-split binaural beat modes (`Delta 2 Hz` through `Gamma 40 Hz`, including `Schumann 7.83 Hz`).
  - **56 Presets (`0..55`) & 100% Zero-Leak State Isolation**: Added 16 genre/organic patches (`32..47`) + 8 themed Healing/Binaural presets (`48..55`: `432 Hz Basalt Sanctuary`, `528 Hz Solar Heart Pad`, `174 Hz Earth Sub Ground`, `639 Hz Emotional Bond`, `741 Hz Lucid Awakening`, `396 Hz Release Drift`, `852 Hz Obsidian Clarity`, `963 Hz Crown Stillness`), and enforced a full engine/voice/LFO/filter/Reverb/Delay/Distortion/Macro/ModMatrix reset on every preset load so unsaved user edits never leak across presets.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Tier 1 `[ 440 Hz ]` + `[ BIN OFF ]`` | **12 Healing Tunings & 9 Binaural Modes** | Switch between 440 Hz Concert, 432 Hz Natural Resonance, all 9 Solfeggio healing frequencies (`174..963 Hz`), and `444 Hz`, paired with Delta/Theta/Schumann 7.83 Hz/Alpha/Beta/Gamma true-stereo binaural entrainment. |
  | `Tier 2 `< 01 // OBSIDIAN PRISM >`` | **12 Organic Geometric Shapes** | Switch or DAW-automate (`Shape` #102) across 12 organic geometric forms—changing both the 3-mode Stereo Acoustic Body resonator and the monochrome 3D stage live. |
  | `[ PRESETS v ] (3-Column Bank)` | **56 Curated Zero-Leak Presets** | Audition 8 Basalt showcases, 24 classics, 16 organic genre patches, and 8 Healing/Binaural presets with 100% full-engine & FX state isolation on every load. |


- **[`v4.2.2` (2026-12-03) — Authentic Concept L Minimalist Stage, Machined Brushed-Metal 3D Knobs & Solid Obsidian Prisms](./v4.2.2_2026-12-03.md)**
  - **Authentic Concept L Minimalist Rebuild**: Relocated the Formula Pill, `[HARP | PLATE | ORIGAMI]` switcher, `[PER-NOTE DNA] [PLANT] [MUTATE] [RESET]`, and `[ENGINE v]` cleanly into Tier 2, opening a completely unobstructed `1144×410` sculptural 3D stage.
  - **Machined Brushed-Gunmetal Trench & True 3D Cylindrical Knobs**: Rebuilt all 8 performance dials with lower fluted black barrels, shifted brushed-anodized metal top caps with conical sheen, 32 hairline perimeter ticks, and minimalist bottom-only labels.
  - **Solid 3-Facet Obsidian Prisms & 9-Strand Silver Harp Ribbon**: Replaced dense spiderweb crystal triangles with beveled 3-facet dark-obsidian monolith prisms flanking a 9-strand luminous silver harp ribbon over a calm, high-density `48×20` source-fading wireframe.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `[ ENGINE v ] + [ HARP | PLATE | ORIGAMI ]` | **Clean Tier 2 Control Bar** | Leaves the entire 3D sculptural viewport 100% unobstructed while giving 1-click access to stage styles and all 7 inner engine tabs. |
  | `Hover / Drag Machined Knobs` | **Minimalist Brushed-Gunmetal Trench** | Knobs display only uppercase labels below the hardware dial at rest; hover, drag, or click-to-type reveals exact precision readouts above. |


- **[`v4.2.1` (2026-12-03) — Concept L Monolith Harp Default, Live [HARP]/[PLATE]/[ORIGAMI] A/B Switcher & 29-Tick Hardware Knobs](./v4.2.1_2026-12-03.md)**
  - **Concept L (`HARP`) Default + 1-Click `[HARP] [PLATE] [ORIGAMI]` Live Switcher**: Renders a 7-strand horizontal luminous silver monochord harp string bundle over a calm 3D wireframe soundboard by default, with instant A/B comparison against Concept M's tilted Chladni Resonance Plate & silver horizon bar and Concept J's Basalt Origami stage.
  - **Calm, Source-Fading 60 FPS Wireframe Wavelengths**: Upgraded GUI timer to 60 FPS with exponentially eased note envelopes (`smoothNoteGlow`) and restrained `exp(-dist * 2.15)` radial falloff so active wavelengths glow softly near struck notes and fade gracefully into dark graphite.
  - **Concept K / L Machined Hardware Knobs**: Replaced thick flat outer rings with recessed dark-anodized sockets, 29 laser-etched radial perimeter ticks, brushed specular chamfer bevels, and razor-white engraved indicator notches.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `[ HARP ] [ PLATE ] [ ORIGAMI ]` | **Live 3D Stage A/B Switcher** | Switch instantaneously between the 7-strand luminous silver Monolith Harp (default), Concept M tilted 3D Chladni Acoustic Plate, and Concept J Basalt Origami without stopping playback. |
  | `Play Notes / Sweep All 8 Knobs` | **60 FPS Calm Source-Fading Ripples** | Wavelengths softly brighten near struck note crystals and fade smoothly into dark matte obsidian with 60 FPS organic easing and Concept K/L 29-tick machined cylindrical dials. |


- **[`v4.2.0` (2026-12-03) — Acoustic Ringing 3D Wireframe, 3-Mode Stereo Acoustic Body & Dramatic Knob Authority](./v4.2.0_2026-12-03.md)**
  - **Sound-Reactive Acoustic Ringing 3D Wireframe**: Upgraded the monochrome basalt mesh (`36x16`) with lock-free note-strike wave propagation, concentric projected ground-plane ripple rings, `SPACE`/reverb tail luminescence, live blooming origami crystals, and a vibrating monochord spine string.
  - **3-Mode Stereo Acoustic Body Resonator (`AcousticBodyCore`)**: Added a lock-free per-voice/bus 3-mode ZDF modal chamber tuned directly by the active 3D mathematical surface (`LANDSCAPE` sweeping resonant formants across 2+ octaves and `ATONALITY` morphing acoustic wood/stone ratios into stiff metallic Chladni eigenmodes).
  - **Dramatic Knob Authority & Sculpted Preset Silhouettes**: Expanded `GROWTH`, `MUTATION`, `ATONALITY`, `LANDSCAPE`, `DRIVE`, and `SPACE` modulation depth and tailored unique 12-branch origami crystal skylines across all 32 presets while maintaining `-120.0 dBFS` idle silence and `47/47` Steinberg VST3 compliance.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Play Notes / Chords` | **Acoustic Ringing 3D Wireframe** | Every played note launches concentric monochrome ripples outward from that note's origami crystal, sustains gently through SPACE tails, and vibrates the central white spine like a monochord string. |
  | `Sweep All 8 Trench Knobs` | **Full Morphogenesis & Live 3D Coupling** | GROWTH blooms the 3-mode Acoustic Body + multi-engine harmonics; MUTATION, ATONALITY, LANDSCAPE, CUTOFF, RESONANCE, DRIVE, and SPACE physically reshape both sound and 3D terrain. |


- **[`v4.1.0` (2026-12-03) — Concept J Basalt Origami Matte-Black Metal Architecture + 32 Curated Presets with Producer Guide Tips](./v4.1.0_2026-12-03.md)**
  - **Concept J (`BASALT ORIGAMI`) Matte-Black Metal Architecture**: Rebuilds the entire interface in bead-blasted volcanic basalt grain, anodized gunmetal metal, a monumental edge-to-edge 3D wireframe terrain & pure-white horizontal spine, floating sculpted double-rimmed Formula Pill, 8 heavy cylindrical matte-black trench knobs, and a stealth dark-gunmetal keybed.
  - **12 Faceted Dark-Glass Origami Crystal Formations (`C..B`)**: Symmetric multi-order origami blades unfold off the spine line as `GROWTH` rises, with live monochrome pitch-class indicators and a compact 8-gene DNA activity bar.
  - **32 Curated Presets (`8 Basalt Showcases + 24 Classics`) with Built-In Producer Guides**: Added 8 signature formula-matched presets (*Basalt Origami*, *Lorenz Abyss Pad*, *Julia Glass Arp*, *Lissajous Brass*, *Clifford Sub Melt*, *Rossler Acid Spine*, *Hyperbolic Monolith*, *Klein Mercury Bell*), each displaying an actionable on-screen `TIP:` in the viewport footer.
  - **100% Backwards-Compatible & Steinberg VST 3.8.1 Certified**: Keeps all 8 engine tabs and 102 DAW-automatable parameters intact, preserves `CHROMADEEP_V1` session recall, `< -110 dBFS` idle silence floor, and passes **47/47** official Steinberg validator checks.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Drag Any Origami Tip (C..B)` | **Sculpt Branch DNA Reach** | Pull any of the 12 faceted dark-glass origami tips outward or inward from the white spine to shape that note's timbral intensity. |
  | `Drag 3D Terrain (or Shift+Drag)` | **Orbit Camera / Sweep Landscape** | Drag the undulating monochrome terrain to orbit the 3D view; hold Shift+Drag to sweep the LANDSCAPE phase live. |
  | `Scroll Wheel on 3D Stage` | **Smooth Fractal Growth** | Grow or retract all 12 origami crystal formations symmetrically off the central spine without leaving the viewport. |
  | `[ PLANT ] / [ MUTATE ] / [ RESET ]` | **Generational Sound Evolution** | Bake the selected branch's 8-gene DNA into the 4-engine synth spine, roll a new mutation seed, or reset cleanly to the spine. |


- **[`v4.0.0` (2026-12-03) — 3D Fractal Geometry Lattice, 8-Formula Mathematical Cycler & Per-Note 12-Branch DNA Morphogenesis](./v4.0.0_2026-12-03.md)**
  - **New `LATTICE` Hero Stage (8-Tab Architecture)**: Opens directly into an interactive 3D wireframe mathematical landscape with a luminous defined central spine and 12 recursive fractal geometry branches (`C..B`), while keeping all 7 deep-edit engine tabs (`SYNTH`, `OSC EDIT`, `MSEG`, `MOD MATRIX`, `REVERB`, `DELAY`, `MASTER FX`) 1 click away.
  - **8 Famous Mathematical Attractors & Surfaces**: Cycle instantaneously across *Lorenz Attractor*, *Fibonacci Spiral*, *Julia Fractal*, *Lissajous Torus*, *Clifford Chaos*, *Rossler Spiral*, *Hyperbolic Saddle*, and *Klein Manifold* (`< [Formula v] >`), each reshaping both the 3D topology and per-voice harmonic DNA.
  - **Pre-Canned Until You Grow It**: Every factory preset loads with a curated formula and musical starting timbre—sweep `GROWTH`, `MUTATION`, `ATONALITY`, and `LANDSCAPE` or switch between `PER-NOTE DNA` (unique harmonic genome per pitch class) and `UNIFIED SPINE`.
  - **1-Click `[PLANT SEED]`, `[MUTATE DNA]` & `[RESET SPINE]`**: Lock any branch's evolved sound permanently into the underlying 4-engine synth core with `[PLANT SEED]`, or jump back to the pure spine line anytime.
  - **100% Backwards-Compatible & Steinberg VST 3.8.1 Certified**: Appends 7 DAW-automatable parameters (`95..101`, `102` total) with full `CHROMADEEP_V1` legacy session recall, lock-free real-time audio DSP, `-121.8 dBFS` idle silence floor, and **47/47** official Steinberg validator pass.

  **⌨️ Hotkeys & Gestures Quick Reference:**

  | Key / Gesture | Action | Description |
  |---|---|---|
  | `Drag Any Branch Tip (C..B)` | **Sculpt Branch DNA Reach** | Pull any of the 12 recursive fractal branch tips outward or inward along the 3D manifold to tailor that pitch class's timbral intensity. |
  | `Drag 3D Stage (or Shift+Drag)` | **Orbit Camera / Sweep Landscape** | Drag the 3D wireframe terrain to orbit the camera; hold Shift+Drag to sweep the mathematical LANDSCAPE phase live. |
  | `Scroll Wheel on 3D Stage` | **Smooth Fractal Growth** | Grow or retract all 12 branches symmetrically off the defined spine line without leaving the viewport. |
  | `[ PLANT SEED ] / [ MUTATE DNA ]` | **Generational Sound Evolution** | Bake the selected branch's 8-gene DNA into the 4-engine synth spine and sprout a new fractal generation, or mutate a fresh seed instantly. |


- **[`v3.0.0` (2026-11-21) — Astral Slate & Glacier Mist (P3) Redesign, Collapsible 4+4 Macros & Real SEH HostShield](./v3.0.0_2026-11-21.md)**
  - **Clean 2-Tier Astral Slate Console**: Retired legacy neon bars and stale 2026 header text in favor of calm midnight obsidian cards, 4x SSAA machined titanium dials, and clean `VOICING` / `GLIDE` readouts.
  - **Collapsible 4+4 Macro Bank (`+4 5-8`)**: Eliminated macro clipping right above the piano keyboard while keeping all 8 performance macros 1 click away.
  - **Real SEH HostShield, Click-to-Type & CrashVault**: Added SEH `__try/__except` + stack overflow recovery, direct keyboard numeric entry, CrashVault `[RECOVER]`, `[FEEDBACK]` shield, and safe `SW_HIDE` host close.

- **[`v2.9.0` (2026-11-05) — ZDF Tube Ladder Saturation, Analog Stereo Voice Spread & Class-A Transformer Output](./v2.9.0_2026-11-05.md)**
  - **Inter-Stage Tube ZDF 4-Pole Ladder & Anti-Whistle Damping**: Added per-stage tube saturation and input-envelope resonance damping to both stereo ZDF filters.
  - **Phase 2 AdditiveEngine & DIB Optimization (2026-11-15)**: Cached `AdditiveEngine` partial amplitude table with trigonometric rotation recurrence (`max_sample_diff == 0` bit-exact), paired with 32-bit DIB deck/wave caches, `ChromaFastText`, `GetUpdateRgn` culling (`0.86 ms` live paint, `0.0/s` idle), and tail-aware idle DSP bypass (`0.02%` idle CPU).
  - **Analog Per-Voice Stereo Spread & VCO Drift**: Single-voice unison patches now spread naturally across the stereo field in polyphonic mode while keeping Mono mode 100% centered.
  - **Class-A AnalogConsoleStage & Jury-Clamped Delay EQ**: Self-healing transformer output stage and rock-solid feedback EQ stability.

- **[`v2.8.0` (2026-10-21) — 7-Zone Mixing Backdrop, Highpass/Lowpass Vertical Q Drag & Auto-Updater Shield](./v2.8.0_2026-10-21.md)**
  - **7 Acoustic Mixing Zones**: Full parametric EQ with vertical `Q` resonance dragging on Highpass and Lowpass filters.
  - **Zero-Allocation 60 FPS Paint Loop**: Eliminated GDI heap allocations for zero DAW lag.

---

## 🛠️ Known Issues & Bug Reporting

- None currently open in v5.1.0.

**Found a bug or weird preset behavior?**  
Click the **`[ FEEDBACK ]`** button in the top-right header of the plugin! It automatically snapshots your patch, EQ curve, and screenshot, copies a diagnostic summary to your Clipboard (`Ctrl+V` ready for Discord), or opens a pre-filled [GitHub Bug Report](https://github.com/haidood/chroma-release/issues/new).
