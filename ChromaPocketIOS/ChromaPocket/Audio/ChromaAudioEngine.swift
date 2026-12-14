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
    var phase3: Float = 0
    var lfoPhase: Float = 0
    var envSamples: Int = 0
    var env: Float = 0
    var stage = 0
    let filter = AnalogFilter()
}

final class ChromaTrackRuntime {
    let meta: ChromaTrackMeta
    var volume: Float
    var pan: Float
    var cutoff: Float
    var resonance: Float
    var toneOrFold: Float
    var atonality: Float = 0.0
    var decay: Float
    var reverbSend: Float
    var delaySend: Float
    var delayTimeDiv: Int = 2
    var delayFb: Float = 0.42
    var drive: Float = 0.0
    var pitchSemi: Int = 0
    var muted = false
    var soundVariant = 0

    private var smVol: Float
    private var smCutoff: Float
    private var smReso: Float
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
    private var hpfPrevXL: Float = 0
    private var hpfPrevYL: Float = 0
    private var hpfPrevXR: Float = 0
    private var hpfPrevYR: Float = 0
    private let drumFilter = AnalogFilter()

    private let voices: [SynthVoice] = (0..<8).map { _ in SynthVoice() }
    private var voiceCounter: UInt64 = 0
    private let trackDelay = ChromaDelayLite(bufSize: 65536)

    init(meta: ChromaTrackMeta) {
        self.meta = meta
        self.volume = [0.86, 0.72, 0.50, 0.62, 0.78, 0.56, 0.54, 0.48][meta.index]
        self.pan = [0, -0.10, 0.18, -0.18, 0, 0, 0.14, 0][meta.index]
        self.cutoff = [0.62, 0.75, 0.88, 0.80, 0.36, 0.58, 0.64, 0.48][meta.index]
        self.resonance = [0.22, 0.24, 0.20, 0.24, 0.26, 0.24, 0.30, 0.22][meta.index]
        self.toneOrFold = [0.42, 0.28, 0.28, 0.28, 0.36, 0.28, 0.58, 0.28][meta.index]
        self.decay = [0.48, 0.36, 0.22, 0.34, 0.55, 0.52, 0.42, 0.76][meta.index]
        self.reverbSend = [0.06, 0.30, 0.22, 0.38, 0.08, 0.38, 0.34, 0.58][meta.index]
        self.delaySend = [0.0, 0.14, 0.16, 0.24, 0.06, 0.30, 0.42, 0.36][meta.index]
        self.smVol = self.volume
        self.smCutoff = self.cutoff
        self.smReso = self.resonance
        self.smTone = self.toneOrFold
        self.atonalDriftPhase = Float(meta.index) * 1.13
        self.rngState = UInt32(truncatingIfNeeded: 0x13579BDF ^ (meta.index * 7919))
    }

    func silence() {
        drumActive = false
        drumAmpEnv = 0
        drumLastOut = 0
        hpfPrevXL = 0; hpfPrevYL = 0; hpfPrevXR = 0; hpfPrevYR = 0
        drumFilter.reset()
        trackDelay.clear()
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

    func trigger(note: Int, vel: Float, atonality: Float = 0, pitchSemi: Int = 0) {
        let v = min(1.0, max(0.15, vel))
        let decScale = 0.45 + decay * 1.15
        let kit = min(19, max(0, soundVariant))
        let at = min(1.0, max(0.0, max(atonality, self.atonality)))
        let atBend = at * at
        let effPitch = min(24, max(-24, pitchSemi + self.pitchSemi))
        let pitchMul = effPitch == 0 ? 1.0 : powf(2.0, Float(effPitch) / 12.0)

        if meta.isDrum {
            drumActive = true
            drumSamples = 0
            drumVel = v
            drumAmpEnv = 1.0
            drumPitchEnv = 1.0
            drumClickEnv = 1.0
            voiceCounter &+= 1
            drumAtonalOffset = noteHashFloat(note, Int(voiceCounter & 0xFFFF)) * atBend

            switch meta.kind {
            case .pulseKick:
                let baseHzArr: [Float] = [44,52,64,48,56,42,49,60,50,54,45,46,58,53,55,44,51,62,50,57]
                let tailSecArr: [Float] = [0.22,0.135,0.085,0.135,0.135,0.25,0.22,0.085,0.135,0.11,0.19,0.25,0.17,0.11,0.11,0.22,0.28,0.085,0.135,0.17]
                let sweepArr: [Double] = [36,52,65,46,36,36,36,65,52,46,36,36,36,52,52,36,56,65,56,36]
                let baseHz = baseHzArr[kit]
                let tailSec = tailSecArr[kit]
                let sweepRate = sweepArr[kit]
                let atMul = 1.0 + drumAtonalOffset * 0.025
                drumPitch = baseHz * powf(2.0, Float(note - 36) / 24.0) * pitchMul * atMul
                drumMaxSamples = min(36000, max(2400, Int(tailSec * 2.4 * decScale * kChromaSampleRate)))
                drumAmpMul = Float(exp(-1.0 / Double(tailSec * decScale * kChromaSampleRate)))
                drumPitchMul = Float(exp(-sweepRate / Double(kChromaSampleRate)))
                drumClickMul = Float(exp(-280.0 / Double(kChromaSampleRate)))
            case .pulseSnare:
                let baseSnArr: [Float] = [185,215,170,240,155,185,225,165,205,270,175,195,158,230,210,195,265,165,250,160]
                let tailSecArr: [Float] = [0.088,0.088,0.070,0.088,0.068,0.105,0.070,0.068,0.088,0.092,0.088,0.105,0.072,0.085,0.095,0.105,0.105,0.068,0.085,0.085]
                let baseSn = baseSnArr[kit]
                let tailSec = tailSecArr[kit]
                drumPitch = baseSn * pitchMul * (1.0 + drumAtonalOffset * 0.18)
                drumMaxSamples = min(28000, max(2000, Int(tailSec * 2.6 * decScale * kChromaSampleRate)))
                drumAmpMul = Float(exp(-1.0 / Double(tailSec * decScale * kChromaSampleRate)))
                drumPitchMul = Float(exp(-48.0 / Double(kChromaSampleRate)))
                drumClickMul = Float(exp(-28.0 / Double(kChromaSampleRate)))
            case .pulseHat:
                let baseHatArr: [Float] = [3500,4200,2800,5200,2200,3500,4600,3100,4900,5800,2600,3900,2300,4800,4400,3900,5800,2800,5100,3100]
                let tailSecArr: [Float] = [0.034,0.048,0.023,0.034,0.023,0.034,0.023,0.034,0.048,0.040,0.034,0.034,0.023,0.023,0.048,0.034,0.034,0.023,0.040,0.034]
                let baseHat = baseHatArr[kit]
                let tailSec = tailSecArr[kit]
                drumPitch = min(14500.0, max(900.0, baseHat * pitchMul * (1.0 + drumAtonalOffset * 0.18)))
                drumMaxSamples = min(18000, max(1200, Int(tailSec * 3.8 * decScale * kChromaSampleRate)))
                drumAmpMul = Float(exp(-1.0 / Double(tailSec * decScale * kChromaSampleRate)))
                drumPitchMul = 1.0
                drumClickMul = 1.0
            case .pulseClap:
                let baseClapArr: [Float] = [320,320,440,720,260,320,520,440,320,720,260,320,260,540,320,540,720,460,660,460]
                let tailSecArr: [Float] = [0.085,0.085,0.055,0.11,0.085,0.085,0.085,0.055,0.085,0.11,0.085,0.085,0.085,0.085,0.085,0.115,0.115,0.055,0.085,0.115]
                let baseClap = baseClapArr[kit]
                let tailSec = tailSecArr[kit]
                drumPitch = baseClap * pitchMul * (1.0 + drumAtonalOffset * 0.16)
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
            var semis = voice.atonalSeed * (atBend * 1.45)
            if at > 0.72 {
                let u = (at - 0.72) / 0.28
                let serial = Float(((note * 7 + meta.index * 5) % 9) - 4) * 0.35 * u
                semis += serial + voice.atonalSeed * 1.15 * u
            }
            if meta.kind == .deepSub { semis *= 0.25 }
            atMul = powf(2.0, semis / 12.0)
        }
        voice.freq = min(7000.0, max(24.0, midiToHz(note) * pitchMul * atMul))
        voice.velocity = v
        voice.stage = 1
        voice.envSamples = 0
        if !wasActive {
            voice.env = 0; voice.phase0 = 0; voice.phase1 = 0.25; voice.phase2 = 0.67; voice.phase3 = 0.41
            let seedLfo = Float(voiceCounter % 17) * 0.37
            voice.lfoPhase = seedLfo.truncatingRemainder(dividingBy: kChromaTwoPi)
            voice.filter.reset()
        } else if meta.kind == .corePoly {
            voice.env = 0
        }
    }

    func renderSample(atonality: Float) -> (Float, Float) {
        smVol += 0.004 * (volume - smVol)
        smCutoff += 0.004 * (cutoff - smCutoff)
        smReso += 0.004 * (resonance - smReso)
        smTone += 0.004 * (toneOrFold - smTone)
        atonalDriftPhase += 0.00022
        if atonalDriftPhase > kChromaTwoPi { atonalDriftPhase -= kChromaTwoPi }

        if muted { return (0, 0) }
        let effAt = min(1.0, max(0.0, max(atonality, self.atonality)))
        var l: Float = 0
        var r: Float = 0
        if meta.isDrum {
            if drumActive {
                let s = renderDrumSample(atonality: effAt)
                l = s; r = s
            }
        } else {
            for v in voices where v.active {
                let (vl, vr) = renderSynthVoice(v, atonality: effAt)
                l += vl; r += vr
            }
            if meta.kind == .corePoly {
                // 160 Hz 1-pole highpass keeps chords clear above sub/kick band
                let hl = 0.9793 * (hpfPrevYL + l - hpfPrevXL)
                let hr = 0.9793 * (hpfPrevYR + r - hpfPrevXR)
                hpfPrevXL = l; hpfPrevYL = hl
                hpfPrevXR = r; hpfPrevYR = hr
                l = hl; r = hr
            }
        }
        let drv = min(1.0, max(0.0, drive))
        if drv > 0.01 {
            let k = 1.0 + drv * 4.5
            let norm = 1.0 / (1.0 + drv * 0.52)
            l = fastTanh(l * k) * norm
            r = fastTanh(r * k) * norm
        }
        let p = min(1.0, max(-1.0, pan))
        return (l * smVol * sqrtf(0.5 * (1.0 - p)), r * smVol * sqrtf(0.5 * (1.0 + p)))
    }

    func processTrackDelay(_ inL: Float, _ inR: Float, bpm: Float, tone: Float) -> (Float, Float) {
        let ds = min(1.0, max(0.0, delaySend))
        let divMul: Float
        switch min(3, max(0, delayTimeDiv)) {
        case 0: divMul = 0.25
        case 1: divMul = 0.50
        case 2: divMul = 0.75
        default: divMul = 1.0
        }
        return trackDelay.processStereo(inL * ds, inR * ds, bpm: bpm, feedback: delayFb, tone: tone, divMul: divMul)
    }

    private func renderDrumSample(atonality: Float) -> Float {
        let dt = 1.0 / kChromaSampleRate
        let sIdx = drumSamples
        drumSamples += 1
        if sIdx >= drumMaxSamples {
            drumActive = false; drumLastOut = 0; return 0
        }
        let kit = min(19, max(0, soundVariant))
        let at = min(1.0, max(0.0, atonality))
        let atk: Float = sIdx < 72 ? Float(sIdx) / 72.0 : 1.0
        let fadeOut: Float = sIdx > drumMaxSamples - 96 ? max(0, Float(drumMaxSamples - sIdx) / 96.0) : 1.0
        let ramp = atk * fadeOut

        var out: Float = 0
        switch meta.kind {
        case .pulseKick:
            let sweepArr: [Float] = [185,240,140,290,185,210,195,140,240,290,185,210,185,240,195,215,310,140,310,185]
            let clickBaseArr: [Float] = [0.25,0.42,0.50,0.35,0.18,0.30,0.50,0.40,0.42,0.56,0.18,0.32,0.20,0.42,0.35,0.35,0.60,0.50,0.60,0.25]
            let drvBaseArr: [Float] = [1.25,1.4,1.3,2.1,1.5,1.9,1.5,1.45,1.4,2.1,1.5,1.95,1.55,1.4,1.5,2.05,3.4,1.3,2.5,1.45]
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
            if kit == 15 {
                drumPhase += kChromaTwoPi * (540.0 * (1.0 + at * 0.18)) * dt; if drumPhase > kChromaTwoPi { drumPhase -= kChromaTwoPi }
                drumPhase2 += kChromaTwoPi * (805.0 * (1.0 + at * 0.25)) * dt; if drumPhase2 > kChromaTwoPi { drumPhase2 -= kChromaTwoPi }
                let sq1: Float = fastSinPhase(drumPhase) >= 0 ? 0.55 : -0.55
                let sq2: Float = fastSinPhase(drumPhase2) >= 0 ? 0.45 : -0.45
                drumAmpEnv *= drumAmpMul
                out = fastTanh((sq1 + sq2) * drumAmpEnv * 1.35) * drumVel * 0.58
            } else if kit == 2 || kit == 7 || kit == 17 || kit == 19 {
                let woodF: Float = kit == 17 ? 920 : (kit == 19 ? 280 : (kit == 7 ? 580 : 760))
                drumPhase += kChromaTwoPi * woodF * dt; if drumPhase > kChromaTwoPi { drumPhase -= kChromaTwoPi }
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
        let filtered = (smCutoff < 0.96 || smReso > 0.28) ? drumFilter.process(out, cutoffHz: 90.0 + smCutoff * smCutoff * 14000.0, resonance: min(0.86, max(0.10, smReso * 0.72 + smTone * 0.22))) : out
        let blended = drumLastOut + ramp * (filtered - drumLastOut)
        drumLastOut = blended
        return blended
    }

    private func renderSynthVoice(_ v: SynthVoice, atonality: Float) -> (Float, Float) {
        let dt: Float = 1.0 / kChromaSampleRate
        let patch = min(19, max(0, soundVariant))
        let at = min(1.0, max(0.0, atonality))
        let atCurve = at * at

        let coreAtkRates: [Float] = [0.0085,0.012,0.00032,0.014,0.0055,0.00016,0.0012,0.007,0.018,0.020,0.00018,0.006, 0.011,0.0016,0.011,0.00018,0.014,0.014,0.016,0.00032]
        let coreBaseDecs: [Float] = [0.18,0.30,0.28,0.40,0.35,0.45,0.32,0.24,0.09,0.12,0.48,0.22, 0.14,0.20,0.12,0.45,0.30,0.16,0.12,0.32]
        let coreScaleDecs: [Float] = [0.62,1.05,0.90,1.25,1.10,1.45,1.15,0.85,0.28,0.36,1.50,0.78, 0.42,0.70,0.38,1.45,1.00,0.44,0.34,1.05]

        let atkRate: Float
        let decRate: Float
        var expDecMul: Float = 0.0
        if meta.kind == .deepPad {
            atkRate = (patch == 4 || patch == 6) ? 0.0012 : 0.00035
            decRate = 1.0 / ((0.45 + decay * 1.8) * kChromaSampleRate)
        } else if meta.kind == .corePoly {
            atkRate = coreAtkRates[patch]
            let decSec = coreBaseDecs[patch] + decay * coreScaleDecs[patch]
            decRate = 1.0 / (decSec * kChromaSampleRate)
            expDecMul = Float(exp(-4.2 / Double(decSec * kChromaSampleRate)))
        } else if meta.kind == .xWavefold {
            atkRate = 0.009
            decRate = 1.0 / ((0.14 + decay * 0.95) * kChromaSampleRate)
        } else {
            atkRate = 0.006
            decRate = 1.0 / ((0.18 + decay * 0.85) * kChromaSampleRate)
        }

        v.envSamples += 1
        let envSec: Float = Float(v.envSamples) * dt

        if v.stage == 1 {
            v.env += atkRate; if v.env >= 1.0 { v.env = 1.0; v.stage = 2 }
        } else if v.stage == 2 {
            if expDecMul > 0 { v.env *= expDecMul } else { v.env -= decRate }
            if v.env <= 0.0008 { v.env = 0; v.active = false; v.stage = 0; return (0, 0) }
        }

        let sway: Float = atCurve > 0.005 ? (1.0 + fastSinPhase(atonalDriftPhase + v.atonalSeed * 3.1) * atCurve * (meta.kind == .deepSub ? 0.003 : 0.012)) : 1.0
        let inc0 = kChromaTwoPi * v.freq * sway * dt
        v.phase0 += inc0; if v.phase0 > kChromaTwoPi { v.phase0 -= kChromaTwoPi }
        let inharm: Float = at > 0.55 ? ((at - 0.55) / 0.45 * 0.35) : 0
        let resTrack = min(0.86, max(0.08, smReso * 0.72))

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
            let lfoRate: Float
            if patch == 1 { lfoRate = 5.2 }
            else if patch == 4 { lfoRate = 6.2 }
            else if patch == 5 { lfoRate = 5.6 }
            else if patch == 6 { lfoRate = 1.8 }
            else if patch == 7 { lfoRate = 1.1 }
            else { lfoRate = 2.4 }

            v.lfoPhase += kChromaTwoPi * lfoRate * dt
            if v.lfoPhase > kChromaTwoPi { v.lfoPhase -= kChromaTwoPi }
            let lfo = fastSinPhase(v.lfoPhase)
            let shapedEnv = v.env * (0.45 + 0.55 * v.env)

            if patch == 0 { // SUPERSAW STAB (Anti-Aliased PolyBLEP)
                let det: Float = 0.0045 + smTone * 0.010
                let inc1 = inc0 * (1.0 - det * 1.4 + inharm)
                let inc2 = inc0 * (1.0 + det * 1.4 + inharm * 0.6)
                let inc3 = inc0 * (1.0 + det * 0.45)
                v.phase1 += inc1; if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                v.phase2 += inc2; if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
                v.phase3 += inc3; if v.phase3 > kChromaTwoPi { v.phase3 -= kChromaTwoPi }
                let s0 = blepSaw(v.phase0, inc0)
                let s1 = blepSaw(v.phase1, inc1)
                let s2 = blepSaw(v.phase2, inc2)
                let s3 = blepSaw(v.phase3, inc3)
                let mixL = fastTanh((s0 * 0.34 + s1 * 0.42 + s3 * 0.24) * (1.05 + smTone * 0.45))
                let mixR = fastTanh((s0 * 0.34 + s2 * 0.42 + s3 * 0.24) * (1.05 + smTone * 0.45))
                let snap = expf(-envSec * 7.5)
                let fc = 240.0 + smCutoff * smCutoff * (2400.0 + 7800.0 * snap)
                let mono = v.filter.process((mixL + mixR) * 0.5, cutoffHz: fc, resonance: min(0.86, max(resTrack, 0.20 + smTone * 0.24)))
                let spread = (mixL - mixR) * 0.32
                sigL = (mono + spread) * 0.48; sigR = (mono - spread) * 0.48
            } else if patch == 1 { // WARM TINE EP
                v.phase1 += inc0 * (7.0 + inharm * 2.0); if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                let tine = fastSinPhase(v.phase1) * expf(-envSec * 22.0) * (0.55 + smTone * 1.15)
                let body = fastSinPhase(v.phase0 + tine) * 0.72 + fastSinPhase(v.phase0 * 2.0) * 0.16 * v.env
                let fc = 380.0 + smCutoff * smCutoff * 4200.0
                let flt = v.filter.process(body, cutoffHz: fc, resonance: 0.12)
                let panMod = lfo * 0.32
                sigL = flt * (0.68 + panMod); sigR = flt * (0.68 - panMod)
            } else if patch == 2 { // ANALOG BRASS
                let scoop = 1.0 - expf(-envSec * 26.0) * 0.020
                let inc1 = inc0 * scoop * (0.994 + inharm * 0.4)
                let inc2 = inc0 * scoop * (1.006 + inharm * 0.7)
                v.phase1 += inc1; if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                v.phase2 += inc2; if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
                let sw0 = blepSaw(v.phase0, inc0)
                let sw1 = blepSaw(v.phase1, inc1)
                let sw2 = blepSaw(v.phase2, inc2)
                let mix = fastTanh((sw0 * 0.38 + sw1 * 0.34 + sw2 * 0.34) * 1.12)
                let bloom = v.stage == 1 ? v.env : shapedEnv
                let fc = 180.0 + smCutoff * smCutoff * (900.0 + 5600.0 * bloom)
                let flt = v.filter.process(mix, cutoffHz: fc, resonance: min(0.86, max(resTrack, 0.30 + smTone * 0.25)))
                let sp = (sw1 - sw2) * 0.14
                sigL = (flt + sp) * 0.48; sigR = (flt - sp) * 0.48
            } else if patch == 3 { // CRYSTAL FM BELL
                v.phase1 += inc0 * (3.50 + inharm * 1.4); if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                v.phase2 += inc0 * (1.0045 + inharm * 0.3); if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
                let fmIdx = (0.4 + smTone * 2.2) * expf(-envSec * 7.5)
                let cL = fastSinPhase(v.phase0 + fastSinPhase(v.phase1) * fmIdx)
                let cR = fastSinPhase(v.phase2 + fastSinPhase(v.phase1 * 1.01) * fmIdx)
                let over = fastSinPhase(v.phase0 * 2.0) * 0.22 * v.env
                let fc = 600.0 + smCutoff * smCutoff * 9200.0
                let flt = v.filter.process((cL + cR) * 0.5 + over, cutoffHz: fc, resonance: 0.16)
                let w = (cL - cR) * 0.28
                sigL = (flt + w) * 0.54; sigR = (flt - w) * 0.54
            } else if patch == 4 { // CATHEDRAL ORGAN
                let vib = 1.0 + lfo * (0.0025 + smTone * 0.003)
                v.phase1 += inc0 * 0.5 * vib; if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                v.phase2 += inc0 * 2.0 * vib; if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
                let drawbar = fastSinPhase(v.phase1) * 0.36 +
                    fastSinPhase(v.phase0 * vib) * 0.44 +
                    fastSinPhase(v.phase2) * 0.26 +
                    fastSinPhase(v.phase0 * 3.0) * (0.14 + smTone * 0.14) +
                    fastSinPhase(v.phase0 * 4.0) * (0.08 + smTone * 0.12)
                let fc = 420.0 + smCutoff * smCutoff * 6200.0
                let flt = v.filter.process(drawbar, cutoffHz: fc, resonance: 0.14)
                let rotary = lfo * 0.18
                sigL = flt * (0.56 + rotary); sigR = flt * (0.56 - rotary)
            } else if patch == 5 { // SILK STRINGS
                let vib = 1.0 + lfo * 0.0040 * min(1.0, envSec * 3.0)
                let inc1 = inc0 * vib * (0.993 + inharm * 0.35)
                let inc2 = inc0 * vib * (1.007 + inharm * 0.5)
                v.phase1 += inc1; if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                v.phase2 += inc2; if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
                let tri0 = 1.0 - 2.0 * abs((v.phase0 / Float.pi) - 1.0)
                let s1 = blepSaw(v.phase1, inc1)
                let s2 = blepSaw(v.phase2, inc2)
                let ens = tri0 * 0.44 + s1 * 0.28 + s2 * 0.28
                let fc = 260.0 + smCutoff * smCutoff * 4600.0
                let flt = v.filter.process(ens, cutoffHz: fc, resonance: max(resTrack, 0.18 + smTone * 0.18))
                let spread = (s1 - s2) * 0.22
                sigL = (flt + spread) * 0.48; sigR = (flt - spread) * 0.48
            } else if patch == 6 { // ANALOG CHORUS POLY
                let inc1 = inc0 * 0.5
                let inc2 = inc0 * (1.005 + inharm * 0.4)
                v.phase1 += inc1; if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                v.phase2 += inc2; if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
                let pw = 0.5 + 0.18 * lfo
                let smoothP = blepPulse(v.phase0, inc0, pw)
                let subTri = 1.0 - 2.0 * abs((v.phase1 / Float.pi) - 1.0)
                let mix = smoothP * 0.56 + subTri * 0.32 + fastSinPhase(v.phase2) * 0.24
                let fc = 240.0 + smCutoff * smCutoff * 6000.0 * (0.25 + 0.75 * v.env)
                let flt = v.filter.process(mix, cutoffHz: fc, resonance: min(0.86, max(resTrack, 0.26 + smTone * 0.24)))
                let chorus = fastSinPhase(v.phase2 - v.phase0) * 0.20
                sigL = (flt + chorus) * 0.48; sigR = (flt - chorus) * 0.48
            } else if patch == 7 { // LOFI TAPE KEYS
                let flutter = fastSinPhase(v.lfoPhase * 3.8) * 0.0035
                let wow = 1.0 + lfo * 0.0075 + flutter
                v.phase1 += inc0 * wow * (1.003 + inharm * 0.3); if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                let tri = 1.0 - 2.0 * abs((v.phase0 / Float.pi) - 1.0)
                let raw = fastTanh((fastSinPhase(v.phase0) * 0.62 + tri * 0.35 + fastSinPhase(v.phase1 * 2.0) * 0.14 * shapedEnv) * (1.25 + smTone * 0.6))
                let fc = 220.0 + smCutoff * smCutoff * 2400.0
                let flt = v.filter.process(raw, cutoffHz: fc, resonance: 0.18)
                let w = (fastSinPhase(v.phase1) - fastSinPhase(v.phase0)) * 0.14
                sigL = (flt + w) * 0.56; sigR = (flt - w) * 0.56
            } else if patch == 8 { // DUB MINOR STAB
                let inc1 = inc0 * (0.996 + inharm * 0.3)
                let inc2 = inc0 * (1.004 + inharm * 0.5)
                v.phase1 += inc1; if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                v.phase2 += inc2; if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
                let sw = blepSaw(v.phase0, inc0) * 0.45 + blepSaw(v.phase1, inc1) * 0.35 + fastSinPhase(v.phase2) * 0.25
                let stabDecay = expf(-envSec * 14.0)
                let fc = 190.0 + smCutoff * smCutoff * (420.0 + 7600.0 * stabDecay)
                let flt = v.filter.process(sw, cutoffHz: fc, resonance: min(0.88, max(resTrack, 0.55 + smTone * 0.22)))
                let sp = fastSinPhase(v.phase2 - v.phase1) * 0.18
                sigL = fastTanh((flt + sp) * 1.2) * 0.54; sigR = fastTanh((flt - sp) * 1.2) * 0.54
            } else if patch == 9 { // GLASS MARIMBA
                v.phase1 += inc0 * (4.0 + inharm); if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                v.phase2 += inc0 * (3.0 + inharm * 0.5); if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
                let malletPing = expf(-envSec * 38.0)
                let woodHit = fastSinPhase(v.phase1) * (0.65 + smTone * 0.8) * malletPing
                let body = fastSinPhase(v.phase0) * 0.82 + fastSinPhase(v.phase2) * 0.14 * shapedEnv + woodHit * 0.52
                let fc = 360.0 + smCutoff * smCutoff * 6800.0
                let flt = v.filter.process(body, cutoffHz: fc, resonance: 0.20)
                let w = woodHit * 0.16
                sigL = (flt + w) * 0.62; sigR = (flt - w) * 0.62
            } else if patch == 10 { // CHOIR PAD CHORD
                let vib = 1.0 + lfo * 0.003
                v.phase1 += inc0 * vib * (3.0 + inharm * 0.5); if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                v.phase2 += inc0 * vib * (5.0 + inharm * 0.8); if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
                let vowelShift: Float = 0.5 + 0.5 * lfo
                let f1 = fastSinPhase(v.phase1) * (0.36 * (1.0 - vowelShift * 0.5))
                let f2 = fastSinPhase(v.phase2) * (0.24 * (0.4 + vowelShift * 0.6))
                let choir = fastSinPhase(v.phase0 * vib) * 0.55 + fastSinPhase(v.phase0 * 2.0) * 0.25 + f1 + f2
                let fc = 260.0 + smCutoff * smCutoff * 4800.0
                let flt = v.filter.process(choir, cutoffHz: fc, resonance: 0.42 + smTone * 0.24)
                let sp = (f1 - f2) * 0.25
                sigL = (flt + sp) * 0.52; sigR = (flt - sp) * 0.52
            } else if patch == 12 { // HOUSE PIANO STAB
                v.phase1 += inc0 * 2.0; if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                v.phase2 += inc0 * 3.0; if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
                let hammer = fastSinPhase(v.phase0 * 7.0) * expf(-envSec * 42.0) * 0.45
                let punch = expf(-envSec * 12.0)
                let body = fastSinPhase(v.phase0) * 0.55 + fastSinPhase(v.phase1) * (0.35 + 0.20 * punch) + fastSinPhase(v.phase2) * 0.16 * punch + hammer
                let fc = 500.0 + smCutoff * smCutoff * (2400.0 + 6800.0 * punch)
                let flt = v.filter.process(fastTanh(body * 1.25), cutoffHz: fc, resonance: 0.20)
                let sp = (fastSinPhase(v.phase1) - fastSinPhase(v.phase0)) * 0.14
                sigL = (flt + sp) * 0.58; sigR = (flt - sp) * 0.58
            } else if patch == 13 || patch == 15 || patch == 19 { // SYNTHWAVE / CELLO / CINEMA BRASS
                let inc1 = inc0 * (patch == 19 ? 0.5 : 0.995)
                let inc2 = inc0 * 1.005
                v.phase1 += inc1; if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                v.phase2 += inc2; if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
                let sw0 = blepSaw(v.phase0, inc0)
                let sw1 = blepSaw(v.phase1, inc1)
                let sw2 = blepSaw(v.phase2, inc2)
                let flt = v.filter.process(sw0 * 0.38 + sw1 * 0.34 + sw2 * 0.34, cutoffHz: 220.0 + smCutoff * smCutoff * 4800.0, resonance: max(resTrack, 0.26))
                let sp = (sw1 - sw2) * 0.24
                sigL = (flt + sp) * 0.48; sigR = (flt - sp) * 0.48
            } else if patch == 14 || patch == 18 { // HARPSICHORD / CHIPTUNE ARP
                let raw: Float = patch == 18 ? blepPulse(v.phase0, inc0, 0.25) * 0.55 : blepSaw(v.phase0, inc0)
                let fc = 450.0 + smCutoff * smCutoff * 7800.0 * expf(-envSec * 7.0)
                let flt = v.filter.process(raw, cutoffHz: fc, resonance: max(resTrack, 0.22))
                sigL = flt * 0.48; sigR = flt * 0.48
            } else if patch == 16 || patch == 17 { // REED TINE EP / STEEL PAN
                v.phase1 += inc0 * (patch == 17 ? 2.0 : 3.0); if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                let src = fastTanh((fastSinPhase(v.phase0) * 0.68 + fastSinPhase(v.phase1) * 0.30) * (patch == 16 ? 1.8 : 1.2))
                let flt = v.filter.process(src, cutoffHz: 420.0 + smCutoff * smCutoff * 5600.0, resonance: 0.20)
                sigL = flt * 0.58; sigR = flt * 0.58
            } else { // DISSONANT CLUSTER (11)
                v.phase1 += inc0 * (1.4142 + inharm); if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
                v.phase2 += inc0 * (2.7183 + inharm * 1.2); if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
                let folded = wavefold2Stage(fastSinPhase(v.phase0) * 0.7 + fastSinPhase(v.phase1) * 0.4, foldAmt: 0.45 + smTone * 0.45)
                let ring = folded * (0.65 + 0.35 * fastSinPhase(v.phase2))
                let fc = 240.0 + smCutoff * smCutoff * 8400.0 * (0.2 + 0.8 * shapedEnv)
                let flt = v.filter.process(ring, cutoffHz: fc, resonance: 0.48 + smTone * 0.30)
                let sp = fastSinPhase(v.phase2 - v.phase1) * 0.22
                sigL = (flt + sp) * 0.50; sigR = (flt - sp) * 0.50
            }
        case .xWavefold:
            let lpg = v.env * v.env
            let modR: Float = (patch == 3 || patch == 11 || patch == 13 ? 2.73 : (patch == 14 ? 3.81 : 1.5)) + inharm
            v.phase1 += inc0 * modR; if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
            let tri = 1.0 - 2.0 * abs((v.phase0 / Float.pi) - 1.0)
            let src: Float
            if patch == 17 {
                src = v.phase0 < Float.pi ? 0.60 : -0.60
            } else if patch == 12 || patch == 15 {
                src = fastSinPhase(v.phase0) * 0.80 + tri * 0.22
            } else {
                src = wavefold2Stage(tri * 0.6 + fastSinPhase(v.phase0 + fastSinPhase(v.phase1) * 0.6 * lpg) * 0.4, foldAmt: smTone * (0.35 + 0.65 * lpg))
            }
            let fc = 220.0 + smCutoff * smCutoff * 8800.0 * (0.14 + 0.86 * lpg)
            let flt = v.filter.process(src, cutoffHz: fc, resonance: 0.30)
            sigL = flt * 0.48; sigR = flt * 0.48
        case .deepPad:
            let ratio2: Float = (patch == 19 ? 1.50 : (patch == 13 ? 2.0 : 1.009)) + inharm * 0.5
            v.phase1 += inc0 * (0.992 + inharm * 0.35); if v.phase1 > kChromaTwoPi { v.phase1 -= kChromaTwoPi }
            v.phase2 += inc0 * ratio2; if v.phase2 > kChromaTwoPi { v.phase2 -= kChromaTwoPi }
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
    @Published var activeBeatTitle: String? = nil
    @Published var currentStep = 0

    @Published var masterCutoff: Float = 0.92
    @Published var masterResonance: Float = 0.24
    @Published var masterFold: Float = 0.08
    @Published var atonality: Float = 0.0
    @Published var subPitchSemi: Int = 0
    @Published var beatPitchSemi: Int = 0
    @Published var verbMix: Float = 0.34
    @Published var delayMix: Float = 0.25
    @Published var verbSize: Float = 0.72
    @Published var verbDamp: Float = 0.36
    @Published var delayFb: Float = 0.45
    @Published var delayTone: Float = 0.58
    @Published var masterDrive: Float = 0.30
    @Published var masterSubSlam: Float = 0.35
    @Published var masterWidth: Float = 1.05

    @Published var peakL: Float = 0
    @Published var subEnergy: Float = 0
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
                let swingMul: Float = (schedStep & 1) == 0 ? (1.0 + swing * 0.44) : (1.0 - swing * 0.44)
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
            var dOutL: Float = 0, dOutR: Float = 0

            for tr in tracks {
                let (tl, trr) = tr.renderSample(atonality: smAtonal)
                dryL += tl; dryR += trr
                vSendL += tl * tr.reverbSend; vSendR += trr * tr.reverbSend
                let (tdl, tdr) = tr.processTrackDelay(tl, trr, bpm: curBpm, tone: delayTone)
                dOutL += tdl; dOutR += tdr
            }

            if smFold > 0.01 {
                let fw = min(0.72, smFold * 0.65)
                dryL = dryL * (1.0 - fw) + wavefold2Stage(dryL, foldAmt: smFold * 0.85) * fw
                dryR = dryR * (1.0 - fw) + wavefold2Stage(dryR, foldAmt: smFold * 0.85) * fw
            }

            let (vbL, vbR) = verb.processStereo(vSendL + dryL * (0.28 + vMix * 0.65) + dOutL * 0.2,
                                                vSendR + dryR * (0.28 + vMix * 0.65) + dOutR * 0.2,
                                                size: effVerbSize, damping: verbDamp)
            let (outL, outR) = master.processSample(dryL * dryGain + dOutL * dMix + vbL * verbWetGain,
                                                    dryR * dryGain + dOutR * dMix + vbR * verbWetGain,
                                                    drive: masterDrive, width: masterWidth, masterCutoff: masterCutoff, masterResonance: masterResonance, subSlam: masterSubSlam)
            bufL[f] = outL
            bufR[f] = outR
            localPeak = max(localPeak, max(abs(outL), abs(outR)))
            if (f & 1) == 0 {
                scopeBuffer[scopeIdx] = 0.5 * (outL + outR)
                scopeIdx = (scopeIdx + 1) & 255
            }
        }
        let localSub = master.lastSubEnergy
        DispatchQueue.main.async {
            self.peakL = localPeak
            self.subEnergy = localSub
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

    private func diatonicNoteAbove(_ note: Int, scaleSteps: Int) -> Int {
        let iv = currentScale.intervals
        let rel = ((note - rootMidi) % 12 + 12) % 12
        var bestDeg = 0
        var bestDist = 99
        for i in 0..<iv.count {
            let d = abs(iv[i] - rel)
            if d < bestDist {
                bestDist = d
                bestDeg = i
            }
        }
        let targetDeg = bestDeg + scaleSteps
        let octShift = (targetDeg / iv.count) * 12
        let wrappedDeg = targetDeg % iv.count
        let semiDelta = (iv[wrappedDeg] - iv[bestDeg]) + octShift
        return min(96, note + semiDelta)
    }

    private func pitchSemiForTrack(_ t: Int, note: Int) -> Int {
        let isSub = t == 0 || t == 4 || (!kChromaTrackMeta[t].isDrum && note < 59)
        return isSub ? subPitchSemi : beatPitchSemi
    }

    private func triggerChordAware(_ t: Int, note: Int, vel: Float, at: Float) {
        let tr = tracks[t]
        let effAt = max(at, tr.atonality)
        if t == 5 {
            // Open studio chord voicing: lift low muddy roots < 52 by +12 st and taper outer voices
            let root = note < 52 ? min(84, note + 12) : note
            tr.trigger(note: root, vel: vel * 0.72, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: root))
            if effAt <= 0.45 {
                let n3 = diatonicNoteAbove(root, scaleSteps: 2)
                let n5 = diatonicNoteAbove(root, scaleSteps: 4)
                tr.trigger(note: n3, vel: vel * 0.62, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: n3))
                tr.trigger(note: n5, vel: vel * 0.58, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: n5))
                let p = tr.soundVariant
                if p == 1 || p == 5 || p == 6 || p == 10 || p == 13 {
                    let n7 = diatonicNoteAbove(root, scaleSteps: 6)
                    tr.trigger(note: n7, vel: vel * 0.42, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: n7))
                }
            } else {
                let nA = min(96, root + 3)
                let nB = min(96, root + 6)
                tr.trigger(note: nA, vel: vel * 0.60, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: nA))
                tr.trigger(note: nB, vel: vel * 0.58, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: nB))
            }
        } else if t == 7 {
            tr.trigger(note: note, vel: vel, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: note))
            if effAt <= 0.45 {
                let n3 = diatonicNoteAbove(note, scaleSteps: 2)
                let n5 = diatonicNoteAbove(note, scaleSteps: 4)
                let n7 = diatonicNoteAbove(note, scaleSteps: 6)
                tr.trigger(note: n3, vel: vel * 0.60, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: n3))
                tr.trigger(note: n5, vel: vel * 0.56, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: n5))
                tr.trigger(note: n7, vel: vel * 0.44, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: n7))
            } else {
                let n1 = min(96, note + 1)
                let n6 = min(96, note + 6)
                let n11 = min(96, note + 11)
                tr.trigger(note: n1, vel: vel * 0.56, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: n1))
                tr.trigger(note: n6, vel: vel * 0.56, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: n6))
                tr.trigger(note: n11, vel: vel * 0.44, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: n11))
            }
        } else {
            tr.trigger(note: note, vel: vel, atonality: effAt, pitchSemi: pitchSemiForTrack(t, note: note))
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
        currentGrooveIdx = idx
        activeBeatTitle = nil
        let p = kFactoryPresets[idx]
        for t in 0..<8 {
            patternNotes[t] = Array(repeating: 0, count: 16)
            patternVels[t] = Array(repeating: 0.90, count: 16)
            tracks[t].muted = false
            tracks[t].atonality = 0.0
            tracks[t].drive = 0.0
            tracks[t].pitchSemi = 0
        }
        bpm = p.bpm; currentScale = p.scale; rootMidi = p.rootMidi
        verbMix = p.verbMix; delayMix = p.delayMix
        masterCutoff = p.masterCutoff; masterResonance = 0.24; masterFold = p.masterFold
        atonality = p.atonality; swing = p.swing
        subPitchSemi = 0; beatPitchSemi = 0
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
        activeBeatTitle = "RND // CUSTOM"
        for t in 0..<8 { patternNotes[t] = Array(repeating: 0, count: 16) }
        let bpmChoices: [Float] = [92, 108, 120, 124, 128, 134, 140, 150, 168]
        bpm = bpmChoices.randomElement() ?? 124
        currentScale = MusicalScale.allCases.randomElement() ?? .minor
        rootMidi = [45, 48, 50, 51, 53, 55].randomElement() ?? 48
        atonality = Float.random(in: 0...1) < 0.20 ? Float.random(in: 0.14...0.48) : 0.0
        subPitchSemi = 0; beatPitchSemi = 0
        for t in 0..<8 { tracks[t].atonality = 0.0; tracks[t].drive = 0.0; tracks[t].pitchSemi = 0 }
        let kit = Int.random(in: 0..<kDrumKitNames.count)
        for t in 0..<4 { tracks[t].soundVariant = kit }
        for t in 4..<8 { tracks[t].soundVariant = Int.random(in: 0..<20) }
        swing = Float.random(in: 0...1) < 0.45 ? Float.random(in: 0.14...0.60) : 0.08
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

    func exportBeatData() -> PocketBeatData {
        PocketBeatData(
            bpm: Double(bpm),
            swing: Double(swing),
            rootMidi: rootMidi,
            scale: currentScale.rawValue,
            verbMix: Double(verbMix),
            delayMix: Double(delayMix),
            masterCutoff: Double(masterCutoff),
            masterResonance: Double(masterResonance),
            masterSubSlam: Double(masterSubSlam),
            masterFold: Double(masterFold),
            atonality: Double(atonality),
            subPitchSemi: subPitchSemi,
            beatPitchSemi: beatPitchSemi,
            variants: tracks.map { $0.soundVariant },
            volumes: tracks.map { Double($0.volume) },
            pans: tracks.map { Double($0.pan) },
            cutoffs: tracks.map { Double($0.cutoff) },
            resonances: tracks.map { Double($0.resonance) },
            tones: tracks.map { Double($0.toneOrFold) },
            atonalities: tracks.map { Double($0.atonality) },
            decays: tracks.map { Double($0.decay) },
            reverbSends: tracks.map { Double($0.reverbSend) },
            delaySends: tracks.map { Double($0.delaySend) },
            delayDivs: tracks.map { $0.delayTimeDiv },
            delayFbs: tracks.map { Double($0.delayFb) },
            drives: tracks.map { Double($0.drive) },
            pitches: tracks.map { $0.pitchSemi },
            mutes: tracks.map { $0.muted },
            notes: patternNotes.map { Array($0) }
        )
    }

    func importBeatData(_ data: PocketBeatData, title: String? = nil) {
        bpm = Float(min(185.0, max(60.0, data.bpm)))
        swing = Float(min(1.0, max(0.0, data.swing)))
        rootMidi = min(64, max(36, data.rootMidi))
        let scCount = MusicalScale.allCases.count
        let scIdx = min(scCount - 1, max(0, data.scale))
        currentScale = MusicalScale.allCases[scIdx]
        verbMix = Float(min(1.0, max(0.0, data.verbMix)))
        delayMix = Float(min(1.0, max(0.0, data.delayMix)))
        masterCutoff = Float(min(1.0, max(0.0, data.masterCutoff)))
        masterResonance = Float(min(1.0, max(0.0, data.masterResonance ?? 0.24)))
        masterSubSlam = Float(min(1.0, max(0.0, data.masterSubSlam ?? 0.35)))
        masterFold = Float(min(1.0, max(0.0, data.masterFold)))
        atonality = Float(min(1.0, max(0.0, data.atonality)))
        subPitchSemi = min(12, max(-12, data.subPitchSemi ?? 0))
        beatPitchSemi = min(12, max(-12, data.beatPitchSemi ?? 0))

        for t in 0..<8 {
            let tr = tracks[t]
            if t < data.variants.count { tr.soundVariant = min(19, max(0, data.variants[t])) }
            if t < data.volumes.count { tr.volume = Float(min(1.0, max(0.0, data.volumes[t]))) }
            if let panArr = data.pans, t < panArr.count { tr.pan = Float(min(1.0, max(-1.0, panArr[t]))) }
            if t < data.cutoffs.count { tr.cutoff = Float(min(1.0, max(0.0, data.cutoffs[t]))) }
            if let res = data.resonances, t < res.count { tr.resonance = Float(min(1.0, max(0.0, res[t]))) }
            if t < data.tones.count { tr.toneOrFold = Float(min(1.0, max(0.0, data.tones[t]))) }
            if let atArr = data.atonalities, t < atArr.count { tr.atonality = Float(min(1.0, max(0.0, atArr[t]))) }
            else { tr.atonality = 0.0 }
            if t < data.decays.count { tr.decay = Float(min(1.0, max(0.0, data.decays[t]))) }
            if let vrbs = data.reverbSends, t < vrbs.count { tr.reverbSend = Float(min(1.0, max(0.0, vrbs[t]))) }
            if let dlys = data.delaySends, t < dlys.count { tr.delaySend = Float(min(1.0, max(0.0, dlys[t]))) }
            if let divs = data.delayDivs, t < divs.count { tr.delayTimeDiv = min(3, max(0, divs[t])) }
            if let fbs = data.delayFbs, t < fbs.count { tr.delayFb = Float(min(1.0, max(0.0, fbs[t]))) }
            if let drvs = data.drives, t < drvs.count { tr.drive = Float(min(1.0, max(0.0, drvs[t]))) }
            if let pits = data.pitches, t < pits.count { tr.pitchSemi = min(12, max(-12, pits[t])) }
            if t < data.mutes.count { tr.muted = data.mutes[t] }

            patternNotes[t] = Array(repeating: 0, count: 16)
            if t < data.notes.count {
                let row = data.notes[t]
                for s in 0..<min(16, row.count) {
                    patternNotes[t][s] = min(96, max(0, row[s]))
                    patternVels[t][s] = (t == 2 && s % 2 == 0) ? 0.45 : 0.90
                }
            }
        }
        activeBeatTitle = title
        objectWillChange.send()
    }
}

struct PocketBeatData: Codable {
    var bpm: Double
    var swing: Double
    var rootMidi: Int
    var scale: Int
    var verbMix: Double
    var delayMix: Double
    var masterCutoff: Double
    var masterResonance: Double?
    var masterSubSlam: Double?
    var masterFold: Double
    var atonality: Double
    var subPitchSemi: Int?
    var beatPitchSemi: Int?
    var variants: [Int]
    var volumes: [Double]
    var pans: [Double]?
    var cutoffs: [Double]
    var resonances: [Double]?
    var tones: [Double]
    var atonalities: [Double]?
    var decays: [Double]
    var reverbSends: [Double]?
    var delaySends: [Double]?
    var delayDivs: [Int]?
    var delayFbs: [Double]?
    var drives: [Double]?
    var pitches: [Int]?
    var mutes: [Bool]
    var notes: [[Int]]

    init(
        bpm: Double = 124,
        swing: Double = 0.08,
        rootMidi: Int = 48,
        scale: Int = 0,
        verbMix: Double = 0.30,
        delayMix: Double = 0.25,
        masterCutoff: Double = 0.92,
        masterResonance: Double? = 0.24,
        masterSubSlam: Double? = 0.35,
        masterFold: Double = 0.08,
        atonality: Double = 0.0,
        subPitchSemi: Int? = 0,
        beatPitchSemi: Int? = 0,
        variants: [Int] = Array(repeating: 0, count: 8),
        volumes: [Double] = Array(repeating: 0.75, count: 8),
        pans: [Double]? = nil,
        cutoffs: [Double] = Array(repeating: 0.75, count: 8),
        resonances: [Double]? = Array(repeating: 0.24, count: 8),
        tones: [Double] = Array(repeating: 0.35, count: 8),
        atonalities: [Double]? = Array(repeating: 0.0, count: 8),
        decays: [Double] = Array(repeating: 0.50, count: 8),
        reverbSends: [Double]? = nil,
        delaySends: [Double]? = nil,
        delayDivs: [Int]? = nil,
        delayFbs: [Double]? = nil,
        drives: [Double]? = nil,
        pitches: [Int]? = nil,
        mutes: [Bool] = Array(repeating: false, count: 8),
        notes: [[Int]] = Array(repeating: Array(repeating: 0, count: 16), count: 8)
    ) {
        self.bpm = bpm
        self.swing = swing
        self.rootMidi = rootMidi
        self.scale = scale
        self.verbMix = verbMix
        self.delayMix = delayMix
        self.masterCutoff = masterCutoff
        self.masterResonance = masterResonance
        self.masterSubSlam = masterSubSlam
        self.masterFold = masterFold
        self.atonality = atonality
        self.subPitchSemi = subPitchSemi
        self.beatPitchSemi = beatPitchSemi
        self.variants = variants
        self.volumes = volumes
        self.pans = pans
        self.cutoffs = cutoffs
        self.resonances = resonances
        self.tones = tones
        self.atonalities = atonalities
        self.decays = decays
        self.reverbSends = reverbSends
        self.delaySends = delaySends
        self.delayDivs = delayDivs
        self.delayFbs = delayFbs
        self.drives = drives
        self.pitches = pitches
        self.mutes = mutes
        self.notes = notes
    }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        bpm = try c.decodeIfPresent(Double.self, forKey: .bpm) ?? 124
        swing = try c.decodeIfPresent(Double.self, forKey: .swing) ?? 0.08
        rootMidi = try c.decodeIfPresent(Int.self, forKey: .rootMidi) ?? 48
        scale = try c.decodeIfPresent(Int.self, forKey: .scale) ?? 0
        verbMix = try c.decodeIfPresent(Double.self, forKey: .verbMix) ?? 0.30
        delayMix = try c.decodeIfPresent(Double.self, forKey: .delayMix) ?? 0.25
        masterCutoff = try c.decodeIfPresent(Double.self, forKey: .masterCutoff) ?? 0.92
        masterResonance = try c.decodeIfPresent(Double.self, forKey: .masterResonance) ?? 0.24
        masterSubSlam = try c.decodeIfPresent(Double.self, forKey: .masterSubSlam) ?? 0.35
        masterFold = try c.decodeIfPresent(Double.self, forKey: .masterFold) ?? 0.08
        atonality = try c.decodeIfPresent(Double.self, forKey: .atonality) ?? 0.0
        subPitchSemi = try c.decodeIfPresent(Int.self, forKey: .subPitchSemi) ?? 0
        beatPitchSemi = try c.decodeIfPresent(Int.self, forKey: .beatPitchSemi) ?? 0
        variants = try c.decodeIfPresent([Int].self, forKey: .variants) ?? Array(repeating: 0, count: 8)
        volumes = try c.decodeIfPresent([Double].self, forKey: .volumes) ?? Array(repeating: 0.75, count: 8)
        pans = try c.decodeIfPresent([Double].self, forKey: .pans)
        cutoffs = try c.decodeIfPresent([Double].self, forKey: .cutoffs) ?? Array(repeating: 0.75, count: 8)
        resonances = try c.decodeIfPresent([Double].self, forKey: .resonances)
        tones = try c.decodeIfPresent([Double].self, forKey: .tones) ?? Array(repeating: 0.35, count: 8)
        atonalities = try c.decodeIfPresent([Double].self, forKey: .atonalities)
        decays = try c.decodeIfPresent([Double].self, forKey: .decays) ?? Array(repeating: 0.50, count: 8)
        reverbSends = try c.decodeIfPresent([Double].self, forKey: .reverbSends)
        delaySends = try c.decodeIfPresent([Double].self, forKey: .delaySends)
        delayDivs = try c.decodeIfPresent([Int].self, forKey: .delayDivs)
        delayFbs = try c.decodeIfPresent([Double].self, forKey: .delayFbs)
        drives = try c.decodeIfPresent([Double].self, forKey: .drives)
        pitches = try c.decodeIfPresent([Int].self, forKey: .pitches)
        mutes = try c.decodeIfPresent([Bool].self, forKey: .mutes) ?? Array(repeating: false, count: 8)
        notes = try c.decodeIfPresent([[Int]].self, forKey: .notes) ?? Array(repeating: Array(repeating: 0, count: 16), count: 8)
    }
}
