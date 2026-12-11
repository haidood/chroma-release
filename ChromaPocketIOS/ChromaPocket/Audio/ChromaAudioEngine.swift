import Foundation
import AVFoundation
import Combine

final class SynthVoice {
    var active = false
    var age: UInt64 = 0
    var midiNote = 48
    var freq: Float = 130.81
    var velocity: Float = 1.0
    var atonalSeed: Float = 0.0
    var phase0: Float = 0
    var phase1: Float = 0
    var phase2: Float = 0
    var env: Float = 0
    var stage = 0
    let filter = AnalogFilter()
}

final class ChromaTrackRuntime {
    let meta: ChromaTrackMeta
    var volume: Float
    var pan: Float
    var cutoff: Float
    var toneOrFold: Float
    var decay: Float
    var reverbSend: Float
    var delaySend: Float
    var muted = false
    var soundVariant = 0

    private var smVol: Float
    private var smCutoff: Float
    private var smTone: Float

    private var drumActive = false
    private var drumSamples = 0
    private var drumMaxSamples = 16000
    private var drumVel: Float = 1
    private var drumPhase: Float = 0
    private var drumPhase2: Float = 0
    private var drumPitch: Float = 55
    private var drumAmpEnv: Float = 0
    private var drumAmpMul: Float = 0.9998
    private var drumPitchEnv: Float = 0
    private var drumPitchMul: Float = 0.9992
    private var drumClickEnv: Float = 0
    private var drumClickMul: Float = 0.994
    private var drumLastOut: Float = 0
    private var drumAtonalOffset: Float = 0
    private var atonalDriftPhase: Float
    private var rngState: UInt32
    private var hpPrevX: Float = 0
    private var hpPrevY: Float = 0
    private let drumFilter = AnalogFilter()

    private let voices: [SynthVoice] = (0..<8).map { _ in SynthVoice() }
    private var voiceCounter: UInt64 = 0

    init(meta: ChromaTrackMeta) {
        self.meta = meta
        self.volume = [0.86, 0.72, 0.50, 0.62, 0.78, 0.56, 0.54, 0.48][meta.index]
        self.pan = [0, -0.10, 0.18, -0.18, 0, 0, 0.14, 0][meta.index]
        self.cutoff = [0.62, 0.75, 0.88, 0.80, 0.36, 0.58, 0.64, 0.48][meta.index]
        self.toneOrFold = [0.42, 0.28, 0.28, 0.28, 0.36, 0.28, 0.58, 0.28][meta.index]
        self.decay = [0.48, 0.36, 0.22, 0.34, 0.55, 0.52, 0.42, 0.76][meta.index]
        self.reverbSend = [0.06, 0.30, 0.22, 0.38, 0.08, 0.38, 0.34, 0.58][meta.index]
        self.delaySend = [0.0, 0.14, 0.16, 0.24, 0.06, 0.30, 0.42, 0.36][meta.index]
        self.smVol = self.volume
        self.smCutoff = self.cutoff
        self.smTone = self.toneOrFold
        self.atonalDriftPhase = Float(meta.index) * 1.13
        self.rngState = UInt32(truncatingIfNeeded: 0x13579BDF ^ (meta.index * 7919))
    }

    func silence() {
        drumActive = false
        drumAmpEnv = 0
        drumLastOut = 0
        drumFilter.reset()
        for v in voices {
            v.active = false; v.env = 0; v.stage = 0; v.filter.reset()
        }
    }

    private func nextNoise() -> Float {
        rngState = rngState &* 1664525 &+ 1013904223
        return Float(rngState >> 8) / 8388608.0 - 1.0
    }

    private func noteHashFloat(_ note: Int, _ salt: Int) -> Float {
        var h = Int32(truncatingIfNeeded: (note &* 73856093) ^ (meta.index &* 19349663) ^ (salt &* 83492791))
        h = (h ^ (h >> 13)) &* 1274126177
        h = h ^ (h >> 16)
        return Float(Int(h) & 0xFFFF) / 32767.5 - 1.0
    }

    func trigger(note: Int, vel: Float, atonality: Float = 0) {
        let v = min(1.0, max(0.15, vel))
        let decScale = 0.45 + decay * 1.15
        let kit = min(11, max(0, soundVariant))
        let at = min(1.0, max(0.0, atonality))

        if meta.isDrum {
            drumActive = true
            drumSamples = 0
            drumVel = v
            drumAmpEnv = 1.0
            drumPitchEnv = 1.0
            drumClickEnv = 1.0
            voiceCounter &+= 1
            drumAtonalOffset = noteHashFloat(note, Int(voiceCounter & 0xFFFF)) * at

            switch meta.kind {
            case .pulseKick:
                let baseHzArr: [Float] = [44,52,64,48,56,42,49,60,50,54,45,46]
                let tailSecArr: [Float] = [0.22,0.135,0.085,0.135,0.135,0.25,0.22,0.085,0.135,0.11,0.19,0.25]
                let sweepArr: [Double] = [36,52,65,46,36,36,36,65,52,46,36,36]
                let baseHz = baseHzArr[kit]
                let tailSec = tailSecArr[kit]
                let sweepRate = sweepArr[kit]
                let atMul = 1.0 + drumAtonalOffset * (at * 0.04)
                drumPitch = baseHz * powf(2.0, Float(note - 36) / 24.0) * atMul
                drumMaxSamples = min(36000, max(2400, Int(tailSec * 2.4 * decScale * kChromaSampleRate)))
                drumAmpMul = Float(exp(-1.0 / Double(tailSec * decScale * kChromaSampleRate)))
                drumPitchMul = Float(exp(-sweepRate / Double(kChromaSampleRate)))
                drumClickMul = Float(exp(-280.0 / Double(kChromaSampleRate)))
            case .pulseSnare:
                let baseSnArr: [Float] = [185,215,170,240,155,185,225,165,205,270,175,195]
                let tailSecArr: [Float] = [0.088,0.088,0.070,0.088,0.068,0.105,0.070,0.068,0.088,0.092,0.088,0.105]
                let baseSn = baseSnArr[kit]
                let tailSec = tailSecArr[kit]
                drumPitch = baseSn * (1.0 + drumAtonalOffset * (at > 0.7 ? at * 0.35 : at * 0.12))
                drumMaxSamples = min(28000, max(2000, Int(tailSec * 2.6 * decScale * kChromaSampleRate)))
                drumAmpMul = Float(exp(-1.0 / Double(tailSec * decScale * kChromaSampleRate)))
                drumPitchMul = Float(exp(-48.0 / Double(kChromaSampleRate)))
                drumClickMul = Float(exp(-28.0 / Double(kChromaSampleRate)))
            case .pulseHat:
                let baseHatArr: [Float] = [3500,4200,2800,5200,2200,3500,4600,3100,4900,5800,2600,3900]
                let tailSecArr: [Float] = [0.034,0.048,0.023,0.034,0.023,0.034,0.023,0.034,0.048,0.040,0.034,0.034]
                let baseHat = baseHatArr[kit]
                let tailSec = tailSecArr[kit]
                drumPitch = baseHat * (1.0 + drumAtonalOffset * (at * 0.32))
                drumMaxSamples = min(18000, max(1200, Int(tailSec * 3.8 * decScale * kChromaSampleRate)))
                drumAmpMul = Float(exp(-1.0 / Double(tailSec * decScale * kChromaSampleRate)))
                drumPitchMul = 1.0
                drumClickMul = 1.0
            case .pulseClap:
                let baseClapArr: [Float] = [320,320,440,720,260,320,520,440,320,720,260,320]
                let tailSecArr: [Float] = [0.085,0.085,0.055,0.11,0.085,0.085,0.085,0.055,0.085,0.11,0.085,0.085]
                let baseClap = baseClapArr[kit]
                let tailSec = tailSecArr[kit]
                drumPitch = baseClap * (1.0 + drumAtonalOffset * (at * 0.25))
                drumMaxSamples = min(26000, max(1800, Int(tailSec * 2.8 * decScale * kChromaSampleRate)))
                drumAmpMul = Float(exp(-1.0 / Double(tailSec * decScale * kChromaSampleRate)))
                drumPitchMul = 1.0
                drumClickMul = 1.0
            default: break
            }
            return
        }

        var targetIdx = 0
        if meta.kind != .deepSub {
            var minAge = UInt64.max
            for (i, vc) in voices.enumerated() {
                if !vc.active { targetIdx = i; break }
                if vc.age < minAge { minAge = vc.age; targetIdx = i }
            }
        }
        let voice = voices[targetIdx]
        let wasActive = voice.active
        voice.active = true
        voiceCounter &+= 1
        voice.age = voiceCounter
        voice.midiNote = note
        voice.atonalSeed = noteHashFloat(note, targetIdx + 1)

        var atMul: Float = 1.0
        if at > 0.005 {
            var semis: Float = 0
            if at <= 0.35 {
                semis = voice.atonalSeed * (at / 0.35) * 0.45
            } else if at <= 0.75 {
                let u = (at - 0.35) / 0.40
                semis = voice.atonalSeed * (0.45 + u * 2.2) + ((note & 1) == 1 ? 0.5 * u : -0.35 * u)
            } else {
                let u = (at - 0.75) / 0.25
                let serial = Float(((note * 7 + meta.index * 5) % 11) - 5) * 0.48 * u
                semis = voice.atonalSeed * (2.65 + u * 2.0) + serial
            }
            if meta.kind == .deepSub { semis *= 0.40 }
            atMul = powf(2.0, semis / 12.0)
        }
        voice.freq = min(7000.0, max(28.0, midiToHz(note) * atMul))
        voice.velocity = v
        voice.stage = 1
        if !wasActive {
            voice.env = 0; voice.phase0 = 0; voice.phase1 = 0.25; voice.phase2 = 0.67
            voice.filter.reset()
        }
    }

    func renderSample(atonality: Float) -> (Float, Float) {
        smVol += 0.004 * (volume - smVol)
        smCutoff += 0.004 * (cutoff - smCutoff)
        smTone += 0.004 * (toneOrFold - smTone)
        atonalDriftPhase += 0.00022
        if atonalDriftPhase > kChromaTwoPi { atonalDriftPhase -= kChromaTwoPi }

        if muted { return (0, 0) }
        var l: Float = 0
        var r: Float = 0
        if meta.isDrum {
            if drumActive {
                let s = renderDrumSample(atonality: atonality)
                l = s; r = s
            }
        } else {
            for v in voices where v.active {
                let (vl, vr) = renderSynthVoice(v, atonality: atonality)
                l += vl; r += vr
            }
        }
        let p = min(1.0, max(-1.0, pan))
        return (l * smVol * sqrtf(0.5 * (1.0 - p)), r * smVol * sqrtf(0.5 * (1.0 + p)))
    }

    private func renderDrumSample(atonality: Float) -> Float {
        let dt = 1.0 / kChromaSampleRate
        let sIdx = drumSamples
        drumSamples += 1
        if sIdx >= drumMaxSamples {
            drumActive = false; drumLastOut = 0; return 0
        }
        let kit = min(11, max(0, soundVariant))
        let at = min(1.0, max(0.0, atonality))
        let atk: Float = sIdx < 72 ? Float(sIdx) / 72.0 : 1.0
        let fadeOut: Float = sIdx > drumMaxSamples - 96 ? max(0, Float(drumMaxSamples - sIdx) / 96.0) : 1.0
        let ramp = atk * fadeOut

        var out: Float = 0
        switch meta.kind {
        case .pulseKick:
            let sweepArr: [Float] = [185,240,140,290,185,210,195,140,240,290,185,210]
            let clickBaseArr: [Float] = [0.25,0.42,0.50,0.35,0.18,0.30,0.50,0.40,0.42,0.56,0.18,0.32]
            let drvBaseArr: [Float] = [1.25,1.4,1.3,2.1,1.5,1.9,1.5,1.45,1.4,2.1,1.5,1.95]
            let sweepHz = sweepArr[kit]
            let f = drumPitch + sweepHz * drumPitchEnv
            drumPhase += kChromaTwoPi * f * dt; if drumPhase > kChromaTwoPi { drumPhase -= kChromaTwoPi }
            let clickAmt = clickBaseArr[kit] + smTone * 0.35
            let click = nextNoise() * drumClickEnv * clickAmt
            let hr: Float = kit == 3 ? 2.5 : (kit == 9 ? 2.73 : 2.0)
            let punch2 = fastSinPhase(drumPhase * hr) * (kit == 3 || kit == 9 ? 0.34 : 0.22) * drumPitchEnv
            let drv = drvBaseArr[kit] + smTone * 1.4
            let body = fastSinPhase(drumPhase) * drumAmpEnv + punch2 + click
            drumAmpEnv *= drumAmpMul; drumPitchEnv *= drumPitchMul; drumClickEnv *= drumClickMul
            out = fastTanh(body * drv) * drumVel * 0.85
        case .pulseSnare:
            let f = drumPitch * (1.0 + 0.55 * drumPitchEnv)
            drumPhase += kChromaTwoPi * f * dt; if drumPhase > kChromaTwoPi { drumPhase -= kChromaTwoPi }
            drumPhase2 += kChromaTwoPi * (f * (1.73 + at * 0.65)) * dt; if drumPhase2 > kChromaTwoPi { drumPhase2 -= kChromaTwoPi }
            let body = (fastSinPhase(drumPhase) + (kit == 2 || kit == 3 || kit == 9 || at > 0.35 ? fastSinPhase(drumPhase2) * 0.48 : 0)) * drumClickEnv * 0.50
            let nz = nextNoise()
            let hp = nz - hpPrevX + (kit == 4 || kit == 10 ? 0.72 : 0.86) * hpPrevY; hpPrevX = nz; hpPrevY = hp
            let snap = hp * drumAmpEnv * (0.56 + smTone * 0.42)
            drumAmpEnv *= drumAmpMul; drumPitchEnv *= drumPitchMul; drumClickEnv *= drumClickMul
            out = fastTanh((body + snap) * 1.35) * drumVel * 0.72
        case .pulseHat:
            let nz = nextNoise()
            let hp = nz - hpPrevX + 0.90 * hpPrevY; hpPrevX = nz; hpPrevY = hp
            drumPhase += kChromaTwoPi * (drumPitch + smCutoff * 2200.0) * dt; if drumPhase > kChromaTwoPi { drumPhase -= kChromaTwoPi }
            let ratio: Float = 1.47 + at * 0.414
            let metallic = fastSinPhase(drumPhase) * fastSinPhase(drumPhase * ratio) * 0.36
            out = (hp * 0.65 + metallic) * drumAmpEnv * drumVel * 0.48
            drumAmpEnv *= drumAmpMul
        case .pulseClap:
            let nz = nextNoise()
            let hp = nz - hpPrevX + 0.84 * hpPrevY; hpPrevX = nz; hpPrevY = hp
            let tSec = Float(sIdx) * dt
            if kit == 2 || kit == 7 {
                drumPhase += kChromaTwoPi * (kit == 7 ? 580 : 760) * dt; if drumPhase > kChromaTwoPi { drumPhase -= kChromaTwoPi }
                let wood = (fastSinPhase(drumPhase) + fastSinPhase(drumPhase * (2.3 + at * 0.5)) * 0.42 + hp * 0.22) * drumAmpEnv
                drumAmpEnv *= drumAmpMul
                out = fastTanh(wood * 1.4) * drumVel * 0.65
            } else {
                let env: Float
                if tSec < 0.028 {
                    env = 1.0 - ((tSec * 100.0).truncatingRemainder(dividingBy: 1.0)) * 0.75
                } else {
                    env = drumAmpEnv * 0.74
                    drumAmpEnv *= drumAmpMul
                }
                out = fastTanh(hp * env * 1.35) * drumVel * 0.58
            }
        default: break
        }
        let filtered = smCutoff < 0.96 ? drumFilter.process(out, cutoffHz: 90.0 + smCutoff * smCutoff * 14000.0, resonance: 0.15 + smTone * 0.35) : out
        let blended = drumLastOut + ramp * (filtered - drumLastOut)
        drumLastOut = blended
        return blended
    }

    private func renderSynthVoice(_ v: SynthVoice, atonality: Float) -> (Float, Float) {
        let dt = 1.0 / kChromaSampleRate
        let patch = min(11, max(0, soundVariant))
        let at = min(1.0, max(0.0, atonality))
        let atkRate: Float = meta.kind == .deepPad ? 0.00035 : (meta.kind == .xWavefold ? 0.009 : 0.006)
        let decRate: Float = 1.0 / ((meta.kind == .deepPad ? (0.45 + decay * 1.8) : (0.16 + decay * 0.9)) * kChromaSampleRate)

        if v.stage == 1 {
            v.env += atkRate; if v.env >= 1.0 { v.env = 1.0; v.stage = 2 }
        } else if v.stage == 2 {
            v.env -= decRate
            if v.env <= 0.0008 { v.env = 0; v.active = false; v.stage = 0; return (0, 0) }
        }

        let sway: Float = at > 0.01 ? (1.0 + fastSinPhase(atonalDriftPhase + v.atonalSeed * 3.1) * at * (meta.kind == .deepSub ? 0.004 : 0.016)) : 1.0
        let inc0 = kChromaTwoPi * v.freq * sway * dt
        v.phase0 += inc0; if v.phase0 > kChromaTwoPi { v.phase0 -= kChromaTwoPi }
        let inharm: Float = at > 0.02 ? (at * 0.4142) : 0

        var sigL: Float = 0
        var sigR: Float = 0

        switch meta.kind {
        case .deepSub:
            let mr: Float = (patch == 11 ? 1.414 : 2.0) + inharm * 0.5
            v.phase1 += inc0 * ((patch == 2 || patch == 4 || patch == 10) ? (1.0 - 0.01) : mr)
            if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
            let saw = (v.phase0 / Float.pi) - 1.0
            let raw: Float
            if patch == 1 || patch == 2 {
                raw = saw * 0.7
            } else if patch == 3 || patch == 6 || patch == 7 {
                raw = fastSinPhase(v.phase0 + fastSinPhase(v.phase1) * (1.2 + smTone * 1.8) * v.env)
            } else {
                raw = fastSinPhase(v.phase0) * 0.8 + saw * 0.22
            }
            let fc = (patch == 1 ? 140.0 : 95.0) + smCutoff * smCutoff * 3600.0 * (0.2 + 0.8 * v.env)
            let sat = fastTanh(v.filter.process(raw, cutoffHz: fc, resonance: 0.30 + smTone * 0.35) * (1.15 + smTone * 1.4))
            sigL = sat; sigR = sat
        case .corePoly:
            let det: Float = 0.0065 + smTone * 0.01
            v.phase1 += inc0 * ((patch == 3 || patch == 11 ? 2.41 : (1.0 - det)) + inharm); if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
            v.phase2 += inc0 * ((patch == 4 ? 2.0 : (1.0 + det)) + inharm * 0.7); if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
            let sw0 = (v.phase0 / Float.pi) - 1.0
            let sw1 = (v.phase1 / Float.pi) - 1.0
            let mix: Float = (patch == 1 || patch == 3 || patch == 9) ? fastSinPhase(v.phase0 + fastSinPhase(v.phase1) * 0.8 * v.env) : (sw0 + sw1) * 0.45
            let fc = 180.0 + smCutoff * smCutoff * 7600.0 * (0.2 + 0.8 * v.env)
            let flt = v.filter.process(mix, cutoffHz: fc, resonance: 0.22 + smTone * 0.35)
            let w = fastSinPhase(v.phase1 - v.phase0) * 0.10
            sigL = (flt + w) * 0.46; sigR = (flt - w) * 0.46
        case .xWavefold:
            let lpg = v.env * v.env
            v.phase1 += inc0 * ((patch == 3 || patch == 11 ? 2.73 : 1.5) + inharm); if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
            let tri = 1.0 - 2.0 * abs((v.phase0 / Float.pi) - 1.0)
            let src = wavefold2Stage(tri * 0.6 + fastSinPhase(v.phase0 + fastSinPhase(v.phase1) * 0.6 * lpg) * 0.4, foldAmt: smTone * (0.35 + 0.65 * lpg))
            let fc = 220.0 + smCutoff * smCutoff * 8800.0 * (0.14 + 0.86 * lpg)
            let flt = v.filter.process(src, cutoffHz: fc, resonance: 0.30)
            sigL = flt * 0.48; sigR = flt * 0.48
        case .deepPad:
            v.phase1 += inc0 * (0.992 + inharm * 0.35); if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
            v.phase2 += inc0 * (1.009 + inharm * 0.5); if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
            let raw = fastSinPhase(v.phase0) * 0.50 + fastSinPhase(v.phase1) * 0.28 + fastSinPhase(v.phase2) * 0.25
            let fc = 160.0 + smCutoff * smCutoff * 5200.0
            let flt = v.filter.process(raw, cutoffHz: fc, resonance: 0.20 + smTone * 0.28)
            let spr = fastSinPhase(v.phase2 - v.phase1) * 0.10
            sigL = (flt + spr) * 0.35; sigR = (flt - spr) * 0.35
        default: break
        }
        let gain = v.env * v.velocity * 0.62
        return (sigL * gain, sigR * gain)
    }
}

final class ChromaAudioEngine: ObservableObject {
    @Published var isPlaying = false
    @Published var bpm: Float = 124
    @Published var swing: Float = 0.08
    @Published var rootMidi: Int = 48
    @Published var currentScale: MusicalScale = .minor
    @Published var activeTrackIdx = 0
    @Published var masterKnobMode = true
    @Published var currentGrooveIdx = 0
    @Published var currentStep = 0

    @Published var masterCutoff: Float = 0.92
    @Published var masterFold: Float = 0.08
    @Published var atonality: Float = 0.0
    @Published var verbMix: Float = 0.34
    @Published var delayMix: Float = 0.25
    @Published var verbSize: Float = 0.72
    @Published var verbDamp: Float = 0.36
    @Published var delayFb: Float = 0.45
    @Published var delayTone: Float = 0.58
    @Published var masterDrive: Float = 0.30
    @Published var masterWidth: Float = 1.05

    @Published var peakL: Float = 0
    @Published var scopeVersion: UInt64 = 0
    let scopeBuffer = UnsafeMutablePointer<Float>.allocate(capacity: 256)

    let tracks: [ChromaTrackRuntime] = kChromaTrackMeta.map { ChromaTrackRuntime(meta: $0) }
    var patternNotes: [[Int]] = Array(repeating: Array(repeating: 0, count: 16), count: 8)
    var patternVels: [[Float]] = Array(repeating: Array(repeating: 0.9, count: 16), count: 8)

    private let verb = ChromaVerbLite()
    private let delay = ChromaDelayLite()
    private let master = ChromaMasterLite()
    private var avEngine: AVAudioEngine?
    private var srcNode: AVAudioSourceNode?
    private var stepSampleCounter: Float = 0
    private var schedStep = 0
    private var wasPlaying = false
    private var smFold: Float = 0.08
    private var smAtonal: Float = 0.0
    private var scopeIdx = 0

    private let trigQueueLock = NSLock()
    private var trigQueue: [(Int, Int, Float)] = []

    init() {
        scopeBuffer.initialize(repeating: 0, count: 256)
        loadFactoryGroove(0)
        setupAudioSessionAndEngine()
    }

    deinit {
        avEngine?.stop()
        scopeBuffer.deallocate()
    }

    private func setupAudioSessionAndEngine() {
        #if os(iOS)
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setPreferredSampleRate(Double(kChromaSampleRate))
            try session.setActive(true)
        } catch {}
        #endif

        let eng = AVAudioEngine()
        let fmt = AVAudioFormat(standardFormatWithSampleRate: Double(kChromaSampleRate), channels: 2)!
        let node = AVAudioSourceNode { [weak self] _, _, frameCount, audioBufferList -> OSStatus in
            guard let self = self else { return noErr }
            let abl = UnsafeMutableAudioBufferListPointer(audioBufferList)
            self.renderFrames(Int(frameCount), abl: abl)
            return noErr
        }
        eng.attach(node)
        eng.connect(node, to: eng.mainMixerNode, format: fmt)
        self.srcNode = node
        self.avEngine = eng
        try? eng.start()
    }

    private func renderFrames(_ frames: Int, abl: UnsafeMutableAudioBufferListPointer) {
        guard abl.count >= 2,
              let bufL = abl[0].mData?.assumingMemoryBound(to: Float.self),
              let bufR = abl[1].mData?.assumingMemoryBound(to: Float.self) else { return }

        trigQueueLock.lock()
        let pending = trigQueue
        trigQueue.removeAll(keepingCapacity: true)
        trigQueueLock.unlock()

        for (t, n, v) in pending {
            triggerChordAware(t, note: n, vel: v, at: smAtonal)
        }

        if isPlaying && !wasPlaying {
            schedStep = 0; stepSampleCounter = 0; fireStep(0, at: smAtonal)
        }
        wasPlaying = isPlaying

        let curBpm = min(185.0, max(60.0, bpm))
        let baseStepSamples = kChromaSampleRate * (60.0 / curBpm) * 0.25
        let vMix = min(1.0, max(0.0, verbMix))
        let dMix = min(1.0, max(0.0, delayMix)) * 2.0
        let effVerbSize = max(verbSize, 0.35 + vMix * 0.62)
        let dryGain = 1.0 - vMix * 0.42
        let verbWetGain = vMix * 1.65
        var localPeak: Float = 0

        for f in 0..<frames {
            if isPlaying {
                let swingMul: Float = (schedStep & 1) == 0 ? (1.0 + swing * 0.35) : (1.0 - swing * 0.35)
                let stepLen = baseStepSamples * swingMul
                stepSampleCounter += 1.0
                if stepSampleCounter >= stepLen {
                    stepSampleCounter -= stepLen
                    schedStep = (schedStep + 1) & 15
                    DispatchQueue.main.async { self.currentStep = self.schedStep }
                    fireStep(schedStep, at: smAtonal)
                }
            }

            smFold += 0.004 * (masterFold - smFold)
            smAtonal += 0.004 * (atonality - smAtonal)

            var dryL: Float = 0, dryR: Float = 0
            var vSendL: Float = 0, vSendR: Float = 0
            var dSendL: Float = 0, dSendR: Float = 0

            for tr in tracks {
                let (tl, trr) = tr.renderSample(atonality: smAtonal)
                dryL += tl; dryR += trr
                vSendL += tl * tr.reverbSend; vSendR += trr * tr.reverbSend
                dSendL += tl * tr.delaySend;  dSendR += trr * tr.delaySend
            }

            if smFold > 0.01 {
                let fw = min(0.72, smFold * 0.65)
                dryL = dryL * (1.0 - fw) + wavefold2Stage(dryL, foldAmt: smFold * 0.85) * fw
                dryR = dryR * (1.0 - fw) + wavefold2Stage(dryR, foldAmt: smFold * 0.85) * fw
            }

            let (dlL, dlR) = delay.processStereo(dSendL, dSendR, bpm: curBpm, feedback: delayFb, tone: delayTone)
            let (vbL, vbR) = verb.processStereo(vSendL + dryL * (0.28 + vMix * 0.65) + dlL * 0.2,
                                                vSendR + dryR * (0.28 + vMix * 0.65) + dlR * 0.2,
                                                size: effVerbSize, damping: verbDamp)
            let (outL, outR) = master.processSample(dryL * dryGain + dlL * dMix + vbL * verbWetGain,
                                                    dryR * dryGain + dlR * dMix + vbR * verbWetGain,
                                                    drive: masterDrive, width: masterWidth, masterCutoff: masterCutoff)
            bufL[f] = outL
            bufR[f] = outR
            localPeak = max(localPeak, max(abs(outL), abs(outR)))
            if (f & 1) == 0 {
                scopeBuffer[scopeIdx] = 0.5 * (outL + outR)
                scopeIdx = (scopeIdx + 1) & 255
            }
        }
        DispatchQueue.main.async {
            self.peakL = localPeak
            self.scopeVersion &+= 1
        }
    }

    func scaleNoteForPad(_ padIdx: Int) -> Int {
        let iv = currentScale.intervals
        let deg = padIdx % iv.count
        let oct = padIdx / iv.count
        return min(96, max(24, rootMidi + oct * 12 + iv[deg]))
    }

    func triggerLivePad(trackIdx: Int, padIdx: Int, vel: Float = 0.92) {
        let t = min(7, max(0, trackIdx))
        let note = kChromaTrackMeta[t].isDrum ? (36 + padIdx) : scaleNoteForPad(padIdx)
        trigQueueLock.lock()
        trigQueue.append((t, note, vel))
        trigQueueLock.unlock()
    }

    private func triggerChordAware(_ t: Int, note: Int, vel: Float, at: Float) {
        let tr = tracks[t]
        tr.trigger(note: note, vel: vel, atonality: at)
        if t == 5 {
            if at <= 0.35 {
                tr.trigger(note: min(96, note + 3), vel: vel * 0.8, atonality: at)
                tr.trigger(note: min(96, note + 7), vel: vel * 0.8, atonality: at)
            } else {
                tr.trigger(note: min(96, note + 1), vel: vel * 0.78, atonality: at)
                tr.trigger(note: min(96, note + 6), vel: vel * 0.80, atonality: at)
            }
        } else if t == 7 {
            if at <= 0.35 {
                tr.trigger(note: min(96, note + 3), vel: vel * 0.72, atonality: at)
                tr.trigger(note: min(96, note + 7), vel: vel * 0.72, atonality: at)
            } else {
                tr.trigger(note: min(96, note + 1), vel: vel * 0.72, atonality: at)
                tr.trigger(note: min(96, note + 6), vel: vel * 0.72, atonality: at)
                tr.trigger(note: min(96, note + 11), vel: vel * 0.65, atonality: at)
            }
        }
    }

    private func fireStep(_ step: Int, at: Float) {
        for t in 0..<8 {
            let n = patternNotes[t][step]
            if n > 0 { triggerChordAware(t, note: n, vel: patternVels[t][step], at: at) }
        }
    }

    func loadFactoryGroove(_ idxRaw: Int) {
        let idx = ((idxRaw % kFactoryPresets.count) + kFactoryPresets.count) % kFactoryPresets.count
        let p = kFactoryPresets[idx]
        currentGrooveIdx = idx
        for t in 0..<8 {
            patternNotes[t] = Array(repeating: 0, count: 16)
            patternVels[t] = Array(repeating: 0.90, count: 16)
            tracks[t].muted = false
        }
        bpm = p.bpm; currentScale = p.scale; rootMidi = p.rootMidi
        verbMix = p.verbMix; delayMix = p.delayMix
        masterCutoff = p.masterCutoff; masterFold = p.masterFold
        atonality = p.atonality; swing = p.swing
        for d in 0..<4 { tracks[d].soundVariant = p.kit }
        for s in 0..<4 { tracks[4 + s].soundVariant = p.patches[s] }
        for s in p.kick { patternNotes[0][s] = 36 }
        for s in p.snare { patternNotes[1][s] = 36 }
        for s in p.hat {
            patternNotes[2][s] = 36
            patternVels[2][s] = p.hatAccents.isEmpty ? 0.85 : (p.hatAccents.contains(s) ? 0.90 : 0.35)
        }
        for s in p.clap { patternNotes[3][s] = 36 }
        for (s, n) in p.sub { patternNotes[4][s] = n }
        for (s, n) in p.chords { patternNotes[5][s] = n }
        for (s, n) in p.foldX { patternNotes[6][s] = n }
        for (s, n) in p.atmos { patternNotes[7][s] = n }
        objectWillChange.send()
    }

    func randomizeAll() {
        for t in 0..<8 { patternNotes[t] = Array(repeating: 0, count: 16) }
        let bpmChoices: [Float] = [92, 108, 120, 124, 128, 134, 140, 150, 168]
        bpm = bpmChoices.randomElement() ?? 124
        currentScale = MusicalScale.allCases.randomElement() ?? .minor
        rootMidi = [45, 48, 50, 51, 53, 55].randomElement() ?? 48
        atonality = Float.random(in: 0...1) < 0.32 ? Float.random(in: 0.18...0.76) : 0.0
        let kit = Int.random(in: 0..<kDrumKitNames.count)
        for t in 0..<4 { tracks[t].soundVariant = kit }
        for t in 4..<8 { tracks[t].soundVariant = Int.random(in: 0..<12) }
        for s in [0, 4, 8, 12] { patternNotes[0][s] = 36 }
        for s in [4, 12] { patternNotes[1][s] = 36 }
        for s in 0..<16 where (s % 2 == 1 || Float.random(in: 0...1) < 0.35) {
            patternNotes[2][s] = 36; patternVels[2][s] = s % 2 == 1 ? 0.9 : 0.45
        }
        let iv = currentScale.intervals
        for s in 0..<16 {
            if s == 0 || Float.random(in: 0...1) < 0.35 { patternNotes[4][s] = rootMidi - 12 + (iv.randomElement() ?? 0) }
            if (s % 4 == 0 || s == 10) && Float.random(in: 0...1) < 0.6 { patternNotes[5][s] = rootMidi + (iv.randomElement() ?? 0) }
            if Float.random(in: 0...1) < 0.45 { patternNotes[6][s] = rootMidi + 12 + (iv.randomElement() ?? 0) }
        }
        patternNotes[7][0] = rootMidi + 12
        objectWillChange.send()
    }

    func toggleStep(track: Int, step: Int) {
        if patternNotes[track][step] > 0 {
            patternNotes[track][step] = 0
        } else {
            patternNotes[track][step] = kChromaTrackMeta[track].isDrum ? 36 : scaleNoteForPad(step % 8)
            patternVels[track][step] = 0.90
        }
        objectWillChange.send()
    }
}
