// Chroma Pocket v0.2.0 — Web Audio 8-Track Monolith Engine (Zero-Dependency, iOS Safari + Android Safe)

import {
  CHROMA_TRACK_META,
  MUSICAL_SCALES,
  DRUM_KIT_NAMES,
  SYNTH_PATCH_NAMES,
  FACTORY_PRESETS
} from './presets.js';

function midiToHz(note) {
  return 440 * Math.pow(2, (note - 69) / 12);
}

function noteHashFloat(note, trackIdx, salt) {
  let h = (note * 73856093) ^ (trackIdx * 19349663) ^ (salt * 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return ((h & 0xffff) / 32767.5) - 1.0;
}

export class ChromaWebEngine {
  constructor() {
    this.ctx = null;
    this.masterIn = null;
    this.masterFilter = null;
    this.masterShaper = null;
    this.masterDryGain = null;
    this.masterFoldWet = null;
    this.comp = null;
    this.analyser = null;
    this.scopeData = new Float32Array(256);

    this.verbSendNode = null;
    this.verbWet = null;
    this.delayWet = null;
    this.noiseBuffer = null;

    this.isPlaying = false;
    this.bpm = 124;
    this.swing = 0.08;
    this.rootMidi = 48;
    this.scaleIdx = 0;
    this.activeTrackIdx = 0;
    this.currentGrooveIdx = 0;
    this.currentStep = 0;

    this.verbMix = 0.34;
    this.verbSize = 0.72;
    this.verbDamp = 0.36;
    this.delayMix = 0.25;
    this.delayFb = 0.45;
    this.delayTone = 0.58;
    this.masterDrive = 0.30;
    this.masterSubSlam = 0.35;
    this.masterWidth = 1.05;
    this.masterCutoff = 0.92;
    this.masterResonance = 0.24;
    this.masterFold = 0.08;
    this.atonality = 0.0;
    this.subPitchSemi = 0;
    this.beatPitchSemi = 0;

    this.peakL = 0;
    this.peakR = 0;
    this.subEnergy = 0;
    this._subLP = 0;

    this.tracks = CHROMA_TRACK_META.map((m) => ({
      meta: m,
      volume: [0.86, 0.72, 0.50, 0.62, 0.78, 0.56, 0.54, 0.48][m.index],
      pan: [0, -0.10, 0.18, -0.18, 0, 0, 0.14, 0][m.index],
      cutoff: [0.62, 0.75, 0.88, 0.80, 0.36, 0.58, 0.64, 0.48][m.index],
      resonance: [0.22, 0.24, 0.20, 0.24, 0.26, 0.24, 0.30, 0.22][m.index],
      toneOrFold: [0.42, 0.28, 0.28, 0.28, 0.36, 0.28, 0.58, 0.28][m.index],
      atonality: 0.0,
      decay: [0.48, 0.36, 0.22, 0.34, 0.55, 0.52, 0.42, 0.76][m.index],
      reverbSend: [0.06, 0.30, 0.22, 0.38, 0.08, 0.38, 0.34, 0.58][m.index],
      delaySend: [0.0, 0.14, 0.16, 0.24, 0.06, 0.30, 0.42, 0.36][m.index],
      delayTimeDiv: 2,
      delayFb: 0.42,
      drive: 0.0,
      pitchSemi: 0,
      muted: false,
      soundVariant: 0,
      driveShaper: null,
      gainNode: null,
      panNode: null,
      vSendNode: null,
      dSendNode: null,
      dlyL: null,
      dlyR: null,
      dlyFbL: null,
      dlyFbR: null,
      dlyFilter: null
    }));

    this.patternNotes = Array.from({ length: 8 }, () => new Int32Array(16));
    this.patternVels = Array.from({ length: 8 }, () => Float32Array.from({ length: 16 }, () => 0.9));

    this._timerId = null;
    this._nextStepTime = 0;
    this._schedStep = 0;
    this._salt = 1;

    this.loadFactoryGroove(0);
  }

  ensureAudio() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC({ latencyHint: 'interactive' });
      this._buildGraph();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _buildGraph() {
    const c = this.ctx;
    this.masterIn = c.createGain();
    this.masterFilter = c.createBiquadFilter();
    this.masterFilter.type = 'lowpass';

    this.masterDryGain = c.createGain();
    this.masterFoldWet = c.createGain();
    this.masterShaper = c.createWaveShaper();
    this.masterShaper.oversample = '2x';
    this._updateFoldCurve();

    this.comp = c.createDynamicsCompressor();
    this.comp.threshold.value = -8;
    this.comp.knee.value = 6;
    this.comp.ratio.value = 6;
    this.comp.attack.value = 0.004;
    this.comp.release.value = 0.12;

    this.analyser = c.createAnalyser();
    this.analyser.fftSize = 512;

    // Master chain: masterIn -> dry/fold -> masterFilter -> (+ Sub-Slam parallel <220Hz triode) -> comp -> analyser -> destination
    this.subSplitterLP = c.createBiquadFilter();
    this.subSplitterLP.type = 'lowpass';
    this.subSplitterLP.frequency.value = 220;
    this.subSplitterLP.Q.value = 0.707;

    this.subSlamShaper = c.createWaveShaper();
    this.subSlamShaper.oversample = '2x';
    this._updateSubSlamCurve();

    this.subSlamDC = c.createBiquadFilter();
    this.subSlamDC.type = 'highpass';
    this.subSlamDC.frequency.value = 28;
    this.subSlamDC.Q.value = 0.707;

    this.subSlamGain = c.createGain();

    this.masterIn.connect(this.masterDryGain);
    this.masterIn.connect(this.masterShaper);
    this.masterShaper.connect(this.masterFoldWet);
    this.masterDryGain.connect(this.masterFilter);
    this.masterFoldWet.connect(this.masterFilter);
    this.masterFilter.connect(this.comp);
    this.masterFilter.connect(this.subSplitterLP);
    this.subSplitterLP.connect(this.subSlamShaper);
    this.subSlamShaper.connect(this.subSlamDC);
    this.subSlamDC.connect(this.subSlamGain);
    this.subSlamGain.connect(this.comp);
    this.comp.connect(this.analyser);
    this.analyser.connect(c.destination);

    // Stereo algorithmic Hadamard-like Convolver Reverb
    this.verbSendNode = c.createGain();
    this.verbWet = c.createGain();
    const conv = c.createConvolver();
    conv.buffer = this._createReverbImpulse(c, 2.2, 2.8);
    this.verbSendNode.connect(conv);
    conv.connect(this.verbWet);
    this.verbWet.connect(this.masterFilter);

    // Per-sample Ping-Pong Stereo Delay bus return (each track owns independent delay L/R/Fb)
    this.delayWet = c.createGain();
    this.delayWet.connect(this.masterFilter);

    // Noise buffer
    this.noiseBuffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const ch = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;

    // Per-track busses + dedicated per-sample drive & ping-pong delay
    this.tracks.forEach((tr) => {
      tr.gainNode = c.createGain();
      tr.driveShaper = c.createWaveShaper();
      tr.driveShaper.oversample = '2x';
      tr.panNode = c.createStereoPanner();
      tr.vSendNode = c.createGain();
      tr.dSendNode = c.createGain();
      tr.dlyL = c.createDelay(2.0);
      tr.dlyR = c.createDelay(2.0);
      tr.dlyFbL = c.createGain();
      tr.dlyFbR = c.createGain();
      tr.dlyFilter = c.createBiquadFilter();
      tr.dlyFilter.type = 'lowpass';
      const merger = c.createChannelMerger(2);

      tr.gainNode.connect(tr.driveShaper);
      tr.driveShaper.connect(tr.panNode);
      tr.panNode.connect(this.masterIn);
      tr.panNode.connect(tr.vSendNode);
      tr.panNode.connect(tr.dSendNode);
      tr.vSendNode.connect(this.verbSendNode);

      tr.dSendNode.connect(tr.dlyL);
      tr.dlyL.connect(tr.dlyFbL);
      tr.dlyFbL.connect(tr.dlyFilter);
      tr.dlyFilter.connect(tr.dlyR);
      tr.dlyR.connect(tr.dlyFbR);
      tr.dlyFbR.connect(tr.dlyL);
      tr.dlyL.connect(merger, 0, 0);
      tr.dlyR.connect(merger, 0, 1);
      merger.connect(this.delayWet);
    });

    this.syncAudioParams();
  }

  _updateSubSlamCurve() {
    if (!this.subSlamShaper) return;
    const n = 512;
    const curve = new Float32Array(n);
    const slam = Math.max(0, Math.min(1, this.masterSubSlam));
    const sDrv = 1.0 + slam * 5.2;
    const bias = slam * 0.22;
    const dcBias = Math.tanh(bias);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      curve[i] = (Math.tanh(x * sDrv + bias) - dcBias) * 0.78 - x * 0.42;
    }
    this.subSlamShaper.curve = curve;
  }

  _updateTrackDriveCurve(tr) {
    if (!tr.driveShaper) return;
    const drv = Math.max(0, Math.min(1, tr.drive || 0));
    const n = 256;
    const curve = new Float32Array(n);
    if (drv < 0.01) {
      for (let i = 0; i < n; i++) curve[i] = (i / (n - 1)) * 2 - 1;
    } else {
      const k = 1 + drv * 4.5;
      const norm = 1 / (1 + drv * 0.52);
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * 2 - 1;
        curve[i] = Math.tanh(x * k) * norm;
      }
    }
    tr.driveShaper.curve = curve;
  }

  _updateFoldCurve() {
    if (!this.masterShaper) return;
    const n = 512;
    const curve = new Float32Array(n);
    const drive = 1 + this.masterFold * 5.0;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      curve[i] = Math.sin(x * drive * 1.4) * 0.72 + Math.tanh(x * 1.5) * 0.28;
    }
    this.masterShaper.curve = curve;
  }

  _createReverbImpulse(c, seconds, decayRate) {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decayRate);
        const nz = (Math.random() * 2 - 1) * env;
        lp += 0.32 * (nz - lp);
        data[i] = lp * (i < 96 ? i / 96 : 1);
      }
    }
    return buf;
  }

  syncAudioParams() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const fc = 110 + this.masterCutoff * this.masterCutoff * 16500;
    this.masterFilter.frequency.setTargetAtTime(Math.min(18000, fc), t, 0.02);
    this.masterFilter.Q.setTargetAtTime(0.6 + this.masterResonance * 11.0 + (1 - this.masterCutoff) * 1.4, t, 0.02);

    const fw = Math.min(0.75, this.masterFold * 0.7);
    this.masterDryGain.gain.setTargetAtTime(1 - fw * 0.55, t, 0.02);
    this.masterFoldWet.gain.setTargetAtTime(fw, t, 0.02);
    this._updateFoldCurve();

    if (this.subSlamGain) {
      const slam = Math.max(0, Math.min(1, this.masterSubSlam));
      this.subSlamGain.gain.setTargetAtTime(slam * 1.15, t, 0.02);
      this._updateSubSlamCurve();
    }

    const vMix = Math.max(0, Math.min(1, this.verbMix));
    this.verbWet.gain.setTargetAtTime(vMix * 0.72, t, 0.02);

    const beatSec = 60 / Math.max(60, Math.min(185, this.bpm));
    this.delayWet.gain.setTargetAtTime(this.delayMix * 0.85, t, 0.02);
    const divMuls = [0.25, 0.50, 0.75, 1.0];

    this.tracks.forEach((tr) => {
      tr.gainNode.gain.setTargetAtTime(tr.muted ? 0 : tr.volume * 0.72, t, 0.015);
      tr.panNode.pan.setTargetAtTime(tr.pan, t, 0.015);
      tr.vSendNode.gain.setTargetAtTime(tr.reverbSend * 0.65, t, 0.02);
      tr.dSendNode.gain.setTargetAtTime(tr.delaySend * 0.65, t, 0.02);
      this._updateTrackDriveCurve(tr);

      const dMul = divMuls[Math.max(0, Math.min(3, tr.delayTimeDiv | 0))] || 0.75;
      tr.dlyL.delayTime.setTargetAtTime(beatSec * dMul, t, 0.04);
      tr.dlyR.delayTime.setTargetAtTime(beatSec * dMul * 0.667, t, 0.04);
      const tfb = Math.min(0.74, Math.max(0, tr.delayFb) * 0.74);
      tr.dlyFbL.gain.setTargetAtTime(tfb, t, 0.02);
      tr.dlyFbR.gain.setTargetAtTime(tfb, t, 0.02);
      tr.dlyFilter.frequency.setTargetAtTime(450 + this.delayTone * 5500, t, 0.02);
    });
  }

  sampleScope() {
    if (!this.analyser || !this.ctx) {
      this.peakL *= 0.9;
      this.peakR *= 0.9;
      return;
    }
    this.analyser.getFloatTimeDomainData(this.scopeData);
    let maxV = 0;
    let maxSub = 0;
    let lp = this._subLP || 0;
    for (let i = 0; i < this.scopeData.length; i++) {
      const x = this.scopeData[i];
      const a = Math.abs(x);
      if (a > maxV) maxV = a;
      lp += 0.032 * (x - lp);
      const sa = Math.abs(lp);
      if (sa > maxSub) maxSub = sa;
    }
    this._subLP = lp;
    this.peakL = this.peakL * 0.65 + maxV * 0.35;
    this.peakR = this.peakL;
    this.subEnergy = Math.min(1, this.subEnergy * 0.60 + maxSub * 1.65 * 0.40);
  }

  setPlaying(play) {
    this.ensureAudio();
    this.isPlaying = play;
    if (play) {
      this._schedStep = 0;
      this.currentStep = 0;
      this._nextStepTime = this.ctx.currentTime + 0.03;
      if (!this._timerId) {
        this._timerId = setInterval(() => this._schedulerTick(), 25);
      }
    } else {
      if (this._timerId) {
        clearInterval(this._timerId);
        this._timerId = null;
      }
    }
  }

  _schedulerTick() {
    if (!this.isPlaying || !this.ctx) return;
    const lookahead = 0.10;
    while (this._nextStepTime < this.ctx.currentTime + lookahead) {
      this.currentStep = this._schedStep;
      this._fireStepAt(this._schedStep, this._nextStepTime);
      const baseStep = (60 / Math.max(60, Math.min(185, this.bpm))) * 0.25;
      const swingMul = (this._schedStep & 1) === 0 ? (1 + this.swing * 0.44) : (1 - this.swing * 0.44);
      this._nextStepTime += baseStep * swingMul;
      this._schedStep = (this._schedStep + 1) & 15;
    }
  }

  scaleNoteForPad(padIdx) {
    const iv = MUSICAL_SCALES[this.scaleIdx].intervals;
    const deg = padIdx % iv.length;
    const oct = Math.floor(padIdx / iv.length);
    return Math.max(24, Math.min(96, this.rootMidi + oct * 12 + iv[deg]));
  }

  triggerLivePad(trackIdx, padIdx, velocity = 0.92) {
    this.ensureAudio();
    const t = Math.max(0, Math.min(7, trackIdx));
    const note = CHROMA_TRACK_META[t].isDrum ? (36 + padIdx) : this.scaleNoteForPad(padIdx);
    this._triggerTrackChordAware(t, note, velocity, this.ctx.currentTime + 0.005);
  }

  _fireStepAt(step, when) {
    for (let t = 0; t < 8; t++) {
      const n = this.patternNotes[t][step];
      if (n > 0) {
        this._triggerTrackChordAware(t, n, this.patternVels[t][step], when);
      }
    }
  }

  _diatonicNoteAbove(note, scaleSteps) {
    const iv = MUSICAL_SCALES[this.scaleIdx].intervals;
    const rel = (((note - this.rootMidi) % 12) + 12) % 12;
    let bestDeg = 0;
    let bestDist = 99;
    for (let i = 0; i < iv.length; i++) {
      const d = Math.abs(iv[i] - rel);
      if (d < bestDist) { bestDist = d; bestDeg = i; }
    }
    const targetDeg = bestDeg + scaleSteps;
    const octShift = Math.floor(targetDeg / iv.length) * 12;
    const wrapped = targetDeg % iv.length;
    return Math.min(96, note + (iv[wrapped] - iv[bestDeg]) + octShift);
  }

  _pitchSplitMul(note, trackIdx, isDrum) {
    const isSubBand = trackIdx === 0 || trackIdx === 4 || (!isDrum && note < 59);
    const trPitch = this.tracks[trackIdx]?.pitchSemi || 0;
    const semis = (isSubBand ? this.subPitchSemi : this.beatPitchSemi) + trPitch;
    return semis === 0 ? 1.0 : Math.pow(2, semis / 12);
  }

  _triggerTrackChordAware(t, note, vel, when) {
    const tr = this.tracks[t];
    if (tr.muted) return;
    const at = Math.max(this.atonality, tr.atonality);
    if (t === 5) {
      // Open studio chord voicing: lift muddy sub notes < 52 up +12 st and taper inner/top voices
      const root = note < 52 ? Math.min(84, note + 12) : note;
      this._triggerVoice(tr, root, vel * 0.72, when);
      if (at <= 0.45) {
        this._triggerVoice(tr, this._diatonicNoteAbove(root, 2), vel * 0.62, when);
        this._triggerVoice(tr, this._diatonicNoteAbove(root, 4), vel * 0.58, when);
        const p = tr.soundVariant;
        if (p === 1 || p === 5 || p === 6 || p === 10 || p === 13) {
          this._triggerVoice(tr, this._diatonicNoteAbove(root, 6), vel * 0.42, when);
        }
      } else if (at <= 0.78) {
        this._triggerVoice(tr, Math.min(96, root + 3), vel * 0.60, when);
        this._triggerVoice(tr, Math.min(96, root + 6), vel * 0.58, when);
      } else {
        this._triggerVoice(tr, Math.min(96, root + 2), vel * 0.58, when);
        this._triggerVoice(tr, Math.min(96, root + 6), vel * 0.58, when);
        this._triggerVoice(tr, Math.min(96, root + 11), vel * 0.45, when);
      }
    } else if (t === 7) {
      this._triggerVoice(tr, note, vel, when);
      if (at <= 0.45) {
        this._triggerVoice(tr, this._diatonicNoteAbove(note, 2), vel * 0.60, when);
        this._triggerVoice(tr, this._diatonicNoteAbove(note, 4), vel * 0.56, when);
        this._triggerVoice(tr, this._diatonicNoteAbove(note, 6), vel * 0.44, when);
      } else {
        this._triggerVoice(tr, Math.min(96, note + 1), vel * 0.56, when);
        this._triggerVoice(tr, Math.min(96, note + 6), vel * 0.56, when);
        this._triggerVoice(tr, Math.min(96, note + 11), vel * 0.44, when);
      }
    } else {
      this._triggerVoice(tr, note, vel, when);
    }
  }

  _atonalFreqMul(note, trackIdx, isKick, trackAtonality = 0) {
    const at = Math.max(0, Math.min(1, Math.max(this.atonality, trackAtonality)));
    if (at <= 0.005) return 1.0;
    const hash = noteHashFloat(note, trackIdx, this._salt++);
    const bend = at * at;
    if (isKick) {
      return 1 + hash * bend * 0.025;
    }
    let semis = hash * (bend * 1.45);
    if (at > 0.72) {
      const u = (at - 0.72) / 0.28;
      const serial = (((note * 7 + trackIdx * 5) % 9) - 4) * 0.35 * u;
      semis += serial + hash * 1.15 * u;
    }
    if (trackIdx === 4) semis *= 0.25;
    return Math.pow(2, semis / 12);
  }

  _triggerVoice(tr, note, vel, when) {
    const c = this.ctx;
    const tIdx = tr.meta.index;
    const kit = tr.soundVariant;
    const decScale = 0.45 + tr.decay * 1.15;
    const at = Math.max(this.atonality, tr.atonality);
    const atCurve = at * at;
    const hash = noteHashFloat(note, tIdx, this._salt);
    const splitMul = this._pitchSplitMul(note, tIdx, tr.meta.isDrum);

    if (tr.meta.isDrum) {
      if (tIdx === 0) { // KICK (kits 0..19)
        const baseHz = [44, 52, 64, 48, 56, 42, 49, 60, 50, 54, 45, 46, 58, 53, 55, 44, 51, 62, 50, 57][kit] || 48;
        const startHz = baseHz * Math.pow(2, (note - 36) / 24) * splitMul * this._atonalFreqMul(note, 0, true, tr.atonality);
        const tail = ([0.26, 0.18, 0.12, 0.19, 0.16, 0.30, 0.26, 0.14, 0.18, 0.15, 0.24, 0.28, 0.20, 0.14, 0.15, 0.25, 0.30, 0.12, 0.18, 0.19][kit] || 0.22) * decScale;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = (kit === 3 || kit === 9 || kit === 16) ? 'sawtooth' : (kit === 18 ? 'triangle' : 'sine');
        osc.frequency.setValueAtTime(startHz + 185 + tr.toneOrFold * 80, when);
        osc.frequency.exponentialRampToValueAtTime(Math.max(24, startHz), when + 0.065);
        g.gain.setValueAtTime(0.001, when);
        g.gain.linearRampToValueAtTime(vel * (kit === 16 ? 1.1 : 0.95), when + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, when + tail);
        osc.connect(g);
        g.connect(tr.gainNode);
        osc.start(when);
        osc.stop(when + tail + 0.03);
      } else if (tIdx === 1) { // SNARE
        const tail = 0.16 * decScale;
        const baseF = (185 + (kit % 5) * 18) * splitMul * (1 + hash * atCurve * 0.18);
        const osc = c.createOscillator();
        const og = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(baseF * 1.45, when);
        osc.frequency.exponentialRampToValueAtTime(Math.max(55, baseF), when + 0.05);
        og.gain.setValueAtTime(vel * 0.45, when);
        og.gain.exponentialRampToValueAtTime(0.001, when + tail * 0.7);
        osc.connect(og); og.connect(tr.gainNode);
        osc.start(when); osc.stop(when + tail);

        const nz = c.createBufferSource();
        nz.buffer = this.noiseBuffer;
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(Math.max(250, Math.min(14000, (1100 + tr.cutoff * 1800) * splitMul)), when);
        hp.Q.setValueAtTime(0.7 + tr.resonance * 4.5, when);
        const ng = c.createGain();
        ng.gain.setValueAtTime(vel * (0.45 + tr.toneOrFold * 0.35), when);
        ng.gain.exponentialRampToValueAtTime(0.001, when + tail);
        nz.connect(hp); hp.connect(ng); ng.connect(tr.gainNode);
        nz.start(when); nz.stop(when + tail + 0.02);
      } else if (tIdx === 2) { // HIHAT
        const tail = (0.045 + tr.decay * 0.07) * (kit === 1 || kit === 8 || kit === 14 ? 1.3 : 1.0);
        const nz = c.createBufferSource();
        nz.buffer = this.noiseBuffer;
        const bp = c.createBiquadFilter();
        bp.type = 'highpass';
        bp.frequency.setValueAtTime(Math.max(1200, Math.min(16000, (4200 + tr.cutoff * 4000) * splitMul * (1 + hash * atCurve * 0.18))), when);
        bp.Q.setValueAtTime(0.7 + tr.resonance * 4.0, when);
        const ng = c.createGain();
        ng.gain.setValueAtTime(vel * 0.36, when);
        ng.gain.exponentialRampToValueAtTime(0.001, when + tail);
        nz.connect(bp); bp.connect(ng); ng.connect(tr.gainNode);
        nz.start(when); nz.stop(when + tail + 0.02);
      } else if (kit === 15) { // MEMPHIS COWBELL
        const tail = 0.18 * decScale;
        const o1 = c.createOscillator();
        const o2 = c.createOscillator();
        const g = c.createGain();
        o1.type = 'square'; o2.type = 'square';
        o1.frequency.setValueAtTime(540 * splitMul * (1 + atCurve * 0.14), when);
        o2.frequency.setValueAtTime(805 * splitMul * (1 + atCurve * 0.18), when);
        g.gain.setValueAtTime(vel * 0.28, when);
        g.gain.exponentialRampToValueAtTime(0.001, when + tail);
        o1.connect(g); o2.connect(g); g.connect(tr.gainNode);
        o1.start(when); o2.start(when); o1.stop(when + tail + 0.02); o2.stop(when + tail + 0.02);
      } else { // CLAP / PERC / BOSSA CLAVE / TRIBAL CONGA
        const tail = 0.14 * decScale;
        if (kit === 17 || kit === 19) {
          const po = c.createOscillator();
          const pg = c.createGain();
          po.type = kit === 17 ? 'triangle' : 'sine';
          po.frequency.setValueAtTime((kit === 17 ? 920 : 320) * splitMul, when);
          po.frequency.exponentialRampToValueAtTime((kit === 17 ? 880 : 190) * splitMul, when + 0.06);
          pg.gain.setValueAtTime(vel * 0.55, when);
          pg.gain.exponentialRampToValueAtTime(0.001, when + tail);
          po.connect(pg); pg.connect(tr.gainNode);
          po.start(when); po.stop(when + tail + 0.02);
        }
        const nz = c.createBufferSource();
        nz.buffer = this.noiseBuffer;
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(Math.max(400, Math.min(9000, (1250 + kit * 75) * splitMul * (1 + hash * atCurve * 0.18))), when);
        bp.Q.setValueAtTime(1.4 + tr.resonance * 4.5, when);
        const ng = c.createGain();
        ng.gain.setValueAtTime(0.001, when);
        ng.gain.linearRampToValueAtTime(vel * 0.55, when + 0.004);
        ng.gain.linearRampToValueAtTime(vel * 0.25, when + 0.015);
        ng.gain.linearRampToValueAtTime(vel * 0.50, when + 0.026);
        ng.gain.exponentialRampToValueAtTime(0.001, when + tail);
        nz.connect(bp); bp.connect(ng); ng.connect(tr.gainNode);
        nz.start(when); nz.stop(when + tail + 0.02);
      }
      return;
    }

    // TRACK 6 (tIdx === 5): Dedicated 20-Patch Lush Poly Synth Engine (160Hz HPF + warm gain-compensated filter)
    if (tIdx === 5) {
      const freq = Math.max(28, Math.min(7000, midiToHz(note) * splitMul * this._atonalFreqMul(note, 5, false, tr.atonality)));
      const flt = c.createBiquadFilter();
      const hpf = c.createBiquadFilter();
      hpf.type = 'highpass';
      hpf.frequency.setValueAtTime(160, when);
      hpf.Q.setValueAtTime(0.7, when);
      const g = c.createGain();
      const voicePan = c.createStereoPanner();
      let atk = 0.010;
      let dur = 0.28 + tr.decay * 0.85;
      const tone = tr.toneOrFold;
      const cut = tr.cutoff;
      const resQ = 0.7 + tr.resonance * 10.5;
      const oscs = [];
      const addOsc = (type, f, gainVal, detuneCents = 0, panVal = 0) => {
        const o = c.createOscillator();
        const og = c.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f, when);
        if (detuneCents) o.detune.setValueAtTime(detuneCents, when);
        og.gain.value = gainVal;
        if (panVal !== 0) {
          const p = c.createStereoPanner();
          p.pan.value = panVal;
          o.connect(og); og.connect(p); p.connect(flt);
        } else {
          o.connect(og); og.connect(flt);
        }
        oscs.push(o);
        return { o, og };
      };

      flt.type = 'lowpass';
      const fcPeak = 260 + cut * cut * 7200;
      flt.frequency.setValueAtTime(fcPeak, when);
      flt.Q.setValueAtTime(resQ, when);

      if (kit === 0) { // SUPERSAW STAB
        dur = 0.22 + tr.decay * 0.62;
        addOsc('sawtooth', freq, 0.34, -14 - tone * 14, -0.35);
        addOsc('sawtooth', freq, 0.34, 14 + tone * 14, 0.35);
        addOsc('sawtooth', freq * (1 + at * 0.414), 0.30, 3, 0);
        flt.frequency.setValueAtTime(240 + cut * cut * 8200, when);
        flt.frequency.exponentialRampToValueAtTime(Math.max(120, 200 + cut * 1600), when + dur * 0.75);
      } else if (kit === 1) { // WARM TINE EP
        dur = 0.32 + tr.decay * 1.05;
        const { og: tineG } = addOsc('sine', freq * (7 + at * 2), 0.22, 0, 0);
        tineG.gain.exponentialRampToValueAtTime(0.001, when + 0.055);
        addOsc('sine', freq, 0.65, 0, -0.15);
        addOsc('triangle', freq * 2, 0.14, 4, 0.15);
        const lfo = c.createOscillator();
        const lfoG = c.createGain();
        lfo.frequency.value = 5.2; lfoG.gain.value = 0.35;
        lfo.connect(lfoG); lfoG.connect(voicePan.pan);
        oscs.push(lfo);
        flt.frequency.setValueAtTime(380 + cut * cut * 3800, when);
      } else if (kit === 2) { // ANALOG BRASS
        atk = 0.065; dur = 0.30 + tr.decay * 0.90;
        const { o: b1 } = addOsc('sawtooth', freq * 0.975, 0.38, -8, -0.22);
        const { o: b2 } = addOsc('sawtooth', freq * 0.975, 0.38, 8 + at * 18, 0.22);
        b1.frequency.exponentialRampToValueAtTime(freq, when + 0.045);
        b2.frequency.exponentialRampToValueAtTime(freq, when + 0.045);
        flt.frequency.setValueAtTime(220, when);
        flt.frequency.exponentialRampToValueAtTime(Math.max(260, 420 + cut * cut * 5800), when + 0.085);
        flt.frequency.exponentialRampToValueAtTime(Math.max(180, 260 + cut * 1400), when + dur);
        flt.Q.setValueAtTime(2.8 + tone * 3.0, when);
      } else if (kit === 3) { // CRYSTAL FM BELL
        dur = 0.42 + tr.decay * 1.25;
        const mod = c.createOscillator();
        const modG = c.createGain();
        mod.type = 'sine';
        mod.frequency.setValueAtTime(freq * (3.5 + at * 1.4), when);
        modG.gain.setValueAtTime(freq * (0.9 + tone * 2.2), when);
        modG.gain.exponentialRampToValueAtTime(1.0, when + 0.26);
        const { o: carL } = addOsc('sine', freq, 0.45, -5, -0.35);
        const { o: carR } = addOsc('sine', freq, 0.45, 5, 0.35);
        mod.connect(modG); modG.connect(carL.frequency); modG.connect(carR.frequency);
        oscs.push(mod);
        flt.frequency.setValueAtTime(600 + cut * cut * 8500, when);
      } else if (kit === 4) { // CATHEDRAL ORGAN
        atk = 0.004; dur = 0.36 + tr.decay * 1.1;
        addOsc('sine', freq * 0.5, 0.34, 0, -0.15);
        addOsc('sine', freq, 0.42, 0, 0);
        addOsc('sine', freq * 2, 0.24, 3, 0.15);
        addOsc('sine', freq * 3, 0.14 + tone * 0.12, -3, -0.2);
        addOsc('sine', freq * 4, 0.10 + tone * 0.10, 0, 0.2);
        flt.frequency.setValueAtTime(420 + cut * cut * 5600, when);
      } else if (kit === 5) { // SILK STRINGS
        atk = 0.135; dur = 0.48 + tr.decay * 1.4;
        addOsc('sawtooth', freq, 0.24, -14, -0.45);
        addOsc('triangle', freq, 0.42, 0, 0);
        addOsc('sawtooth', freq * (1 + at * 0.35), 0.24, 14, 0.45);
        flt.frequency.setValueAtTime(280 + cut * cut * 4200, when);
      } else if (kit === 6) { // ANALOG CHORUS POLY
        atk = 0.018; dur = 0.34 + tr.decay * 1.15;
        addOsc('square', freq, 0.26, -9, -0.32);
        addOsc('sawtooth', freq * (1.004 + at * 0.4), 0.28, 9, 0.32);
        addOsc('triangle', freq * 0.5, 0.32, 0, 0);
        flt.frequency.setValueAtTime(240 + cut * cut * 5600, when);
        flt.frequency.exponentialRampToValueAtTime(Math.max(160, 220 + cut * 1200), when + dur);
      } else if (kit === 7) { // LOFI TAPE KEYS
        dur = 0.26 + tr.decay * 0.85;
        const { o: t1 } = addOsc('triangle', freq, 0.52, -6, -0.2);
        const { o: t2 } = addOsc('sine', freq * 2, 0.16, 6, 0.2);
        const wow = c.createOscillator();
        const wowG = c.createGain();
        wow.frequency.value = 1.6; wowG.gain.value = freq * 0.008;
        wow.connect(wowG); wowG.connect(t1.frequency); wowG.connect(t2.frequency);
        oscs.push(wow);
        flt.frequency.setValueAtTime(240 + cut * cut * 2200, when);
      } else if (kit === 8) { // DUB MINOR STAB
        atk = 0.003; dur = 0.12 + tr.decay * 0.28;
        addOsc('sawtooth', freq, 0.38, -7, -0.25);
        addOsc('sawtooth', freq, 0.38, 7, 0.25);
        flt.Q.setValueAtTime(6.8 + tone * 4.5, when);
        flt.frequency.setValueAtTime(320 + cut * cut * 7600, when);
        flt.frequency.exponentialRampToValueAtTime(140, when + Math.min(dur, 0.16));
      } else if (kit === 9) { // GLASS MARIMBA
        atk = 0.002; dur = 0.14 + tr.decay * 0.36;
        const { og: hitG } = addOsc('sine', freq * (4 + at), 0.42, 0, 0.2);
        hitG.gain.exponentialRampToValueAtTime(0.001, when + 0.032);
        addOsc('sine', freq, 0.68, 0, -0.1);
        addOsc('sine', freq * 3, 0.14, 0, 0.1);
        flt.frequency.setValueAtTime(360 + cut * cut * 6400, when);
      } else if (kit === 10) { // CHOIR PAD CHORD
        atk = 0.12; dur = 0.50 + tr.decay * 1.45;
        addOsc('sine', freq, 0.45, -5, -0.25);
        addOsc('sine', freq * 2, 0.24, 5, 0.25);
        addOsc('triangle', freq * (3 + at * 0.5), 0.18, 0, 0);
        flt.type = 'bandpass';
        flt.frequency.setValueAtTime(420 + cut * 1800, when);
        flt.Q.setValueAtTime(1.8 + tone * 2.2, when);
      } else if (kit === 12) { // HOUSE PIANO STAB
        atk = 0.002; dur = 0.20 + tr.decay * 0.48;
        const { og: hg } = addOsc('sine', freq * 7, 0.28, 0, 0);
        hg.gain.exponentialRampToValueAtTime(0.001, when + 0.028);
        addOsc('triangle', freq, 0.56, 0, -0.15);
        addOsc('sawtooth', freq * 2, 0.26, 4, 0.15);
        flt.frequency.setValueAtTime(500 + cut * cut * 7600, when);
        flt.frequency.exponentialRampToValueAtTime(Math.max(240, 420 + cut * 1800), when + dur * 0.7);
      } else if (kit === 13) { // SYNTHWAVE POLY
        atk = 0.014; dur = 0.32 + tr.decay * 1.0;
        addOsc('sawtooth', freq, 0.34, -10, -0.35);
        addOsc('sawtooth', freq, 0.34, 10, 0.35);
        flt.frequency.setValueAtTime(280 + cut * cut * 5600, when);
      } else if (kit === 14) { // HARPSICHORD PLUCK
        atk = 0.002; dur = 0.18 + tr.decay * 0.42;
        addOsc('sawtooth', freq, 0.38, 0, -0.12);
        addOsc('sawtooth', freq * 2, 0.28, 3, 0.12);
        flt.frequency.setValueAtTime(600 + cut * cut * 8200, when);
        flt.frequency.exponentialRampToValueAtTime(260, when + dur * 0.65);
      } else if (kit === 15) { // CELLO ENSEMBLE
        atk = 0.12; dur = 0.48 + tr.decay * 1.4;
        addOsc('sawtooth', freq, 0.28, -9, -0.3);
        addOsc('sawtooth', freq, 0.28, 9, 0.3);
        flt.frequency.setValueAtTime(220 + cut * cut * 3200, when);
      } else if (kit === 16) { // REED TINE EP
        dur = 0.28 + tr.decay * 0.9;
        addOsc('sine', freq, 0.58, 0, -0.18);
        addOsc('square', freq * 3, 0.12 + tone * 0.14, 4, 0.18);
        flt.frequency.setValueAtTime(360 + cut * cut * 4600, when);
      } else if (kit === 17) { // STEEL PAN CHORD
        atk = 0.002; dur = 0.22 + tr.decay * 0.55;
        addOsc('sine', freq, 0.60, 0, -0.1);
        addOsc('sine', freq * 2, 0.30, 3, 0.1);
        addOsc('triangle', freq * 4, 0.16, 0, 0);
        flt.frequency.setValueAtTime(520 + cut * cut * 6400, when);
      } else if (kit === 18) { // CHIPTUNE ARP CHORD
        atk = 0.002; dur = 0.14 + tr.decay * 0.34;
        addOsc('square', freq, 0.34, 0, 0);
        addOsc('square', freq * 2, 0.16, 0, 0);
        flt.frequency.setValueAtTime(480 + cut * cut * 7200, when);
      } else if (kit === 19) { // DARK CINEMA BRASS
        atk = 0.09; dur = 0.42 + tr.decay * 1.25;
        addOsc('sawtooth', freq * 0.5, 0.36, 0, 0);
        addOsc('sawtooth', freq, 0.32, -8, -0.3);
        addOsc('sawtooth', freq, 0.32, 8, 0.3);
        flt.frequency.setValueAtTime(180 + cut * cut * 4200, when);
      } else { // DISSONANT CLUSTER (11)
        dur = 0.24 + tr.decay * 0.78;
        addOsc('sawtooth', freq, 0.34, 0, -0.35);
        addOsc('triangle', freq * (1.4142 + at * 0.4), 0.34, 0, 0.35);
        addOsc('sine', freq * (2.7183 + at * 0.6), 0.26, 0, 0);
        flt.frequency.setValueAtTime(260 + cut * cut * 7800, when);
        flt.Q.setValueAtTime(3.2 + tone * 4.5, when);
      }

      const level = 0.20 * vel;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(level, when + atk);
      g.gain.setTargetAtTime(0.0001, when + atk, Math.max(0.06, dur * 0.34));

      flt.connect(hpf);
      hpf.connect(g);
      g.connect(voicePan);
      voicePan.connect(tr.gainNode);

      oscs.forEach((o) => { o.start(when); o.stop(when + dur + 0.08); });
      return;
    }

    // SYNTH TRACKS (4, 6, 7)
    const freq = Math.max(28, Math.min(7000, midiToHz(note) * splitMul * this._atonalFreqMul(note, tIdx, false, tr.atonality)));
    const atk = tIdx === 7 ? 0.08 : 0.007;
    const dur = tIdx === 7 ? (0.65 + tr.decay * 1.4) : tIdx === 4 ? (0.22 + tr.decay * 0.65) : (0.18 + tr.decay * 0.75);

    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    const flt = c.createBiquadFilter();
    const g = c.createGain();

    flt.type = 'lowpass';
    const fcBase = tIdx === 4 ? 110 : 180;
    const fcPeak = fcBase + tr.cutoff * tr.cutoff * (tIdx === 4 ? 3400 : 7800);
    flt.frequency.setValueAtTime(fcPeak, when);
    flt.frequency.exponentialRampToValueAtTime(Math.max(70, fcBase + fcPeak * 0.22), when + dur * 0.85);
    flt.Q.setValueAtTime((kit === 1 && tIdx === 4) ? 7.5 : (0.8 + tr.resonance * 10.0 + tr.toneOrFold * 1.8), when);

    if (tIdx === 4) {
      osc1.type = kit === 1 || kit === 2 || kit === 4 ? 'sawtooth' : kit === 7 || kit === 9 ? 'sine' : 'triangle';
      osc2.type = kit === 3 || kit === 11 ? 'sine' : 'sawtooth';
      osc1.frequency.setValueAtTime(freq, when);
      const ratio2 = kit === 11 || at > 0.35 ? (1.414 + at * 0.35) : (kit === 2 || kit === 4 ? 1.008 : 2.0);
      osc2.frequency.setValueAtTime(freq * ratio2, when);
    } else if (tIdx === 6) {
      osc1.type = kit === 6 || kit === 10 ? 'sawtooth' : 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, when);
      osc2.frequency.setValueAtTime(freq * (1.5 + at * 0.618 + (kit === 11 ? 0.23 : 0)), when);
    } else {
      osc1.type = kit === 3 || kit === 7 ? 'sawtooth' : 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, when);
      osc2.frequency.setValueAtTime(freq * (kit === 1 || kit === 6 ? 2.0 : 1.009 + at * 0.414), when);
    }

    const level = (tIdx === 7 ? 0.18 : 0.36) * vel;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(level, when + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    const g2 = c.createGain();
    g2.gain.value = 0.45;

    osc1.connect(flt);
    osc2.connect(g2);
    g2.connect(flt);
    flt.connect(g);
    g.connect(tr.gainNode);

    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + dur + 0.03);
    osc2.stop(when + dur + 0.03);
  }

  currentPatchLabel(masterMode) {
    if (masterMode) {
      return `KIT: ${DRUM_KIT_NAMES[this.tracks[0].soundVariant]}`;
    }
    const tr = this.tracks[this.activeTrackIdx];
    if (tr.meta.isDrum) return `KIT: ${DRUM_KIT_NAMES[tr.soundVariant]}`;
    const row = Math.max(0, Math.min(3, tr.meta.index - 4));
    return `SND: ${SYNTH_PATCH_NAMES[row][tr.soundVariant]}`;
  }

  selectSoundVariant(masterMode, idx) {
    const c = Math.max(0, Math.min(19, idx));
    if (masterMode || this.tracks[this.activeTrackIdx].meta.isDrum) {
      for (let d = 0; d < 4; d++) this.tracks[d].soundVariant = c;
      this.triggerLivePad(masterMode ? 0 : this.activeTrackIdx, 0, 0.92);
    } else {
      this.tracks[this.activeTrackIdx].soundVariant = c;
      this.triggerLivePad(this.activeTrackIdx, 0, 0.90);
    }
    return this.currentPatchLabel(masterMode);
  }

  toggleStep(trackIdx, stepIdx) {
    if (this.patternNotes[trackIdx][stepIdx] > 0) {
      this.patternNotes[trackIdx][stepIdx] = 0;
    } else {
      this.patternNotes[trackIdx][stepIdx] = CHROMA_TRACK_META[trackIdx].isDrum ? 36 : this.scaleNoteForPad(stepIdx % 8);
      this.patternVels[trackIdx][stepIdx] = 0.90;
    }
  }

  clearPattern(trackIdx = -1) {
    if (trackIdx >= 0 && trackIdx < 8) {
      this.patternNotes[trackIdx].fill(0);
    } else {
      this.patternNotes.forEach((row) => row.fill(0));
    }
  }

  loadFactoryGroove(presetIdx) {
    const idx = ((presetIdx % FACTORY_PRESETS.length) + FACTORY_PRESETS.length) % FACTORY_PRESETS.length;
    const p = FACTORY_PRESETS[idx];
    this.currentGrooveIdx = idx;
    this.clearPattern();
    this.tracks.forEach((tr) => {
      tr.muted = false;
      tr.atonality = 0.0;
      tr.drive = 0.0;
      tr.pitchSemi = 0;
    });
    this.patternVels.forEach((row) => row.fill(0.90));

    this.bpm = p.bpm;
    this.scaleIdx = p.scale;
    this.rootMidi = p.rootMidi;
    this.verbMix = p.verbMix;
    this.delayMix = p.delayMix;
    this.masterCutoff = p.masterCutoff;
    this.masterResonance = 0.24;
    this.masterFold = p.masterFold;
    this.atonality = p.atonality;
    this.swing = p.swing;
    this.subPitchSemi = 0;
    this.beatPitchSemi = 0;

    for (let d = 0; d < 4; d++) this.tracks[d].soundVariant = p.kit;
    for (let s = 0; s < 4; s++) this.tracks[4 + s].soundVariant = p.patches[s];

    p.kick.forEach((s) => { this.patternNotes[0][s] = 36; });
    p.snare.forEach((s) => { this.patternNotes[1][s] = 36; });
    p.hat.forEach((s) => {
      this.patternNotes[2][s] = 36;
      if (p.hatAccents && p.hatAccents.length) {
        this.patternVels[2][s] = p.hatAccents.includes(s) ? 0.90 : 0.35;
      } else {
        this.patternVels[2][s] = 0.85;
      }
    });
    p.clap.forEach((s) => { this.patternNotes[3][s] = 36; });
    Object.entries(p.sub).forEach(([s, n]) => { this.patternNotes[4][+s] = n; });
    Object.entries(p.chords).forEach(([s, n]) => { this.patternNotes[5][+s] = n; });
    Object.entries(p.foldX).forEach(([s, n]) => { this.patternNotes[6][+s] = n; });
    Object.entries(p.atmos).forEach(([s, n]) => { this.patternNotes[7][+s] = n; });

    this.syncAudioParams();
  }

  randomizeAll() {
    this.clearPattern();
    const bpms = [92, 108, 120, 124, 128, 134, 140, 150, 168];
    this.bpm = bpms[Math.floor(Math.random() * bpms.length)];
    this.scaleIdx = Math.floor(Math.random() * MUSICAL_SCALES.length);
    const roots = [45, 48, 50, 51, 53, 55];
    this.rootMidi = roots[Math.floor(Math.random() * roots.length)];
    this.atonality = Math.random() < 0.20 ? (0.14 + Math.random() * 0.34) : 0.0;
    this.subPitchSemi = 0;
    this.beatPitchSemi = 0;
    this.tracks.forEach((tr) => { tr.atonality = 0.0; tr.drive = 0.0; tr.pitchSemi = 0; });

    const kit = Math.floor(Math.random() * DRUM_KIT_NAMES.length);
    for (let t = 0; t < 4; t++) this.tracks[t].soundVariant = kit;
    for (let t = 4; t < 8; t++) this.tracks[t].soundVariant = Math.floor(Math.random() * 20);
    this.swing = Math.random() < 0.45 ? (0.14 + Math.random() * 0.46) : 0.08;

    if (Math.random() < 0.5) {
      [0, 4, 8, 12].forEach((s) => { this.patternNotes[0][s] = 36; });
      [4, 12].forEach((s) => { this.patternNotes[1][s] = 36; });
    } else {
      [0, 10].forEach((s) => { this.patternNotes[0][s] = 36; });
      if (Math.random() < 0.65) this.patternNotes[0][3] = 36;
      [4, 12].forEach((s) => { if (Math.random() < 0.7) this.patternNotes[1][s] = 36; });
    }
    for (let s = 0; s < 16; s++) {
      if ((s % 2 === 1) || Math.random() < 0.35) {
        this.patternNotes[2][s] = 36;
        this.patternVels[2][s] = (s % 2 === 1) ? 0.90 : 0.45;
      }
      if ((s === 7 || s === 11 || s === 15) && Math.random() < 0.55) {
        this.patternNotes[3][s] = 36;
      }
    }
    const iv = MUSICAL_SCALES[this.scaleIdx].intervals;
    const bassRoot = this.rootMidi - 12;
    for (let s = 0; s < 16; s++) {
      if (s === 0 || (this.patternNotes[0][s] > 0 && Math.random() < 0.55) || Math.random() < 0.25) {
        const deg = s === 0 ? 0 : iv[Math.floor(Math.random() * iv.length)];
        this.patternNotes[4][s] = Math.max(28, Math.min(54, bassRoot + deg));
      }
      if ((s === 0 || s === 6 || s === 10 || s === 12) && Math.random() < 0.65) {
        const deg = iv[Math.floor(Math.random() * Math.min(5, iv.length))];
        this.patternNotes[5][s] = Math.max(42, Math.min(72, this.rootMidi + deg));
      }
      if (Math.random() < 0.48) {
        const deg = iv[Math.floor(Math.random() * iv.length)];
        this.patternNotes[6][s] = Math.max(54, Math.min(86, this.rootMidi + 12 + deg));
      }
    }
    this.patternNotes[7][0] = Math.max(50, Math.min(76, this.rootMidi + 12));
    this.syncAudioParams();
  }

  exportBeatJson() {
    return {
      bpm: this.bpm,
      swing: this.swing,
      rootMidi: this.rootMidi,
      scale: this.scaleIdx,
      verbMix: this.verbMix,
      delayMix: this.delayMix,
      masterCutoff: this.masterCutoff,
      masterResonance: this.masterResonance,
      masterSubSlam: this.masterSubSlam,
      masterFold: this.masterFold,
      atonality: this.atonality,
      subPitchSemi: this.subPitchSemi,
      beatPitchSemi: this.beatPitchSemi,
      variants: this.tracks.map((t) => t.soundVariant),
      volumes: this.tracks.map((t) => t.volume),
      pans: this.tracks.map((t) => t.pan),
      cutoffs: this.tracks.map((t) => t.cutoff),
      resonances: this.tracks.map((t) => t.resonance),
      tones: this.tracks.map((t) => t.toneOrFold),
      atonalities: this.tracks.map((t) => t.atonality),
      decays: this.tracks.map((t) => t.decay),
      reverbSends: this.tracks.map((t) => t.reverbSend),
      delaySends: this.tracks.map((t) => t.delaySend),
      delayDivs: this.tracks.map((t) => t.delayTimeDiv),
      delayFbs: this.tracks.map((t) => t.delayFb),
      drives: this.tracks.map((t) => t.drive),
      pitches: this.tracks.map((t) => t.pitchSemi),
      mutes: this.tracks.map((t) => t.muted),
      notes: this.patternNotes.map((r) => Array.from(r))
    };
  }

  importBeatJson(obj) {
    if (!obj) return;
    this.bpm = Math.max(60, Math.min(185, +(obj.bpm ?? 124)));
    this.swing = Math.max(0, Math.min(1, +(obj.swing ?? 0.08)));
    this.rootMidi = Math.max(36, Math.min(64, +(obj.rootMidi ?? 48)));
    this.scaleIdx = Math.max(0, Math.min(MUSICAL_SCALES.length - 1, +(obj.scale ?? 0)));
    this.verbMix = Math.max(0, Math.min(1, +(obj.verbMix ?? 0.30)));
    this.delayMix = Math.max(0, Math.min(1, +(obj.delayMix ?? 0.25)));
    this.masterCutoff = Math.max(0, Math.min(1, +(obj.masterCutoff ?? 0.92)));
    this.masterResonance = Math.max(0, Math.min(1, +(obj.masterResonance ?? 0.24)));
    this.masterSubSlam = Math.max(0, Math.min(1, +(obj.masterSubSlam ?? 0.35)));
    this.masterFold = Math.max(0, Math.min(1, +(obj.masterFold ?? 0.08)));
    this.atonality = Math.max(0, Math.min(1, +(obj.atonality ?? 0.0)));
    this.subPitchSemi = Math.max(-12, Math.min(12, Math.round(+(obj.subPitchSemi ?? 0))));
    this.beatPitchSemi = Math.max(-12, Math.min(12, Math.round(+(obj.beatPitchSemi ?? 0))));

    this.tracks.forEach((tr, t) => {
      if (Array.isArray(obj.variants) && t < obj.variants.length) tr.soundVariant = Math.max(0, Math.min(19, obj.variants[t] | 0));
      if (Array.isArray(obj.volumes) && t < obj.volumes.length) tr.volume = Math.max(0, Math.min(1, +obj.volumes[t]));
      if (Array.isArray(obj.pans) && t < obj.pans.length) tr.pan = Math.max(-1, Math.min(1, +obj.pans[t]));
      if (Array.isArray(obj.cutoffs) && t < obj.cutoffs.length) tr.cutoff = Math.max(0, Math.min(1, +obj.cutoffs[t]));
      if (Array.isArray(obj.resonances) && t < obj.resonances.length) tr.resonance = Math.max(0, Math.min(1, +obj.resonances[t]));
      if (Array.isArray(obj.tones) && t < obj.tones.length) tr.toneOrFold = Math.max(0, Math.min(1, +obj.tones[t]));
      if (Array.isArray(obj.atonalities) && t < obj.atonalities.length) tr.atonality = Math.max(0, Math.min(1, +obj.atonalities[t]));
      if (Array.isArray(obj.decays) && t < obj.decays.length) tr.decay = Math.max(0, Math.min(1, +obj.decays[t]));
      if (Array.isArray(obj.reverbSends) && t < obj.reverbSends.length) tr.reverbSend = Math.max(0, Math.min(1, +obj.reverbSends[t]));
      if (Array.isArray(obj.delaySends) && t < obj.delaySends.length) tr.delaySend = Math.max(0, Math.min(1, +obj.delaySends[t]));
      if (Array.isArray(obj.delayDivs) && t < obj.delayDivs.length) tr.delayTimeDiv = Math.max(0, Math.min(3, obj.delayDivs[t] | 0));
      if (Array.isArray(obj.delayFbs) && t < obj.delayFbs.length) tr.delayFb = Math.max(0, Math.min(1, +obj.delayFbs[t]));
      if (Array.isArray(obj.drives) && t < obj.drives.length) tr.drive = Math.max(0, Math.min(1, +obj.drives[t]));
      if (Array.isArray(obj.pitches) && t < obj.pitches.length) tr.pitchSemi = Math.max(-12, Math.min(12, Math.round(+obj.pitches[t])));
      if (Array.isArray(obj.mutes) && t < obj.mutes.length) tr.muted = !!obj.mutes[t];
      this.patternNotes[t].fill(0);
      if (Array.isArray(obj.notes) && Array.isArray(obj.notes[t])) {
        for (let s = 0; s < Math.min(16, obj.notes[t].length); s++) {
          this.patternNotes[t][s] = Math.max(0, Math.min(96, obj.notes[t][s] | 0));
          this.patternVels[t][s] = (t === 2 && s % 2 === 0) ? 0.45 : 0.90;
        }
      }
    });
    this.syncAudioParams();
  }
}
