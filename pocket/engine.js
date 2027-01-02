// Chroma Pocket v0.2.0: Web Audio 8-Track Monolith Engine (Zero-Dependency, iOS Safari + Android Safe)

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
    this.isRecording = false;
    this.bpm = 124;
    this.swing = 0.08;
    this.rootMidi = 48;
    this.scaleIdx = 0;
    this.activeTrackIdx = 6;
    this.padOctaveShift = 0;
    this.currentGrooveIdx = 0;
    this.currentStep = 0;
    this._lastBassFreq = 0;
    this._lastLeadFreq = 0;
    this._lickUndo = null;
    this._lickCounter = 0;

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
      cutoff: [0.96, 0.96, 0.98, 0.96, 0.80, 0.88, 0.92, 0.84][m.index],
      resonance: [0.16, 0.16, 0.14, 0.16, 0.20, 0.18, 0.22, 0.16][m.index],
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
      padCutoffs: Float32Array.from({ length: 16 }, () => 1.0),
      filterNode: null,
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
    this.patternPads = Array.from({ length: 8 }, () => Int8Array.from({ length: 16 }, () => -1));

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
    this.comp.threshold.value = -10;
    this.comp.knee.value = 8;
    this.comp.ratio.value = 4.5;
    this.comp.attack.value = 0.008;
    this.comp.release.value = 0.14;

    // Master studio polish EQ (sub-tight low shelf + crisp top air shelf) + soft-clip loudness limiter
    this.masterLowShelf = c.createBiquadFilter();
    this.masterLowShelf.type = 'lowshelf';
    this.masterLowShelf.frequency.value = 78;
    this.masterLowShelf.gain.value = 2.2;

    this.masterAirShelf = c.createBiquadFilter();
    this.masterAirShelf.type = 'highshelf';
    this.masterAirShelf.frequency.value = 6800;
    this.masterAirShelf.gain.value = 2.8;

    this.masterMakeup = c.createGain();
    this.masterMakeup.gain.value = 1.28;

    this.masterClip = c.createWaveShaper();
    this.masterClip.oversample = '2x';
    this._initVoiceShaperCurves();
    this.masterClip.curve = this.masterClipCurve;

    this.analyser = c.createAnalyser();
    this.analyser.fftSize = 512;

    // Master chain: masterIn -> dry/fold -> EQ -> masterFilter (Global) -> (+ Sub-Slam <220Hz triode) -> comp -> makeup -> soft-clip -> analyser -> destination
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
    this.masterDryGain.connect(this.masterLowShelf);
    this.masterFoldWet.connect(this.masterLowShelf);
    this.masterLowShelf.connect(this.masterAirShelf);
    this.masterAirShelf.connect(this.masterFilter);
    this.masterFilter.connect(this.comp);
    this.masterFilter.connect(this.subSplitterLP);
    this.subSplitterLP.connect(this.subSlamShaper);
    this.subSlamShaper.connect(this.subSlamDC);
    this.subSlamDC.connect(this.subSlamGain);
    this.subSlamGain.connect(this.comp);
    this.comp.connect(this.masterMakeup);
    this.masterMakeup.connect(this.masterClip);
    this.masterClip.connect(this.analyser);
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

    // Per-track busses + dedicated real-time per-track filter, drive & ping-pong delay
    this.tracks.forEach((tr) => {
      tr.gainNode = c.createGain();
      tr.filterNode = c.createBiquadFilter();
      tr.filterNode.type = 'lowpass';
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

      tr.gainNode.connect(tr.filterNode);
      tr.filterNode.connect(tr.driveShaper);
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

  _initVoiceShaperCurves() {
    const mk = (fn, n = 512) => {
      const a = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * 2 - 1;
        a[i] = fn(x);
      }
      return a;
    };
    this.masterClipCurve = mk((x) => Math.tanh(x * 1.45) / Math.tanh(1.45));
    this.kickDriveCurve = mk((x) => Math.tanh(x * 2.45 + 0.08) * 0.96);
    this.bassDriveCurve = mk((x) => Math.tanh(x * 2.9 + 0.12) * 0.92);
    this.foldLeadCurve = mk((x) => Math.sin(x * 4.2) * 0.68 + Math.tanh(x * 2.2) * 0.34);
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
    const fc = 85 + this.masterCutoff * this.masterCutoff * 17900;
    this.masterFilter.frequency.setTargetAtTime(Math.min(18500, fc), t, 0.015);
    this.masterFilter.Q.setTargetAtTime(0.6 + this.masterResonance * 12.0 + (1 - this.masterCutoff) * 1.4, t, 0.015);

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
      if (tr.filterNode) {
        const tCut = Math.max(0, Math.min(1, tr.cutoff ?? 0.92));
        const tFc = 95 + tCut * tCut * 17900;
        const tQ = 0.7 + Math.max(0, Math.min(1, tr.resonance ?? 0.16)) * 11.5;
        tr.filterNode.frequency.setTargetAtTime(Math.min(18500, tFc), t, 0.015);
        tr.filterNode.Q.setTargetAtTime(tQ, t, 0.015);
      }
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

  scaleNoteForPad(padIdx, trackIdx = this.activeTrackIdx) {
    const iv = MUSICAL_SCALES[this.scaleIdx].intervals;
    const deg = padIdx % iv.length;
    const oct = Math.floor(padIdx / iv.length);
    const trackOct = trackIdx === 4 ? -12 : trackIdx === 6 ? 12 : 0;
    const userOct = (this.padOctaveShift || 0) * 12;
    return Math.max(24, Math.min(96, this.rootMidi + trackOct + userOct + oct * 12 + iv[deg]));
  }

  _quantizedRecStep() {
    if (!this.ctx || !this.isPlaying) return this.currentStep & 15;
    const stepDur = (60 / Math.max(60, Math.min(185, this.bpm))) * 0.25;
    const remaining = this._nextStepTime - this.ctx.currentTime;
    const cur = (this._schedStep + 15) & 15;
    return remaining < stepDur * 0.45 ? (this._schedStep & 15) : cur;
  }

  setPadFilter(trackIdx, padIdx, cutoffNorm) {
    const tr = this.tracks[trackIdx];
    if (!tr || !tr.padCutoffs || padIdx < 0 || padIdx > 15) return 1.0;
    const val = Math.max(0.05, Math.min(1.0, cutoffNorm));
    tr.padCutoffs[padIdx] = val;
    return val;
  }

  resetPadFilters(trackIdx) {
    const tr = this.tracks[trackIdx];
    if (tr && tr.padCutoffs) tr.padCutoffs.fill(1.0);
  }

  triggerLivePad(trackIdx, padIdx, velocity = 0.92) {
    this.ensureAudio();
    const t = Math.max(0, Math.min(7, trackIdx));
    const pIdx = Math.max(0, Math.min(15, padIdx | 0));
    const note = CHROMA_TRACK_META[t].isDrum ? (36 + pIdx) : this.scaleNoteForPad(pIdx, t);
    this._triggerTrackChordAware(t, note, velocity, this.ctx.currentTime + 0.004, pIdx);
    let recordedStep = -1;
    if (this.isRecording && this.isPlaying) {
      recordedStep = this._quantizedRecStep();
      this.patternNotes[t][recordedStep] = note;
      this.patternVels[t][recordedStep] = Math.max(0.65, Math.min(1.0, velocity));
      this.patternPads[t][recordedStep] = pIdx;
    }
    return { note, recordedStep };
  }

  _fireStepAt(step, when) {
    for (let t = 0; t < 8; t++) {
      const n = this.patternNotes[t][step];
      if (n > 0) {
        const pIdx = this.patternPads[t][step];
        this._triggerTrackChordAware(t, n, this.patternVels[t][step], when, pIdx);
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

  _triggerTrackChordAware(t, note, vel, when, padIdx = -1) {
    const tr = this.tracks[t];
    if (tr.muted) return;
    const at = Math.max(this.atonality, tr.atonality);
    if (t === 5) {
      // Open studio chord voicing: lift muddy sub notes < 52 up +12 st and taper inner/top voices
      const root = note < 52 ? Math.min(84, note + 12) : note;
      this._triggerVoice(tr, root, vel * 0.72, when, padIdx);
      if (at <= 0.45) {
        this._triggerVoice(tr, this._diatonicNoteAbove(root, 2), vel * 0.62, when, padIdx);
        this._triggerVoice(tr, this._diatonicNoteAbove(root, 4), vel * 0.58, when, padIdx);
        const p = tr.soundVariant;
        if (p === 1 || p === 5 || p === 6 || p === 10 || p === 13) {
          this._triggerVoice(tr, this._diatonicNoteAbove(root, 6), vel * 0.42, when, padIdx);
        }
      } else if (at <= 0.78) {
        this._triggerVoice(tr, Math.min(96, root + 3), vel * 0.60, when, padIdx);
        this._triggerVoice(tr, Math.min(96, root + 6), vel * 0.58, when, padIdx);
      } else {
        this._triggerVoice(tr, Math.min(96, root + 2), vel * 0.58, when, padIdx);
        this._triggerVoice(tr, Math.min(96, root + 6), vel * 0.58, when, padIdx);
        this._triggerVoice(tr, Math.min(96, root + 11), vel * 0.45, when, padIdx);
      }
    } else if (t === 7) {
      this._triggerVoice(tr, note, vel, when, padIdx);
      if (at <= 0.45) {
        this._triggerVoice(tr, this._diatonicNoteAbove(note, 2), vel * 0.60, when, padIdx);
        this._triggerVoice(tr, this._diatonicNoteAbove(note, 4), vel * 0.56, when, padIdx);
        this._triggerVoice(tr, this._diatonicNoteAbove(note, 6), vel * 0.44, when, padIdx);
      } else {
        this._triggerVoice(tr, Math.min(96, note + 1), vel * 0.56, when, padIdx);
        this._triggerVoice(tr, Math.min(96, note + 6), vel * 0.56, when, padIdx);
        this._triggerVoice(tr, Math.min(96, note + 11), vel * 0.44, when, padIdx);
      }
    } else {
      this._triggerVoice(tr, note, vel, when, padIdx);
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

  _triggerVoice(tr, note, vel, when, padIdx = -1) {
    const c = this.ctx;
    const tIdx = tr.meta.index;
    const kit = tr.soundVariant;
    const decScale = 0.45 + tr.decay * 1.15;
    const at = Math.max(this.atonality, tr.atonality);
    const atCurve = at * at;
    const hash = noteHashFloat(note, tIdx, this._salt);
    const splitMul = this._pitchSplitMul(note, tIdx, tr.meta.isDrum);

    // Optional per-pad filter stage (only inserts BiquadFilter when that specific pad is dialed below 0.99)
    let voiceDest = tr.gainNode;
    if (padIdx >= 0 && padIdx < 16 && tr.padCutoffs && tr.padCutoffs[padIdx] < 0.985) {
      const pCut = tr.padCutoffs[padIdx];
      const pf = c.createBiquadFilter();
      pf.type = 'lowpass';
      pf.frequency.setValueAtTime(Math.min(18000, 95 + pCut * pCut * 17900), when);
      pf.Q.setValueAtTime(0.9 + (1 - pCut) * 4.5, when);
      pf.connect(tr.gainNode);
      voiceDest = pf;
    }

    if (tr.meta.isDrum) {
      if (tIdx === 0) { // KICK (kits 0..19): punch body + beater transient + warm saturation
        const baseHz = [43, 52, 62, 48, 56, 41, 46, 58, 50, 54, 44, 45, 57, 52, 54, 43, 50, 62, 49, 55][kit] || 46;
        const startHz = baseHz * Math.pow(2, (note - 36) / 24) * splitMul * this._atonalFreqMul(note, 0, true, tr.atonality);
        const tail = ([0.30, 0.20, 0.14, 0.22, 0.18, 0.34, 0.30, 0.16, 0.20, 0.17, 0.26, 0.32, 0.22, 0.16, 0.17, 0.28, 0.34, 0.14, 0.21, 0.22][kit] || 0.24) * decScale;
        const isHard = kit === 3 || kit === 5 || kit === 9 || kit === 11 || kit === 16 || kit === 18;
        const osc = c.createOscillator();
        const g = c.createGain();
        const drv = c.createWaveShaper();
        drv.curve = this.kickDriveCurve;
        osc.type = (kit === 3 || kit === 9 || kit === 16) ? 'sawtooth' : (kit === 11 || kit === 18 ? 'triangle' : 'sine');
        osc.frequency.setValueAtTime(startHz * (isHard ? 4.8 : 3.9) + 140 + tr.toneOrFold * 110, when);
        osc.frequency.exponentialRampToValueAtTime(Math.max(26, startHz * 1.15), when + 0.028);
        osc.frequency.exponentialRampToValueAtTime(Math.max(24, startHz), when + 0.085);
        g.gain.setValueAtTime(0.001, when);
        g.gain.linearRampToValueAtTime(vel * (isHard ? 1.15 : 1.02), when + 0.003);
        g.gain.exponentialRampToValueAtTime(0.001, when + tail);
        osc.connect(drv);
        drv.connect(g);
        g.connect(voiceDest);
        osc.start(when);
        osc.stop(when + tail + 0.03);

        // Beater click transient so kicks cut cleanly on phone and laptop speakers
        const clk = c.createOscillator();
        const cg = c.createGain();
        clk.type = 'triangle';
        clk.frequency.setValueAtTime((kit === 1 || kit === 6 || kit === 13 ? 2800 : 1850) * splitMul, when);
        clk.frequency.exponentialRampToValueAtTime(240, when + 0.014);
        cg.gain.setValueAtTime(vel * (isHard ? 0.42 : 0.28), when);
        cg.gain.exponentialRampToValueAtTime(0.001, when + 0.016);
        clk.connect(cg);
        cg.connect(voiceDest);
        clk.start(when);
        clk.stop(when + 0.02);
      } else if (tIdx === 1) { // SNARE: punch body + crisp mid-crack + bright wire snap
        const tail = (0.15 + (kit === 4 || kit === 10 || kit === 12 ? 0.05 : 0)) * decScale;
        const baseF = (178 + (kit % 6) * 19) * splitMul * (1 + hash * atCurve * 0.18);
        const osc = c.createOscillator();
        const og = c.createGain();
        osc.type = (kit === 3 || kit === 9) ? 'square' : 'triangle';
        osc.frequency.setValueAtTime(baseF * 2.1, when);
        osc.frequency.exponentialRampToValueAtTime(Math.max(55, baseF), when + 0.022);
        og.gain.setValueAtTime(vel * 0.56, when);
        og.gain.exponentialRampToValueAtTime(0.001, when + Math.min(0.11, tail * 0.65));
        osc.connect(og); og.connect(voiceDest);
        osc.start(when); osc.stop(when + tail);

        const nz = c.createBufferSource();
        nz.buffer = this.noiseBuffer;
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(Math.max(350, Math.min(14000, (1350 + tr.cutoff * 2100) * splitMul)), when);
        hp.Q.setValueAtTime(0.9 + tr.resonance * 4.5, when);
        const crack = c.createBiquadFilter();
        crack.type = 'peaking';
        crack.frequency.setValueAtTime(2400, when);
        crack.gain.setValueAtTime(5.0, when);
        const ng = c.createGain();
        ng.gain.setValueAtTime(vel * (0.58 + tr.toneOrFold * 0.35), when);
        ng.gain.exponentialRampToValueAtTime(0.001, when + tail);
        nz.connect(hp); hp.connect(crack); crack.connect(ng); ng.connect(voiceDest);
        nz.start(when); nz.stop(when + tail + 0.02);
      } else if (tIdx === 2) { // HIHAT: metallic 808/909 harmonic shimmer + crisp air noise
        const tail = (0.042 + tr.decay * 0.075) * (kit === 1 || kit === 8 || kit === 14 ? 1.35 : 1.0);
        const nz = c.createBufferSource();
        nz.buffer = this.noiseBuffer;
        const bp = c.createBiquadFilter();
        bp.type = 'highpass';
        bp.frequency.setValueAtTime(Math.max(2200, Math.min(16000, (5400 + tr.cutoff * 4200) * splitMul * (1 + hash * atCurve * 0.18))), when);
        bp.Q.setValueAtTime(0.8 + tr.resonance * 3.8, when);
        const ng = c.createGain();
        ng.gain.setValueAtTime(vel * 0.36, when);
        ng.gain.exponentialRampToValueAtTime(0.001, when + tail);
        nz.connect(bp); bp.connect(ng); ng.connect(voiceDest);
        nz.start(when); nz.stop(when + tail + 0.02);

        // Metallic ring pair for authentic 808/909 sizzle
        const m1 = c.createOscillator();
        const m2 = c.createOscillator();
        const mBp = c.createBiquadFilter();
        const mg = c.createGain();
        m1.type = 'square'; m2.type = 'square';
        const mShift = (1 + (kit % 4) * 0.08) * splitMul;
        m1.frequency.setValueAtTime(3420 * mShift, when);
        m2.frequency.setValueAtTime(5210 * mShift, when);
        mBp.type = 'highpass';
        mBp.frequency.setValueAtTime(6200, when);
        mg.gain.setValueAtTime(vel * 0.11, when);
        mg.gain.exponentialRampToValueAtTime(0.001, when + tail * 0.85);
        m1.connect(mBp); m2.connect(mBp); mBp.connect(mg); mg.connect(voiceDest);
        m1.start(when); m2.start(when);
        m1.stop(when + tail + 0.015); m2.stop(when + tail + 0.015);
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
        o1.connect(g); o2.connect(g); g.connect(voiceDest);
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
          po.connect(pg); pg.connect(voiceDest);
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
        nz.connect(bp); bp.connect(ng); ng.connect(voiceDest);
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
      voicePan.connect(voiceDest);

      oscs.forEach((o) => { o.start(when); o.stop(when + dur + 0.08); });
      return;
    }

    // TRACK 5 (tIdx === 4): Dedicated 20-Patch SUB 808 / Bass Engine (glide, 808 punch drop, 303 acid, FM log drum, stereo Reese)
    if (tIdx === 4) {
      const freq = Math.max(26, Math.min(900, midiToHz(note) * splitMul * this._atonalFreqMul(note, 4, false, tr.atonality)));
      const prevF = this._lastBassFreq > 20 ? this._lastBassFreq : freq;
      this._lastBassFreq = freq;
      const tone = tr.toneOrFold;
      const cut = tr.cutoff;
      const dur = (kit === 0 || kit === 6 || kit === 19 ? 0.34 : kit === 7 || kit === 8 || kit === 13 ? 0.20 : 0.26) + tr.decay * 0.72;
      const flt = c.createBiquadFilter();
      flt.type = 'lowpass';
      const shaper = c.createWaveShaper();
      shaper.curve = this.bassDriveCurve;
      const g = c.createGain();
      const oscs = [];
      const addB = (type, fStart, fEnd, glideSec, gainVal, det = 0, panVal = 0) => {
        const o = c.createOscillator();
        const og = c.createGain();
        o.type = type;
        o.frequency.setValueAtTime(Math.max(24, fStart), when);
        if (glideSec > 0 && Math.abs(fStart - fEnd) > 0.5) {
          o.frequency.exponentialRampToValueAtTime(Math.max(24, fEnd), when + glideSec);
        }
        if (det) o.detune.setValueAtTime(det, when);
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

      const fcPeak = 130 + cut * cut * 3800;
      flt.frequency.setValueAtTime(fcPeak, when);
      flt.frequency.exponentialRampToValueAtTime(Math.max(65, 95 + cut * 520), when + dur * 0.85);
      flt.Q.setValueAtTime(0.9 + tr.resonance * 10.5, when);

      if (kit === 0 || kit === 6 || kit === 9 || kit === 19) {
        // DEEP 808 / DRILL GLIDE / SUB SINE DRIVE / DISTORTED 808 BLOW
        const glideStart = kit === 6 ? prevF : freq * (kit === 19 ? 3.2 : 2.4);
        const glideTime = kit === 6 ? 0.085 : 0.036;
        addB('sine', glideStart, freq, glideTime, 0.92);
        addB('triangle', glideStart, freq, glideTime, kit === 19 || kit === 9 ? 0.45 : 0.22);
        if (kit === 19) {
          addB('sawtooth', freq * 2, freq * 2, 0, 0.20);
          flt.frequency.setValueAtTime(320 + cut * 2800, when);
        }
      } else if (kit === 1) {
        // ACID 303 SQUELCH
        addB('sawtooth', prevF, freq, 0.032, 0.72);
        addB('square', freq * 0.5, freq * 0.5, 0, 0.24);
        flt.Q.setValueAtTime(10.5 + tr.resonance * 7.0, when);
        flt.frequency.setValueAtTime(220 + cut * cut * 5400, when);
        flt.frequency.exponentialRampToValueAtTime(Math.max(90, 120 + cut * 260), when + Math.min(dur, 0.22));
      } else if (kit === 2 || kit === 4 || kit === 10 || kit === 15) {
        // REESE DETUNE / NEURO GROWL / HOOVER / OCTAVE SAW
        const spread = kit === 4 ? 26 : 18;
        addB('sawtooth', prevF, freq, kit === 10 ? 0.075 : 0.025, 0.42, -spread, -0.35);
        addB('sawtooth', prevF, freq, kit === 10 ? 0.075 : 0.025, 0.42, spread, 0.35);
        addB('sine', freq * 0.5, freq * 0.5, 0, 0.42);
        if (kit === 15) addB('sawtooth', freq * 2, freq * 2, 0, 0.24);
        flt.Q.setValueAtTime(kit === 4 ? 4.8 : 2.4 + tr.resonance * 6.0, when);
      } else if (kit === 3 || kit === 7 || kit === 8 || kit === 18) {
        // FM PUNCH / AMAPIANO LOG DRUM / DONK / SLAP FM
        const mod = c.createOscillator();
        const modG = c.createGain();
        const ratio = kit === 7 ? 2.0 : kit === 8 ? 3.0 : kit === 18 ? 4.0 : 1.5;
        mod.type = 'sine';
        mod.frequency.setValueAtTime(freq * ratio, when);
        modG.gain.setValueAtTime(freq * (kit === 7 ? 3.2 : 2.4 + tone * 2.5), when);
        modG.gain.exponentialRampToValueAtTime(1.0, when + (kit === 7 ? 0.065 : 0.11));
        const { o: car } = addB('sine', kit === 7 ? freq * 2.2 : freq, freq, 0.028, 0.90);
        mod.connect(modG); modG.connect(car.frequency);
        oscs.push(mod);
        flt.frequency.setValueAtTime(420 + cut * cut * 4200, when);
      } else if (kit === 14) {
        // GARAGE WOBBLE SUB
        addB('sawtooth', freq, freq, 0, 0.55, -8);
        addB('sine', freq, freq, 0, 0.65);
        const lfo = c.createOscillator();
        const lfoG = c.createGain();
        lfo.frequency.value = (this.bpm / 60) * 2.0;
        lfoG.gain.value = 380 + tone * 900;
        lfo.connect(lfoG); lfoG.connect(flt.frequency);
        oscs.push(lfo);
        flt.Q.setValueAtTime(5.2, when);
      } else if (kit === 16) {
        // TALKING FORMANT BASS
        addB('sawtooth', freq, freq, 0, 0.68, -6);
        addB('square', freq * 0.5, freq * 0.5, 0, 0.36);
        flt.type = 'bandpass';
        flt.frequency.setValueAtTime(520 + cut * 1400, when);
        flt.frequency.exponentialRampToValueAtTime(280 + cut * 500, when + dur * 0.7);
        flt.Q.setValueAtTime(4.5 + tone * 4.0, when);
      } else {
        // ORGAN SUB / ATONAL RING / LADDER FAT / PLUCK FUNK / TAPE UPRIGHT
        addB(kit === 5 || kit === 17 ? 'sine' : 'sawtooth', freq, freq, 0, 0.62, -5);
        addB('triangle', freq * (kit === 5 ? 2.0 : kit === 11 ? 1.414 : 1.005), freq * (kit === 5 ? 2.0 : kit === 11 ? 1.414 : 1.005), 0, 0.44, 5);
        if (kit === 13) flt.frequency.exponentialRampToValueAtTime(140, when + 0.12);
      }

      const level = 0.46 * vel;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(level, when + 0.004);
      g.gain.setTargetAtTime(0.0001, when + 0.015, Math.max(0.055, dur * 0.36));

      flt.connect(shaper);
      shaper.connect(g);
      g.connect(voiceDest);
      oscs.forEach((o) => { o.start(when); o.stop(when + dur + 0.06); });
      return;
    }

    // TRACK 7 (tIdx === 6): Dedicated 20-Patch FOLD X Lead & Lick Engine (true West-Coast Wavefolder, FM Plucks, Formant, G-Funk Glide, Sync)
    if (tIdx === 6) {
      const freq = Math.max(48, Math.min(7200, midiToHz(note) * splitMul * this._atonalFreqMul(note, 6, false, tr.atonality)));
      const prevF = this._lastLeadFreq > 40 ? this._lastLeadFreq : freq;
      this._lastLeadFreq = freq;
      const tone = tr.toneOrFold;
      const cut = tr.cutoff;
      let atk = 0.005;
      let dur = 0.22 + tr.decay * 0.78;
      const flt = c.createBiquadFilter();
      flt.type = 'lowpass';
      const hpf = c.createBiquadFilter();
      hpf.type = 'highpass';
      hpf.frequency.setValueAtTime(180, when);
      const g = c.createGain();
      const oscs = [];
      let outNode = flt;

      const addL = (type, fStart, fEnd, glideSec, gainVal, det = 0, panVal = 0, dest = flt) => {
        const o = c.createOscillator();
        const og = c.createGain();
        o.type = type;
        o.frequency.setValueAtTime(Math.max(40, fStart), when);
        if (glideSec > 0 && Math.abs(fStart - fEnd) > 0.5) {
          o.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), when + glideSec);
        }
        if (det) o.detune.setValueAtTime(det, when);
        og.gain.value = gainVal;
        if (panVal !== 0) {
          const p = c.createStereoPanner();
          p.pan.value = panVal;
          o.connect(og); og.connect(p); p.connect(dest);
        } else {
          o.connect(og); og.connect(dest);
        }
        oscs.push(o);
        return { o, og };
      };

      const fcPeak = 420 + cut * cut * 9600;
      flt.frequency.setValueAtTime(fcPeak, when);
      flt.frequency.exponentialRampToValueAtTime(Math.max(220, 320 + cut * 1800), when + dur * 0.8);
      flt.Q.setValueAtTime(1.1 + tr.resonance * 9.5, when);

      if (kit === 0) {
        // WESTCOAST FOLD: real West-Coast sin() wavefolder with animated drive envelope
        const pre = c.createGain();
        pre.gain.setValueAtTime(0.65 + tone * 1.45, when);
        pre.gain.exponentialRampToValueAtTime(0.35 + tone * 0.35, when + dur * 0.75);
        const fold = c.createWaveShaper();
        fold.oversample = '2x';
        fold.curve = this.foldLeadCurve;
        addL('triangle', prevF, freq, 0.025, 0.85, 0, -0.15, pre);
        addL('sine', freq * 2, freq * 2, 0, 0.25, 4, 0.15, pre);
        pre.connect(fold);
        fold.connect(flt);
      } else if (kit === 1 || kit === 5 || kit === 7 || kit === 14 || kit === 16) {
        // GLASS PLUCK / METALLIC HARP / KALIMBA WOOD / PLUCKED KOTO / CRYSTAL VIBRAPHONE
        atk = 0.002;
        dur = (kit === 7 || kit === 14 ? 0.18 : 0.28) + tr.decay * 0.65;
        const ratios = { 1: 3.0, 5: 2.756, 7: 4.0, 14: 2.0, 16: 3.5 };
        const mod = c.createOscillator();
        const modG = c.createGain();
        mod.type = 'sine';
        mod.frequency.setValueAtTime(freq * (ratios[kit] || 3.0), when);
        modG.gain.setValueAtTime(freq * (1.2 + tone * 2.8), when);
        modG.gain.exponentialRampToValueAtTime(0.5, when + (kit === 14 ? 0.045 : 0.095));
        const { o: carL } = addL(kit === 14 ? 'sawtooth' : 'sine', freq, freq, 0, 0.56, -4, -0.25);
        const { o: carR } = addL('triangle', freq, freq, 0, 0.44, 4, 0.25);
        mod.connect(modG); modG.connect(carL.frequency); modG.connect(carR.frequency);
        oscs.push(mod);
      } else if (kit === 2 || kit === 18) {
        // VOCAL FORMANT / SAX REED SYNTH
        atk = 0.024;
        const f1 = c.createBiquadFilter();
        const f2 = c.createBiquadFilter();
        f1.type = 'bandpass'; f1.frequency.setValueAtTime(kit === 2 ? 780 : 620, when); f1.Q.value = 4.2;
        f2.type = 'bandpass'; f2.frequency.setValueAtTime(kit === 2 ? 2150 : 1650, when); f2.Q.value = 5.0;
        const src = c.createGain();
        addL('sawtooth', prevF, freq, 0.045, 0.65, -5, 0, src);
        addL('sawtooth', prevF, freq, 0.045, 0.55, 6, 0, src);
        src.connect(f1); src.connect(f2);
        f1.connect(flt); f2.connect(flt);
      } else if (kit === 3 || kit === 11 || kit === 19) {
        // COSMIC BELL / XENOMORPH BELL / SOLAR ARPEGGIO
        atk = 0.002; dur = 0.36 + tr.decay * 1.1;
        const mod = c.createOscillator();
        const modG = c.createGain();
        mod.type = 'sine';
        mod.frequency.setValueAtTime(freq * (kit === 11 ? 3.414 : 2.414), when);
        modG.gain.setValueAtTime(freq * (1.4 + tone * 2.6), when);
        modG.gain.exponentialRampToValueAtTime(1.0, when + 0.24);
        const { o: c1 } = addL('sine', freq, freq, 0, 0.50, -6, -0.35);
        const { o: c2 } = addL('sine', freq * (kit === 19 ? 2.0 : 1.003), freq * (kit === 19 ? 2.0 : 1.003), 0, 0.45, 6, 0.35);
        mod.connect(modG); modG.connect(c1.frequency); modG.connect(c2.frequency);
        oscs.push(mod);
      } else if (kit === 4 || kit === 9 || kit === 17) {
        // LASER ZAP / GLITCH BIT / CHIPTUNE SQUARE LEAD
        atk = 0.002;
        const f0 = kit === 4 ? freq * 3.8 : freq;
        addL('square', f0, freq, kit === 4 ? 0.055 : 0, 0.46, 0, -0.18);
        addL('square', f0 * 2, freq * 2, kit === 4 ? 0.055 : 0, 0.22, kit === 9 ? 24 : 4, 0.18);
      } else if (kit === 15) {
        // PORTA G-FUNK WHINE: smooth 105ms monophonic portamento glide + vibrato
        atk = 0.012; dur = 0.32 + tr.decay * 0.90;
        const { o: gf1 } = addL('sine', prevF, freq, 0.105, 0.72, 0, -0.1);
        const { o: gf2 } = addL('triangle', prevF, freq, 0.105, 0.36, 5, 0.1);
        const vib = c.createOscillator();
        const vibG = c.createGain();
        vib.frequency.value = 5.8; vibG.gain.value = freq * 0.012;
        vib.connect(vibG); vibG.connect(gf1.frequency); vibG.connect(gf2.frequency);
        oscs.push(vib);
      } else if (kit === 8 || kit === 12) {
        // BOWED CRYSTAL / SILK FLUTE LEAD
        atk = 0.048; dur = 0.34 + tr.decay * 0.95;
        const { o: fl1 } = addL(kit === 12 ? 'sine' : 'triangle', prevF, freq, 0.035, 0.62, -4, -0.2);
        addL('sine', freq * 2, freq * 2, 0, 0.22, 4, 0.2);
        const vib = c.createOscillator();
        const vibG = c.createGain();
        vib.frequency.value = 5.2; vibG.gain.value = freq * 0.009;
        vib.connect(vibG); vibG.connect(fl1.frequency);
        oscs.push(vib);
      } else {
        // ACID ARP PLUCK (6) / HARMONIC SAW (10) / SYNC SCREAM LEAD (13)
        addL('sawtooth', prevF, freq, kit === 13 ? 0.04 : 0.015, 0.38, -14, -0.35);
        addL('sawtooth', prevF, freq, kit === 13 ? 0.04 : 0.015, 0.38, 14, 0.35);
        addL('sawtooth', freq * (kit === 13 ? 1.5 : 2.0), freq * (kit === 13 ? 1.5 : 2.0), 0, 0.24, 3, 0);
        if (kit === 6 || kit === 13) flt.Q.setValueAtTime(6.5 + tr.resonance * 6.0, when);
      }

      const level = 0.34 * vel;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(level, when + atk);
      g.gain.setTargetAtTime(0.0001, when + atk, Math.max(0.05, dur * 0.34));

      outNode.connect(hpf);
      hpf.connect(g);
      g.connect(voiceDest);
      oscs.forEach((o) => { o.start(when); o.stop(when + dur + 0.07); });
      return;
    }

    // TRACK 8 (tIdx === 7): Lush Stereo ATMOS Pad Engine (180Hz HPF + stereo spread + shimmer/choir/warble)
    const freq = Math.max(40, Math.min(6000, midiToHz(note) * splitMul * this._atonalFreqMul(note, 7, false, tr.atonality)));
    const atk = 0.14;
    const dur = 0.72 + tr.decay * 1.5;
    const flt = c.createBiquadFilter();
    const hpf = c.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.frequency.setValueAtTime(180, when);
    const g = c.createGain();
    const oscs = [];
    const addA = (type, f, gainVal, det, panVal) => {
      const o = c.createOscillator();
      const og = c.createGain();
      const p = c.createStereoPanner();
      o.type = type;
      o.frequency.setValueAtTime(f, when);
      if (det) o.detune.setValueAtTime(det, when);
      og.gain.value = gainVal;
      p.pan.value = panVal;
      o.connect(og); og.connect(p); p.connect(flt);
      oscs.push(o);
      return o;
    };

    flt.type = (kit === 0 || kit === 15) ? 'bandpass' : 'lowpass';
    flt.frequency.setValueAtTime(280 + tr.cutoff * tr.cutoff * 4800, when);
    flt.Q.setValueAtTime((kit === 0 || kit === 15) ? 2.2 : 0.9 + tr.resonance * 6.0, when);

    const isShimmer = kit === 1 || kit === 4 || kit === 6 || kit === 13 || kit === 15;
    const isWarble = kit === 2 || kit === 9 || kit === 16;
    const oL = addA(kit === 3 || kit === 7 || kit === 12 ? 'sawtooth' : 'triangle', freq, 0.36, -13, -0.45);
    const oR = addA('sine', freq * (isShimmer ? 2.0 : 1.003), 0.34, 13, 0.45);
    if (kit === 19) addA('sine', freq * 1.5, 0.24, 0, 0);
    if (isWarble) {
      const lfo = c.createOscillator();
      const lfoG = c.createGain();
      lfo.frequency.value = 1.4; lfoG.gain.value = freq * 0.011;
      lfo.connect(lfoG); lfoG.connect(oL.frequency); lfoG.connect(oR.frequency);
      oscs.push(lfo);
    }

    const level = 0.16 * vel;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(level, when + atk);
    g.gain.setTargetAtTime(0.0001, when + atk, Math.max(0.18, dur * 0.42));

    flt.connect(hpf);
    hpf.connect(g);
    g.connect(voiceDest);
    oscs.forEach((o) => { o.start(when); o.stop(when + dur + 0.12); });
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
      this.patternPads[trackIdx].fill(-1);
    } else {
      this.patternNotes.forEach((row) => row.fill(0));
      this.patternPads.forEach((row) => row.fill(-1));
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

  flipLick(targetTrack = null, cyclePatch = false) {
    // Flip a fresh, musically phrased call-and-response lick without erasing drums, BPM, or scale
    const t = (targetTrack !== null && targetTrack >= 4 && targetTrack <= 7)
      ? targetTrack
      : (this.activeTrackIdx >= 4 && this.activeTrackIdx <= 7 ? this.activeTrackIdx : 6);
    const tr = this.tracks[t];
    this._lickUndo = {
      trackIdx: t,
      notes: Int32Array.from(this.patternNotes[t]),
      vels: Float32Array.from(this.patternVels[t]),
      soundVariant: tr.soundVariant
    };
    const iv = MUSICAL_SCALES[this.scaleIdx].intervals;
    const baseOct = t === 4 ? (this.rootMidi - 12) : t === 6 ? (this.rootMidi + 12) : this.rootMidi;
    const grooves = [
      [0, 2, 3, 6, 8, 10, 11, 14],      // Syncopated trap/house hook
      [0, 3, 5, 7, 10, 12, 14, 15],     // Bouncy call-and-response
      [0, 2, 4, 7, 8, 11, 13, 14],      // UKG / 2-step melodic skip
      [0, 1, 4, 6, 9, 10, 12, 15],      // Acid / electro pocket riff
      [0, 3, 6, 8, 11, 14],             // Sparse memorable anthem motif
      [0, 2, 3, 5, 8, 10, 12, 14, 15],  // Funky pentatonic lead run
      [2, 4, 7, 10, 12, 13, 15],        // Off-beat turnaround lick
      [0, 4, 6, 7, 10, 12, 14]          // Drill / G-funk glide phrase
    ];
    const contours = [
      [0, 2, 4, 2, 5, 4, 2, 0],
      [0, 4, 3, 2, 0, 5, 4, 6],
      [4, 2, 0, 2, 4, 6, 5, 4],
      [0, 1, 2, 4, 5, 4, 2, 1],
      [0, 0, 4, 3, 2, 5, 4, 7],
      [2, 4, 5, 4, 2, 0, 3, 2]
    ];
    this._lickCounter = (this._lickCounter + 1) % 9999;
    const rhythm = grooves[(this._lickCounter + Math.floor(Math.random() * grooves.length)) % grooves.length];
    const contour = contours[Math.floor(Math.random() * contours.length)];
    const octJumpStep = rhythm[Math.floor(Math.random() * rhythm.length)];

    this.patternNotes[t].fill(0);
    rhythm.forEach((step, idx) => {
      const cDeg = contour[idx % contour.length];
      const degIdx = cDeg % iv.length;
      let octBoost = Math.floor(cDeg / iv.length) * 12;
      if (step === octJumpStep && t !== 4 && Math.random() < 0.65) octBoost += 12;
      const midi = Math.max(28, Math.min(88, baseOct + octBoost + iv[degIdx]));
      this.patternNotes[t][step] = midi;
      this.patternVels[t][step] = (idx === 0 || step % 4 === 0) ? 0.96 : (0.72 + Math.random() * 0.22);
    });

    if (cyclePatch) {
      const punchyLeadPatches = [0, 1, 3, 5, 6, 7, 10, 13, 14, 15, 16, 17, 19];
      const punchyBassPatches = [0, 1, 2, 3, 4, 6, 7, 14, 18, 19];
      const pool = t === 4 ? punchyBassPatches : t === 6 ? punchyLeadPatches : [0, 1, 2, 3, 6, 8, 9, 12, 13, 17];
      const nextChoices = pool.filter((v) => v !== tr.soundVariant);
      tr.soundVariant = nextChoices[Math.floor(Math.random() * nextChoices.length)] ?? ((tr.soundVariant + 1) % 20);
    }
    tr.muted = false;
    this.syncAudioParams();
    return { trackIdx: t, trackName: CHROMA_TRACK_META[t].name, patchName: SYNTH_PATCH_NAMES[t - 4][tr.soundVariant] };
  }

  undoLick() {
    if (!this._lickUndo) return false;
    const u = this._lickUndo;
    this.patternNotes[u.trackIdx].set(u.notes);
    this.patternVels[u.trackIdx].set(u.vels);
    this.tracks[u.trackIdx].soundVariant = u.soundVariant;
    this._lickUndo = null;
    this.syncAudioParams();
    return true;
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

  _scheduleGameSfx(c, dest, kind, seed = 1, when = 0) {
    const s = ((Math.abs(seed | 0) * 1664525 + 1013904223) >>> 0);
    const r1 = (s & 0xffff) / 65535;
    const r2 = ((s >>> 16) & 0xffff) / 65535;
    const pitchScale = 0.88 + r1 * 0.26;
    const timeScale = 0.85 + r2 * 0.30;

    const makeNoise = (dur) => {
      const len = Math.max(128, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      let x = (s ^ 0x9e3779b9) >>> 0;
      for (let i = 0; i < len; i++) {
        x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
        d[i] = ((x >>> 0) / 2147483648) - 1.0;
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      return src;
    };

    const g = c.createGain();
    g.connect(dest);

    if (kind === 'coin') {
      const f1 = 987.77 * pitchScale;
      const f2 = 1318.51 * pitchScale;
      const dur = 0.34 * timeScale;
      const osc = c.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f1, when);
      osc.frequency.setValueAtTime(f2, when + 0.065 * timeScale);
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.32, when + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, when + dur);
      osc.connect(g);
      osc.start(when);
      osc.stop(when + dur + 0.02);
      return dur + 0.04;
    }

    if (kind === 'jump') {
      const dur = 0.26 * timeScale;
      const osc = c.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(195 * pitchScale, when);
      osc.frequency.exponentialRampToValueAtTime(720 * pitchScale, when + dur * 0.85);
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.30, when + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, when + dur);
      osc.connect(g);
      osc.start(when);
      osc.stop(when + dur + 0.02);
      return dur + 0.04;
    }

    if (kind === 'laser') {
      const dur = 0.24 * timeScale;
      const osc = c.createOscillator();
      const lpf = c.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1550 * pitchScale, when);
      osc.frequency.exponentialRampToValueAtTime(115 * pitchScale, when + dur);
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(4800, when);
      lpf.frequency.exponentialRampToValueAtTime(420, when + dur);
      lpf.Q.value = 3.2;
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.34, when + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, when + dur);
      osc.connect(lpf);
      lpf.connect(g);
      osc.start(when);
      osc.stop(when + dur + 0.02);
      return dur + 0.04;
    }

    if (kind === 'hit') {
      const dur = 0.22 * timeScale;
      const osc = c.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(175 * pitchScale, when);
      osc.frequency.exponentialRampToValueAtTime(42, when + dur * 0.75);
      const nz = makeNoise(dur);
      const bpf = c.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.setValueAtTime(1100 * pitchScale, when);
      bpf.Q.value = 1.4;
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.38, when);
      ng.gain.exponentialRampToValueAtTime(0.001, when + dur * 0.7);
      nz.connect(bpf);
      bpf.connect(ng);
      ng.connect(dest);
      g.gain.setValueAtTime(0.45, when);
      g.gain.exponentialRampToValueAtTime(0.001, when + dur);
      osc.connect(g);
      osc.start(when);
      osc.stop(when + dur + 0.02);
      nz.start(when);
      nz.stop(when + dur + 0.02);
      return dur + 0.04;
    }

    if (kind === 'powerup') {
      const step = 0.055 * timeScale;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      const dur = step * notes.length + 0.16;
      const osc = c.createOscillator();
      osc.type = 'square';
      notes.forEach((f, idx) => osc.frequency.setValueAtTime(f * pitchScale, when + idx * step));
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.28, when + 0.008);
      g.gain.setValueAtTime(0.26, when + step * (notes.length - 1));
      g.gain.exponentialRampToValueAtTime(0.001, when + dur);
      osc.connect(g);
      osc.start(when);
      osc.stop(when + dur + 0.02);
      return dur + 0.04;
    }

    if (kind === 'explode') {
      const dur = 0.62 * timeScale;
      const nz = makeNoise(dur);
      const lpf = c.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(1600 * pitchScale, when);
      lpf.frequency.exponentialRampToValueAtTime(95, when + dur);
      lpf.Q.value = 1.8;
      const sub = c.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(112 * pitchScale, when);
      sub.frequency.exponentialRampToValueAtTime(28, when + dur * 0.8);
      const sg = c.createGain();
      sg.gain.setValueAtTime(0.42, when);
      sg.gain.exponentialRampToValueAtTime(0.001, when + dur * 0.85);
      sub.connect(sg);
      sg.connect(dest);
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.46, when + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, when + dur);
      nz.connect(lpf);
      lpf.connect(g);
      nz.start(when);
      nz.stop(when + dur + 0.02);
      sub.start(when);
      sub.stop(when + dur + 0.02);
      return dur + 0.05;
    }

    if (kind === 'alarm') {
      const dur = 0.56 * timeScale;
      const o1 = c.createOscillator();
      const o2 = c.createOscillator();
      const lpf = c.createBiquadFilter();
      o1.type = 'sawtooth';
      o2.type = 'sawtooth';
      o1.frequency.setValueAtTime(220 * pitchScale, when);
      o2.frequency.setValueAtTime(223.2 * pitchScale, when);
      o1.frequency.linearRampToValueAtTime(311.1 * pitchScale, when + dur * 0.45);
      o2.frequency.linearRampToValueAtTime(314.8 * pitchScale, when + dur * 0.45);
      o1.frequency.linearRampToValueAtTime(185 * pitchScale, when + dur);
      o2.frequency.linearRampToValueAtTime(187.5 * pitchScale, when + dur);
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(1900, when);
      lpf.Q.value = 2.6;
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.24, when + 0.03);
      g.gain.setValueAtTime(0.22, when + dur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.001, when + dur);
      o1.connect(lpf);
      o2.connect(lpf);
      lpf.connect(g);
      o1.start(when);
      o2.start(when);
      o1.stop(when + dur + 0.02);
      o2.stop(when + dur + 0.02);
      return dur + 0.04;
    }

    // Default: 'blip' UI select / dialogue tick
    const dur = 0.095 * timeScale;
    const osc = c.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(840 * pitchScale, when);
    osc.frequency.setValueAtTime(1120 * pitchScale, when + 0.032 * timeScale);
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(0.30, when + 0.003);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    osc.connect(g);
    osc.start(when);
    osc.stop(when + dur + 0.02);
    return dur + 0.03;
  }

  playGameSfx(kind, seed = 1) {
    this.ensureAudio();
    const out = this.masterClip || this.ctx.destination;
    this._scheduleGameSfx(this.ctx, out, kind, seed, this.ctx.currentTime + 0.005);
  }

  async renderGameSfxWav(kind, seed = 1, sampleRate = 44100) {
    const OfflineAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OfflineAC) throw new Error('OfflineAudioContext unavailable in this browser.');
    const probeLen = Math.ceil(sampleRate * 0.95);
    const off = new OfflineAC(2, probeLen, sampleRate);
    const dur = this._scheduleGameSfx(off, off.destination, kind, seed, 0.004);
    const rendered = await off.startRendering();
    const frames = Math.min(rendered.length, Math.max(2048, Math.ceil((dur + 0.02) * sampleRate)));
    return encodeStereoWav16(rendered, 0, frames);
  }

  async renderSeamlessGameLoopWav(bars = 2, sampleRate = 44100) {
    const OfflineAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OfflineAC) throw new Error('OfflineAudioContext unavailable in this browser.');
    const clampedBars = Math.max(1, Math.min(8, Math.round(bars || 2)));
    const warmupBars = 1;
    const totalBars = clampedBars + warmupBars;
    const bpm = Math.max(60, Math.min(185, this.bpm));
    const baseStep = (60 / bpm) * 0.25;
    const barSec = baseStep * 16;
    const startFrame = Math.round(warmupBars * barSec * sampleRate);
    const loopFrames = Math.round(clampedBars * barSec * sampleRate);
    const totalFrames = startFrame + loopFrames + Math.round(0.25 * sampleRate);

    const clone = new ChromaWebEngine();
    clone.importBeatJson(this.exportBeatJson());
    clone.ctx = new OfflineAC(2, totalFrames, sampleRate);
    clone._buildGraph();

    let when = 0.002;
    for (let bar = 0; bar < totalBars; bar++) {
      for (let step = 0; step < 16; step++) {
        clone._fireStepAt(step, when);
        const swingMul = (step & 1) === 0 ? (1 + clone.swing * 0.44) : (1 - clone.swing * 0.44);
        when += baseStep * swingMul;
      }
    }

    const rendered = await clone.ctx.startRendering();
    return {
      wavBytes: encodeStereoWav16(rendered, startFrame, loopFrames),
      bars: clampedBars,
      bpm: Math.round(bpm),
      sampleRate,
      loopSeconds: +(clampedBars * barSec).toFixed(3),
      loopFrames
    };
  }

  loadGameBgmTemplate(templateId) {
    const tpl = GAME_BGM_TEMPLATES.find((t) => t.id === templateId) || GAME_BGM_TEMPLATES[0];
    this.clearPattern();
    this.bpm = tpl.bpm;
    this.swing = tpl.swing;
    this.rootMidi = tpl.rootMidi;
    this.scaleIdx = tpl.scaleIdx;
    this.atonality = 0.0;
    this.subPitchSemi = 0;
    this.beatPitchSemi = 0;
    this.verbMix = tpl.verbMix;
    this.delayMix = tpl.delayMix;
    this.masterCutoff = 0.94;
    this.masterResonance = 0.20;
    this.masterSubSlam = 0.32;
    this.masterFold = 0.08;

    this.tracks.forEach((tr, i) => {
      tr.muted = false;
      tr.atonality = 0.0;
      tr.drive = 0.08;
      tr.pitchSemi = 0;
      tr.soundVariant = tpl.variants[i];
      if (tpl.volumes && tpl.volumes[i] != null) tr.volume = tpl.volumes[i];
    });
    for (let t = 0; t < 8; t++) {
      const row = tpl.notes[t] || [];
      for (let s = 0; s < 16; s++) {
        this.patternNotes[t][s] = row[s] || 0;
        this.patternVels[t][s] = (t === 2 && (s % 2 === 0)) ? 0.48 : 0.92;
      }
    }
    this.syncAudioParams();
    return tpl;
  }
}

export function encodeStereoWav16(audioBuffer, startFrame = 0, frameCount = null) {
  const sr = audioBuffer.sampleRate;
  const ch0 = audioBuffer.getChannelData(0);
  const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : ch0;
  const s0 = Math.max(0, Math.min(audioBuffer.length, startFrame | 0));
  const len = Math.max(1, Math.min(audioBuffer.length - s0, (frameCount ?? (audioBuffer.length - s0)) | 0));

  let peak = 0;
  for (let i = 0; i < len; i++) {
    const a = Math.abs(ch0[s0 + i]);
    const b = Math.abs(ch1[s0 + i]);
    if (a > peak) peak = a;
    if (b > peak) peak = b;
  }
  const gain = peak > 0.92 ? (0.92 / peak) : 1.0;

  const dataBytes = len * 4;
  const buf = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buf);
  const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  let pos = 44;
  for (let i = 0; i < len; i++) {
    const l = Math.max(-1, Math.min(1, ch0[s0 + i] * gain));
    const r = Math.max(-1, Math.min(1, ch1[s0 + i] * gain));
    view.setInt16(pos, l < 0 ? Math.round(l * 32768) : Math.round(l * 32767), true);
    view.setInt16(pos + 2, r < 0 ? Math.round(r * 32768) : Math.round(r * 32767), true);
    pos += 4;
  }
  return new Uint8Array(buf);
}

export const GAME_SFX_CATALOG = [
  { id: 'coin', label: 'COIN', desc: '2-tone retro pickup chime' },
  { id: 'jump', label: 'JUMP', desc: 'Rising square pitch sweep' },
  { id: 'laser', label: 'LASER', desc: 'Filtered saw blaster zap' },
  { id: 'hit', label: 'HIT', desc: 'Sub thump + impact noise' },
  { id: 'powerup', label: 'POWERUP', desc: '5-step ascending triad arp' },
  { id: 'explode', label: 'EXPLODE', desc: 'Low-pass noise + sub drop' },
  { id: 'blip', label: 'UI BLIP', desc: 'Menu select / dialogue tick' },
  { id: 'alarm', label: 'ALARM', desc: 'Detuned boss warning swell' }
];

export const GAME_BGM_TEMPLATES = [
  {
    id: 'boss',
    name: '8-BIT BOSS BATTLE',
    tag: '148 BPM / C Minor',
    bpm: 148,
    swing: 0.02,
    rootMidi: 48,
    scaleIdx: 0,
    verbMix: 0.22,
    delayMix: 0.18,
    variants: [8, 8, 8, 8, 0, 18, 17, 19],
    volumes: [0.84, 0.72, 0.44, 0.56, 0.78, 0.54, 0.56, 0.36],
    notes: [
      [36, 0, 0, 36, 0, 0, 36, 0, 36, 0, 36, 0, 0, 36, 0, 0],
      [0, 0, 0, 0, 36, 0, 0, 0, 0, 0, 0, 0, 36, 0, 0, 36],
      [36, 36, 36, 36, 36, 36, 36, 36, 36, 36, 36, 36, 36, 36, 36, 36],
      [0, 0, 0, 0, 0, 0, 0, 36, 0, 0, 0, 0, 0, 0, 36, 0],
      [36, 0, 36, 0, 39, 0, 36, 0, 43, 0, 41, 0, 39, 0, 34, 0],
      [48, 0, 0, 0, 0, 0, 51, 0, 55, 0, 0, 0, 53, 0, 0, 0],
      [72, 75, 79, 75, 72, 0, 70, 72, 75, 79, 82, 79, 77, 75, 74, 70],
      [60, 0, 0, 0, 0, 0, 0, 0, 58, 0, 0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 'overworld',
    name: 'PIXEL OVERWORLD',
    tag: '124 BPM / C Major',
    bpm: 124,
    swing: 0.06,
    rootMidi: 48,
    scaleIdx: 1,
    verbMix: 0.24,
    delayMix: 0.20,
    variants: [2, 2, 2, 2, 4, 18, 17, 1],
    volumes: [0.80, 0.66, 0.42, 0.48, 0.72, 0.56, 0.52, 0.34],
    notes: [
      [36, 0, 0, 0, 36, 0, 0, 0, 36, 0, 0, 0, 36, 0, 36, 0],
      [0, 0, 0, 0, 36, 0, 0, 0, 0, 0, 0, 0, 36, 0, 0, 0],
      [0, 0, 36, 0, 0, 0, 36, 0, 0, 0, 36, 0, 0, 0, 36, 36],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 36, 0, 0, 0, 0],
      [36, 0, 0, 43, 0, 0, 41, 0, 43, 0, 0, 36, 0, 0, 38, 0],
      [48, 0, 0, 0, 53, 0, 0, 0, 55, 0, 0, 0, 52, 0, 0, 0],
      [72, 0, 76, 79, 84, 0, 79, 76, 74, 0, 77, 79, 76, 0, 72, 0],
      [60, 0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 'dungeon',
    name: 'CYBER DUNGEON',
    tag: '112 BPM / C Phrygian',
    bpm: 112,
    swing: 0.04,
    rootMidi: 48,
    scaleIdx: 2,
    verbMix: 0.42,
    delayMix: 0.34,
    variants: [6, 6, 6, 6, 1, 13, 9, 10],
    volumes: [0.82, 0.64, 0.36, 0.50, 0.80, 0.48, 0.48, 0.46],
    notes: [
      [36, 0, 0, 0, 0, 0, 36, 0, 0, 0, 36, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 36, 0, 0, 0, 0, 0, 0, 0, 36, 0, 0, 0],
      [36, 0, 36, 0, 36, 0, 36, 36, 36, 0, 36, 0, 36, 0, 36, 0],
      [0, 0, 0, 36, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 36, 0],
      [36, 0, 0, 37, 0, 0, 36, 0, 43, 0, 0, 37, 0, 0, 36, 0],
      [48, 0, 0, 0, 0, 0, 0, 0, 49, 0, 0, 0, 0, 0, 0, 0],
      [72, 0, 0, 73, 0, 79, 0, 0, 75, 0, 73, 0, 72, 0, 67, 0],
      [60, 0, 0, 0, 0, 0, 0, 0, 61, 0, 0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 'menu',
    name: 'SCI-FI TITLE MENU',
    tag: '96 BPM / C Dorian',
    bpm: 96,
    swing: 0.08,
    rootMidi: 48,
    scaleIdx: 3,
    verbMix: 0.48,
    delayMix: 0.36,
    variants: [4, 4, 4, 4, 2, 13, 3, 5],
    volumes: [0.68, 0.50, 0.34, 0.36, 0.70, 0.60, 0.46, 0.54],
    notes: [
      [36, 0, 0, 0, 0, 0, 0, 0, 36, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 36, 0, 0, 0],
      [0, 0, 36, 0, 0, 0, 36, 0, 0, 0, 36, 0, 0, 0, 36, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [36, 0, 0, 0, 0, 0, 41, 0, 43, 0, 0, 0, 0, 0, 38, 0],
      [48, 0, 0, 0, 0, 0, 0, 0, 53, 0, 0, 0, 0, 0, 0, 0],
      [72, 0, 0, 75, 0, 0, 79, 0, 0, 0, 77, 0, 74, 0, 0, 0],
      [60, 0, 0, 0, 0, 0, 0, 0, 62, 0, 0, 0, 0, 0, 0, 0]
    ]
  }
];
