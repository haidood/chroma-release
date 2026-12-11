import Foundation

enum TrackEngineKind: Int {
    case pulseKick, pulseSnare, pulseHat, pulseClap
    case deepSub, corePoly, xWavefold, deepPad
}

struct ChromaTrackMeta {
    let index: Int
    let name: String
    let engineLabel: String
    let kind: TrackEngineKind
    let isDrum: Bool
}

let kChromaTrackMeta: [ChromaTrackMeta] = [
    ChromaTrackMeta(index: 0, name: "KICK",    engineLabel: "ChromaPulse", kind: .pulseKick,  isDrum: true),
    ChromaTrackMeta(index: 1, name: "SNARE",   engineLabel: "ChromaPulse", kind: .pulseSnare, isDrum: true),
    ChromaTrackMeta(index: 2, name: "HIHAT",   engineLabel: "ChromaPulse", kind: .pulseHat,   isDrum: true),
    ChromaTrackMeta(index: 3, name: "CLAP",    engineLabel: "ChromaPulse", kind: .pulseClap,  isDrum: true),
    ChromaTrackMeta(index: 4, name: "SUB 808", engineLabel: "ChromaDeep",  kind: .deepSub,    isDrum: false),
    ChromaTrackMeta(index: 5, name: "CHORDS",  engineLabel: "ChromaCore",  kind: .corePoly,   isDrum: false),
    ChromaTrackMeta(index: 6, name: "FOLD X",  engineLabel: "ChromaX",     kind: .xWavefold,  isDrum: false),
    ChromaTrackMeta(index: 7, name: "ATMOS",   engineLabel: "ChromaDeep",  kind: .deepPad,    isDrum: false)
]

enum MusicalScale: Int, CaseIterable {
    case minor, dorian, phrygian, pentMin, major, harmMin, wholeTone, hirajoshi, diminished, chromatic

    var label: String {
        switch self {
        case .minor:      return "Minor"
        case .dorian:     return "Dorian"
        case .phrygian:   return "Phrygian"
        case .pentMin:    return "Min Pent"
        case .major:      return "Major"
        case .harmMin:    return "Harm Min"
        case .wholeTone:  return "Whole Tone"
        case .hirajoshi:  return "Hirajoshi"
        case .diminished: return "Diminished"
        case .chromatic:  return "Chromatic"
        }
    }

    var intervals: [Int] {
        switch self {
        case .minor:      return [0, 2, 3, 5, 7, 8, 10]
        case .dorian:     return [0, 2, 3, 5, 7, 9, 10]
        case .phrygian:   return [0, 1, 3, 5, 7, 8, 10]
        case .pentMin:    return [0, 3, 5, 7, 10]
        case .major:      return [0, 2, 4, 5, 7, 9, 11]
        case .harmMin:    return [0, 2, 3, 5, 7, 8, 11]
        case .wholeTone:  return [0, 2, 4, 6, 8, 10]
        case .hirajoshi:  return [0, 2, 3, 7, 8]
        case .diminished: return [0, 2, 3, 5, 6, 8, 9, 11]
        case .chromatic:  return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
        }
    }
}

let kDrumKitNames = ["808 CLUB", "909 TECHNO", "WOOD ACOUSTIC", "INDUSTRIAL FM", "LOFI VINYL", "TRAP HARD", "DRILL CRISP", "AFRO LOG", "ELECTRO 80S", "GLITCH METAL", "DUB ANALOG", "PHONK CRUSH", "BOOM BAP DUST", "UKG 2-STEP", "JUNGLE BREAK", "MEMPHIS COWBELL", "GABBER OVERDRIVE", "BOSSA PERC", "HYPERPOP CRUNCH", "DEEP TRIBAL"]

let kSynthPatchNames: [[String]] = [
    [
        "DEEP 808 SUB", "ACID 303 SQUELCH", "REESE DETUNE", "FM PUNCH BASS", "NEURO GROWL", "ORGAN SUB", "DRILL GLIDE SUB", "LOG DRUM BASS", "DONK PLUCK BASS", "SUB SINE DRIVE", "HOOVERED BASS", "ATONAL RING SUB", "LADDER FAT BASS", "PLUCK FUNK BASS", "GARAGE WOBBLE SUB", "SUB OCTAVE SAW", "TALKING FORMANT BASS", "TAPE UPRIGHT BASS", "SLAP FM BASS", "DISTORTED 808 BLOW"
    ],
    [
        "SUPERSAW STAB", "WARM TINE EP", "ANALOG BRASS", "CRYSTAL FM BELL", "CATHEDRAL ORGAN", "SILK STRINGS", "ANALOG CHORUS POLY", "LOFI TAPE KEYS", "DUB MINOR STAB", "GLASS MARIMBA", "CHOIR PAD CHORD", "DISSONANT CLUSTER", "HOUSE PIANO STAB", "SYNTHWAVE POLY", "HARPSICHORD PLUCK", "CELLO ENSEMBLE", "REED TINE EP", "STEEL PAN CHORD", "CHIPTUNE ARP CHORD", "DARK CINEMA BRASS"
    ],
    [
        "WESTCOAST FOLD", "GLASS PLUCK", "VOCAL FORMANT", "COSMIC BELL", "LASER ZAP", "METALLIC HARP", "ACID ARP PLUCK", "KALIMBA WOOD", "BOWED CRYSTAL", "GLITCH BIT LEAD", "HARMONIC SAW", "XENOMORPH BELL", "SILK FLUTE LEAD", "SYNC SCREAM LEAD", "PLUCKED KOTO", "PORTA G-FUNK WHINE", "CRYSTAL VIBRAPHONE", "CHIPTUNE SQUARE LEAD", "SAX REED SYNTH", "SOLAR ARPEGGIO"
    ],
    [
        "MONOLITH CHOIR", "SHIMMER HALO", "TAPE DRIFT PAD", "ABYSSAL DRONE", "CRYSTAL MIST", "SOLFEGGIO WARM", "FROZEN GLASS", "SUBTERRANEAN WIND", "HARMONIC NEBULA", "VINYL DUST PAD", "METALLIC VOID", "MICROTONAL SWARM", "WARM ANALOG STRINGS", "GLASS CATHEDRAL", "SUB AQUATIC DRONE", "AURORA CHOIR", "CASSETTE WARBLE PAD", "CYBER RAIN TEXTURE", "VELVET ORGAN BED", "QUANTUM FIFTHS"
    ]
]

enum PresetCategory: String, CaseIterable {
    case clubHouse = "CLUB & HOUSE"
    case trap808 = "TRAP & 808"
    case bassDnb = "BASS & DNB"
    case technoAcid = "TECHNO & ACID"
    case synthRetro = "SYNTH & RETRO"
    case ambientChill = "AMBIENT & CHILL"
    case atonalIdm = "ATONAL & IDM"
    case worldGroove = "WORLD & GROOVE"
    case ukgSwing = "UKG & SWING"
    case phonkMemphis = "PHONK & COWBELL"
    case housePiano = "PIANO & DISCO"
    case hyperCinema = "HYPER & CINEMA"
}

struct FactoryPreset: Identifiable {
    let id: Int
    let name: String
    let category: PresetCategory
    let bpm: Float
    let scale: MusicalScale
    let rootMidi: Int
    let kit: Int
    let patches: [Int]
    let verbMix: Float
    let delayMix: Float
    let masterCutoff: Float
    let masterFold: Float
    let atonality: Float
    let swing: Float
    let kick: [Int]
    let snare: [Int]
    let hat: [Int]
    let clap: [Int]
    let sub: [Int: Int]
    let chords: [Int: Int]
    let foldX: [Int: Int]
    let atmos: [Int: Int]
    let hatAccents: [Int]
}

private let kCatPresets0: [FactoryPreset] = [
    FactoryPreset(id: 0, name: "01 // ASTRAL HOUSE", category: .clubHouse, bpm: 124, scale: .minor, rootMidi: 48, kit: 0, patches: [0, 0, 0, 0],
                  verbMix: 0.34, delayMix: 0.25, masterCutoff: 0.92, masterFold: 0.08, atonality: 0.00, swing: 0.08,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [12, 15],
                  sub: [0: 36, 3: 36, 6: 39, 8: 36, 10: 43, 14: 41], chords: [0: 48, 3: 55, 6: 51, 10: 58, 12: 55],
                  foldX: [2: 63, 5: 67, 7: 60, 9: 70, 11: 67, 13: 63, 15: 72], atmos: [0: 60, 8: 58], hatAccents: [1, 3, 5, 7, 9, 11, 13, 15]),
    FactoryPreset(id: 1, name: "02 // DEEP OBSIDIAN", category: .clubHouse, bpm: 121, scale: .dorian, rootMidi: 45, kit: 10, patches: [9, 6, 1, 2],
                  verbMix: 0.44, delayMix: 0.30, masterCutoff: 0.80, masterFold: 0.06, atonality: 0.00, swing: 0.14,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14, 15], clap: [12],
                  sub: [0: 33, 3: 33, 6: 36, 10: 40, 14: 38], chords: [0: 45, 3: 48, 6: 52, 11: 55],
                  foldX: [2: 64, 7: 67, 10: 69, 14: 62], atmos: [0: 57, 8: 60], hatAccents: []),
    FactoryPreset(id: 2, name: "03 // TECH MINIMAL", category: .clubHouse, bpm: 127, scale: .phrygian, rootMidi: 48, kit: 1, patches: [3, 8, 7, 6],
                  verbMix: 0.26, delayMix: 0.28, masterCutoff: 0.94, masterFold: 0.12, atonality: 0.00, swing: 0.12,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 3, 6, 10, 11, 14], clap: [7, 15],
                  sub: [0: 36, 2: 36, 6: 37, 10: 36, 14: 43], chords: [0: 48, 6: 49, 12: 55],
                  foldX: [3: 67, 9: 61, 13: 60, 15: 72], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 3, name: "04 // AFRO TECH", category: .clubHouse, bpm: 122, scale: .pentMin, rootMidi: 48, kit: 2, patches: [5, 1, 2, 2],
                  verbMix: 0.34, delayMix: 0.28, masterCutoff: 0.90, masterFold: 0.08, atonality: 0.00, swing: 0.15,
                  kick: [0, 4, 8, 12], snare: [12], hat: [1, 2, 5, 7, 9, 10, 13, 15], clap: [3, 6, 11, 14],
                  sub: [0: 36, 6: 39, 10: 43, 14: 41], chords: [0: 48, 6: 51, 12: 55],
                  foldX: [3: 63, 7: 67, 11: 70], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 4, name: "05 // FILTER DISCO", category: .clubHouse, bpm: 125, scale: .major, rootMidi: 50, kit: 8, patches: [5, 2, 10, 5],
                  verbMix: 0.32, delayMix: 0.22, masterCutoff: 0.86, masterFold: 0.14, atonality: 0.00, swing: 0.11,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [4, 12, 15],
                  sub: [0: 38, 2: 45, 4: 38, 6: 42, 8: 38, 10: 45, 12: 43, 14: 45], chords: [0: 50, 3: 54, 6: 57, 10: 55, 14: 57],
                  foldX: [2: 69, 6: 74, 10: 71, 14: 76], atmos: [0: 62, 8: 66], hatAccents: [2, 6, 10, 14]),
    FactoryPreset(id: 5, name: "06 // UK GARAGE 2-STEP", category: .clubHouse, bpm: 132, scale: .dorian, rootMidi: 48, kit: 0, patches: [5, 1, 1, 2],
                  verbMix: 0.30, delayMix: 0.26, masterCutoff: 0.92, masterFold: 0.08, atonality: 0.00, swing: 0.24,
                  kick: [0, 6, 10], snare: [4, 12], hat: [2, 6, 9, 11, 14], clap: [4, 12, 15],
                  sub: [0: 36, 3: 39, 6: 41, 10: 43, 14: 46], chords: [0: 48, 3: 51, 6: 55, 11: 58, 14: 53],
                  foldX: [5: 67, 13: 70], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 6, name: "07 // HALF-TIME DEEP", category: .trap808, bpm: 140, scale: .minor, rootMidi: 48, kit: 5, patches: [0, 1, 1, 3],
                  verbMix: 0.36, delayMix: 0.24, masterCutoff: 0.90, masterFold: 0.10, atonality: 0.00, swing: 0.06,
                  kick: [0, 7, 10], snare: [8], hat: [0, 2, 4, 6, 8, 10, 12, 14, 15], clap: [8, 14],
                  sub: [0: 36, 7: 39, 10: 41, 14: 43], chords: [0: 48, 8: 51],
                  foldX: [2: 67, 6: 70, 11: 63, 15: 60], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 7, name: "08 // PHONK 808", category: .trap808, bpm: 128, scale: .phrygian, rootMidi: 45, kit: 11, patches: [4, 4, 5, 3],
                  verbMix: 0.28, delayMix: 0.22, masterCutoff: 0.92, masterFold: 0.24, atonality: 0.00, swing: 0.05,
                  kick: [0, 3, 6, 10], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [0, 3, 6, 8, 11, 14],
                  sub: [0: 33, 3: 33, 6: 34, 10: 33, 12: 40, 14: 38], chords: [0: 45, 8: 46],
                  foldX: [0: 57, 3: 58, 6: 60, 10: 57, 12: 64], atmos: [0: 45], hatAccents: [])
]

private let kCatPresets1: [FactoryPreset] = [
    FactoryPreset(id: 8, name: "09 // DARK TRAP", category: .trap808, bpm: 144, scale: .phrygian, rootMidi: 48, kit: 5, patches: [0, 3, 3, 3],
                  verbMix: 0.40, delayMix: 0.28, masterCutoff: 0.88, masterFold: 0.14, atonality: 0.00, swing: 0.04,
                  kick: [0, 6, 11], snare: [8], hat: [0, 2, 4, 6, 8, 9, 10, 12, 14, 15], clap: [8],
                  sub: [0: 36, 6: 37, 11: 36, 14: 43], chords: [0: 48, 8: 49],
                  foldX: [0: 60, 4: 61, 8: 67, 12: 65], atmos: [0: 48], hatAccents: []),
    FactoryPreset(id: 9, name: "10 // RAGE HYPER", category: .trap808, bpm: 148, scale: .minor, rootMidi: 46, kit: 5, patches: [2, 0, 10, 1],
                  verbMix: 0.30, delayMix: 0.24, masterCutoff: 0.96, masterFold: 0.26, atonality: 0.00, swing: 0.00,
                  kick: [0, 3, 8, 11, 14], snare: [8], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [8],
                  sub: [0: 34, 3: 34, 8: 37, 11: 39, 14: 41], chords: [0: 58, 2: 58, 6: 61, 10: 65, 14: 63],
                  foldX: [0: 70, 4: 73, 8: 77, 12: 75, 15: 79], atmos: [0: 58], hatAccents: []),
    FactoryPreset(id: 10, name: "11 // DRILL SLIDE", category: .trap808, bpm: 142, scale: .harmMin, rootMidi: 48, kit: 6, patches: [6, 10, 3, 7],
                  verbMix: 0.35, delayMix: 0.26, masterCutoff: 0.90, masterFold: 0.12, atonality: 0.00, swing: 0.08,
                  kick: [0, 3, 11], snare: [8, 15], hat: [0, 2, 3, 6, 8, 9, 11, 14, 15], clap: [8],
                  sub: [0: 36, 3: 36, 11: 43, 13: 44, 15: 48], chords: [0: 48, 6: 51, 12: 59],
                  foldX: [1: 60, 4: 67, 7: 68, 10: 71, 14: 67], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 11, name: "12 // MEMPHIS TAPE", category: .trap808, bpm: 134, scale: .minor, rootMidi: 43, kit: 4, patches: [0, 7, 2, 9],
                  verbMix: 0.38, delayMix: 0.20, masterCutoff: 0.78, masterFold: 0.18, atonality: 0.00, swing: 0.07,
                  kick: [0, 7, 10], snare: [8], hat: [0, 2, 4, 6, 8, 10, 11, 12, 14], clap: [4, 12],
                  sub: [0: 31, 7: 34, 10: 31, 14: 38], chords: [0: 43, 8: 46],
                  foldX: [0: 55, 4: 58, 8: 62, 12: 61], atmos: [0: 55], hatAccents: []),
    FactoryPreset(id: 12, name: "13 // LIQUID DNB", category: .bassDnb, bpm: 172, scale: .minor, rootMidi: 50, kit: 2, patches: [2, 1, 1, 1],
                  verbMix: 0.40, delayMix: 0.30, masterCutoff: 0.92, masterFold: 0.08, atonality: 0.00, swing: 0.04,
                  kick: [0, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [14, 15],
                  sub: [0: 38, 6: 41, 10: 43, 14: 45], chords: [0: 50, 8: 53],
                  foldX: [2: 69, 5: 72, 10: 67, 13: 65], atmos: [0: 62], hatAccents: []),
    FactoryPreset(id: 13, name: "14 // JUNGLE BREAK", category: .bassDnb, bpm: 166, scale: .minor, rootMidi: 48, kit: 4, patches: [0, 1, 5, 4],
                  verbMix: 0.34, delayMix: 0.28, masterCutoff: 0.90, masterFold: 0.12, atonality: 0.00, swing: 0.10,
                  kick: [0, 2, 10], snare: [4, 7, 9, 12, 15], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [4, 12],
                  sub: [0: 36, 8: 39, 12: 41], chords: [0: 48, 10: 51],
                  foldX: [6: 67, 14: 70], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 14, name: "15 // NEURO REESE", category: .bassDnb, bpm: 174, scale: .phrygian, rootMidi: 45, kit: 3, patches: [4, 2, 9, 3],
                  verbMix: 0.28, delayMix: 0.24, masterCutoff: 0.94, masterFold: 0.30, atonality: 0.00, swing: 0.00,
                  kick: [0, 10], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [4, 12, 15],
                  sub: [0: 33, 4: 34, 8: 33, 12: 40, 14: 39], chords: [0: 45, 8: 46],
                  foldX: [2: 69, 6: 70, 10: 72, 14: 76], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 15, name: "16 // DUBSTEP WOBBLE", category: .bassDnb, bpm: 140, scale: .minor, rootMidi: 45, kit: 3, patches: [4, 2, 0, 3],
                  verbMix: 0.32, delayMix: 0.26, masterCutoff: 0.92, masterFold: 0.22, atonality: 0.00, swing: 0.04,
                  kick: [0, 10], snare: [8], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [8, 14],
                  sub: [0: 33, 2: 33, 4: 36, 6: 33, 10: 40, 12: 38, 14: 36], chords: [0: 45, 8: 48],
                  foldX: [4: 69, 12: 72], atmos: [0: 57], hatAccents: [])
]

private let kCatPresets2: [FactoryPreset] = [
    FactoryPreset(id: 16, name: "17 // HALFTIME ROLL", category: .bassDnb, bpm: 162, scale: .dorian, rootMidi: 46, kit: 6, patches: [10, 8, 5, 7],
                  verbMix: 0.36, delayMix: 0.32, masterCutoff: 0.88, masterFold: 0.16, atonality: 0.00, swing: 0.08,
                  kick: [0, 6, 14], snare: [8], hat: [0, 2, 4, 7, 8, 10, 12, 15], clap: [8, 14],
                  sub: [0: 34, 6: 37, 10: 41, 14: 39], chords: [0: 46, 10: 49],
                  foldX: [3: 70, 9: 67, 13: 72], atmos: [0: 58], hatAccents: []),
    FactoryPreset(id: 17, name: "18 // SUB MONOLITH", category: .bassDnb, bpm: 138, scale: .minor, rootMidi: 43, kit: 10, patches: [9, 10, 8, 3],
                  verbMix: 0.48, delayMix: 0.34, masterCutoff: 0.82, masterFold: 0.14, atonality: 0.00, swing: 0.06,
                  kick: [0, 10], snare: [8], hat: [2, 6, 10, 14], clap: [8],
                  sub: [0: 31, 6: 34, 10: 36, 14: 38], chords: [0: 43, 8: 50],
                  foldX: [4: 67, 12: 70], atmos: [0: 55, 8: 58], hatAccents: []),
    FactoryPreset(id: 18, name: "19 // ACID 303", category: .technoAcid, bpm: 134, scale: .minor, rootMidi: 48, kit: 1, patches: [1, 0, 4, 4],
                  verbMix: 0.28, delayMix: 0.30, masterCutoff: 0.94, masterFold: 0.16, atonality: 0.00, swing: 0.04,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [1, 3, 5, 7, 9, 11, 13, 15], clap: [12],
                  sub: [0: 36, 1: 36, 2: 48, 3: 36, 4: 39, 5: 36, 6: 43, 7: 36, 8: 36, 9: 48, 10: 46, 11: 36, 12: 41, 13: 43, 14: 39, 15: 48], chords: [0: 48, 10: 55],
                  foldX: [2: 72, 6: 67, 10: 70, 14: 63], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 19, name: "20 // CYBER INDUSTRIAL", category: .technoAcid, bpm: 136, scale: .phrygian, rootMidi: 45, kit: 3, patches: [4, 2, 5, 3],
                  verbMix: 0.34, delayMix: 0.24, masterCutoff: 0.92, masterFold: 0.28, atonality: 0.00, swing: 0.02,
                  kick: [0, 4, 8, 12], snare: [4, 12, 14], hat: [2, 5, 7, 10, 13, 15], clap: [6, 11],
                  sub: [1: 33, 3: 33, 5: 33, 7: 33, 9: 33, 11: 33, 13: 34, 15: 34], chords: [0: 45, 8: 46],
                  foldX: [1: 69, 4: 70, 9: 69, 13: 76], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 20, name: "21 // WAREHOUSE 138", category: .technoAcid, bpm: 138, scale: .phrygian, rootMidi: 45, kit: 1, patches: [3, 8, 6, 10],
                  verbMix: 0.42, delayMix: 0.30, masterCutoff: 0.90, masterFold: 0.20, atonality: 0.00, swing: 0.00,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [7, 15],
                  sub: [0: 33, 2: 33, 3: 34, 6: 33, 8: 33, 10: 40, 14: 34], chords: [0: 45, 10: 46],
                  foldX: [1: 69, 3: 70, 5: 76, 9: 69, 11: 72, 13: 70], atmos: [0: 57, 8: 58], hatAccents: []),
    FactoryPreset(id: 21, name: "22 // PEAK HYPNOTIC", category: .technoAcid, bpm: 135, scale: .diminished, rootMidi: 48, kit: 1, patches: [1, 3, 10, 6],
                  verbMix: 0.38, delayMix: 0.38, masterCutoff: 0.94, masterFold: 0.14, atonality: 0.00, swing: 0.04,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [12],
                  sub: [0: 36, 2: 39, 4: 36, 6: 42, 8: 36, 10: 39, 12: 42, 14: 45], chords: [0: 48, 6: 54, 12: 51],
                  foldX: [1: 66, 3: 63, 5: 60, 7: 69, 9: 66, 11: 63, 13: 60, 15: 72], atmos: [0: 60], hatAccents: [2, 6, 10, 14]),
    FactoryPreset(id: 22, name: "23 // HARD STOMP", category: .technoAcid, bpm: 146, scale: .phrygian, rootMidi: 43, kit: 9, patches: [10, 4, 9, 10],
                  verbMix: 0.30, delayMix: 0.20, masterCutoff: 0.96, masterFold: 0.34, atonality: 0.00, swing: 0.00,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [4, 12, 15],
                  sub: [0: 31, 2: 31, 4: 32, 8: 31, 10: 38, 14: 32], chords: [0: 43, 6: 44],
                  foldX: [2: 67, 6: 68, 10: 74, 14: 68], atmos: [0: 55], hatAccents: []),
    FactoryPreset(id: 23, name: "24 // MINIMAL DUB", category: .technoAcid, bpm: 126, scale: .minor, rootMidi: 48, kit: 10, patches: [0, 8, 1, 2],
                  verbMix: 0.52, delayMix: 0.48, masterCutoff: 0.78, masterFold: 0.06, atonality: 0.00, swing: 0.14,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [11],
                  sub: [0: 36, 7: 39, 10: 36], chords: [3: 48, 11: 55],
                  foldX: [6: 67, 14: 63], atmos: [0: 60], hatAccents: [])
]

private let kCatPresets3: [FactoryPreset] = [
    FactoryPreset(id: 24, name: "25 // NEON ARP", category: .synthRetro, bpm: 130, scale: .dorian, rootMidi: 48, kit: 1, patches: [2, 3, 0, 1],
                  verbMix: 0.36, delayMix: 0.30, masterCutoff: 0.94, masterFold: 0.10, atonality: 0.00, swing: 0.05,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [7, 15],
                  sub: [0: 36, 2: 36, 4: 36, 6: 36, 8: 39, 10: 39, 12: 39, 14: 39], chords: [0: 55, 6: 58, 12: 51],
                  foldX: [0: 60, 1: 63, 2: 67, 3: 72, 4: 60, 5: 67, 6: 70, 7: 63, 8: 60, 9: 63, 10: 67, 11: 72, 12: 60, 13: 67, 14: 70, 15: 63], atmos: [0: 63], hatAccents: []),
    FactoryPreset(id: 25, name: "26 // SYNTHWAVE 84", category: .synthRetro, bpm: 116, scale: .minor, rootMidi: 45, kit: 1, patches: [2, 2, 0, 5],
                  verbMix: 0.38, delayMix: 0.30, masterCutoff: 0.90, masterFold: 0.08, atonality: 0.00, swing: 0.04,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [4, 12],
                  sub: [0: 33, 1: 33, 2: 33, 3: 33, 4: 33, 5: 33, 6: 33, 7: 33, 8: 36, 9: 36, 10: 36, 11: 36, 12: 38, 13: 38, 14: 38, 15: 38], chords: [0: 45, 8: 48, 12: 50],
                  foldX: [2: 69, 6: 72, 10: 76, 14: 74], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 26, name: "27 // VAPOR DRIFT", category: .synthRetro, bpm: 94, scale: .major, rootMidi: 48, kit: 8, patches: [9, 6, 8, 2],
                  verbMix: 0.54, delayMix: 0.40, masterCutoff: 0.74, masterFold: 0.05, atonality: 0.00, swing: 0.16,
                  kick: [0, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [4, 12],
                  sub: [0: 36, 6: 41, 10: 43, 14: 40], chords: [0: 48, 6: 53, 10: 55, 14: 52],
                  foldX: [2: 67, 7: 69, 12: 72], atmos: [0: 60, 8: 64], hatAccents: []),
    FactoryPreset(id: 27, name: "28 // ELECTRO FUNK", category: .synthRetro, bpm: 122, scale: .minor, rootMidi: 45, kit: 8, patches: [3, 2, 4, 0],
                  verbMix: 0.24, delayMix: 0.24, masterCutoff: 0.95, masterFold: 0.16, atonality: 0.00, swing: 0.06,
                  kick: [0, 6, 12], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [4, 12, 15],
                  sub: [0: 33, 2: 45, 4: 33, 6: 36, 8: 33, 10: 45, 12: 40, 14: 43], chords: [0: 45, 3: 48, 6: 52, 10: 55],
                  foldX: [1: 69, 5: 72, 9: 76, 13: 74, 15: 72], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 28, name: "29 // ITALO PULSE", category: .synthRetro, bpm: 124, scale: .harmMin, rootMidi: 45, kit: 8, patches: [2, 6, 10, 1],
                  verbMix: 0.35, delayMix: 0.34, masterCutoff: 0.92, masterFold: 0.08, atonality: 0.00, swing: 0.00,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [4, 12],
                  sub: [0: 33, 1: 45, 2: 33, 3: 45, 4: 33, 5: 45, 6: 33, 7: 45, 8: 38, 9: 50, 10: 38, 11: 50, 12: 38, 13: 50, 14: 38, 15: 50], chords: [0: 45, 8: 50, 12: 44],
                  foldX: [1: 69, 3: 72, 5: 76, 7: 72, 9: 74, 11: 77, 13: 76, 15: 72], atmos: [0: 57, 8: 62], hatAccents: []),
    FactoryPreset(id: 29, name: "30 // OUTRUN DRIVE", category: .synthRetro, bpm: 128, scale: .minor, rootMidi: 48, kit: 1, patches: [2, 0, 10, 5],
                  verbMix: 0.34, delayMix: 0.28, masterCutoff: 0.94, masterFold: 0.16, atonality: 0.00, swing: 0.00,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [4, 12, 14],
                  sub: [0: 36, 1: 36, 2: 36, 3: 36, 4: 36, 5: 36, 6: 36, 7: 36, 8: 41, 9: 41, 10: 41, 11: 41, 12: 43, 13: 43, 14: 43, 15: 43], chords: [0: 48, 8: 53, 12: 55],
                  foldX: [0: 72, 3: 67, 6: 70, 8: 72, 11: 67, 14: 75], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 30, name: "31 // LOFI VINYL", category: .ambientChill, bpm: 88, scale: .major, rootMidi: 50, kit: 4, patches: [0, 7, 1, 9],
                  verbMix: 0.40, delayMix: 0.22, masterCutoff: 0.76, masterFold: 0.08, atonality: 0.00, swing: 0.22,
                  kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [12],
                  sub: [0: 38, 7: 42, 10: 45], chords: [0: 50, 8: 54, 12: 57],
                  foldX: [3: 69, 6: 66, 11: 74], atmos: [0: 62], hatAccents: []),
    FactoryPreset(id: 31, name: "32 // CATHEDRAL AMBIENT", category: .ambientChill, bpm: 96, scale: .dorian, rootMidi: 50, kit: 2, patches: [0, 5, 3, 0],
                  verbMix: 0.66, delayMix: 0.42, masterCutoff: 0.84, masterFold: 0.04, atonality: 0.00, swing: 0.06,
                  kick: [0, 10], snare: [], hat: [], clap: [8],
                  sub: [0: 38, 8: 45], chords: [0: 50, 8: 53],
                  foldX: [2: 69, 6: 74, 10: 72, 14: 76], atmos: [0: 62, 8: 60], hatAccents: [])
]

private let kCatPresets4: [FactoryPreset] = [
    FactoryPreset(id: 32, name: "33 // SOLFEGGIO MIST", category: .ambientChill, bpm: 82, scale: .hirajoshi, rootMidi: 48, kit: 10, patches: [9, 9, 8, 5],
                  verbMix: 0.70, delayMix: 0.44, masterCutoff: 0.80, masterFold: 0.02, atonality: 0.00, swing: 0.05,
                  kick: [0], snare: [], hat: [4, 12], clap: [],
                  sub: [0: 36, 8: 43], chords: [0: 48, 8: 55],
                  foldX: [2: 60, 5: 67, 9: 68, 13: 72], atmos: [0: 60, 8: 67], hatAccents: []),
    FactoryPreset(id: 33, name: "34 // TAPE NOCTURNE", category: .ambientChill, bpm: 78, scale: .minor, rootMidi: 45, kit: 4, patches: [0, 7, 7, 2],
                  verbMix: 0.58, delayMix: 0.36, masterCutoff: 0.72, masterFold: 0.06, atonality: 0.00, swing: 0.18,
                  kick: [0, 10], snare: [8], hat: [0, 4, 8, 12], clap: [],
                  sub: [0: 33, 10: 38], chords: [0: 45, 6: 48, 10: 52],
                  foldX: [3: 69, 7: 64, 11: 67, 15: 60], atmos: [0: 57, 8: 60], hatAccents: []),
    FactoryPreset(id: 34, name: "35 // RAINY TINES", category: .ambientChill, bpm: 86, scale: .dorian, rootMidi: 48, kit: 4, patches: [9, 1, 7, 9],
                  verbMix: 0.52, delayMix: 0.30, masterCutoff: 0.82, masterFold: 0.04, atonality: 0.00, swing: 0.20,
                  kick: [0, 7], snare: [12], hat: [2, 6, 10, 14], clap: [4],
                  sub: [0: 36, 7: 41, 12: 43], chords: [0: 48, 4: 51, 8: 55, 12: 57],
                  foldX: [2: 67, 6: 72, 10: 69, 14: 74], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 35, name: "36 // SUBTERRANEAN", category: .ambientChill, bpm: 92, scale: .phrygian, rootMidi: 43, kit: 10, patches: [0, 10, 8, 7],
                  verbMix: 0.64, delayMix: 0.45, masterCutoff: 0.68, masterFold: 0.10, atonality: 0.00, swing: 0.04,
                  kick: [0, 11], snare: [], hat: [6, 14], clap: [8],
                  sub: [0: 31, 8: 32], chords: [0: 43, 8: 44],
                  foldX: [4: 62, 10: 67, 15: 68], atmos: [0: 55, 8: 56], hatAccents: []),
    FactoryPreset(id: 36, name: "37 // MICROTONAL GLITCH", category: .atonalIdm, bpm: 136, scale: .chromatic, rootMidi: 48, kit: 9, patches: [11, 11, 11, 11],
                  verbMix: 0.40, delayMix: 0.34, masterCutoff: 0.94, masterFold: 0.22, atonality: 0.25, swing: 0.08,
                  kick: [0, 3, 11], snare: [5, 12], hat: [1, 2, 4, 7, 9, 10, 13, 15], clap: [6, 14],
                  sub: [0: 36, 3: 42, 8: 37, 11: 43, 14: 39], chords: [0: 48, 6: 54, 11: 53],
                  foldX: [1: 66, 3: 73, 5: 61, 8: 74, 10: 68, 12: 79, 14: 65], atmos: [0: 60, 8: 66], hatAccents: []),
    FactoryPreset(id: 37, name: "38 // FRACTURED GLASS", category: .atonalIdm, bpm: 126, scale: .wholeTone, rootMidi: 48, kit: 9, patches: [3, 9, 8, 6],
                  verbMix: 0.52, delayMix: 0.38, masterCutoff: 0.92, masterFold: 0.14, atonality: 0.32, swing: 0.04,
                  kick: [0, 6, 10], snare: [4, 13], hat: [0, 3, 6, 9, 12, 14], clap: [11],
                  sub: [0: 36, 6: 42, 12: 40], chords: [0: 48, 5: 54, 10: 52],
                  foldX: [2: 66, 4: 70, 7: 62, 9: 74, 11: 68, 14: 78], atmos: [0: 60, 8: 66], hatAccents: []),
    FactoryPreset(id: 38, name: "39 // XENOMORPH IDM", category: .atonalIdm, bpm: 148, scale: .diminished, rootMidi: 45, kit: 9, patches: [11, 11, 11, 10],
                  verbMix: 0.36, delayMix: 0.42, masterCutoff: 0.95, masterFold: 0.28, atonality: 0.43, swing: 0.06,
                  kick: [0, 5, 10, 14], snare: [3, 8, 13], hat: [1, 2, 6, 7, 9, 11, 12, 15], clap: [4, 11],
                  sub: [0: 33, 5: 39, 10: 36, 14: 42], chords: [0: 45, 7: 51, 12: 48],
                  foldX: [1: 63, 2: 70, 4: 66, 7: 75, 9: 61, 12: 72, 15: 68], atmos: [0: 57, 8: 63], hatAccents: []),
    FactoryPreset(id: 39, name: "40 // TRITONE RITUAL", category: .atonalIdm, bpm: 118, scale: .phrygian, rootMidi: 43, kit: 3, patches: [11, 4, 5, 11],
                  verbMix: 0.58, delayMix: 0.32, masterCutoff: 0.86, masterFold: 0.24, atonality: 0.36, swing: 0.00,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [8, 15],
                  sub: [0: 31, 4: 37, 8: 31, 12: 38], chords: [0: 43, 8: 49],
                  foldX: [2: 61, 6: 67, 10: 62, 14: 73], atmos: [0: 55, 8: 61], hatAccents: [])
]

private let kCatPresets5: [FactoryPreset] = [
    FactoryPreset(id: 40, name: "41 // BROKEN CLOCKWORK", category: .atonalIdm, bpm: 132, scale: .hirajoshi, rootMidi: 50, kit: 2, patches: [6, 9, 7, 6],
                  verbMix: 0.34, delayMix: 0.40, masterCutoff: 0.90, masterFold: 0.12, atonality: 0.23, swing: 0.16,
                  kick: [0, 3, 7, 10, 13], snare: [5, 11, 15], hat: [0, 2, 4, 6, 9, 12, 14], clap: [7],
                  sub: [0: 38, 7: 45, 13: 39], chords: [0: 50, 6: 57, 12: 51],
                  foldX: [1: 69, 3: 70, 5: 62, 8: 74, 10: 75, 13: 67], atmos: [0: 62], hatAccents: []),
    FactoryPreset(id: 41, name: "42 // METALLIC SWARM", category: .atonalIdm, bpm: 154, scale: .chromatic, rootMidi: 48, kit: 9, patches: [11, 11, 11, 11],
                  verbMix: 0.46, delayMix: 0.44, masterCutoff: 0.96, masterFold: 0.32, atonality: 0.48, swing: 0.04,
                  kick: [0, 4, 9, 12], snare: [2, 7, 11, 14], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [5, 13],
                  sub: [0: 36, 4: 41, 9: 37, 12: 43], chords: [0: 48, 4: 55, 9: 49, 12: 54],
                  foldX: [0: 72, 2: 67, 4: 73, 6: 66, 8: 74, 10: 61, 12: 76, 14: 68], atmos: [0: 60, 6: 66, 12: 61], hatAccents: []),
    FactoryPreset(id: 42, name: "43 // AMAPIANO LOG", category: .worldGroove, bpm: 113, scale: .minor, rootMidi: 48, kit: 7, patches: [7, 1, 7, 2],
                  verbMix: 0.34, delayMix: 0.24, masterCutoff: 0.88, masterFold: 0.08, atonality: 0.00, swing: 0.16,
                  kick: [0, 4, 8, 12], snare: [], hat: [1, 2, 5, 6, 9, 10, 13, 14], clap: [3, 6, 11, 14],
                  sub: [0: 36, 3: 39, 6: 43, 8: 36, 10: 41, 12: 39, 14: 43, 15: 48], chords: [0: 48, 6: 51, 10: 55],
                  foldX: [2: 67, 7: 70, 11: 63, 15: 72], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 43, name: "44 // BAILE BOUNCE", category: .worldGroove, bpm: 130, scale: .phrygian, rootMidi: 45, kit: 7, patches: [8, 2, 4, 0],
                  verbMix: 0.22, delayMix: 0.20, masterCutoff: 0.94, masterFold: 0.18, atonality: 0.00, swing: 0.06,
                  kick: [0, 3, 6, 8, 11, 14], snare: [4, 12], hat: [2, 6, 10, 14], clap: [3, 6, 11, 14],
                  sub: [0: 33, 3: 33, 6: 34, 8: 33, 11: 40, 14: 38], chords: [0: 45, 6: 46, 12: 52],
                  foldX: [1: 69, 4: 70, 9: 76, 13: 72], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 44, name: "45 // REGGAETON PULSE", category: .worldGroove, bpm: 96, scale: .minor, rootMidi: 48, kit: 5, patches: [0, 2, 1, 2],
                  verbMix: 0.30, delayMix: 0.24, masterCutoff: 0.90, masterFold: 0.10, atonality: 0.00, swing: 0.04,
                  kick: [0, 4, 8, 12], snare: [3, 6, 11, 14], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [3, 11],
                  sub: [0: 36, 3: 43, 6: 39, 8: 36, 11: 41, 14: 39], chords: [0: 48, 6: 51, 12: 55],
                  foldX: [2: 67, 5: 63, 10: 70, 14: 72], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 45, name: "46 // BREAKBEAT FUNK", category: .worldGroove, bpm: 110, scale: .dorian, rootMidi: 45, kit: 2, patches: [5, 1, 4, 2],
                  verbMix: 0.26, delayMix: 0.22, masterCutoff: 0.92, masterFold: 0.14, atonality: 0.00, swing: 0.16,
                  kick: [0, 2, 7, 10], snare: [4, 9, 12, 15], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [4, 12],
                  sub: [0: 33, 2: 36, 5: 38, 7: 40, 10: 33, 14: 43], chords: [0: 45, 3: 52, 6: 48, 11: 55, 14: 50],
                  foldX: [4: 69, 10: 72, 14: 67], atmos: [0: 57], hatAccents: [0, 4, 8, 12]),
    FactoryPreset(id: 46, name: "47 // DUB SKANK", category: .worldGroove, bpm: 138, scale: .minor, rootMidi: 45, kit: 10, patches: [9, 8, 7, 2],
                  verbMix: 0.52, delayMix: 0.56, masterCutoff: 0.80, masterFold: 0.08, atonality: 0.00, swing: 0.12,
                  kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [4, 12],
                  sub: [0: 33, 6: 36, 8: 40, 14: 38], chords: [2: 45, 6: 48, 10: 52, 14: 50],
                  foldX: [4: 69, 12: 72], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 47, name: "48 // POLYRHYTHM 5/4", category: .worldGroove, bpm: 128, scale: .hirajoshi, rootMidi: 48, kit: 2, patches: [7, 9, 7, 5],
                  verbMix: 0.40, delayMix: 0.34, masterCutoff: 0.92, masterFold: 0.10, atonality: 0.00, swing: 0.06,
                  kick: [0, 5, 10, 15], snare: [3, 8, 13], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [5, 10],
                  sub: [0: 36, 5: 43, 10: 37, 15: 41], chords: [0: 48, 5: 55, 10: 56],
                  foldX: [0: 60, 3: 67, 6: 68, 9: 72, 12: 67, 15: 61], atmos: [0: 60, 10: 67], hatAccents: [])
]

private let kCatPresets6: [FactoryPreset] = [
    FactoryPreset(id: 48, name: "49 // IBIZA PIANO", category: .clubHouse, bpm: 126, scale: .dorian, rootMidi: 50, kit: 13, patches: [12, 12, 18, 12],
                  verbMix: 0.36, delayMix: 0.26, masterCutoff: 0.94, masterFold: 0.08, atonality: 0.00, swing: 0.18,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14, 15], clap: [4, 12],
                  sub: [0: 38, 3: 38, 6: 41, 10: 45, 14: 43], chords: [0: 50, 3: 53, 6: 57, 11: 60, 14: 55],
                  foldX: [2: 74, 7: 72, 11: 69, 15: 76], atmos: [0: 62, 8: 67], hatAccents: []),
    FactoryPreset(id: 49, name: "50 // TRIBAL GROOVE", category: .clubHouse, bpm: 124, scale: .phrygian, rootMidi: 45, kit: 19, patches: [13, 16, 12, 18],
                  verbMix: 0.32, delayMix: 0.30, masterCutoff: 0.90, masterFold: 0.10, atonality: 0.00, swing: 0.22,
                  kick: [0, 4, 8, 12], snare: [12], hat: [1, 2, 5, 6, 9, 10, 13, 14], clap: [3, 6, 11, 14],
                  sub: [0: 33, 3: 40, 6: 34, 10: 33, 14: 38], chords: [0: 45, 6: 46, 12: 52],
                  foldX: [2: 69, 7: 70, 10: 76, 14: 72], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 50, name: "51 // BLOWN 808", category: .trap808, bpm: 142, scale: .phrygian, rootMidi: 43, kit: 15, patches: [19, 19, 15, 17],
                  verbMix: 0.34, delayMix: 0.24, masterCutoff: 0.92, masterFold: 0.28, atonality: 0.00, swing: 0.06,
                  kick: [0, 6, 10, 14], snare: [8], hat: [0, 2, 4, 6, 8, 9, 10, 12, 14, 15], clap: [4, 8, 12],
                  sub: [0: 31, 6: 31, 10: 32, 14: 38], chords: [0: 43, 8: 44],
                  foldX: [0: 67, 4: 68, 10: 74, 14: 67], atmos: [0: 55], hatAccents: []),
    FactoryPreset(id: 51, name: "52 // FLUTE TRAP", category: .trap808, bpm: 136, scale: .harmMin, rootMidi: 48, kit: 5, patches: [19, 15, 12, 15],
                  verbMix: 0.42, delayMix: 0.32, masterCutoff: 0.88, masterFold: 0.14, atonality: 0.00, swing: 0.08,
                  kick: [0, 3, 10], snare: [8], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [8, 14],
                  sub: [0: 36, 3: 36, 10: 43, 14: 44], chords: [0: 48, 8: 55],
                  foldX: [0: 72, 3: 75, 6: 79, 10: 80, 13: 79, 15: 75], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 52, name: "53 // AMEN STEP", category: .bassDnb, bpm: 174, scale: .minor, rootMidi: 48, kit: 14, patches: [15, 15, 13, 19],
                  verbMix: 0.36, delayMix: 0.28, masterCutoff: 0.94, masterFold: 0.20, atonality: 0.00, swing: 0.14,
                  kick: [0, 2, 10], snare: [4, 7, 9, 12, 15], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [4, 12],
                  sub: [0: 36, 4: 39, 8: 41, 12: 43, 14: 46], chords: [0: 48, 10: 55],
                  foldX: [2: 67, 6: 70, 11: 72, 14: 75], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 53, name: "54 // SUB WOBBLE 2.0", category: .bassDnb, bpm: 142, scale: .dorian, rootMidi: 45, kit: 14, patches: [14, 19, 16, 14],
                  verbMix: 0.30, delayMix: 0.26, masterCutoff: 0.90, masterFold: 0.22, atonality: 0.00, swing: 0.12,
                  kick: [0, 10], snare: [8], hat: [2, 4, 6, 10, 12, 14], clap: [8, 15],
                  sub: [0: 33, 3: 36, 6: 38, 10: 40, 14: 45], chords: [0: 45, 8: 50],
                  foldX: [4: 69, 11: 72, 14: 74], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 54, name: "55 // GABBER 160", category: .technoAcid, bpm: 160, scale: .phrygian, rootMidi: 43, kit: 16, patches: [15, 19, 13, 17],
                  verbMix: 0.28, delayMix: 0.22, masterCutoff: 0.98, masterFold: 0.38, atonality: 0.00, swing: 0.00,
                  kick: [0, 4, 8, 12], snare: [4, 12, 15], hat: [2, 6, 10, 14], clap: [4, 12],
                  sub: [0: 31, 4: 31, 8: 32, 12: 38], chords: [0: 43, 8: 44],
                  foldX: [2: 67, 6: 68, 10: 74, 14: 73], atmos: [0: 55], hatAccents: []),
    FactoryPreset(id: 55, name: "56 // SYNC RAVE", category: .technoAcid, bpm: 142, scale: .minor, rootMidi: 45, kit: 16, patches: [12, 12, 13, 18],
                  verbMix: 0.34, delayMix: 0.30, masterCutoff: 0.95, masterFold: 0.26, atonality: 0.00, swing: 0.04,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [7, 12],
                  sub: [0: 33, 2: 33, 6: 36, 10: 40, 14: 45], chords: [0: 45, 6: 48, 12: 52],
                  foldX: [1: 69, 3: 72, 7: 76, 9: 72, 13: 79], atmos: [0: 57], hatAccents: [2, 6, 10, 14])
]

private let kCatPresets7: [FactoryPreset] = [
    FactoryPreset(id: 56, name: "57 // MIAMI NIGHT", category: .synthRetro, bpm: 112, scale: .major, rootMidi: 48, kit: 8, patches: [15, 13, 15, 12],
                  verbMix: 0.42, delayMix: 0.34, masterCutoff: 0.90, masterFold: 0.10, atonality: 0.00, swing: 0.06,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [4, 12],
                  sub: [0: 36, 1: 36, 2: 36, 3: 36, 4: 36, 5: 36, 6: 36, 7: 36, 8: 41, 9: 41, 10: 41, 11: 41, 12: 43, 13: 43, 14: 43, 15: 43], chords: [0: 48, 8: 53, 12: 55],
                  foldX: [2: 72, 6: 76, 10: 79, 14: 77], atmos: [0: 60, 8: 65], hatAccents: []),
    FactoryPreset(id: 57, name: "58 // CHIPTUNE ARCADE", category: .synthRetro, bpm: 136, scale: .pentMin, rootMidi: 48, kit: 18, patches: [14, 18, 17, 17],
                  verbMix: 0.28, delayMix: 0.26, masterCutoff: 0.96, masterFold: 0.14, atonality: 0.00, swing: 0.04,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [1, 3, 5, 7, 9, 11, 13, 15], clap: [4, 12],
                  sub: [0: 36, 2: 48, 4: 39, 6: 51, 8: 41, 10: 53, 12: 43, 14: 55], chords: [0: 48, 6: 51, 10: 55],
                  foldX: [0: 72, 2: 75, 4: 79, 6: 82, 8: 79, 10: 75, 12: 72, 14: 84], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 58, name: "59 // BOOM BAP COFFEE", category: .ambientChill, bpm: 90, scale: .dorian, rootMidi: 48, kit: 12, patches: [17, 16, 16, 16],
                  verbMix: 0.46, delayMix: 0.28, masterCutoff: 0.78, masterFold: 0.06, atonality: 0.00, swing: 0.42,
                  kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [12],
                  sub: [0: 36, 7: 41, 10: 43, 14: 39], chords: [0: 48, 6: 51, 12: 55],
                  foldX: [2: 67, 7: 70, 11: 72, 15: 69], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 59, name: "60 // AQUATIC DREAM", category: .ambientChill, bpm: 84, scale: .hirajoshi, rootMidi: 48, kit: 17, patches: [17, 15, 19, 14],
                  verbMix: 0.68, delayMix: 0.44, masterCutoff: 0.80, masterFold: 0.02, atonality: 0.00, swing: 0.14,
                  kick: [0, 10], snare: [], hat: [2, 6, 10, 14], clap: [8],
                  sub: [0: 36, 8: 43], chords: [0: 48, 8: 55],
                  foldX: [2: 60, 5: 67, 9: 68, 13: 72], atmos: [0: 60, 8: 67], hatAccents: []),
    FactoryPreset(id: 60, name: "61 // QUANTUM LATTICE", category: .atonalIdm, bpm: 134, scale: .diminished, rootMidi: 48, kit: 18, patches: [16, 11, 19, 19],
                  verbMix: 0.48, delayMix: 0.40, masterCutoff: 0.94, masterFold: 0.22, atonality: 0.34, swing: 0.16,
                  kick: [0, 3, 10, 13], snare: [5, 12], hat: [0, 1, 4, 6, 9, 11, 14, 15], clap: [7, 15],
                  sub: [0: 36, 3: 42, 8: 39, 13: 45], chords: [0: 48, 7: 54, 12: 51],
                  foldX: [1: 66, 4: 72, 6: 63, 10: 75, 13: 69, 15: 78], atmos: [0: 60, 8: 66], hatAccents: []),
    FactoryPreset(id: 61, name: "62 // RAINY MATRIX", category: .atonalIdm, bpm: 122, scale: .wholeTone, rootMidi: 45, kit: 9, patches: [11, 14, 13, 17],
                  verbMix: 0.56, delayMix: 0.44, masterCutoff: 0.90, masterFold: 0.18, atonality: 0.39, swing: 0.20,
                  kick: [0, 5, 11], snare: [4, 12], hat: [2, 5, 7, 10, 13, 15], clap: [9],
                  sub: [0: 33, 5: 39, 11: 37], chords: [0: 45, 6: 51, 12: 49],
                  foldX: [0: 69, 3: 73, 7: 67, 10: 77, 14: 71], atmos: [0: 57, 8: 63], hatAccents: []),
    FactoryPreset(id: 62, name: "63 // BOSSA NOVA TIDE", category: .worldGroove, bpm: 104, scale: .major, rootMidi: 50, kit: 17, patches: [17, 16, 12, 12],
                  verbMix: 0.38, delayMix: 0.24, masterCutoff: 0.86, masterFold: 0.04, atonality: 0.00, swing: 0.26,
                  kick: [0, 3, 6, 8, 11, 14], snare: [12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [0, 3, 6, 10, 12],
                  sub: [0: 38, 3: 45, 8: 38, 11: 45], chords: [0: 50, 4: 54, 8: 57, 12: 59],
                  foldX: [2: 74, 7: 73, 10: 69, 14: 71], atmos: [0: 62], hatAccents: []),
    FactoryPreset(id: 63, name: "64 // AFRO HOUSE PAN", category: .worldGroove, bpm: 120, scale: .dorian, rootMidi: 48, kit: 19, patches: [13, 17, 16, 18],
                  verbMix: 0.34, delayMix: 0.28, masterCutoff: 0.90, masterFold: 0.08, atonality: 0.00, swing: 0.24,
                  kick: [0, 4, 8, 12], snare: [12], hat: [1, 2, 5, 6, 9, 10, 13, 14], clap: [3, 6, 11, 14],
                  sub: [0: 36, 3: 39, 6: 43, 10: 41, 14: 39], chords: [0: 48, 3: 51, 6: 55, 11: 58],
                  foldX: [2: 72, 5: 75, 9: 79, 13: 77], atmos: [0: 60], hatAccents: [])
]

private let kCatPresets8: [FactoryPreset] = [
    FactoryPreset(id: 64, name: "65 // SOUTH LONDON 2-STEP", category: .ukgSwing, bpm: 132, scale: .dorian, rootMidi: 48, kit: 13, patches: [14, 12, 12, 18],
                  verbMix: 0.30, delayMix: 0.24, masterCutoff: 0.92, masterFold: 0.10, atonality: 0.00, swing: 0.56,
                  kick: [0, 6, 10], snare: [4, 12], hat: [2, 6, 9, 11, 14], clap: [4, 12, 15],
                  sub: [0: 36, 3: 39, 6: 41, 10: 43, 14: 46], chords: [0: 48, 3: 51, 6: 55, 11: 58, 14: 53],
                  foldX: [5: 67, 13: 70], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 65, name: "66 // DILLA DUST POCKET", category: .ukgSwing, bpm: 88, scale: .major, rootMidi: 50, kit: 12, patches: [17, 16, 16, 16],
                  verbMix: 0.38, delayMix: 0.24, masterCutoff: 0.80, masterFold: 0.08, atonality: 0.00, swing: 0.72,
                  kick: [0, 3, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [12],
                  sub: [0: 38, 7: 42, 10: 45, 14: 43], chords: [0: 50, 6: 54, 12: 57],
                  foldX: [3: 69, 9: 74, 14: 71], atmos: [0: 62], hatAccents: []),
    FactoryPreset(id: 66, name: "67 // BASSLINE WOBBLE", category: .ukgSwing, bpm: 134, scale: .minor, rootMidi: 45, kit: 13, patches: [14, 1, 18, 18],
                  verbMix: 0.28, delayMix: 0.26, masterCutoff: 0.94, masterFold: 0.18, atonality: 0.00, swing: 0.48,
                  kick: [0, 6, 10, 14], snare: [4, 12], hat: [2, 6, 10, 14], clap: [4, 12],
                  sub: [0: 33, 2: 36, 6: 40, 10: 38, 14: 36], chords: [0: 45, 3: 48, 10: 52],
                  foldX: [4: 69, 11: 72], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 67, name: "68 // VELVET GARAGE ORGAN", category: .ukgSwing, bpm: 130, scale: .minor, rootMidi: 48, kit: 13, patches: [14, 4, 12, 18],
                  verbMix: 0.32, delayMix: 0.28, masterCutoff: 0.90, masterFold: 0.08, atonality: 0.00, swing: 0.62,
                  kick: [0, 6, 10], snare: [4, 12], hat: [2, 6, 9, 14, 15], clap: [4, 12],
                  sub: [0: 36, 6: 39, 10: 43, 14: 41], chords: [0: 48, 3: 55, 6: 51, 10: 58, 14: 53],
                  foldX: [2: 72, 9: 75], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 68, name: "69 // DUSTY MPC BOUNCE", category: .ukgSwing, bpm: 94, scale: .dorian, rootMidi: 45, kit: 12, patches: [13, 16, 15, 16],
                  verbMix: 0.36, delayMix: 0.22, masterCutoff: 0.82, masterFold: 0.12, atonality: 0.00, swing: 0.68,
                  kick: [0, 2, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [12, 15],
                  sub: [0: 33, 2: 36, 6: 38, 10: 40, 14: 43], chords: [0: 45, 6: 48, 11: 52],
                  foldX: [1: 69, 7: 72, 13: 74], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 69, name: "70 // FUTURE SWING HOP", category: .ukgSwing, bpm: 102, scale: .pentMin, rootMidi: 48, kit: 12, patches: [12, 12, 16, 12],
                  verbMix: 0.40, delayMix: 0.30, masterCutoff: 0.88, masterFold: 0.10, atonality: 0.00, swing: 0.78,
                  kick: [0, 3, 10], snare: [4, 12], hat: [0, 2, 4, 6, 9, 11, 14], clap: [12],
                  sub: [0: 36, 3: 39, 10: 43, 14: 41], chords: [0: 48, 6: 51, 11: 55],
                  foldX: [2: 67, 5: 70, 9: 72, 14: 67], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 70, name: "71 // BRIXTON SKIPPER", category: .ukgSwing, bpm: 136, scale: .phrygian, rootMidi: 45, kit: 13, patches: [14, 12, 14, 18],
                  verbMix: 0.30, delayMix: 0.28, masterCutoff: 0.92, masterFold: 0.14, atonality: 0.00, swing: 0.54,
                  kick: [0, 6, 11], snare: [4, 12], hat: [1, 2, 6, 9, 10, 14], clap: [4, 12],
                  sub: [0: 33, 6: 34, 10: 40, 14: 38], chords: [0: 45, 6: 46, 12: 52],
                  foldX: [3: 69, 10: 76, 14: 70], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 71, name: "72 // GOLDEN ERA BOOM BAP", category: .ukgSwing, bpm: 92, scale: .minor, rootMidi: 45, kit: 12, patches: [17, 1, 16, 16],
                  verbMix: 0.34, delayMix: 0.24, masterCutoff: 0.80, masterFold: 0.10, atonality: 0.00, swing: 0.64,
                  kick: [0, 2, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [12],
                  sub: [0: 33, 7: 36, 10: 40, 14: 38], chords: [0: 45, 6: 48, 12: 52],
                  foldX: [2: 69, 8: 72, 14: 74], atmos: [0: 57], hatAccents: [])
]

private let kCatPresets9: [FactoryPreset] = [
    FactoryPreset(id: 72, name: "73 // DRIFT COWBELL 132", category: .phonkMemphis, bpm: 132, scale: .phrygian, rootMidi: 45, kit: 15, patches: [19, 19, 15, 17],
                  verbMix: 0.28, delayMix: 0.22, masterCutoff: 0.94, masterFold: 0.28, atonality: 0.00, swing: 0.06,
                  kick: [0, 3, 6, 10], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [0, 3, 6, 8, 11, 14],
                  sub: [0: 33, 3: 33, 6: 34, 10: 33, 12: 40, 14: 38], chords: [0: 45, 8: 46],
                  foldX: [0: 57, 3: 58, 6: 60, 10: 57, 12: 64], atmos: [0: 45], hatAccents: []),
    FactoryPreset(id: 73, name: "74 // MEMPHIS PHARAOH", category: .phonkMemphis, bpm: 126, scale: .harmMin, rootMidi: 43, kit: 15, patches: [19, 19, 14, 17],
                  verbMix: 0.34, delayMix: 0.24, masterCutoff: 0.88, masterFold: 0.24, atonality: 0.00, swing: 0.10,
                  kick: [0, 6, 10], snare: [8], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [0, 3, 6, 11, 14],
                  sub: [0: 31, 6: 34, 10: 31, 14: 38], chords: [0: 43, 8: 46],
                  foldX: [2: 67, 6: 68, 10: 74, 14: 67], atmos: [0: 55], hatAccents: []),
    FactoryPreset(id: 74, name: "75 // TOKYO NIGHT DRIFT", category: .phonkMemphis, bpm: 140, scale: .phrygian, rootMidi: 45, kit: 15, patches: [19, 12, 15, 17],
                  verbMix: 0.26, delayMix: 0.22, masterCutoff: 0.96, masterFold: 0.30, atonality: 0.00, swing: 0.04,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [1, 3, 5, 7, 9, 11, 13, 15], clap: [0, 2, 6, 10, 14],
                  sub: [0: 33, 4: 33, 8: 34, 12: 40], chords: [0: 45, 8: 46],
                  foldX: [0: 69, 3: 70, 6: 76, 11: 72, 14: 70], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 75, name: "76 // HORROR TAPE 808", category: .phonkMemphis, bpm: 122, scale: .minor, rootMidi: 43, kit: 11, patches: [19, 19, 16, 16],
                  verbMix: 0.40, delayMix: 0.28, masterCutoff: 0.78, masterFold: 0.22, atonality: 0.00, swing: 0.12,
                  kick: [0, 7, 10], snare: [8], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [0, 4, 10, 14],
                  sub: [0: 31, 7: 34, 10: 36, 14: 38], chords: [0: 43, 8: 50],
                  foldX: [2: 67, 6: 70, 10: 74, 14: 67], atmos: [0: 55], hatAccents: []),
    FactoryPreset(id: 76, name: "77 // BRAZIL PHONK CRUSH", category: .phonkMemphis, bpm: 134, scale: .phrygian, rootMidi: 45, kit: 15, patches: [19, 19, 13, 17],
                  verbMix: 0.24, delayMix: 0.20, masterCutoff: 0.96, masterFold: 0.34, atonality: 0.00, swing: 0.04,
                  kick: [0, 3, 6, 8, 11, 14], snare: [4, 12], hat: [2, 6, 10, 14], clap: [0, 3, 6, 8, 11, 14],
                  sub: [0: 33, 3: 33, 6: 34, 8: 33, 11: 40, 14: 38], chords: [0: 45, 6: 46],
                  foldX: [1: 69, 4: 70, 9: 76, 13: 72], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 77, name: "78 // G-FUNK WHINE", category: .phonkMemphis, bpm: 98, scale: .minor, rootMidi: 48, kit: 12, patches: [12, 16, 15, 18],
                  verbMix: 0.34, delayMix: 0.28, masterCutoff: 0.88, masterFold: 0.12, atonality: 0.00, swing: 0.28,
                  kick: [0, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [4, 12],
                  sub: [0: 36, 3: 39, 6: 43, 10: 41, 14: 39], chords: [0: 48, 6: 51, 12: 55],
                  foldX: [0: 79, 3: 75, 7: 72, 10: 74, 14: 75], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 78, name: "79 // SUBURBAN SLAP", category: .phonkMemphis, bpm: 114, scale: .pentMin, rootMidi: 45, kit: 15, patches: [18, 1, 15, 16],
                  verbMix: 0.30, delayMix: 0.24, masterCutoff: 0.92, masterFold: 0.20, atonality: 0.00, swing: 0.14,
                  kick: [0, 6, 10], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [0, 3, 8, 11],
                  sub: [0: 33, 3: 36, 6: 40, 10: 45, 14: 43], chords: [0: 45, 8: 52],
                  foldX: [2: 69, 6: 72, 10: 76, 14: 72], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 79, name: "80 // CRUSHER 808", category: .phonkMemphis, bpm: 138, scale: .phrygian, rootMidi: 43, kit: 15, patches: [19, 19, 13, 17],
                  verbMix: 0.28, delayMix: 0.24, masterCutoff: 0.94, masterFold: 0.30, atonality: 0.00, swing: 0.02,
                  kick: [0, 3, 10, 14], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [0, 6, 12],
                  sub: [0: 31, 3: 31, 10: 32, 14: 38], chords: [0: 43, 8: 44],
                  foldX: [2: 67, 6: 68, 10: 74, 14: 67], atmos: [0: 55], hatAccents: [])
]

private let kCatPresets10: [FactoryPreset] = [
    FactoryPreset(id: 80, name: "81 // PIANO HOUSE ANTHEM", category: .housePiano, bpm: 125, scale: .major, rootMidi: 48, kit: 0, patches: [13, 12, 18, 12],
                  verbMix: 0.36, delayMix: 0.26, masterCutoff: 0.94, masterFold: 0.08, atonality: 0.00, swing: 0.10,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [4, 12],
                  sub: [0: 36, 3: 36, 6: 41, 10: 43, 14: 40], chords: [0: 48, 3: 53, 6: 55, 11: 52, 14: 55],
                  foldX: [2: 72, 6: 76, 10: 79, 14: 74], atmos: [0: 60], hatAccents: [2, 6, 10, 14]),
    FactoryPreset(id: 81, name: "82 // MIDNIGHT BOOGIE", category: .housePiano, bpm: 118, scale: .dorian, rootMidi: 45, kit: 8, patches: [18, 12, 18, 12],
                  verbMix: 0.34, delayMix: 0.24, masterCutoff: 0.90, masterFold: 0.10, atonality: 0.00, swing: 0.16,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [4, 12, 15],
                  sub: [0: 33, 2: 45, 4: 33, 6: 36, 8: 38, 10: 50, 12: 40, 14: 43], chords: [0: 45, 3: 48, 6: 50, 11: 55],
                  foldX: [1: 69, 5: 72, 9: 74, 13: 76], atmos: [0: 57], hatAccents: [2, 6, 10, 14]),
    FactoryPreset(id: 82, name: "83 // STUDIO 79 DISCO", category: .housePiano, bpm: 122, scale: .major, rootMidi: 50, kit: 8, patches: [13, 15, 12, 12],
                  verbMix: 0.40, delayMix: 0.28, masterCutoff: 0.92, masterFold: 0.08, atonality: 0.00, swing: 0.12,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [4, 12],
                  sub: [0: 38, 2: 50, 4: 38, 6: 42, 8: 45, 10: 57, 12: 43, 14: 45], chords: [0: 50, 4: 54, 8: 57, 12: 59],
                  foldX: [2: 74, 6: 78, 10: 81, 14: 79], atmos: [0: 62, 8: 66], hatAccents: []),
    FactoryPreset(id: 83, name: "84 // BAROQUE CLUB CLAVE", category: .housePiano, bpm: 126, scale: .harmMin, rootMidi: 45, kit: 1, patches: [13, 14, 18, 13],
                  verbMix: 0.38, delayMix: 0.30, masterCutoff: 0.94, masterFold: 0.08, atonality: 0.00, swing: 0.06,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [12],
                  sub: [0: 33, 2: 33, 4: 33, 6: 33, 8: 41, 10: 41, 12: 40, 14: 40], chords: [0: 45, 6: 48, 12: 56],
                  foldX: [0: 69, 2: 72, 4: 76, 6: 72, 8: 77, 10: 76, 12: 74, 14: 72], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 84, name: "85 // STEEL PAN SUNSET", category: .housePiano, bpm: 114, scale: .major, rootMidi: 48, kit: 17, patches: [17, 17, 16, 12],
                  verbMix: 0.40, delayMix: 0.26, masterCutoff: 0.88, masterFold: 0.04, atonality: 0.00, swing: 0.20,
                  kick: [0, 4, 8, 12], snare: [12], hat: [1, 2, 5, 6, 9, 10, 13, 14], clap: [3, 6, 11, 14],
                  sub: [0: 36, 3: 43, 6: 41, 10: 43, 14: 40], chords: [0: 48, 4: 53, 8: 55, 12: 52],
                  foldX: [2: 72, 6: 76, 10: 79, 14: 74], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 85, name: "86 // VELVET SOUL KEYS", category: .housePiano, bpm: 116, scale: .dorian, rootMidi: 48, kit: 12, patches: [17, 16, 12, 12],
                  verbMix: 0.42, delayMix: 0.28, masterCutoff: 0.86, masterFold: 0.06, atonality: 0.00, swing: 0.30,
                  kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [4, 12],
                  sub: [0: 36, 6: 39, 10: 43, 14: 41], chords: [0: 48, 3: 51, 6: 55, 11: 58],
                  foldX: [2: 72, 7: 70, 11: 67, 15: 74], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 86, name: "87 // FRENCH TOUCH FILTER", category: .housePiano, bpm: 123, scale: .minor, rootMidi: 45, kit: 8, patches: [13, 13, 18, 12],
                  verbMix: 0.34, delayMix: 0.26, masterCutoff: 0.88, masterFold: 0.14, atonality: 0.00, swing: 0.18,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [4, 12],
                  sub: [0: 33, 3: 33, 6: 36, 10: 40, 14: 38], chords: [0: 45, 3: 52, 6: 48, 11: 55],
                  foldX: [2: 69, 6: 72, 10: 76, 14: 74], atmos: [0: 57], hatAccents: [2, 6, 10, 14]),
    FactoryPreset(id: 87, name: "88 // LATE NIGHT SAX HOUSE", category: .housePiano, bpm: 120, scale: .dorian, rootMidi: 50, kit: 19, patches: [13, 16, 18, 18],
                  verbMix: 0.44, delayMix: 0.30, masterCutoff: 0.88, masterFold: 0.06, atonality: 0.00, swing: 0.24,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [12, 15],
                  sub: [0: 38, 3: 41, 6: 45, 10: 43, 14: 45], chords: [0: 50, 6: 53, 12: 57],
                  foldX: [2: 74, 5: 77, 9: 81, 13: 79], atmos: [0: 62], hatAccents: [])
]

private let kCatPresets11: [FactoryPreset] = [
    FactoryPreset(id: 88, name: "89 // HYPERPOP GLITTER", category: .hyperCinema, bpm: 152, scale: .major, rootMidi: 48, kit: 18, patches: [15, 18, 17, 19],
                  verbMix: 0.32, delayMix: 0.28, masterCutoff: 0.98, masterFold: 0.20, atonality: 0.00, swing: 0.02,
                  kick: [0, 3, 8, 11, 14], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [4, 12, 15],
                  sub: [0: 36, 3: 41, 8: 43, 11: 48, 14: 43], chords: [0: 48, 4: 53, 8: 55, 12: 60],
                  foldX: [0: 72, 2: 76, 4: 79, 6: 84, 8: 79, 10: 76, 12: 72, 14: 83], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 89, name: "90 // CINEMA DARK SCORE", category: .hyperCinema, bpm: 96, scale: .harmMin, rootMidi: 45, kit: 3, patches: [15, 19, 14, 13],
                  verbMix: 0.64, delayMix: 0.42, masterCutoff: 0.86, masterFold: 0.14, atonality: 0.00, swing: 0.00,
                  kick: [0, 6, 10], snare: [8], hat: [], clap: [8, 14],
                  sub: [0: 33, 8: 34, 12: 40], chords: [0: 45, 8: 46, 12: 52],
                  foldX: [2: 69, 6: 76, 10: 77, 14: 72], atmos: [0: 57, 8: 62], hatAccents: []),
    FactoryPreset(id: 90, name: "91 // SOLAR ARPEGGIO 138", category: .hyperCinema, bpm: 138, scale: .dorian, rootMidi: 50, kit: 1, patches: [15, 13, 19, 19],
                  verbMix: 0.42, delayMix: 0.36, masterCutoff: 0.94, masterFold: 0.10, atonality: 0.00, swing: 0.04,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [12],
                  sub: [0: 38, 4: 38, 8: 41, 12: 45], chords: [0: 50, 8: 53, 12: 57],
                  foldX: [0: 74, 2: 77, 4: 81, 6: 86, 8: 74, 10: 77, 12: 81, 14: 84], atmos: [0: 62, 8: 67], hatAccents: []),
    FactoryPreset(id: 91, name: "92 // KYOTO KOTO BEAT", category: .hyperCinema, bpm: 118, scale: .hirajoshi, rootMidi: 48, kit: 17, patches: [17, 15, 14, 15],
                  verbMix: 0.46, delayMix: 0.34, masterCutoff: 0.90, masterFold: 0.06, atonality: 0.00, swing: 0.14,
                  kick: [0, 5, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [4, 12],
                  sub: [0: 36, 5: 43, 10: 37], chords: [0: 48, 8: 55],
                  foldX: [0: 72, 2: 74, 4: 75, 6: 79, 8: 80, 10: 79, 12: 75, 14: 74], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 92, name: "93 // BOSS FIGHT CHIP", category: .hyperCinema, bpm: 164, scale: .phrygian, rootMidi: 45, kit: 18, patches: [19, 18, 17, 19],
                  verbMix: 0.26, delayMix: 0.24, masterCutoff: 0.96, masterFold: 0.24, atonality: 0.00, swing: 0.00,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], clap: [4, 12, 14, 15],
                  sub: [0: 33, 2: 34, 4: 33, 6: 40, 8: 33, 10: 34, 12: 40, 14: 45], chords: [0: 45, 6: 46, 12: 52],
                  foldX: [0: 69, 2: 70, 4: 76, 6: 72, 8: 69, 10: 77, 12: 76, 14: 70], atmos: [0: 57], hatAccents: []),
    FactoryPreset(id: 93, name: "94 // SYNC SCREAM CYBER", category: .hyperCinema, bpm: 144, scale: .minor, rootMidi: 48, kit: 18, patches: [16, 19, 13, 17],
                  verbMix: 0.36, delayMix: 0.32, masterCutoff: 0.96, masterFold: 0.26, atonality: 0.00, swing: 0.04,
                  kick: [0, 4, 10], snare: [4, 12], hat: [1, 3, 5, 7, 9, 11, 13, 15], clap: [12],
                  sub: [0: 36, 4: 39, 10: 43, 14: 41], chords: [0: 48, 8: 55],
                  foldX: [2: 72, 6: 75, 10: 79, 14: 82], atmos: [0: 60], hatAccents: []),
    FactoryPreset(id: 94, name: "95 // SILK FLUTE GARDEN", category: .hyperCinema, bpm: 104, scale: .major, rootMidi: 50, kit: 17, patches: [17, 15, 12, 13],
                  verbMix: 0.58, delayMix: 0.36, masterCutoff: 0.86, masterFold: 0.04, atonality: 0.00, swing: 0.16,
                  kick: [0, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [8],
                  sub: [0: 38, 8: 45], chords: [0: 50, 8: 57],
                  foldX: [2: 74, 5: 78, 9: 81, 13: 79], atmos: [0: 62, 8: 69], hatAccents: []),
    FactoryPreset(id: 95, name: "96 // QUANTUM HORIZON", category: .hyperCinema, bpm: 128, scale: .minor, rootMidi: 48, kit: 16, patches: [15, 19, 19, 19],
                  verbMix: 0.54, delayMix: 0.38, masterCutoff: 0.92, masterFold: 0.18, atonality: 0.00, swing: 0.08,
                  kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [12],
                  sub: [0: 36, 6: 43, 10: 39, 14: 41], chords: [0: 48, 6: 55, 12: 51],
                  foldX: [1: 72, 5: 79, 9: 75, 13: 77], atmos: [0: 60, 8: 67], hatAccents: [])
]

let kFactoryPresets: [FactoryPreset] =
    kCatPresets0 +
    kCatPresets1 +
    kCatPresets2 +
    kCatPresets3 +
    kCatPresets4 +
    kCatPresets5 +
    kCatPresets6 +
    kCatPresets7 +
    kCatPresets8 +
    kCatPresets9 +
    kCatPresets10 +
    kCatPresets11
