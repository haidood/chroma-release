import Foundation

let kChromaSampleRate: Float = 48000.0
let kChromaTwoPi: Float = 2.0 * Float.pi

private let kSinSize = 2048
private let kSinMask = kSinSize - 1
private let kInvTwoPi: Float = 1.0 / (2.0 * Float.pi)

private let kSinTable: [Float] = {
    (0...kSinSize).map { i in
        sinf(Float(i) / Float(kSinSize) * 2.0 * Float.pi)
    }
}()

@inline(__always)
func fastSinPhase(_ phaseRad: Float) -> Float {
    var norm = phaseRad * kInvTwoPi
    norm -= floorf(norm)
    let fIdx = norm * Float(kSinSize)
    let i0 = Int(fIdx) & kSinMask
    let frac = fIdx - Float(i0)
    let s0 = kSinTable[i0]
    let s1 = kSinTable[i0 + 1]
    return s0 + (s1 - s0) * frac
}

@inline(__always)
func fastTanh(_ x: Float) -> Float {
    let xc = min(3.0, max(-3.0, x))
    let x2 = xc * xc
    return xc * (27.0 + x2) / (27.0 + 9.0 * x2)
}

@inline(__always)
func polyBlep(_ t: Float, _ dt: Float) -> Float {
    if t < dt {
        let n = t / max(1e-6, dt)
        return n + n - n * n - 1.0
    } else if t > 1.0 - dt {
        let n = (t - 1.0) / max(1e-6, dt)
        return n * n + n + n + 1.0
    }
    return 0.0
}

@inline(__always)
func blepSaw(_ phaseRad: Float, _ incRad: Float) -> Float {
    var t = phaseRad * kInvTwoPi
    t -= floorf(t)
    let dt = abs(incRad) * kInvTwoPi
    return (2.0 * t - 1.0) - polyBlep(t, dt)
}

@inline(__always)
func blepPulse(_ phaseRad: Float, _ incRad: Float, _ width: Float = 0.5) -> Float {
    var t = phaseRad * kInvTwoPi
    t -= floorf(t)
    let dt = abs(incRad) * kInvTwoPi
    var v: Float = t < width ? 1.0 : -1.0
    v += polyBlep(t, dt)
    var t2 = t - width
    if t2 < 0.0 { t2 += 1.0 }
    v -= polyBlep(t2, dt)
    return v
}

@inline(__always)
func midiToHz(_ note: Int) -> Float {
    return 440.0 * powf(2.0, Float(note - 69) / 12.0)
}

@inline(__always)
func wavefold2Stage(_ x: Float, foldAmt: Float) -> Float {
    if foldAmt <= 0.01 { return x }
    let gain: Float = 1.0 + foldAmt * 4.2
    let s1 = fastSinPhase(x * gain * 1.35) * 0.85 + 0.15 * fastTanh(x * gain)
    let s2 = fastSinPhase(s1 * (1.2 + foldAmt * 1.9))
    let out = x * (1.0 - foldAmt * 0.45) + s2 * foldAmt * 0.80
    return min(1.2, max(-1.2, out))
}

final class AnalogFilter {
    private var ic1eq: Float = 0
    private var ic2eq: Float = 0

    func reset() {
        ic1eq = 0
        ic2eq = 0
    }

    func process(_ input: Float, cutoffHz: Float, resonance: Float, sr: Float = kChromaSampleRate) -> Float {
        let fc = min(sr * 0.38, max(32.0, cutoffHz))
        let g = min(2.2, max(0.002, tanf(Float.pi * fc / sr)))
        let r = min(0.92, max(0.0, resonance))
        let k = min(2.0, max(0.18, 2.0 - r * 1.80))
        let a1 = 1.0 / (1.0 + g * (g + k))
        let a2 = g * a1
        let a3 = g * a2

        let v3 = input - ic2eq
        let v1 = a1 * ic1eq + a2 * v3
        let v2 = ic2eq + a2 * ic1eq + a3 * v3
        ic1eq = fastTanh(2.0 * v1 - ic1eq)
        ic2eq = fastTanh(2.0 * v2 - ic2eq)
        return v2
    }
}

final class ChromaVerbLite {
    private let mask = 8191
    private var d0 = [Float](repeating: 0, count: 8192)
    private var d1 = [Float](repeating: 0, count: 8192)
    private var d2 = [Float](repeating: 0, count: 8192)
    private var d3 = [Float](repeating: 0, count: 8192)
    private var wIdx = 0
    private var lp0: Float = 0
    private var lp1: Float = 0
    private var lp2: Float = 0
    private var lp3: Float = 0
    private var hpInL: Float = 0
    private var hpOutL: Float = 0
    private var hpInR: Float = 0
    private var hpOutR: Float = 0
    private var smSize: Float = 0.72
    private var modPhase: Float = 0

    private var ap0 = [Float](repeating: 0, count: 223)
    private var ap1 = [Float](repeating: 0, count: 337)
    private var ap2 = [Float](repeating: 0, count: 499)
    private var ai0 = 0
    private var ai1 = 0
    private var ai2 = 0

    func clear() {
        for i in 0..<8192 { d0[i] = 0; d1[i] = 0; d2[i] = 0; d3[i] = 0 }
        for i in 0..<ap0.count { ap0[i] = 0 }
        for i in 0..<ap1.count { ap1[i] = 0 }
        for i in 0..<ap2.count { ap2[i] = 0 }
        lp0 = 0; lp1 = 0; lp2 = 0; lp3 = 0
        hpInL = 0; hpOutL = 0; hpInR = 0; hpOutR = 0
    }

    @inline(__always)
    private func readFrac(_ buf: [Float], _ delaySamples: Float) -> Float {
        let d = min(8050.0, max(64.0, delaySamples))
        let intD = Int(d)
        let frac = d - Float(intD)
        let idx0 = (wIdx - intD) & mask
        let idx1 = (idx0 - 1) & mask
        let s0 = buf[idx0]
        let s1 = buf[idx1]
        return s0 + (s1 - s0) * frac
    }

    func processStereo(_ inL: Float, _ inR: Float, size: Float, damping: Float) -> (Float, Float) {
        smSize += 0.002 * (min(1.0, max(0.0, size)) - smSize)
        let scale = 0.42 + smSize * 0.56
        let fb = 0.50 + smSize * 0.34
        let damp = 0.22 + (1.0 - min(1.0, max(0.0, damping))) * 0.62

        let hL = inL - hpInL + 0.984 * hpOutL; hpInL = inL; hpOutL = hL
        let hR = inR - hpInR + 0.984 * hpOutR; hpInR = inR; hpOutR = hR

        var diffMono = (hL + hR) * 0.5
        let g: Float = 0.62
        let b0 = ap0[ai0]; let y0 = -g * diffMono + b0; ap0[ai0] = diffMono + g * y0; ai0 = (ai0 + 1) % ap0.count
        let b1 = ap1[ai1]; let y1 = -g * y0 + b1; ap1[ai1] = y0 + g * y1; ai1 = (ai1 + 1) % ap1.count
        let b2 = ap2[ai2]; diffMono = -g * y1 + b2; ap2[ai2] = y1 + g * diffMono; ai2 = (ai2 + 1) % ap2.count

        modPhase += 0.00018
        if modPhase > kChromaTwoPi { modPhase -= kChromaTwoPi }
        let mod = fastSinPhase(modPhase) * 3.2

        let r0 = readFrac(d0, 2411.0 * scale + mod)
        let r1 = readFrac(d1, 3323.0 * scale - mod)
        let r2 = readFrac(d2, 4441.0 * scale + mod * 0.5)
        let r3 = readFrac(d3, 5659.0 * scale - mod * 0.5)

        lp0 += damp * (r0 - lp0)
        lp1 += damp * (r1 - lp1)
        lp2 += damp * (r2 - lp2)
        lp3 += damp * (r3 - lp3)

        let a0 = 0.5 * (lp0 + lp1 + lp2 + lp3)
        let a1 = 0.5 * (lp0 - lp1 + lp2 - lp3)
        let a2 = 0.5 * (lp0 + lp1 - lp2 - lp3)
        let a3 = 0.5 * (lp0 - lp1 - lp2 + lp3)

        let sideDiff = (hL - hR) * 0.25
        d0[wIdx] = fastTanh(diffMono * 0.42 + sideDiff + a0 * fb)
        d1[wIdx] = fastTanh(diffMono * 0.42 - sideDiff + a1 * fb)
        d2[wIdx] = fastTanh(diffMono * 0.36 + hL * 0.16 + a2 * fb)
        d3[wIdx] = fastTanh(diffMono * 0.36 + hR * 0.16 + a3 * fb)
        wIdx = (wIdx + 1) & mask

        return ((r0 + r2) * 0.85, (r1 + r3) * 0.85)
    }
}

final class ChromaDelayLite {
    private let mask: Int
    private let maxDelay: Float
    private var bufL: [Float]
    private var bufR: [Float]
    private var writeIdx = 0
    private var lpL: Float = 0
    private var lpR: Float = 0
    private var curDelayL: Float = 16000
    private var curDelayR: Float = 11000

    init(bufSize: Int = 131072) {
        self.mask = bufSize - 1
        self.maxDelay = Float(bufSize - 256)
        self.bufL = [Float](repeating: 0, count: bufSize)
        self.bufR = [Float](repeating: 0, count: bufSize)
    }

    func clear() {
        for i in 0..<bufL.count { bufL[i] = 0; bufR[i] = 0 }
        lpL = 0; lpR = 0
    }

    @inline(__always)
    private func readFrac(_ buf: [Float], _ delaySamples: Float) -> Float {
        let d = min(maxDelay, max(128.0, delaySamples))
        let intD = Int(d)
        let frac = d - Float(intD)
        let i0 = (writeIdx - intD) & mask
        let i1 = (i0 - 1) & mask
        return buf[i0] + (buf[i1] - buf[i0]) * frac
    }

    func processStereo(_ inL: Float, _ inR: Float, bpm: Float, feedback: Float, tone: Float, divMul: Float = 0.75) -> (Float, Float) {
        let beatSec = 60.0 / min(185.0, max(60.0, bpm))
        let mul = min(1.25, max(0.125, divMul))
        let targetL = min(maxDelay - 256.0, max(256.0, beatSec * mul * kChromaSampleRate))
        let targetR = min(maxDelay - 256.0, max(256.0, beatSec * mul * 0.667 * kChromaSampleRate))
        curDelayL += 0.0012 * (targetL - curDelayL)
        curDelayR += 0.0012 * (targetR - curDelayR)

        let rawL = readFrac(bufL, curDelayL)
        let rawR = readFrac(bufR, curDelayR)

        let lpCoeff = 0.14 + min(1.0, max(0.0, tone)) * 0.70
        lpL += lpCoeff * (rawL - lpL)
        lpR += lpCoeff * (rawR - lpR)

        let fb = min(0.72, max(0.0, feedback))
        bufL[writeIdx] = fastTanh(inL + lpR * fb)
        bufR[writeIdx] = fastTanh(inR + lpL * fb)
        writeIdx = (writeIdx + 1) & mask

        return (lpL * 0.80, lpR * 0.80)
    }
}

final class ChromaMasterLite {
    private var dcPrevInL: Float = 0
    private var dcPrevOutL: Float = 0
    private var dcPrevInR: Float = 0
    private var dcPrevOutR: Float = 0
    private var env: Float = 0
    private let filterL = AnalogFilter()
    private let filterR = AnalogFilter()
    private var smCutoff: Float = 0.92
    private var smReso: Float = 0.24
    private var smSubSlam: Float = 0.35
    private var subLp1: Float = 0
    private var subLp2: Float = 0
    private var subDcIn: Float = 0
    private var subDcOut: Float = 0
    var lastSubEnergy: Float = 0

    func processSample(_ inL: Float, _ inR: Float, drive: Float, width: Float, masterCutoff: Float, masterResonance: Float = 0.24, subSlam: Float = 0.35) -> (Float, Float) {
        smCutoff += 0.004 * (min(1.0, max(0.0, masterCutoff)) - smCutoff)
        smReso += 0.004 * (min(1.0, max(0.0, masterResonance)) - smReso)
        smSubSlam += 0.004 * (min(1.0, max(0.0, subSlam)) - smSubSlam)

        let cleanL = inL - dcPrevInL + 0.9990 * dcPrevOutL; dcPrevInL = inL; dcPrevOutL = cleanL
        let cleanR = inR - dcPrevInR + 0.9990 * dcPrevOutR; dcPrevInR = inR; dcPrevOutR = cleanR

        let g = 0.48 + min(1.0, max(0.0, drive)) * 0.42
        let mid = 0.5 * (cleanL + cleanR) * g
        let side = 0.5 * (cleanL - cleanR) * g * (0.5 + min(1.4, max(0.0, width)))
        var l = mid + side
        var r = mid - side

        if smCutoff < 0.97 || smReso > 0.28 {
            let fc = 110.0 + smCutoff * smCutoff * 16500.0
            let res = min(0.88, max(0.10, 0.08 + smReso * 0.78 + (1.0 - smCutoff) * 0.14))
            l = filterL.process(l, cutoffHz: fc, resonance: res)
            r = filterR.process(r, cutoffHz: fc, resonance: res)
        }

        // DarkHeart + Drive Sub-Pass Saturation (<220 Hz mono sub isolator)
        let mono = 0.5 * (l + r)
        subLp1 += 0.030 * (mono - subLp1)
        subLp2 += 0.030 * (subLp1 - subLp2)
        lastSubEnergy = min(1.0, max(abs(subLp2) * 1.8, lastSubEnergy * 0.9993))
        if smSubSlam > 0.01 {
            let sDrv = 1.0 + smSubSlam * 5.2
            let bias = smSubSlam * 0.22
            let sat = fastTanh(subLp2 * sDrv + bias) - fastTanh(bias)
            let rawAdd = (sat * 0.78 - subLp2 * 0.42) * (smSubSlam * 1.15)
            let cleanAdd = rawAdd - subDcIn + 0.9963 * subDcOut
            subDcIn = rawAdd; subDcOut = cleanAdd
            l += cleanAdd
            r += cleanAdd
        }

        let pk = max(abs(l), abs(r))
        env = pk > env ? (env + 0.35 * (pk - env)) : (env * 0.9992)
        if env > 0.88 {
            let comp = 0.88 / env
            l *= comp
            r *= comp
        }

        return (fastTanh(l * 0.95) * 0.94, fastTanh(r * 0.95) * 0.94)
    }
}
