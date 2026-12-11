// Chroma Pocket v0.2.0 — 10 Scales, 12 Drum Kits, 48 Synth Patches, 48 Factory Presets

export const CHROMA_TRACK_META = [
  { index: 0, name: 'KICK',    engineLabel: 'ChromaPulse', accent: '#EDF2F8', isDrum: true },
  { index: 1, name: 'SNARE',   engineLabel: 'ChromaPulse', accent: '#D4DFEE', isDrum: true },
  { index: 2, name: 'HIHAT',   engineLabel: 'ChromaPulse', accent: '#B8C7DC', isDrum: true },
  { index: 3, name: 'CLAP',    engineLabel: 'ChromaPulse', accent: '#9FB0C8', isDrum: true },
  { index: 4, name: 'SUB 808', engineLabel: 'ChromaDeep',  accent: '#E4F0FF', isDrum: false },
  { index: 5, name: 'CHORDS',  engineLabel: 'ChromaCore',  accent: '#CDE2FA', isDrum: false },
  { index: 6, name: 'FOLD X',  engineLabel: 'ChromaX',     accent: '#DFE8F4', isDrum: false },
  { index: 7, name: 'ATMOS',   engineLabel: 'ChromaDeep',  accent: '#B0C4DE', isDrum: false }
];

export const MUSICAL_SCALES = [
  { id: 'MINOR',      label: 'Minor',      intervals: [0, 2, 3, 5, 7, 8, 10] },
  { id: 'DORIAN',     label: 'Dorian',     intervals: [0, 2, 3, 5, 7, 9, 10] },
  { id: 'PHRYGIAN',   label: 'Phrygian',   intervals: [0, 1, 3, 5, 7, 8, 10] },
  { id: 'PENT_MIN',   label: 'Min Pent',   intervals: [0, 3, 5, 7, 10] },
  { id: 'MAJOR',      label: 'Major',      intervals: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'HARM_MIN',   label: 'Harm Min',   intervals: [0, 2, 3, 5, 7, 8, 11] },
  { id: 'WHOLE_TONE', label: 'Whole Tone', intervals: [0, 2, 4, 6, 8, 10] },
  { id: 'HIRAJOSHI',  label: 'Hirajoshi',  intervals: [0, 2, 3, 7, 8] },
  { id: 'DIMINISHED', label: 'Diminished', intervals: [0, 2, 3, 5, 6, 8, 9, 11] },
  { id: 'CHROMATIC',  label: 'Chromatic',  intervals: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }
];

export const DRUM_KIT_NAMES = [
  '808 CLUB',
  '909 TECHNO',
  'WOOD ACOUSTIC',
  'INDUSTRIAL FM',
  'LOFI VINYL',
  'TRAP HARD',
  'DRILL CRISP',
  'AFRO LOG',
  'ELECTRO 80S',
  'GLITCH METAL',
  'DUB ANALOG',
  'PHONK CRUSH'
];

export const SYNTH_PATCH_NAMES = [
  [
    'DEEP 808 SUB', 'ACID 303 SQUELCH', 'REESE DETUNE', 'FM PUNCH BASS',
    'NEURO GROWL', 'ORGAN SUB', 'DRILL GLIDE SUB', 'LOG DRUM BASS',
    'DONK PLUCK BASS', 'SUB SINE DRIVE', 'HOOVERED BASS', 'ATONAL RING SUB'
  ],
  [
    'SUPERSAW STAB', 'WARM TINE EP', 'ANALOG BRASS', 'CRYSTAL FM BELL',
    'CATHEDRAL ORGAN', 'SILK STRINGS', 'ANALOG CHORUS POLY', 'LOFI TAPE KEYS',
    'DUB MINOR STAB', 'GLASS MARIMBA', 'CHOIR PAD CHORD', 'DISSONANT CLUSTER'
  ],
  [
    'WESTCOAST FOLD', 'GLASS PLUCK', 'VOCAL FORMANT', 'COSMIC BELL',
    'LASER ZAP', 'METALLIC HARP', 'ACID ARP PLUCK', 'KALIMBA WOOD',
    'BOWED CRYSTAL', 'GLITCH BIT LEAD', 'HARMONIC SAW', 'XENOMORPH BELL'
  ],
  [
    'MONOLITH CHOIR', 'SHIMMER HALO', 'TAPE DRIFT PAD', 'ABYSSAL DRONE',
    'CRYSTAL MIST', 'SOLFEGGIO WARM', 'FROZEN GLASS', 'SUBTERRANEAN WIND',
    'HARMONIC NEBULA', 'VINYL DUST PAD', 'METALLIC VOID', 'MICROTONAL SWARM'
  ]
];

export const PRESET_CATEGORIES = [
  'CLUB & HOUSE',
  'TRAP & 808',
  'BASS & DNB',
  'TECHNO & ACID',
  'SYNTH & RETRO',
  'AMBIENT & CHILL',
  'ATONAL & IDM',
  'WORLD & GROOVE'
];

const range = (a, b, step = 1) => {
  const out = [];
  for (let i = a; i < b; i += step) out.push(i);
  return out;
};
const seqMap = (arr) => {
  const m = {};
  arr.forEach((v, i) => { if (v > 0) m[i] = v; });
  return m;
};
const assoc = (indices, fn) => {
  const m = {};
  indices.forEach((i) => { m[i] = fn(i); });
  return m;
};

export const FACTORY_PRESETS = [
  // 1. CLUB & HOUSE
  {
    index: 0, name: '01 // ASTRAL HOUSE', category: 'CLUB & HOUSE',
    bpm: 124, scale: 0, rootMidi: 48, kit: 0, patches: [0, 0, 0, 0],
    verbMix: 0.34, delayMix: 0.25, masterCutoff: 0.92, masterFold: 0.08, atonality: 0.0, swing: 0.08,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: range(0, 16), clap: [12, 15],
    hatAccents: [1, 3, 5, 7, 9, 11, 13, 15],
    sub: { 0: 36, 3: 36, 6: 39, 8: 36, 10: 43, 14: 41 },
    chords: { 0: 48, 3: 55, 6: 51, 10: 58, 12: 55 },
    foldX: { 2: 63, 5: 67, 7: 60, 9: 70, 11: 67, 13: 63, 15: 72 },
    atmos: { 0: 60, 8: 58 }
  },
  {
    index: 1, name: '02 // DEEP OBSIDIAN', category: 'CLUB & HOUSE',
    bpm: 121, scale: 1, rootMidi: 45, kit: 10, patches: [9, 6, 1, 2],
    verbMix: 0.44, delayMix: 0.30, masterCutoff: 0.80, masterFold: 0.06, atonality: 0.04, swing: 0.14,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14, 15], clap: [12],
    sub: { 0: 33, 3: 33, 6: 36, 10: 40, 14: 38 },
    chords: { 0: 45, 3: 48, 6: 52, 11: 55 },
    foldX: { 2: 64, 7: 67, 10: 69, 14: 62 },
    atmos: { 0: 57, 8: 60 }
  },
  {
    index: 2, name: '03 // TECH MINIMAL', category: 'CLUB & HOUSE',
    bpm: 127, scale: 2, rootMidi: 48, kit: 1, patches: [3, 8, 7, 6],
    verbMix: 0.26, delayMix: 0.28, masterCutoff: 0.94, masterFold: 0.12, atonality: 0.0, swing: 0.12,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 3, 6, 10, 11, 14], clap: [7, 15],
    sub: { 0: 36, 2: 36, 6: 37, 10: 36, 14: 43 },
    chords: { 0: 48, 6: 49, 12: 55 },
    foldX: { 3: 67, 9: 61, 13: 60, 15: 72 },
    atmos: { 0: 60 }
  },
  {
    index: 3, name: '04 // AFRO TECH', category: 'CLUB & HOUSE',
    bpm: 122, scale: 3, rootMidi: 48, kit: 2, patches: [5, 1, 2, 2],
    verbMix: 0.34, delayMix: 0.28, masterCutoff: 0.90, masterFold: 0.08, atonality: 0.0, swing: 0.15,
    kick: [0, 4, 8, 12], snare: [12], hat: [1, 2, 5, 7, 9, 10, 13, 15], clap: [3, 6, 11, 14],
    sub: { 0: 36, 6: 39, 10: 43, 14: 41 },
    chords: { 0: 48, 6: 51, 12: 55 },
    foldX: { 3: 63, 7: 67, 11: 70 },
    atmos: { 0: 60 }
  },
  {
    index: 4, name: '05 // FILTER DISCO', category: 'CLUB & HOUSE',
    bpm: 125, scale: 4, rootMidi: 50, kit: 8, patches: [5, 2, 10, 5],
    verbMix: 0.32, delayMix: 0.22, masterCutoff: 0.86, masterFold: 0.14, atonality: 0.0, swing: 0.11,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: range(0, 16), clap: [4, 12, 15],
    hatAccents: [2, 6, 10, 14],
    sub: { 0: 38, 2: 45, 4: 38, 6: 42, 8: 38, 10: 45, 12: 43, 14: 45 },
    chords: { 0: 50, 3: 54, 6: 57, 10: 55, 14: 57 },
    foldX: { 2: 69, 6: 74, 10: 71, 14: 76 },
    atmos: { 0: 62, 8: 66 }
  },
  {
    index: 5, name: '06 // UK GARAGE 2-STEP', category: 'CLUB & HOUSE',
    bpm: 132, scale: 1, rootMidi: 48, kit: 0, patches: [5, 1, 1, 2],
    verbMix: 0.30, delayMix: 0.26, masterCutoff: 0.92, masterFold: 0.08, atonality: 0.0, swing: 0.24,
    kick: [0, 6, 10], snare: [4, 12], hat: [2, 6, 9, 11, 14], clap: [4, 12, 15],
    sub: { 0: 36, 3: 39, 6: 41, 10: 43, 14: 46 },
    chords: { 0: 48, 3: 51, 6: 55, 11: 58, 14: 53 },
    foldX: { 5: 67, 13: 70 },
    atmos: { 0: 60 }
  },

  // 2. TRAP & 808
  {
    index: 6, name: '07 // HALF-TIME DEEP', category: 'TRAP & 808',
    bpm: 140, scale: 0, rootMidi: 48, kit: 5, patches: [0, 1, 1, 3],
    verbMix: 0.36, delayMix: 0.24, masterCutoff: 0.90, masterFold: 0.10, atonality: 0.0, swing: 0.06,
    kick: [0, 7, 10], snare: [8], hat: [0, 2, 4, 6, 8, 10, 12, 14, 15], clap: [8, 14],
    sub: { 0: 36, 7: 39, 10: 41, 14: 43 },
    chords: { 0: 48, 8: 51 },
    foldX: { 2: 67, 6: 70, 11: 63, 15: 60 },
    atmos: { 0: 60 }
  },
  {
    index: 7, name: '08 // PHONK 808', category: 'TRAP & 808',
    bpm: 128, scale: 2, rootMidi: 45, kit: 11, patches: [4, 4, 5, 3],
    verbMix: 0.28, delayMix: 0.22, masterCutoff: 0.92, masterFold: 0.24, atonality: 0.08, swing: 0.05,
    kick: [0, 3, 6, 10], snare: [4, 12], hat: range(0, 16), clap: [0, 3, 6, 8, 11, 14],
    sub: { 0: 33, 3: 33, 6: 34, 10: 33, 12: 40, 14: 38 },
    chords: { 0: 45, 8: 46 },
    foldX: { 0: 57, 3: 58, 6: 60, 10: 57, 12: 64 },
    atmos: { 0: 45 }
  },
  {
    index: 8, name: '09 // DARK TRAP', category: 'TRAP & 808',
    bpm: 144, scale: 2, rootMidi: 48, kit: 5, patches: [0, 3, 3, 3],
    verbMix: 0.40, delayMix: 0.28, masterCutoff: 0.88, masterFold: 0.14, atonality: 0.05, swing: 0.04,
    kick: [0, 6, 11], snare: [8], hat: [0, 2, 4, 6, 8, 9, 10, 12, 14, 15], clap: [8],
    sub: { 0: 36, 6: 37, 11: 36, 14: 43 },
    chords: { 0: 48, 8: 49 },
    foldX: { 0: 60, 4: 61, 8: 67, 12: 65 },
    atmos: { 0: 48 }
  },
  {
    index: 9, name: '10 // RAGE HYPER', category: 'TRAP & 808',
    bpm: 148, scale: 0, rootMidi: 46, kit: 5, patches: [2, 0, 10, 1],
    verbMix: 0.30, delayMix: 0.24, masterCutoff: 0.96, masterFold: 0.26, atonality: 0.06, swing: 0.0,
    kick: [0, 3, 8, 11, 14], snare: [8], hat: range(0, 16), clap: [8],
    sub: { 0: 34, 3: 34, 8: 37, 11: 39, 14: 41 },
    chords: { 0: 58, 2: 58, 6: 61, 10: 65, 14: 63 },
    foldX: { 0: 70, 4: 73, 8: 77, 12: 75, 15: 79 },
    atmos: { 0: 58 }
  },
  {
    index: 10, name: '11 // DRILL SLIDE', category: 'TRAP & 808',
    bpm: 142, scale: 5, rootMidi: 48, kit: 6, patches: [6, 10, 3, 7],
    verbMix: 0.35, delayMix: 0.26, masterCutoff: 0.90, masterFold: 0.12, atonality: 0.03, swing: 0.08,
    kick: [0, 3, 11], snare: [8, 15], hat: [0, 2, 3, 6, 8, 9, 11, 14, 15], clap: [8],
    sub: { 0: 36, 3: 36, 11: 43, 13: 44, 15: 48 },
    chords: { 0: 48, 6: 51, 12: 59 },
    foldX: { 1: 60, 4: 67, 7: 68, 10: 71, 14: 67 },
    atmos: { 0: 60 }
  },
  {
    index: 11, name: '12 // MEMPHIS TAPE', category: 'TRAP & 808',
    bpm: 134, scale: 0, rootMidi: 43, kit: 4, patches: [0, 7, 2, 9],
    verbMix: 0.38, delayMix: 0.20, masterCutoff: 0.78, masterFold: 0.18, atonality: 0.10, swing: 0.07,
    kick: [0, 7, 10], snare: [8], hat: [0, 2, 4, 6, 8, 10, 11, 12, 14], clap: [4, 12],
    sub: { 0: 31, 7: 34, 10: 31, 14: 38 },
    chords: { 0: 43, 8: 46 },
    foldX: { 0: 55, 4: 58, 8: 62, 12: 61 },
    atmos: { 0: 55 }
  },

  // 3. BASS & DNB
  {
    index: 12, name: '13 // LIQUID DNB', category: 'BASS & DNB',
    bpm: 172, scale: 0, rootMidi: 50, kit: 2, patches: [2, 1, 1, 1],
    verbMix: 0.40, delayMix: 0.30, masterCutoff: 0.92, masterFold: 0.08, atonality: 0.0, swing: 0.04,
    kick: [0, 10], snare: [4, 12], hat: range(0, 16, 2), clap: [14, 15],
    sub: { 0: 38, 6: 41, 10: 43, 14: 45 },
    chords: { 0: 50, 8: 53 },
    foldX: { 2: 69, 5: 72, 10: 67, 13: 65 },
    atmos: { 0: 62 }
  },
  {
    index: 13, name: '14 // JUNGLE BREAK', category: 'BASS & DNB',
    bpm: 166, scale: 0, rootMidi: 48, kit: 4, patches: [0, 1, 5, 4],
    verbMix: 0.34, delayMix: 0.28, masterCutoff: 0.90, masterFold: 0.12, atonality: 0.04, swing: 0.10,
    kick: [0, 2, 10], snare: [4, 7, 9, 12, 15], hat: range(0, 16), clap: [4, 12],
    sub: { 0: 36, 8: 39, 12: 41 },
    chords: { 0: 48, 10: 51 },
    foldX: { 6: 67, 14: 70 },
    atmos: { 0: 60 }
  },
  {
    index: 14, name: '15 // NEURO REESE', category: 'BASS & DNB',
    bpm: 174, scale: 2, rootMidi: 45, kit: 3, patches: [4, 2, 9, 3],
    verbMix: 0.28, delayMix: 0.24, masterCutoff: 0.94, masterFold: 0.30, atonality: 0.14, swing: 0.0,
    kick: [0, 10], snare: [4, 12], hat: range(0, 16), clap: [4, 12, 15],
    sub: { 0: 33, 4: 34, 8: 33, 12: 40, 14: 39 },
    chords: { 0: 45, 8: 46 },
    foldX: { 2: 69, 6: 70, 10: 72, 14: 76 },
    atmos: { 0: 57 }
  },
  {
    index: 15, name: '16 // DUBSTEP WOBBLE', category: 'BASS & DNB',
    bpm: 140, scale: 0, rootMidi: 45, kit: 3, patches: [4, 2, 0, 3],
    verbMix: 0.32, delayMix: 0.26, masterCutoff: 0.92, masterFold: 0.22, atonality: 0.06, swing: 0.04,
    kick: [0, 10], snare: [8], hat: range(0, 16, 2), clap: [8, 14],
    sub: { 0: 33, 2: 33, 4: 36, 6: 33, 10: 40, 12: 38, 14: 36 },
    chords: { 0: 45, 8: 48 },
    foldX: { 4: 69, 12: 72 },
    atmos: { 0: 57 }
  },
  {
    index: 16, name: '17 // HALFTIME ROLL', category: 'BASS & DNB',
    bpm: 162, scale: 1, rootMidi: 46, kit: 6, patches: [10, 8, 5, 7],
    verbMix: 0.36, delayMix: 0.32, masterCutoff: 0.88, masterFold: 0.16, atonality: 0.10, swing: 0.08,
    kick: [0, 6, 14], snare: [8], hat: [0, 2, 4, 7, 8, 10, 12, 15], clap: [8, 14],
    sub: { 0: 34, 6: 37, 10: 41, 14: 39 },
    chords: { 0: 46, 10: 49 },
    foldX: { 3: 70, 9: 67, 13: 72 },
    atmos: { 0: 58 }
  },
  {
    index: 17, name: '18 // SUB MONOLITH', category: 'BASS & DNB',
    bpm: 138, scale: 0, rootMidi: 43, kit: 10, patches: [9, 10, 8, 3],
    verbMix: 0.48, delayMix: 0.34, masterCutoff: 0.82, masterFold: 0.14, atonality: 0.05, swing: 0.06,
    kick: [0, 10], snare: [8], hat: [2, 6, 10, 14], clap: [8],
    sub: { 0: 31, 6: 34, 10: 36, 14: 38 },
    chords: { 0: 43, 8: 50 },
    foldX: { 4: 67, 12: 70 },
    atmos: { 0: 55, 8: 58 }
  },

  // 4. TECHNO & ACID
  {
    index: 18, name: '19 // ACID 303', category: 'TECHNO & ACID',
    bpm: 134, scale: 0, rootMidi: 48, kit: 1, patches: [1, 0, 4, 4],
    verbMix: 0.28, delayMix: 0.30, masterCutoff: 0.94, masterFold: 0.16, atonality: 0.0, swing: 0.04,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: range(1, 16, 2), clap: [12],
    sub: seqMap([36, 36, 48, 36, 39, 36, 43, 36, 36, 48, 46, 36, 41, 43, 39, 48]),
    chords: { 0: 48, 10: 55 },
    foldX: { 2: 72, 6: 67, 10: 70, 14: 63 },
    atmos: { 0: 60 }
  },
  {
    index: 19, name: '20 // CYBER INDUSTRIAL', category: 'TECHNO & ACID',
    bpm: 136, scale: 2, rootMidi: 45, kit: 3, patches: [4, 2, 5, 3],
    verbMix: 0.34, delayMix: 0.24, masterCutoff: 0.92, masterFold: 0.28, atonality: 0.15, swing: 0.02,
    kick: [0, 4, 8, 12], snare: [4, 12, 14], hat: [2, 5, 7, 10, 13, 15], clap: [6, 11],
    sub: { 1: 33, 3: 33, 5: 33, 7: 33, 9: 33, 11: 33, 13: 34, 15: 34 },
    chords: { 0: 45, 8: 46 },
    foldX: { 1: 69, 4: 70, 9: 69, 13: 76 },
    atmos: { 0: 57 }
  },
  {
    index: 20, name: '21 // WAREHOUSE 138', category: 'TECHNO & ACID',
    bpm: 138, scale: 2, rootMidi: 45, kit: 1, patches: [3, 8, 6, 10],
    verbMix: 0.42, delayMix: 0.30, masterCutoff: 0.90, masterFold: 0.20, atonality: 0.12, swing: 0.0,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [7, 15],
    sub: { 0: 33, 2: 33, 3: 34, 6: 33, 8: 33, 10: 40, 14: 34 },
    chords: { 0: 45, 10: 46 },
    foldX: { 1: 69, 3: 70, 5: 76, 9: 69, 11: 72, 13: 70 },
    atmos: { 0: 57, 8: 58 }
  },
  {
    index: 21, name: '22 // PEAK HYPNOTIC', category: 'TECHNO & ACID',
    bpm: 135, scale: 8, rootMidi: 48, kit: 1, patches: [1, 3, 10, 6],
    verbMix: 0.38, delayMix: 0.38, masterCutoff: 0.94, masterFold: 0.14, atonality: 0.18, swing: 0.04,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: range(0, 16), clap: [12],
    hatAccents: [2, 6, 10, 14],
    sub: { 0: 36, 2: 39, 4: 36, 6: 42, 8: 36, 10: 39, 12: 42, 14: 45 },
    chords: { 0: 48, 6: 54, 12: 51 },
    foldX: { 1: 66, 3: 63, 5: 60, 7: 69, 9: 66, 11: 63, 13: 60, 15: 72 },
    atmos: { 0: 60 }
  },
  {
    index: 22, name: '23 // HARD STOMP', category: 'TECHNO & ACID',
    bpm: 146, scale: 2, rootMidi: 43, kit: 9, patches: [10, 4, 9, 10],
    verbMix: 0.30, delayMix: 0.20, masterCutoff: 0.96, masterFold: 0.34, atonality: 0.20, swing: 0.0,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [4, 12, 15],
    sub: { 0: 31, 2: 31, 4: 32, 8: 31, 10: 38, 14: 32 },
    chords: { 0: 43, 6: 44 },
    foldX: { 2: 67, 6: 68, 10: 74, 14: 68 },
    atmos: { 0: 55 }
  },
  {
    index: 23, name: '24 // MINIMAL DUB', category: 'TECHNO & ACID',
    bpm: 126, scale: 0, rootMidi: 48, kit: 10, patches: [0, 8, 1, 2],
    verbMix: 0.52, delayMix: 0.48, masterCutoff: 0.78, masterFold: 0.06, atonality: 0.05, swing: 0.14,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [11],
    sub: { 0: 36, 7: 39, 10: 36 },
    chords: { 3: 48, 11: 55 },
    foldX: { 6: 67, 14: 63 },
    atmos: { 0: 60 }
  },

  // 5. SYNTH & RETRO
  {
    index: 24, name: '25 // NEON ARP', category: 'SYNTH & RETRO',
    bpm: 130, scale: 1, rootMidi: 48, kit: 1, patches: [2, 3, 0, 1],
    verbMix: 0.36, delayMix: 0.30, masterCutoff: 0.94, masterFold: 0.10, atonality: 0.0, swing: 0.05,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [7, 15],
    sub: assoc(range(0, 16, 2), (i) => (i < 8 ? 36 : 39)),
    chords: { 0: 55, 6: 58, 12: 51 },
    foldX: seqMap([60, 63, 67, 72, 60, 67, 70, 63, 60, 63, 67, 72, 60, 67, 70, 63]),
    atmos: { 0: 63 }
  },
  {
    index: 25, name: '26 // SYNTHWAVE 84', category: 'SYNTH & RETRO',
    bpm: 116, scale: 0, rootMidi: 45, kit: 1, patches: [2, 2, 0, 5],
    verbMix: 0.38, delayMix: 0.30, masterCutoff: 0.90, masterFold: 0.08, atonality: 0.0, swing: 0.04,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: range(0, 16, 2), clap: [4, 12],
    sub: assoc(range(0, 16), (i) => (i < 8 ? 33 : i < 12 ? 36 : 38)),
    chords: { 0: 45, 8: 48, 12: 50 },
    foldX: { 2: 69, 6: 72, 10: 76, 14: 74 },
    atmos: { 0: 57 }
  },
  {
    index: 26, name: '27 // VAPOR DRIFT', category: 'SYNTH & RETRO',
    bpm: 94, scale: 4, rootMidi: 48, kit: 8, patches: [9, 6, 8, 2],
    verbMix: 0.54, delayMix: 0.40, masterCutoff: 0.74, masterFold: 0.05, atonality: 0.12, swing: 0.16,
    kick: [0, 10], snare: [4, 12], hat: range(0, 16, 2), clap: [4, 12],
    sub: { 0: 36, 6: 41, 10: 43, 14: 40 },
    chords: { 0: 48, 6: 53, 10: 55, 14: 52 },
    foldX: { 2: 67, 7: 69, 12: 72 },
    atmos: { 0: 60, 8: 64 }
  },
  {
    index: 27, name: '28 // ELECTRO FUNK', category: 'SYNTH & RETRO',
    bpm: 122, scale: 0, rootMidi: 45, kit: 8, patches: [3, 2, 4, 0],
    verbMix: 0.24, delayMix: 0.24, masterCutoff: 0.95, masterFold: 0.16, atonality: 0.0, swing: 0.06,
    kick: [0, 6, 12], snare: [4, 12], hat: range(0, 16), clap: [4, 12, 15],
    sub: { 0: 33, 2: 45, 4: 33, 6: 36, 8: 33, 10: 45, 12: 40, 14: 43 },
    chords: { 0: 45, 3: 48, 6: 52, 10: 55 },
    foldX: { 1: 69, 5: 72, 9: 76, 13: 74, 15: 72 },
    atmos: { 0: 57 }
  },
  {
    index: 28, name: '29 // ITALO PULSE', category: 'SYNTH & RETRO',
    bpm: 124, scale: 5, rootMidi: 45, kit: 8, patches: [2, 6, 10, 1],
    verbMix: 0.35, delayMix: 0.34, masterCutoff: 0.92, masterFold: 0.08, atonality: 0.0, swing: 0.0,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [4, 12],
    sub: assoc(range(0, 16), (i) => (i % 2 === 0 ? (i < 8 ? 33 : 38) : (i < 8 ? 45 : 50))),
    chords: { 0: 45, 8: 50, 12: 44 },
    foldX: { 1: 69, 3: 72, 5: 76, 7: 72, 9: 74, 11: 77, 13: 76, 15: 72 },
    atmos: { 0: 57, 8: 62 }
  },
  {
    index: 29, name: '30 // OUTRUN DRIVE', category: 'SYNTH & RETRO',
    bpm: 128, scale: 0, rootMidi: 48, kit: 1, patches: [2, 0, 10, 5],
    verbMix: 0.34, delayMix: 0.28, masterCutoff: 0.94, masterFold: 0.16, atonality: 0.0, swing: 0.0,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: range(0, 16, 2), clap: [4, 12, 14],
    sub: assoc(range(0, 16), (i) => (i < 8 ? 36 : i < 12 ? 41 : 43)),
    chords: { 0: 48, 8: 53, 12: 55 },
    foldX: { 0: 72, 3: 67, 6: 70, 8: 72, 11: 67, 14: 75 },
    atmos: { 0: 60 }
  },

  // 6. AMBIENT & CHILL
  {
    index: 30, name: '31 // LOFI VINYL', category: 'AMBIENT & CHILL',
    bpm: 88, scale: 4, rootMidi: 50, kit: 4, patches: [0, 7, 1, 9],
    verbMix: 0.40, delayMix: 0.22, masterCutoff: 0.76, masterFold: 0.08, atonality: 0.08, swing: 0.22,
    kick: [0, 7, 10], snare: [4, 12], hat: range(0, 16, 2), clap: [12],
    sub: { 0: 38, 7: 42, 10: 45 },
    chords: { 0: 50, 8: 54, 12: 57 },
    foldX: { 3: 69, 6: 66, 11: 74 },
    atmos: { 0: 62 }
  },
  {
    index: 31, name: '32 // CATHEDRAL AMBIENT', category: 'AMBIENT & CHILL',
    bpm: 96, scale: 1, rootMidi: 50, kit: 2, patches: [0, 5, 3, 0],
    verbMix: 0.66, delayMix: 0.42, masterCutoff: 0.84, masterFold: 0.04, atonality: 0.03, swing: 0.06,
    kick: [0, 10], snare: [], hat: [], clap: [8],
    sub: { 0: 38, 8: 45 },
    chords: { 0: 50, 8: 53 },
    foldX: { 2: 69, 6: 74, 10: 72, 14: 76 },
    atmos: { 0: 62, 8: 60 }
  },
  {
    index: 32, name: '33 // SOLFEGGIO MIST', category: 'AMBIENT & CHILL',
    bpm: 82, scale: 7, rootMidi: 48, kit: 10, patches: [9, 9, 8, 5],
    verbMix: 0.70, delayMix: 0.44, masterCutoff: 0.80, masterFold: 0.02, atonality: 0.06, swing: 0.05,
    kick: [0], snare: [], hat: [4, 12], clap: [],
    sub: { 0: 36, 8: 43 },
    chords: { 0: 48, 8: 55 },
    foldX: { 2: 60, 5: 67, 9: 68, 13: 72 },
    atmos: { 0: 60, 8: 67 }
  },
  {
    index: 33, name: '34 // TAPE NOCTURNE', category: 'AMBIENT & CHILL',
    bpm: 78, scale: 0, rootMidi: 45, kit: 4, patches: [0, 7, 7, 2],
    verbMix: 0.58, delayMix: 0.36, masterCutoff: 0.72, masterFold: 0.06, atonality: 0.14, swing: 0.18,
    kick: [0, 10], snare: [8], hat: [0, 4, 8, 12], clap: [],
    sub: { 0: 33, 10: 38 },
    chords: { 0: 45, 6: 48, 10: 52 },
    foldX: { 3: 69, 7: 64, 11: 67, 15: 60 },
    atmos: { 0: 57, 8: 60 }
  },
  {
    index: 34, name: '35 // RAINY TINES', category: 'AMBIENT & CHILL',
    bpm: 86, scale: 1, rootMidi: 48, kit: 4, patches: [9, 1, 7, 9],
    verbMix: 0.52, delayMix: 0.30, masterCutoff: 0.82, masterFold: 0.04, atonality: 0.05, swing: 0.20,
    kick: [0, 7], snare: [12], hat: [2, 6, 10, 14], clap: [4],
    sub: { 0: 36, 7: 41, 12: 43 },
    chords: { 0: 48, 4: 51, 8: 55, 12: 57 },
    foldX: { 2: 67, 6: 72, 10: 69, 14: 74 },
    atmos: { 0: 60 }
  },
  {
    index: 35, name: '36 // SUBTERRANEAN', category: 'AMBIENT & CHILL',
    bpm: 92, scale: 2, rootMidi: 43, kit: 10, patches: [0, 10, 8, 7],
    verbMix: 0.64, delayMix: 0.45, masterCutoff: 0.68, masterFold: 0.10, atonality: 0.16, swing: 0.04,
    kick: [0, 11], snare: [], hat: [6, 14], clap: [8],
    sub: { 0: 31, 8: 32 },
    chords: { 0: 43, 8: 44 },
    foldX: { 4: 62, 10: 67, 15: 68 },
    atmos: { 0: 55, 8: 56 }
  },

  // 7. ATONAL & IDM
  {
    index: 36, name: '37 // MICROTONAL GLITCH', category: 'ATONAL & IDM',
    bpm: 136, scale: 9, rootMidi: 48, kit: 9, patches: [11, 11, 11, 11],
    verbMix: 0.40, delayMix: 0.34, masterCutoff: 0.94, masterFold: 0.22, atonality: 0.45, swing: 0.08,
    kick: [0, 3, 11], snare: [5, 12], hat: [1, 2, 4, 7, 9, 10, 13, 15], clap: [6, 14],
    sub: { 0: 36, 3: 42, 8: 37, 11: 43, 14: 39 },
    chords: { 0: 48, 6: 54, 11: 53 },
    foldX: { 1: 66, 3: 73, 5: 61, 8: 74, 10: 68, 12: 79, 14: 65 },
    atmos: { 0: 60, 8: 66 }
  },
  {
    index: 37, name: '38 // FRACTURED GLASS', category: 'ATONAL & IDM',
    bpm: 126, scale: 6, rootMidi: 48, kit: 9, patches: [3, 9, 8, 6],
    verbMix: 0.52, delayMix: 0.38, masterCutoff: 0.92, masterFold: 0.14, atonality: 0.58, swing: 0.04,
    kick: [0, 6, 10], snare: [4, 13], hat: [0, 3, 6, 9, 12, 14], clap: [11],
    sub: { 0: 36, 6: 42, 12: 40 },
    chords: { 0: 48, 5: 54, 10: 52 },
    foldX: { 2: 66, 4: 70, 7: 62, 9: 74, 11: 68, 14: 78 },
    atmos: { 0: 60, 8: 66 }
  },
  {
    index: 38, name: '39 // XENOMORPH IDM', category: 'ATONAL & IDM',
    bpm: 148, scale: 8, rootMidi: 45, kit: 9, patches: [11, 11, 11, 10],
    verbMix: 0.36, delayMix: 0.42, masterCutoff: 0.95, masterFold: 0.28, atonality: 0.78, swing: 0.06,
    kick: [0, 5, 10, 14], snare: [3, 8, 13], hat: [1, 2, 6, 7, 9, 11, 12, 15], clap: [4, 11],
    sub: { 0: 33, 5: 39, 10: 36, 14: 42 },
    chords: { 0: 45, 7: 51, 12: 48 },
    foldX: { 1: 63, 2: 70, 4: 66, 7: 75, 9: 61, 12: 72, 15: 68 },
    atmos: { 0: 57, 8: 63 }
  },
  {
    index: 39, name: '40 // TRITONE RITUAL', category: 'ATONAL & IDM',
    bpm: 118, scale: 2, rootMidi: 43, kit: 3, patches: [11, 4, 5, 11],
    verbMix: 0.58, delayMix: 0.32, masterCutoff: 0.86, masterFold: 0.24, atonality: 0.65, swing: 0.0,
    kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [8, 15],
    sub: { 0: 31, 4: 37, 8: 31, 12: 38 },
    chords: { 0: 43, 8: 49 },
    foldX: { 2: 61, 6: 67, 10: 62, 14: 73 },
    atmos: { 0: 55, 8: 61 }
  },
  {
    index: 40, name: '41 // BROKEN CLOCKWORK', category: 'ATONAL & IDM',
    bpm: 132, scale: 7, rootMidi: 50, kit: 2, patches: [6, 9, 7, 6],
    verbMix: 0.34, delayMix: 0.40, masterCutoff: 0.90, masterFold: 0.12, atonality: 0.42, swing: 0.16,
    kick: [0, 3, 7, 10, 13], snare: [5, 11, 15], hat: [0, 2, 4, 6, 9, 12, 14], clap: [7],
    sub: { 0: 38, 7: 45, 13: 39 },
    chords: { 0: 50, 6: 57, 12: 51 },
    foldX: { 1: 69, 3: 70, 5: 62, 8: 74, 10: 75, 13: 67 },
    atmos: { 0: 62 }
  },
  {
    index: 41, name: '42 // METALLIC SWARM', category: 'ATONAL & IDM',
    bpm: 154, scale: 9, rootMidi: 48, kit: 9, patches: [11, 11, 11, 11],
    verbMix: 0.46, delayMix: 0.44, masterCutoff: 0.96, masterFold: 0.32, atonality: 0.92, swing: 0.04,
    kick: [0, 4, 9, 12], snare: [2, 7, 11, 14], hat: range(0, 16), clap: [5, 13],
    sub: { 0: 36, 4: 41, 9: 37, 12: 43 },
    chords: { 0: 48, 4: 55, 9: 49, 12: 54 },
    foldX: { 0: 72, 2: 67, 4: 73, 6: 66, 8: 74, 10: 61, 12: 76, 14: 68 },
    atmos: { 0: 60, 6: 66, 12: 61 }
  },

  // 8. WORLD & GROOVE
  {
    index: 42, name: '43 // AMAPIANO LOG', category: 'WORLD & GROOVE',
    bpm: 113, scale: 0, rootMidi: 48, kit: 7, patches: [7, 1, 7, 2],
    verbMix: 0.34, delayMix: 0.24, masterCutoff: 0.88, masterFold: 0.08, atonality: 0.0, swing: 0.16,
    kick: [0, 4, 8, 12], snare: [], hat: [1, 2, 5, 6, 9, 10, 13, 14], clap: [3, 6, 11, 14],
    sub: { 0: 36, 3: 39, 6: 43, 8: 36, 10: 41, 12: 39, 14: 43, 15: 48 },
    chords: { 0: 48, 6: 51, 10: 55 },
    foldX: { 2: 67, 7: 70, 11: 63, 15: 72 },
    atmos: { 0: 60 }
  },
  {
    index: 43, name: '44 // BAILE BOUNCE', category: 'WORLD & GROOVE',
    bpm: 130, scale: 2, rootMidi: 45, kit: 7, patches: [8, 2, 4, 0],
    verbMix: 0.22, delayMix: 0.20, masterCutoff: 0.94, masterFold: 0.18, atonality: 0.04, swing: 0.06,
    kick: [0, 3, 6, 8, 11, 14], snare: [4, 12], hat: [2, 6, 10, 14], clap: [3, 6, 11, 14],
    sub: { 0: 33, 3: 33, 6: 34, 8: 33, 11: 40, 14: 38 },
    chords: { 0: 45, 6: 46, 12: 52 },
    foldX: { 1: 69, 4: 70, 9: 76, 13: 72 },
    atmos: { 0: 57 }
  },
  {
    index: 44, name: '45 // REGGAETON PULSE', category: 'WORLD & GROOVE',
    bpm: 96, scale: 0, rootMidi: 48, kit: 5, patches: [0, 2, 1, 2],
    verbMix: 0.30, delayMix: 0.24, masterCutoff: 0.90, masterFold: 0.10, atonality: 0.0, swing: 0.04,
    kick: [0, 4, 8, 12], snare: [3, 6, 11, 14], hat: range(0, 16, 2), clap: [3, 11],
    sub: { 0: 36, 3: 43, 6: 39, 8: 36, 11: 41, 14: 39 },
    chords: { 0: 48, 6: 51, 12: 55 },
    foldX: { 2: 67, 5: 63, 10: 70, 14: 72 },
    atmos: { 0: 60 }
  },
  {
    index: 45, name: '46 // BREAKBEAT FUNK', category: 'WORLD & GROOVE',
    bpm: 110, scale: 1, rootMidi: 45, kit: 2, patches: [5, 1, 4, 2],
    verbMix: 0.26, delayMix: 0.22, masterCutoff: 0.92, masterFold: 0.14, atonality: 0.0, swing: 0.16,
    kick: [0, 2, 7, 10], snare: [4, 9, 12, 15], hat: range(0, 16), clap: [4, 12],
    hatAccents: [0, 4, 8, 12],
    sub: { 0: 33, 2: 36, 5: 38, 7: 40, 10: 33, 14: 43 },
    chords: { 0: 45, 3: 52, 6: 48, 11: 55, 14: 50 },
    foldX: { 4: 69, 10: 72, 14: 67 },
    atmos: { 0: 57 }
  },
  {
    index: 46, name: '47 // DUB SKANK', category: 'WORLD & GROOVE',
    bpm: 138, scale: 0, rootMidi: 45, kit: 10, patches: [9, 8, 7, 2],
    verbMix: 0.52, delayMix: 0.56, masterCutoff: 0.80, masterFold: 0.08, atonality: 0.04, swing: 0.12,
    kick: [0, 8], snare: [4, 12], hat: range(0, 16, 2), clap: [4, 12],
    sub: { 0: 33, 6: 36, 8: 40, 14: 38 },
    chords: { 2: 45, 6: 48, 10: 52, 14: 50 },
    foldX: { 4: 69, 12: 72 },
    atmos: { 0: 57 }
  },
  {
    index: 47, name: '48 // POLYRHYTHM 5/4', category: 'WORLD & GROOVE',
    bpm: 128, scale: 7, rootMidi: 48, kit: 2, patches: [7, 9, 7, 5],
    verbMix: 0.40, delayMix: 0.34, masterCutoff: 0.92, masterFold: 0.10, atonality: 0.22, swing: 0.06,
    kick: [0, 5, 10, 15], snare: [3, 8, 13], hat: range(0, 16, 2), clap: [5, 10],
    sub: { 0: 36, 5: 43, 10: 37, 15: 41 },
    chords: { 0: 48, 5: 55, 10: 56 },
    foldX: { 0: 60, 3: 67, 6: 68, 9: 72, 12: 67, 15: 61 },
    atmos: { 0: 60, 10: 67 }
  }
];
