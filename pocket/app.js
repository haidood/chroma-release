// Chroma Pocket v0.2.0: Web & iOS Installable PWA UI Controller

import {
  CHROMA_TRACK_META,
  MUSICAL_SCALES,
  DRUM_KIT_NAMES,
  SYNTH_PATCH_NAMES,
  PRESET_CATEGORIES,
  FACTORY_PRESETS
} from './presets.js';
import { ChromaWebEngine, GAME_SFX_CATALOG, GAME_BGM_TEMPLATES } from './engine.js';

const POCKET_VERSION = '0.3.7';
const POCKET_BUILD = 12;
const CLOUD_API_BASE = 'https://chroma-pocket-beats.chromaaudio.workers.dev';
const CLIENT_PLATFORM = /iPad|iPhone|iPod/i.test(navigator.userAgent) ? 'IOS' : 'WEB';
const SUITE_URL = 'https://chromaaudiosuite.com/';
const FREE_PLUGINS_URL = 'https://chromaaudiosuite.com/#free';
const MIX_PACK_URL = 'https://chromaaudiosuite.com/buy?sku=CHRM-SUPPORTER-5';
const FULL_SUITE_URL = 'https://chromaaudiosuite.com/buy';
const POCKET_WEB_URL = 'https://chromaaudiosuite.com/pocket/';
const APK_URL = 'https://raw.githubusercontent.com/haidood/chroma-release/main/precompiled/ChromaPocket_v0.3.0_Android.apk';
const IPA_URL = 'https://github.com/haidood/chroma-release/releases/download/pocket-v0.2.6/ChromaPocket_v0.2.6_iOS_unsigned.ipa';
const ALTSTORE_URL = 'altstore://source?url=https://haidood.github.io/chroma-release/altstore_source.json';
const MANIFEST_URLS = [
  '../pocket_manifest.json',
  'https://raw.githubusercontent.com/haidood/chroma-release/main/pocket_manifest.json'
];
const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

const engine = new ChromaWebEngine();
let masterKnobMode = true;
let activeTab = 0;
let grooveIdx = 0;
let animPhase = 0;
let animCounter = 0;

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Unlock iOS Safari AudioContext on first user gesture anywhere
['touchstart', 'pointerdown', 'mousedown'].forEach((ev) => {
  window.addEventListener(ev, () => engine.ensureAudio(), { once: true, passive: true });
});

// Check URL #beat=... share payload
function tryLoadBeatFromHash() {
  try {
    const h = window.location.hash || '';
    if (h.startsWith('#beat=')) {
      const json = decodeURIComponent(escape(atob(h.slice(6))));
      const obj = JSON.parse(json);
      engine.importBeatJson(obj);
      return true;
    }
  } catch (_) {}
  return false;
}
const loadedFromHash = tryLoadBeatFromHash();

// ==================== DOM REFS ====================
const scopeCanvas = document.getElementById('scopeCanvas');
const crystalCanvas = document.getElementById('crystalCanvas');
const playBtn = document.getElementById('playBtn');
const rndBtn = document.getElementById('rndBtn');
const updBtn = document.getElementById('updBtn');
const shareBtn = document.getElementById('shareBtn');
let latestManifest = null;
const brandBtn = document.getElementById('brandBtn');
const bpmVal = document.getElementById('bpmVal');
const grooveBtn = document.getElementById('grooveBtn');
const soundBtn = document.getElementById('soundBtn');
const scaleBtn = document.getElementById('scaleBtn');
const trackStrip = document.getElementById('trackStrip');
const knobDeck = document.getElementById('knobDeck');
const padGrid = document.getElementById('padGrid');
const seqWrap = document.getElementById('seqWrap');
const mixGrid = document.getElementById('mixGrid');
const fxPane = document.getElementById('fxPane');
const beatHubList = document.getElementById('beatHubList');

const modalBack = document.getElementById('modalBack');
const modalTitle = document.getElementById('modalTitle');
const modalChips = document.getElementById('modalChips');
const modalBody = document.getElementById('modalBody');
document.getElementById('modalClose').onclick = () => modalBack.classList.remove('open');
modalBack.onclick = (e) => { if (e.target === modalBack) modalBack.classList.remove('open'); };

// ==================== ROTARY KNOBS ====================
function createKnob(label, defVal, accent, formatter, onChange) {
  const slot = document.createElement('div');
  slot.className = 'knob-slot';
  const cv = document.createElement('canvas');
  slot.appendChild(cv);

  const state = { label, value: defVal, accent, formatter, onChange, dragging: false };

  function draw() {
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth || 64;
    const h = cv.clientHeight || 68;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = 25;
    const r = Math.min(w * 0.30, 17);
    const arcR = r + 4;
    const startA = 0.75 * Math.PI;
    const fullSweep = 1.5 * Math.PI;

    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1F242E';
    ctx.beginPath();
    ctx.arc(cx, cy, arcR, startA, startA + fullSweep);
    ctx.stroke();

    if (state.value > 0.002) {
      ctx.strokeStyle = state.accent;
      ctx.beginPath();
      ctx.arc(cx, cy, arcR, startA, startA + fullSweep * state.value);
      ctx.stroke();
    }

    const grad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, 1, cx, cy, r * 1.2);
    grad.addColorStop(0, '#232833');
    grad.addColorStop(0.6, '#12151C');
    grad.addColorStop(1, '#07090D');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = state.dragging ? '#FFFFFF' : '#566073';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    const ang = startA + fullSweep * state.value;
    ctx.strokeStyle = '#EDF2F8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r * 0.28, cy + Math.sin(ang) * r * 0.28);
    ctx.lineTo(cx + Math.cos(ang) * r * 0.85, cy + Math.sin(ang) * r * 0.85);
    ctx.stroke();

    const px = cx + Math.cos(ang) * arcR;
    const py = cy + Math.sin(ang) * arcR;
    ctx.fillStyle = 'rgba(214,232,255,0.32)';
    ctx.beginPath();
    ctx.arc(px, py, state.dragging ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(px, py, state.dragging ? 2.6 : 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.font = 'bold 8.5px ui-monospace, Menlo, monospace';
    ctx.fillStyle = '#8993A4';
    ctx.fillText(state.label, cx, h - 12);
    ctx.fillStyle = '#EDF2F8';
    ctx.fillText(state.formatter(state.value), cx, h - 2);
  }

  let startY = 0;
  let startVal = 0;
  let lastTap = 0;
  let moved = false;

  slot.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    slot.setPointerCapture(e.pointerId);
    state.dragging = true;
    moved = false;
    startY = e.clientY;
    startVal = state.value;
    draw();
  });
  slot.addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    const dy = startY - e.clientY;
    if (Math.abs(dy) > 4) moved = true;
    state.value = Math.max(0, Math.min(1, startVal + dy / 100));
    state.onChange(state.value);
    draw();
  });
  const endDrag = () => {
    if (!state.dragging) return;
    state.dragging = false;
    const now = Date.now();
    if (!moved) {
      if (now - lastTap < 280) {
        state.value = defVal;
        state.onChange(state.value);
        lastTap = 0;
      } else {
        lastTap = now;
      }
    }
    draw();
  };
  slot.addEventListener('pointerup', endDrag);
  slot.addEventListener('pointercancel', endDrag);

  state.el = slot;
  state.draw = draw;
  return state;
}

const kCutoff = createKnob('CUTOFF', 0.92, '#EDF2F8', (v) => fmtFilterHz(v), (v) => {
  if (masterKnobMode) {
    engine.masterCutoff = v;
    syncGlobalFilterBar();
  } else {
    engine.tracks[engine.activeTrackIdx].cutoff = v;
  }
  engine.syncAudioParams();
});
const kReso = createKnob('RESO', 0.24, '#EDF2F8', (v) => `${Math.round(v * 100)}%`, (v) => {
  if (masterKnobMode) {
    engine.masterResonance = v;
    syncGlobalFilterBar();
  } else {
    engine.tracks[engine.activeTrackIdx].resonance = v;
  }
  engine.syncAudioParams();
});
const kFold = createKnob('FOLD', 0.08, '#EDF2F8', (v) => `${Math.round(v * 100)}%`, (v) => {
  if (masterKnobMode) engine.masterFold = v;
  else engine.tracks[engine.activeTrackIdx].toneOrFold = v;
  engine.syncAudioParams();
});
const kAtonal = createKnob('ATONAL', 0.0, '#D6E8FF', (v) => `${Math.round(v * 100)}%`, (v) => {
  if (masterKnobMode) engine.atonality = v;
  else engine.tracks[engine.activeTrackIdx].atonality = v;
});
const kSwing = createKnob('SWING', 0.08, '#D6E8FF', (v) => `${Math.round(50 + v * 25)}%`, (v) => {
  engine.swing = v;
});
const kSpace = createKnob('SPACE', 0.34, '#EDF2F8', (v) => `${Math.round(v * 100)}%`, (v) => {
  if (masterKnobMode) engine.verbMix = v;
  else engine.tracks[engine.activeTrackIdx].reverbSend = v;
  engine.syncAudioParams();
});
[kCutoff, kReso, kFold, kAtonal, kSwing, kSpace].forEach((k) => knobDeck.appendChild(k.el));

function syncKnobs() {
  kSwing.value = engine.swing;
  if (masterKnobMode) {
    kCutoff.accent = '#EDF2F8';
    kReso.accent = '#EDF2F8';
    kFold.accent = '#EDF2F8';
    kAtonal.accent = '#D6E8FF';
    kAtonal.label = 'ATONAL';
    kCutoff.value = engine.masterCutoff;
    kReso.value = engine.masterResonance;
    kFold.value = engine.masterFold;
    kAtonal.value = engine.atonality;
    kSpace.value = engine.verbMix;
  } else {
    const tr = engine.tracks[engine.activeTrackIdx];
    const acc = tr.meta.accent;
    kCutoff.accent = acc;
    kReso.accent = acc;
    kFold.accent = acc;
    kAtonal.accent = acc;
    kAtonal.label = 'TRK ATN';
    kCutoff.value = tr.cutoff;
    kReso.value = tr.resonance;
    kFold.value = tr.toneOrFold;
    kAtonal.value = tr.atonality;
    kSpace.value = tr.reverbSend;
  }
  [kCutoff, kReso, kFold, kAtonal, kSwing, kSpace].forEach((k) => k.draw());
  syncGlobalFilterBar();
}

const globalCutSlider = document.getElementById('globalCutSlider');
const globalResoSlider = document.getElementById('globalResoSlider');
const globalCutVal = document.getElementById('globalCutVal');
function fmtFilterHz(norm) {
  const hz = Math.round(85 + norm * norm * 17900);
  return hz >= 1000 ? `${(hz / 1000).toFixed(1)}kHz` : `${hz}Hz`;
}
function syncGlobalFilterBar() {
  if (globalCutSlider) globalCutSlider.value = String(Math.round((engine.masterCutoff ?? 0.92) * 100));
  if (globalResoSlider) globalResoSlider.value = String(Math.round((engine.masterResonance ?? 0.24) * 100));
  if (globalCutVal) globalCutVal.textContent = fmtFilterHz(engine.masterCutoff ?? 0.92);
}
if (globalCutSlider) {
  globalCutSlider.oninput = () => {
    engine.masterCutoff = Number(globalCutSlider.value) / 100;
    engine.syncAudioParams();
    if (globalCutVal) globalCutVal.textContent = fmtFilterHz(engine.masterCutoff);
    if (masterKnobMode) { kCutoff.value = engine.masterCutoff; kCutoff.draw(); }
  };
}
if (globalResoSlider) {
  globalResoSlider.oninput = () => {
    engine.masterResonance = Number(globalResoSlider.value) / 100;
    engine.syncAudioParams();
    if (masterKnobMode) { kReso.value = engine.masterResonance; kReso.draw(); }
  };
}

// ==================== CRYSTALLINE STAGE ====================
crystalCanvas.addEventListener('pointerdown', handleCrystalTouch);
crystalCanvas.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') handleCrystalTouch(e); });
function handleCrystalTouch(e) {
  const rect = crystalCanvas.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  const y = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
  if (masterKnobMode) {
    engine.masterCutoff = x;
    engine.masterFold = y;
  } else {
    engine.tracks[engine.activeTrackIdx].cutoff = x;
    engine.tracks[engine.activeTrackIdx].toneOrFold = y;
  }
  engine.syncAudioParams();
  syncKnobs();
}

function drawCrystalAndScope() {
  engine.sampleScope();
  const energy = Math.min(1, engine.peakL);
  animPhase += engine.isPlaying || energy > 0.01 ? (0.032 + energy * 0.04) : 0.008;

  // Scope
  {
    const dpr = window.devicePixelRatio || 1;
    const w = scopeCanvas.clientWidth || 100;
    const h = scopeCanvas.clientHeight || 30;
    if (scopeCanvas.width !== Math.round(w * dpr) || scopeCanvas.height !== Math.round(h * dpr)) {
      scopeCanvas.width = Math.round(w * dpr);
      scopeCanvas.height = Math.round(h * dpr);
    }
    const ctx = scopeCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#D6E8FF';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    const step = Math.max(1, Math.floor(engine.scopeData.length / Math.max(32, w)));
    let px = 0;
    for (let i = 0; i < engine.scopeData.length; i += step) {
      const x = (i / (engine.scopeData.length - 1)) * w;
      const y = h * 0.5 - Math.max(-0.95, Math.min(0.95, engine.scopeData[i])) * (h * 0.42);
      if (px === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      px++;
    }
    ctx.stroke();
  }

  // Crystal Stage
  if (activeTab === 0) {
    const dpr = window.devicePixelRatio || 1;
    const w = crystalCanvas.clientWidth || 320;
    const h = crystalCanvas.clientHeight || 170;
    if (crystalCanvas.width !== Math.round(w * dpr) || crystalCanvas.height !== Math.round(h * dpr)) {
      crystalCanvas.width = Math.round(w * dpr);
      crystalCanvas.height = Math.round(h * dpr);
    }
    const ctx = crystalCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const xNorm = masterKnobMode ? engine.masterCutoff : engine.tracks[engine.activeTrackIdx].cutoff;
    const yNorm = masterKnobMode ? engine.masterFold : engine.tracks[engine.activeTrackIdx].toneOrFold;
    const atonal = engine.atonality;
    const cx = w * 0.5 + (xNorm - 0.5) * 14;
    const cy = h * 0.5 + (0.5 - yNorm) * 10;

    // 3D Terrain horizon
    const rows = 8;
    const cols = 14;
    const pts = [];
    for (let r = 0; r < rows; r++) {
      const depth = r / (rows - 1);
      const persp = 0.42 + depth * 0.9;
      const baseY = h * 0.34 + depth * depth * (h * 0.62);
      const rowPts = [];
      for (let c = 0; c < cols; c++) {
        const u = (c / (cols - 1)) - 0.5;
        const sSample = engine.scopeData[(c * 16) & 255] || 0;
        const hill = Math.sin(u * 6.2 + animPhase * 0.7 + r * 0.65) * Math.cos(r * 0.5 - animPhase * 0.35);
        const disp = (hill * (0.45 + yNorm * 0.8) + sSample * 0.9) * (10 + depth * 18);
        rowPts.push([cx + u * w * 1.18 * persp, baseY - disp]);
      }
      pts.push(rowPts);
    }
    ctx.lineWidth = 0.85;
    for (let r = 0; r < rows; r++) {
      ctx.strokeStyle = `rgba(170,184,208,${(22 + r * 6) / 255})`;
      ctx.beginPath();
      for (let c = 0; c < cols; c++) {
        if (c === 0) ctx.moveTo(pts[r][c][0], pts[r][c][1]);
        else ctx.lineTo(pts[r][c][0], pts[r][c][1]);
      }
      ctx.stroke();
    }

    // 1b. Harmonic Waveform Horizon Ribbon
    ctx.strokeStyle = 'rgba(123,224,255,0.58)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const waveCols = 64;
    for (let c = 0; c < waveCols; c++) {
      const u = c / (waveCols - 1);
      const wx = 8 + u * (w - 16);
      const sVal = engine.scopeData[(c * 4) & 255] || 0;
      const wy = h * 0.34 - sVal * (14 + energy * 18);
      if (c === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();

    // 2. DarkHeart Sub-Reactor Shockwave + Orbital Rings
    const baseR = Math.min(w, h) * 0.215;
    const slam = Math.max(0, Math.min(1, engine.masterSubSlam ?? 0.35));
    const subPulse = Math.max(engine.subEnergy || 0, energy * 0.45);
    const subGlow = Math.min(1, subPulse * (0.45 + slam * 1.15));
    if (slam > 0.03 || subPulse > 0.03) {
      const reactorR = baseR * (0.62 + subGlow * 0.85 + slam * 0.22);
      ctx.fillStyle = `rgba(232,62,107,${(0.08 + subGlow * 0.26).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(cx, cy, reactorR * 0.88, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(232,62,107,${(0.25 + subGlow * 0.68).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, reactorR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(255,122,162,${(0.14 + subGlow * 0.46).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(cx, cy, reactorR * 1.28, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.lineWidth = 0.85;
    ctx.strokeStyle = 'rgba(200,212,230,0.28)';
    ctx.beginPath(); ctx.ellipse(cx, cy, baseR * 0.56, baseR * 0.38, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, baseR * 0.92, baseR * 0.66, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, baseR * 1.24, 0, Math.PI * 2); ctx.stroke();

    const activeSpoke = engine.isPlaying ? (engine.currentStep % 12) : -1;
    const rotOffset = (xNorm - 0.5) * 0.35 + Math.sin(animPhase * 0.45) * atonal * 0.14;
    for (let i = 0; i < 12; i++) {
      const twist = atonal > 0.01 ? atonal * 0.24 * ((i & 1) ? -1.25 : 1) * Math.sin(i * 1.7 + animPhase * 0.3) : 0;
      const ang = -Math.PI * 0.5 + i * ((2 * Math.PI) / 12) + rotOffset + twist;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const px = -sa, py = ca;
      const isKey = (i === 0 || i === 2 || i === 4 || i === 7);
      const isBeat = (i === activeSpoke);
      const pulse = isBeat ? (0.28 + energy * 0.35) : (energy * 0.16);
      const innerR = baseR * (0.72 - atonal * 0.08);
      const outerWarp = atonal > 0.01 ? (1 + Math.sin(i * 2.3) * atonal * 0.18) : 1;
      const outerR = baseR * (isKey ? 1.62 : 1.22) * (1 + yNorm * 0.24 + pulse) * outerWarp;
      const halfW = baseR * (isKey ? 0.18 : 0.12);
      const midR = innerR + (outerR - innerR) * 0.42;
      const ridgeR = innerR + (outerR - innerR) * 0.56;

      const xB = cx + ca * innerR, yB = cy + sa * innerR;
      const xT = cx + ca * outerR, yT = cy + sa * outerR;
      const xG = cx + ca * ridgeR, yG = cy + sa * ridgeR;
      const xL = cx + ca * midR + px * halfW, yL = cy + sa * midR + py * halfW;
      const xR = cx + ca * midR - px * halfW, yR = cy + sa * midR - py * halfW;

      ctx.fillStyle = (atonal > 0.35 && i % 3 === 0) ? '#D4ECFF' : (isKey || isBeat ? '#EAF2FC' : '#9AA8BC');
      ctx.beginPath(); ctx.moveTo(xT, yT); ctx.lineTo(xL, yL); ctx.lineTo(xG, yG); ctx.closePath(); ctx.fill();

      ctx.fillStyle = (isKey || isBeat) ? '#596475' : '#313946';
      ctx.beginPath(); ctx.moveTo(xB, yB); ctx.lineTo(xL, yL); ctx.lineTo(xG, yG); ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#0A0D13';
      ctx.beginPath(); ctx.moveTo(xT, yT); ctx.lineTo(xR, yR); ctx.lineTo(xB, yB); ctx.lineTo(xG, yG); ctx.closePath(); ctx.fill();

      ctx.strokeStyle = isKey || isBeat ? 'rgba(244,248,255,0.9)' : 'rgba(244,248,255,0.5)';
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(xT, yT); ctx.lineTo(xL, yL); ctx.lineTo(xB, yB); ctx.lineTo(xR, yR); ctx.closePath(); ctx.stroke();

      if (isKey || isBeat) {
        ctx.fillStyle = 'rgba(234,242,255,0.24)';
        ctx.beginPath(); ctx.arc(xT, yT, 7 + energy * 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(xT, yT, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    const rx = xNorm * w;
    const ry = (1 - yNorm) * h;
    ctx.strokeStyle = 'rgba(237,242,248,0.45)';
    ctx.beginPath(); ctx.arc(rx, ry, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(rx, ry, 2, 0, Math.PI * 2); ctx.fill();

    ctx.font = 'bold 9px ui-monospace, Menlo, monospace';
    ctx.fillStyle = '#8993A4';
    ctx.textAlign = 'left';
    ctx.fillText('09 // CRYSTAL LATTICE', 10, 14);
    ctx.textAlign = 'right';
    const atTxt = atonal > 0.02 ? `ATONAL ${Math.round(atonal * 100)}%  ` : '';
    const slamTxt = `SLAM ${Math.round((engine.masterSubSlam ?? 0.35) * 100)}%  `;
    ctx.fillText(`${atTxt}${slamTxt}CUT ${Math.round(xNorm * 100)}%  FOLD ${Math.round(yNorm * 100)}%`, w - 10, 14);
  }

  if (activeTab === 1 && (animCounter++ % 3 === 0)) {
    updateSeqPlayhead();
  }
  requestAnimationFrame(drawCrystalAndScope);
}

// ==================== TRACK STRIP + PADS + SEQ + MIX + FX ====================
function buildTrackStrip() {
  trackStrip.innerHTML = '';
  const mBtn = document.createElement('button');
  mBtn.className = `pill-btn track-btn ${masterKnobMode ? 'active' : ''}`;
  mBtn.textContent = 'MASTER';
  mBtn.onclick = () => { masterKnobMode = true; buildTrackStrip(); syncKnobs(); refreshUi(); if (activeTab === 4) buildFxPane(); };
  trackStrip.appendChild(mBtn);

  CHROMA_TRACK_META.forEach((m) => {
    const tr = engine.tracks[m.index];
    const b = document.createElement('button');
    const sel = !masterKnobMode && engine.activeTrackIdx === m.index;
    b.className = `pill-btn track-btn ${sel ? 'active' : ''} ${tr.muted ? 'muted' : ''}`;
    b.textContent = `${m.index + 1} ${m.name}`;
    b.onclick = () => { masterKnobMode = false; engine.activeTrackIdx = m.index; buildTrackStrip(); buildPads(); syncKnobs(); refreshUi(); if (activeTab === 4) buildFxPane(); };
    b.oncontextmenu = (e) => { e.preventDefault(); tr.muted = !tr.muted; engine.syncAudioParams(); buildTrackStrip(); };
    trackStrip.appendChild(b);
  });
}

const PAD_KEYS = ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'];
let padStrumActive = false;
let padStrumLastIdx = -1;
let padFilterMode = false;
let padDragFlt = null;

function firePadIndex(i, btnEl) {
  const trIdx = engine.activeTrackIdx;
  const res = engine.triggerLivePad(trIdx, i, 0.94);
  if (btnEl) {
    const cls = res.recordedStep >= 0 ? 'rec-flash' : 'lit';
    btnEl.classList.add(cls);
    setTimeout(() => btnEl.classList.remove(cls), 145);
  }
  if (res.recordedStep >= 0 && activeTab === 1) {
    updateSeqPlayhead();
  }
}

function buildPads() {
  padGrid.innerHTML = '';
  const trIdx = engine.activeTrackIdx;
  const tr = engine.tracks[trIdx];
  const isDrum = CHROMA_TRACK_META[trIdx].isDrum;
  for (let i = 0; i < 16; i++) {
    const btn = document.createElement('button');
    btn.className = `pad-btn ${padFilterMode ? 'flt-mode' : ''}`;
    btn.dataset.padIdx = String(i);
    const note = isDrum ? (36 + i) : engine.scaleNoteForPad(i, trIdx);
    const nName = `${NOTE_NAMES[note % 12]}${Math.floor(note / 12) - 1}`;
    const pCut = tr.padCutoffs ? tr.padCutoffs[i] : 1.0;
    const subTxt = padFilterMode ? `FLT ${fmtFilterHz(pCut)}` : CHROMA_TRACK_META[trIdx].name;
    btn.innerHTML = `<span class="kb-hint">${PAD_KEYS[i]}</span>${isDrum ? `HIT ${i + 1}` : nName}<span>${subTxt}</span><div class="pad-flt-bar"><div class="pad-flt-fill" style="width:${Math.round(pCut * 100)}%"></div></div>`;
    let lastPadTap = 0;
    btn.onpointerdown = (e) => {
      e.preventDefault();
      if (padFilterMode) {
        const now = Date.now();
        if (now - lastPadTap < 280) {
          engine.setPadFilter(trIdx, i, 1.0);
          buildPads();
          firePadIndex(i, padGrid.querySelector(`[data-pad-idx="${i}"]`));
          lastPadTap = 0;
          return;
        }
        lastPadTap = now;
        btn.setPointerCapture(e.pointerId);
        padDragFlt = { idx: i, btn, startY: e.clientY, startVal: tr.padCutoffs ? tr.padCutoffs[i] : 1.0, lastTrig: 0 };
        firePadIndex(i, btn);
        return;
      }
      padStrumActive = true;
      padStrumLastIdx = i;
      firePadIndex(i, btn);
    };
    btn.onpointermove = (e) => {
      if (!padDragFlt || padDragFlt.idx !== i) return;
      const dy = padDragFlt.startY - e.clientY;
      const nv = engine.setPadFilter(trIdx, i, padDragFlt.startVal + dy / 95);
      const fill = btn.querySelector('.pad-flt-fill');
      const sp = btn.querySelector('span:not(.kb-hint)');
      if (fill) fill.style.width = `${Math.round(nv * 100)}%`;
      if (sp) sp.textContent = `FLT ${fmtFilterHz(nv)}`;
      const now = Date.now();
      if (now - padDragFlt.lastTrig > 140) {
        padDragFlt.lastTrig = now;
        engine.triggerLivePad(trIdx, i, 0.85);
      }
    };
    const endPadFlt = () => { if (padDragFlt && padDragFlt.idx === i) padDragFlt = null; };
    btn.onpointerup = endPadFlt;
    btn.onpointercancel = endPadFlt;
    padGrid.appendChild(btn);
  }
}

// Slide / strum smoothly across scale-locked pads with finger or mouse
padGrid.addEventListener('pointermove', (e) => {
  if (!padStrumActive || padFilterMode) return;
  const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.pad-btn');
  if (!el || el.parentElement !== padGrid) return;
  const idx = parseInt(el.dataset.padIdx || '-1', 10);
  if (idx >= 0 && idx !== padStrumLastIdx) {
    padStrumLastIdx = idx;
    firePadIndex(idx, el);
  }
});
window.addEventListener('pointerup', () => { padStrumActive = false; padStrumLastIdx = -1; padDragFlt = null; });
window.addEventListener('pointercancel', () => { padStrumActive = false; padStrumLastIdx = -1; padDragFlt = null; });

let seqCells = [];
function buildSeq() {
  seqWrap.innerHTML = '';
  seqCells = [];
  for (let t = 0; t < 8; t++) {
    const row = document.createElement('div');
    row.className = 'seq-row';
    const lbl = document.createElement('div');
    lbl.className = `seq-lbl ${engine.activeTrackIdx === t ? 'sel' : ''}`;
    lbl.textContent = `${t + 1} ${CHROMA_TRACK_META[t].name}`;
    lbl.onclick = () => { masterKnobMode = false; engine.activeTrackIdx = t; buildTrackStrip(); buildSeq(); syncKnobs(); };
    row.appendChild(lbl);

    const cellsWrap = document.createElement('div');
    cellsWrap.className = 'seq-cells';
    const rowArr = [];
    for (let s = 0; s < 16; s++) {
      const c = document.createElement('div');
      c.className = `seq-cell ${s % 4 === 0 ? 'bar' : ''} ${engine.patternNotes[t][s] > 0 ? 'on' : ''}`;
      c.onclick = () => {
        engine.toggleStep(t, s);
        c.classList.toggle('on', engine.patternNotes[t][s] > 0);
      };
      rowArr.push(c);
      cellsWrap.appendChild(c);
    }
    seqCells.push(rowArr);
    row.appendChild(cellsWrap);
    seqWrap.appendChild(row);
  }
}

function updateSeqPlayhead() {
  const cur = engine.isPlaying ? engine.currentStep : -1;
  for (let t = 0; t < 8; t++) {
    for (let s = 0; s < 16; s++) {
      const el = seqCells[t]?.[s];
      if (!el) continue;
      el.classList.toggle('on', engine.patternNotes[t][s] > 0);
      el.classList.toggle('playhead', s === cur);
    }
  }
}

function buildMix() {
  mixGrid.innerHTML = '';
  engine.tracks.forEach((tr) => {
    const card = document.createElement('div');
    card.className = 'card';
    const hdr = document.createElement('div');
    hdr.className = 'card-hdr';
    const title = document.createElement('span');
    title.textContent = `${tr.meta.index + 1} ${tr.meta.name}`;
    const muteBtn = document.createElement('button');
    muteBtn.className = 'pill-btn';
    muteBtn.style.height = '22px';
    muteBtn.textContent = tr.muted ? 'MUTE' : 'ON';
    muteBtn.onclick = () => {
      tr.muted = !tr.muted;
      muteBtn.textContent = tr.muted ? 'MUTE' : 'ON';
      engine.syncAudioParams();
      buildTrackStrip();
    };
    const fxBtn = document.createElement('button');
    fxBtn.className = 'pill-btn';
    fxBtn.style.height = '22px';
    fxBtn.textContent = 'FX';
    fxBtn.onclick = () => {
      masterKnobMode = false;
      engine.activeTrackIdx = tr.meta.index;
      buildTrackStrip();
      syncKnobs();
      refreshUi();
      activeTab = 4;
      document.querySelectorAll('#navBar .nav-btn').forEach((b, i) => b.classList.toggle('active', i === 4));
      document.querySelectorAll('.tab-view').forEach((v, i) => v.classList.toggle('active', i === 4));
      buildFxPane();
    };
    hdr.append(title, fxBtn, muteBtn);

    const makeRow = (lbl, normVal, onChg, fmt) => {
      const box = document.createElement('div');
      box.className = 'slider-row';
      const span = document.createElement('span');
      const format = fmt || ((v) => `${Math.round(v * 100)}%`);
      span.textContent = `${lbl} ${format(normVal)}`;
      const inp = document.createElement('input');
      inp.type = 'range'; inp.min = 0; inp.max = 100; inp.value = Math.round(normVal * 100);
      inp.oninput = () => {
        const nv = inp.value / 100;
        onChg(nv);
        span.textContent = `${lbl} ${format(nv)}`;
        engine.syncAudioParams();
      };
      box.append(span, inp);
      return box;
    };

    const s1 = makeRow('LEVEL', tr.volume, (v) => { tr.volume = v; });
    const sPan = makeRow('PAN', (tr.pan + 1) * 0.5, (v) => { tr.pan = v * 2 - 1; }, (v) => {
      const p = Math.round((v * 2 - 1) * 50);
      return p === 0 ? 'C' : (p < 0 ? `L${-p}` : `R${p}`);
    });
    const s2 = makeRow('DELAY', tr.delaySend, (v) => { tr.delaySend = v; });
    const sVerb = makeRow('VERB', tr.reverbSend, (v) => { tr.reverbSend = v; syncKnobs(); });
    const sDrv = makeRow('DRIVE', tr.drive, (v) => { tr.drive = v; });

    card.append(hdr, s1, sPan, s2, sVerb, sDrv);
    mixGrid.appendChild(card);
  });
}

function buildFxPane() {
  fxPane.innerHTML = '';
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

  const makeSliderCard = (title, items) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<div class="card-hdr"><span>${title}</span></div>`;
    const row = document.createElement('div');
    row.className = 'fx-row';
    items.forEach(([lbl, val, onSet, fmt]) => {
      const formatFn = fmt || ((v) => `${Math.round(v * 100)}%`);
      const box = document.createElement('div');
      box.className = 'slider-row';
      const txt = document.createElement('span');
      txt.textContent = `${lbl} ${formatFn(val)}`;
      const inp = document.createElement('input');
      inp.type = 'range'; inp.min = 0; inp.max = 100; inp.value = Math.round(val * 100);
      inp.oninput = () => {
        const nv = inp.value / 100;
        onSet(nv);
        txt.textContent = `${lbl} ${formatFn(nv)}`;
        engine.syncAudioParams();
      };
      box.append(txt, inp);
      row.appendChild(box);
    });
    card.appendChild(row);
    return card;
  };

  // Scope switcher right inside FX tab (MASTER vs individual sample/track)
  const scopeCard = document.createElement('div');
  scopeCard.className = 'card';
  scopeCard.innerHTML = `<div class="card-hdr"><span>FX SCOPE // ${masterKnobMode ? 'MASTER BUS' : `${engine.activeTrackIdx + 1} ${CHROMA_TRACK_META[engine.activeTrackIdx].name}`}</span></div>`;
  const scopeRow = document.createElement('div');
  scopeRow.style.display = 'flex';
  scopeRow.style.flexWrap = 'wrap';
  scopeRow.style.gap = '4px';
  const mPill = document.createElement('button');
  mPill.className = `pill-btn ${masterKnobMode ? 'active' : ''}`;
  mPill.style.height = '24px';
  mPill.textContent = 'MASTER';
  mPill.onclick = () => { masterKnobMode = true; buildTrackStrip(); syncKnobs(); refreshUi(); buildFxPane(); };
  scopeRow.appendChild(mPill);
  CHROMA_TRACK_META.forEach((m) => {
    const b = document.createElement('button');
    const sel = !masterKnobMode && engine.activeTrackIdx === m.index;
    b.className = `pill-btn ${sel ? 'active' : ''}`;
    b.style.height = '24px';
    b.textContent = `${m.index + 1} ${m.name}`;
    b.onclick = () => { masterKnobMode = false; engine.activeTrackIdx = m.index; buildTrackStrip(); buildPads(); syncKnobs(); refreshUi(); buildFxPane(); };
    scopeRow.appendChild(b);
  });
  scopeCard.appendChild(scopeRow);
  fxPane.appendChild(scopeCard);

  if (!masterKnobMode) {
    const tr = engine.tracks[engine.activeTrackIdx];
    const divLabels = ['1/16', '1/8', '3/16', '1/4'];
    fxPane.appendChild(makeSliderCard(`PER-SAMPLE DELAY // ${tr.meta.index + 1} ${tr.meta.name}`, [
      ['SEND', tr.delaySend, (v) => { tr.delaySend = v; }],
      ['TIME', tr.delayTimeDiv / 3, (v) => {
        tr.delayTimeDiv = Math.max(0, Math.min(3, Math.round(v * 3)));
      }, () => divLabels[Math.max(0, Math.min(3, tr.delayTimeDiv | 0))]],
      ['FDBK', tr.delayFb, (v) => { tr.delayFb = v; }]
    ]));

    fxPane.appendChild(makeSliderCard(`PER-SAMPLE PITCH & FILTER // ${tr.meta.name}`, [
      ['PITCH', (tr.pitchSemi + 12) / 24, (v) => {
        tr.pitchSemi = Math.max(-12, Math.min(12, Math.round(v * 24 - 12)));
      }, () => `${tr.pitchSemi >= 0 ? '+' : ''}${tr.pitchSemi}st`],
      ['CUTOFF', tr.cutoff, (v) => { tr.cutoff = v; syncKnobs(); }, (v) => `${Math.round(110 + v * v * 16500)}Hz`],
      ['RESO', tr.resonance, (v) => { tr.resonance = v; syncKnobs(); }],
      ['DECAY', tr.decay, (v) => { tr.decay = v; }]
    ]));

    fxPane.appendChild(makeSliderCard(`PER-SAMPLE SPACE, DRIVE & STEREO // ${tr.meta.name}`, [
      ['VERB SEND', tr.reverbSend, (v) => { tr.reverbSend = v; syncKnobs(); }],
      ['DRIVE', tr.drive, (v) => { tr.drive = v; }],
      ['PAN', (tr.pan + 1) * 0.5, (v) => { tr.pan = v * 2 - 1; }, (v) => {
        const p = Math.round((v * 2 - 1) * 50);
        return p === 0 ? 'C' : (p < 0 ? `L${-p}` : `R${p}`);
      }],
      ['ATONAL', tr.atonality, (v) => { tr.atonality = v; syncKnobs(); }]
    ]));
  } else {
    fxPane.appendChild(makeSliderCard('PITCH & FILTER // SUB <250Hz + BEAT', [
      ['SUB ST', (engine.subPitchSemi + 12) / 24, (v) => {
        engine.subPitchSemi = Math.max(-12, Math.min(12, Math.round(v * 24 - 12)));
      }, () => `${engine.subPitchSemi >= 0 ? '+' : ''}${engine.subPitchSemi}st`],
      ['BEAT ST', (engine.beatPitchSemi + 12) / 24, (v) => {
        engine.beatPitchSemi = Math.max(-12, Math.min(12, Math.round(v * 24 - 12)));
      }, () => `${engine.beatPitchSemi >= 0 ? '+' : ''}${engine.beatPitchSemi}st`],
      ['RESO', engine.masterResonance, (v) => { engine.masterResonance = v; syncKnobs(); }]
    ]));

    fxPane.appendChild(makeSliderCard('CHROMAVERB LITE // STEREO DIFFUSION', [
      ['MIX', engine.verbMix, (v) => { engine.verbMix = v; syncKnobs(); }],
      ['SIZE', engine.verbSize, (v) => { engine.verbSize = v; }],
      ['DAMP', engine.verbDamp, (v) => { engine.verbDamp = v; }]
    ]));

    fxPane.appendChild(makeSliderCard('CHROMADELAY LITE // MASTER BUS RETURN', [
      ['MIX', engine.delayMix, (v) => { engine.delayMix = v; syncKnobs(); }],
      ['TONE', engine.delayTone, (v) => { engine.delayTone = v; }]
    ]));

    fxPane.appendChild(makeSliderCard('CHROMAMASTER + DARKHEART // SUB <220Hz SLAM', [
      ['SUB SLAM', engine.masterSubSlam, (v) => { engine.masterSubSlam = v; engine.syncAudioParams(); }],
      ['DRIVE', engine.masterDrive, (v) => { engine.masterDrive = v; }],
      ['SWING', engine.swing, (v) => { engine.swing = v; syncKnobs(); }],
      ['ATONAL', engine.atonality, (v) => { engine.atonality = v; syncKnobs(); }]
    ]));
  }

  // Mobile Install & Share Card
  const distCard = document.createElement('div');
  distCard.className = 'card';
  distCard.innerHTML = `
    <div class="card-hdr"><span>INSTALL &amp; SHARE CHROMA POCKET</span></div>
    <div class="muted-copy" style="margin-bottom:8px;">
      ${isIOS
        ? (isStandalone
          ? 'Running as an offline Home-Screen app. Tap <b>SHARE</b> in the header anytime to share a link.'
          : '<b>iPhone / iPad Install:</b> In Safari, tap <b>Share</b>, then <b>Add to Home Screen</b> for a full-screen offline icon.')
        : '<b>Mobile &amp; Browser:</b> Send friends this URL for instant browser play, or install the signed Android APK directly.'}
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;">
      <a class="suite-link" style="flex:1;min-width:140px;color:#EDF2F8;border-color:#566073;" href="${APK_URL}">Android APK v${POCKET_VERSION}</a>
      <a class="suite-link" style="flex:1;min-width:140px;color:#D6E8FF;border-color:#566073;" href="${IPA_URL}">iOS .ipa v0.2.6</a>
      <a class="suite-link" style="flex:1;min-width:160px;color:#D6E8FF;" href="${ALTSTORE_URL}">Add AltStore Source</a>
      <button class="pill-btn" id="copyPocketUrlBtn" style="flex:1;min-width:120px;height:34px;">Copy App Link</button>
      <button class="pill-btn" id="checkWebUpdBtn" style="flex:1;min-width:120px;height:34px;">Check Updates</button>
    </div>
  `;
  fxPane.appendChild(distCard);
  distCard.querySelector('#copyPocketUrlBtn').onclick = () => copyShareLink(POCKET_WEB_URL, 'Copied Chroma Pocket link.');
  distCard.querySelector('#checkWebUpdBtn').onclick = () => checkForPocketUpdates(true);

  // Desktop VST Lineage + 1-Tap DAW MIDI Handoff
  const suiteCard = document.createElement('div');
  suiteCard.className = 'card';
  suiteCard.innerHTML = `
    <div class="card-hdr"><span>FINISH THIS BEAT IN YOUR DAW</span></div>
    <div class="muted-copy" style="margin-bottom:8px;">
      Export all 8 tracks as a multi-track <code>.mid</code> file and load the desktop VST3 plugins in Ableton, FL Studio, Reaper, or Logic.
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
      <button class="pill-btn active" id="fxExportWavBtn" style="flex:1;min-width:140px;height:34px;">GAME LOOP .WAV</button>
      <button class="pill-btn" id="fxExportMidBtn" style="flex:1;min-width:125px;height:34px;">EXPORT .MID</button>
      <button class="pill-btn" id="fxEnginesBtn" style="flex:1;min-width:115px;height:34px;">Desktop VSTs</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:6px;">
      <a class="suite-link" style="border-color:#3ce0a8;color:#6cf0be;" href="${FREE_PLUGINS_URL}" target="_blank" rel="noopener">Free Desktop Plugins ($0)</a>
      <a class="suite-link" style="color:#D6E8FF;border-color:#566073;" href="${MIX_PACK_URL}" target="_blank" rel="noopener">Desktop Mix Pack ($5)</a>
      <a class="suite-link" style="color:#EDF2F8;border-color:#566073;" href="${FULL_SUITE_URL}" target="_blank" rel="noopener">Full Desktop Suite: 25 Win / 26 Mac ($15)</a>
    </div>
  `;
  fxPane.appendChild(suiteCard);
  suiteCard.querySelector('#fxExportWavBtn').onclick = () => downloadSeamlessGameLoopWav(2);
  suiteCard.querySelector('#fxExportMidBtn').onclick = () => downloadBeatMidi();
  suiteCard.querySelector('#fxEnginesBtn').onclick = () => openDawHandoffModal('');
}

// ==================== GAME AUDIO BGM LOOP & PROCEDURAL SFX STUDIO ====================
const gameAudioPane = document.getElementById('gameAudioPane');
const gameSfxBtn = document.getElementById('gameSfxBtn');
let activeGameSfxId = 'coin';
let activeGameSfxSeed = 101;
let activeGameTplId = '';

function triggerBlobDownload(bytes, mime, filename) {
  const blob = new Blob([bytes], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

async function downloadSeamlessGameLoopWav(bars = 2) {
  const statusEl = document.getElementById('gameWavStatus');
  if (statusEl) statusEl.textContent = `Rendering ${bars}-bar tail-wrapped 44.1 kHz loop...`;
  try {
    const res = await engine.renderSeamlessGameLoopWav(bars, 44100);
    const base = (activeGameTplId || FACTORY_PRESETS[grooveIdx]?.name || 'chroma_bgm_loop')
      .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    const fname = `${base}_${res.bpm}bpm_${res.bars}bar_loop.wav`;
    triggerBlobDownload(res.wavBytes, 'audio/wav', fname);
    const msg = `Saved ${fname} (${res.loopSeconds}s seamless loop, 16-bit 44.1 kHz stereo WAV)`;
    if (statusEl) statusEl.textContent = msg;
    showArenaToast(msg, 'green');
  } catch (err) {
    const msg = `WAV export error: ${err?.message || err}`;
    if (statusEl) statusEl.textContent = msg;
    showArenaToast(msg, 'cyan');
  }
}

async function downloadGameSfxWav(kind = activeGameSfxId, seed = activeGameSfxSeed) {
  const statusEl = document.getElementById('gameSfxStatus');
  if (statusEl) statusEl.textContent = `Rendering procedural ${kind.toUpperCase()} #${seed}...`;
  try {
    const bytes = await engine.renderGameSfxWav(kind, seed, 44100);
    const fname = `chroma_sfx_${kind}_s${seed}.wav`;
    triggerBlobDownload(bytes, 'audio/wav', fname);
    const msg = `Saved ${fname} (44.1 kHz 16-bit WAV ready for Godot, Unity, Unreal)`;
    if (statusEl) statusEl.textContent = msg;
    showArenaToast(msg, 'green');
  } catch (err) {
    const msg = `SFX WAV error: ${err?.message || err}`;
    if (statusEl) statusEl.textContent = msg;
    showArenaToast(msg, 'cyan');
  }
}

function buildGameAudioPane() {
  if (!gameAudioPane) return;
  gameAudioPane.innerHTML = '';

  const loopCard = document.createElement('div');
  loopCard.className = 'card';
  loopCard.innerHTML = `
    <div class="card-hdr">
      <span>SEAMLESS GAME BGM LOOP EXPORTER</span>
      <span style="color:var(--text-titanium);font-weight:400;">44.1 kHz / 16-BIT WAV</span>
    </div>
    <div class="muted-copy" style="margin-bottom:8px;">
      Renders offline with a 1-bar reverb and delay pre-roll tail wrap so loop seams stay click-free inside Godot, Unity, Unreal Engine, and GameMaker.
    </div>
    <div class="game-tpl-grid" id="gameTplGrid" style="margin-bottom:8px;">
      ${GAME_BGM_TEMPLATES.map((t) => `
        <button class="game-tpl-btn ${activeGameTplId === t.id ? 'active' : ''}" data-tpl="${t.id}">
          ${escHtml(t.name)}
          <small>${escHtml(t.tag)}</small>
        </button>
      `).join('')}
    </div>
    <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px;">
      <button class="pill-btn active" id="gameWav1Btn" style="flex:1;min-width:86px;height:33px;">1-BAR .WAV</button>
      <button class="pill-btn active" id="gameWav2Btn" style="flex:1;min-width:86px;height:33px;">2-BAR .WAV</button>
      <button class="pill-btn active" id="gameWav4Btn" style="flex:1;min-width:86px;height:33px;">4-BAR .WAV</button>
      <button class="pill-btn" id="gameMidBtn" style="flex:1;min-width:78px;height:33px;">EXPORT .MID</button>
    </div>
    <div id="gameWavStatus" style="font-family:var(--mono);font-size:9px;color:var(--text-titanium);">
      Active pattern: ${Math.round(engine.bpm)} BPM (${(4 * 60 / engine.bpm).toFixed(2)}s per bar). Zero signup, royalty-free CC0 export.
    </div>
  `;
  gameAudioPane.appendChild(loopCard);

  loopCard.querySelectorAll('[data-tpl]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.tpl;
      const tpl = engine.loadGameBgmTemplate(id);
      activeGameTplId = tpl.id;
      if (!engine.isPlaying) engine.setPlaying(true);
      syncKnobs(); buildSeq(); buildPads(); refreshUi();
      grooveBtn.textContent = tpl.name;
      buildGameAudioPane();
      showArenaToast(`Loaded ${tpl.name} (${tpl.bpm} BPM)`, 'cyan');
    };
  });
  loopCard.querySelector('#gameWav1Btn').onclick = () => downloadSeamlessGameLoopWav(1);
  loopCard.querySelector('#gameWav2Btn').onclick = () => downloadSeamlessGameLoopWav(2);
  loopCard.querySelector('#gameWav4Btn').onclick = () => downloadSeamlessGameLoopWav(4);
  loopCard.querySelector('#gameMidBtn').onclick = () => downloadBeatMidi();

  const sfxCard = document.createElement('div');
  sfxCard.className = 'card';
  const curSfx = GAME_SFX_CATALOG.find((s) => s.id === activeGameSfxId) || GAME_SFX_CATALOG[0];
  sfxCard.innerHTML = `
    <div class="card-hdr">
      <span>PROCEDURAL GAME SFX SYNTH</span>
      <span id="gameSfxSeedLbl" style="color:var(--ice-cyan);">SEED #${activeGameSfxSeed}</span>
    </div>
    <div class="muted-copy" style="margin-bottom:8px;">
      Tap any pad to synthesize and audition in Web Audio, click Mutate for fresh pitch and decay variations, then export a 16-bit WAV directly to your game project.
    </div>
    <div class="sfx-grid" id="gameSfxGrid" style="margin-bottom:8px;">
      ${GAME_SFX_CATALOG.map((s) => `
        <button class="sfx-pad ${activeGameSfxId === s.id ? 'active' : ''}" data-sfx="${s.id}">
          ${escHtml(s.label)}
          <span>${escHtml(s.desc.split(' ').slice(0, 2).join(' '))}</span>
        </button>
      `).join('')}
    </div>
    <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px;">
      <button class="pill-btn" id="gameSfxPlayBtn" style="flex:1;min-width:90px;height:33px;">PLAY ${escHtml(curSfx.label)}</button>
      <button class="pill-btn" id="gameSfxMutateBtn" style="flex:1;min-width:90px;height:33px;color:var(--ice-cyan);border-color:var(--border-bright);">MUTATE SEED</button>
      <button class="pill-btn active" id="gameSfxWavBtn" style="flex:1.3;min-width:120px;height:33px;">EXPORT ${escHtml(curSfx.label)} .WAV</button>
    </div>
    <div id="gameSfxStatus" style="font-family:var(--mono);font-size:9px;color:var(--text-titanium);">
      Selected: ${escHtml(curSfx.label)} (${escHtml(curSfx.desc)}) / Seed #${activeGameSfxSeed}
    </div>
  `;
  gameAudioPane.appendChild(sfxCard);

  sfxCard.querySelectorAll('[data-sfx]').forEach((btn) => {
    btn.onclick = () => {
      activeGameSfxId = btn.dataset.sfx;
      engine.playGameSfx(activeGameSfxId, activeGameSfxSeed);
      buildGameAudioPane();
    };
  });
  sfxCard.querySelector('#gameSfxPlayBtn').onclick = () => engine.playGameSfx(activeGameSfxId, activeGameSfxSeed);
  sfxCard.querySelector('#gameSfxMutateBtn').onclick = () => {
    activeGameSfxSeed = 100 + Math.floor(Math.random() * 899);
    engine.playGameSfx(activeGameSfxId, activeGameSfxSeed);
    buildGameAudioPane();
  };
  sfxCard.querySelector('#gameSfxWavBtn').onclick = () => downloadGameSfxWav(activeGameSfxId, activeGameSfxSeed);
}

// ==================== CHROMA BEAT ARENA v2.0 + SHAREABLE URL HASH ====================
const HUB_KEY = 'chroma_pocket_web_beats_v2';
const HUB_DEV_KEY = 'chroma_pocket_device_id_v1';
const HUB_HANDLE_KEY = 'chroma_pocket_handle_v1';
const arenaCrownCard = document.getElementById('arenaCrownCard');
const hubTabDuelBtn = document.getElementById('hubTabDuelBtn');
const hubSortTopBtn = document.getElementById('hubSortTopBtn');
const hubSortNewBtn = document.getElementById('hubSortNewBtn');
const hubSortPlaysBtn = document.getElementById('hubSortPlaysBtn');
const hubRefreshBtn = document.getElementById('hubRefreshBtn');
const beatHubStatus = document.getElementById('beatHubStatus');
const arenaToastEl = document.getElementById('arenaToast');

let hubSort = 'duel'; // 'duel' | 'elo' | 'new' | 'plays'
let hubBeatsCache = [];
let arenaDailyData = null;
let arenaDailyFetchedAt = 0;
let currentDuel = null;
let challengingBeatId = null;
let challengingAuthor = null;
let activeDailySeed = null;
let toastTimer = null;

function showArenaToast(msg, tone = 'gold') {
  if (!arenaToastEl) return;
  arenaToastEl.textContent = msg;
  arenaToastEl.className = `arena-toast show${tone === 'cyan' ? ' cyan' : tone === 'green' ? ' green' : ''}`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    arenaToastEl.classList.remove('show');
  }, 3800);
}

function switchToTab(idx) {
  activeTab = idx;
  document.querySelectorAll('#navBar .nav-btn').forEach((b, i) => b.classList.toggle('active', i === activeTab));
  document.querySelectorAll('.tab-view').forEach((v, i) => v.classList.toggle('active', i === activeTab));
  if (activeTab === 3) renderBeatHub(true);
  if (activeTab === 4) buildFxPane();
}

function formatArenaCountdown(ms) {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function computeClientTier(elo, rank) {
  if (rank === 1) return 'MYTHIC';
  if (elo >= 1350) return 'DIAMOND';
  if (elo >= 1280) return 'GOLD';
  if (elo >= 1220) return 'SILVER';
  return 'BRONZE';
}

function escHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getDeviceId() {
  let id = localStorage.getItem(HUB_DEV_KEY);
  if (!id) {
    id = (crypto?.randomUUID ? crypto.randomUUID() : `w_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`);
    localStorage.setItem(HUB_DEV_KEY, id);
  }
  return id;
}

function getSavedHandle() {
  return localStorage.getItem(HUB_HANDLE_KEY) || '';
}

function saveHandle(h) {
  const clean = (h || '').trim().slice(0, 24);
  if (clean && clean.toUpperCase() !== 'ANON') localStorage.setItem(HUB_HANDLE_KEY, clean);
}

function loadHubBeats() {
  try {
    const raw = localStorage.getItem(HUB_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  const seeds = [
    { id: 's0', title: 'Astral Lattice House', author: 'CHROMA_DEV', platform: 'IOS', votes: 42, plays: 128, elo: 1340, wins: 14, losses: 3, streak: 4, idx: 0 },
    { id: 's1', title: 'Microtonal Glitch', author: 'ATONAL_LAB', platform: 'WEB', votes: 34, plays: 89, elo: 1305, wins: 11, losses: 4, streak: 2, idx: 36 },
    { id: 's2', title: 'Amapiano Log Drift', author: 'KAI_DSP', platform: 'AND', votes: 27, plays: 64, elo: 1272, wins: 9, losses: 5, streak: 1, idx: 42 },
    { id: 's3', title: 'Acid 303 Monolith', author: 'ANON', platform: 'AND', votes: 19, plays: 45, elo: 1245, wins: 7, losses: 5, streak: 0, idx: 18 }
  ];
  const engTmp = new ChromaWebEngine();
  const out = seeds.map((s, i) => {
    engTmp.loadFactoryGroove(s.idx);
    return {
      id: s.id, title: s.title, author: s.author, platform: s.platform,
      votes: s.votes, plays: s.plays, upvoted: false,
      elo: s.elo, wins: s.wins, losses: s.losses, streak: s.streak,
      rank: i + 1, tier: computeClientTier(s.elo, i + 1), hypeActive: false,
      bpm: Math.round(engTmp.bpm),
      scale: `${NOTE_NAMES[engTmp.rootMidi % 12]} ${MUSICAL_SCALES[engTmp.scaleIdx].label}`,
      kit: DRUM_KIT_NAMES[engTmp.tracks[0].soundVariant],
      beatData: engTmp.exportBeatJson(),
      createdAt: Date.now()
    };
  });
  localStorage.setItem(HUB_KEY, JSON.stringify(out));
  return out;
}

function applyDethroneChallenge(king) {
  const dailySeed = arenaDailyData?.dailySeed || 404;
  if (king && king.beatData) {
    const bd = king.beatData;
    if (typeof bd.bpm === 'number') engine.bpm = Math.min(185, Math.max(60, bd.bpm));
    if (typeof bd.rootMidi === 'number') engine.rootMidi = bd.rootMidi;
    if (typeof bd.scale === 'number' && bd.scale >= 0 && bd.scale < MUSICAL_SCALES.length) {
      engine.scaleIdx = bd.scale;
    }
    if (Array.isArray(bd.variants)) {
      bd.variants.forEach((v, i) => {
        if (engine.tracks[i] && typeof v === 'number') engine.tracks[i].soundVariant = v;
      });
    }
    engine.syncAudioParams();
    grooveBtn.textContent = `VS ${(king.author || 'KING').slice(0, 11).toUpperCase()}`;
    syncKnobs(); buildSeq(); buildPads(); refreshUi();
  } else if (window.__chromaPocket?.loadSeedChallenge) {
    window.__chromaPocket.loadSeedChallenge(dailySeed);
  }
  challengingBeatId = king?.id || 'king';
  challengingAuthor = king?.author || '#1 KING';
  modalBack.classList.remove('open');
  switchToTab(0);
  showArenaToast(`Challenge active against ${challengingAuthor}. Submit your beat when ready.`, 'gold');
}

function startDailySeedBrawl() {
  const seed = arenaDailyData?.dailySeed || 404;
  activeDailySeed = seed;
  modalBack.classList.remove('open');
  switchToTab(0);
  if (typeof window.__startPocketChallenge === 'function') {
    window.__startPocketChallenge(seed);
  } else if (window.__chromaPocket?.loadSeedChallenge) {
    window.__chromaPocket.loadSeedChallenge(seed);
    engine.setPlaying(true);
    refreshUi();
  }
  showArenaToast(`Daily Seed #${seed} loaded. 30s on the clock.`, 'green');
}

function renderCrownCard() {
  if (!arenaCrownCard) return;
  const d = arenaDailyData;
  const king = d?.king || hubBeatsCache[0] || null;
  const dailySeed = d?.dailySeed || 404;
  const remMs = d ? Math.max(0, (d.resetsInMs || 0) - (Date.now() - arenaDailyFetchedAt)) : 0;
  const countdownTxt = d ? formatArenaCountdown(remMs) : '00:00:00';
  const kTitle = king ? king.title : 'Awaiting Challenger';
  const kAuthor = king ? (king.author || 'ANON') : 'NONE';
  const kPlat = king ? (king.platform || 'WEB').toUpperCase() : 'WEB';
  const kElo = king ? (Number(king.elo) || 1200) : 1200;
  const kWins = king ? (Number(king.wins) || 0) : 0;
  const kLosses = king ? (Number(king.losses) || 0) : 0;
  const kStreak = king ? (Number(king.streak) || 0) : 0;

  arenaCrownCard.innerHTML = `
    <div class="arena-crown-top">
      <div style="display:flex;align-items:center;gap:5px;min-width:0;">
        <span style="color:#F6D887;font-weight:800;">#1 TOP RANKED</span>
        <span class="tier-pill tier-MYTHIC">MYTHIC</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
        <span style="color:#EDF2F8;font-weight:800;">${kElo} ELO</span>
        <span style="color:var(--text-titanium);">${kWins}W-${kLosses}L${kStreak > 0 ? ` (${kStreak}W)` : ''}</span>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:6px;">
      <div style="flex:1;min-width:0;">
        <div style="font-family:var(--mono);font-size:11.5px;font-weight:800;color:#FFFFFF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(kTitle)}</div>
        <div style="font-family:var(--mono);font-size:9px;color:var(--text-titanium);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">by <b style="color:#D6E8FF;">${escHtml(kAuthor)}</b> [${escHtml(kPlat)}]${king?.bpm ? ` / ${Math.round(king.bpm)} BPM` : ''}${king?.scale ? ` / ${escHtml(king.scale)}` : ''}</div>
      </div>
      ${king?.beatData ? `<button class="pill-btn" id="arenaKingPlayBtn" style="height:26px;padding:0 8px;border-color:#F0CA6E;color:#F6D887;">PLAY #1</button>` : ''}
    </div>
    <div class="arena-prize-banner">
      <span>Weekly #1 ELO wins the Full 38-Plugin Desktop Suite</span>
      <span style="color:#3CE0A8;font-weight:800;">SEED #${dailySeed} / <span id="arenaSeedCountdown">${countdownTxt}</span></span>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
      <button class="pill-btn" id="arenaDethroneBtn" style="height:29px;background:linear-gradient(180deg,rgba(240,202,110,0.22),rgba(140,94,20,0.24));border-color:#F0CA6E;color:#F6D887;font-size:10px;">CHALLENGE #1</button>
      <button class="pill-btn" id="arenaDailyBrawlBtn" style="height:29px;background:linear-gradient(180deg,rgba(60,224,168,0.18),rgba(20,90,70,0.22));border-color:#3CE0A8;color:#3CE0A8;font-size:10px;">DAILY SEED</button>
    </div>
  `;

  const kingPlayBtn = document.getElementById('arenaKingPlayBtn');
  if (kingPlayBtn && king?.beatData) {
    kingPlayBtn.onclick = () => {
      engine.importBeatJson(king.beatData);
      engine.setPlaying(true);
      grooveBtn.textContent = String(king.title || 'KING').toUpperCase().slice(0, 16);
      syncKnobs(); buildSeq(); buildPads(); refreshUi();
      showArenaToast(`Playing #1 beat: ${king.title} (${kElo} ELO)`, 'gold');
    };
  }
  const dethroneBtn = document.getElementById('arenaDethroneBtn');
  if (dethroneBtn) dethroneBtn.onclick = () => applyDethroneChallenge(king);
  const brawlBtn = document.getElementById('arenaDailyBrawlBtn');
  if (brawlBtn) brawlBtn.onclick = () => startDailySeedBrawl();
}

setInterval(() => {
  if (!arenaDailyData) return;
  const el = document.getElementById('arenaSeedCountdown');
  if (!el) return;
  const remMs = Math.max(0, (arenaDailyData.resetsInMs || 0) - (Date.now() - arenaDailyFetchedAt));
  el.textContent = formatArenaCountdown(remMs);
}, 1000);

async function loadArenaDaily() {
  try {
    const r = await fetch(`${CLOUD_API_BASE}/arena/daily?t=${Date.now()}`, { cache: 'no-store' });
    if (r.ok) {
      const d = await r.json();
      if (d.ok) {
        arenaDailyData = d;
        arenaDailyFetchedAt = Date.now();
        renderCrownCard();
        return d;
      }
    }
  } catch (_) {}
  renderCrownCard();
  return null;
}

function playDuelSide(side) {
  if (!currentDuel) return;
  const beat = side === 'A' ? currentDuel.beatA : currentDuel.beatB;
  if (!beat || !beat.beatData) return;
  engine.importBeatJson(beat.beatData);
  engine.setPlaying(true);
  grooveBtn.textContent = currentDuel.result
    ? String((side === 'A' ? currentDuel.revealA?.title : currentDuel.revealB?.title) || `BEAT ${side}`).toUpperCase().slice(0, 16)
    : `BLIND BEAT ${side}`;
  currentDuel.playingSide = side;
  syncKnobs(); buildSeq(); buildPads(); refreshUi();
  renderDuelView();
}

async function submitDuelVote(winnerSide) {
  if (!currentDuel || currentDuel.voting || currentDuel.result) return;
  const winnerBeat = winnerSide === 'A' ? currentDuel.beatA : currentDuel.beatB;
  const loserBeat = winnerSide === 'A' ? currentDuel.beatB : currentDuel.beatA;
  currentDuel.voting = true;
  renderDuelView();

  try {
    const r = await fetch(`${CLOUD_API_BASE}/arena/duel/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        winnerId: winnerBeat.id,
        loserId: loserBeat.id,
        deviceId: getDeviceId()
      })
    });
    const data = await r.json();
    if (r.ok && data.ok) {
      const prevBoost = currentDuel.boostActive;
      currentDuel.voting = false;
      currentDuel.result = data;
      currentDuel.winnerSide = winnerSide;
      currentDuel.judgedToday = data.judgedToday;
      currentDuel.boostActive = data.boostActive;
      currentDuel.revealA = winnerSide === 'A' ? data.winner : data.loser;
      currentDuel.revealB = winnerSide === 'B' ? data.winner : data.loser;
      renderDuelView();
      loadArenaDaily();
      if (!prevBoost && data.boostActive) {
        showArenaToast('Priority queue unlocked for 24h on your beat.', 'green');
      } else {
        showArenaToast(`${data.winner.author} +${data.deltaWin} ELO / ${data.loser.author} ${data.deltaLose} ELO`, 'cyan');
      }
      return;
    }
    if (r.status === 429) {
      showArenaToast('Already judged this pair this hour. Loading a new match.', 'cyan');
      await loadArenaDuel();
      return;
    }
    currentDuel.voting = false;
    showArenaToast(data.error || `Duel vote error (HTTP ${r.status})`, 'gold');
    renderDuelView();
  } catch (_) {
    currentDuel.voting = false;
    showArenaToast('Offline. Reconnect to judge live ELO matches.', 'gold');
    renderDuelView();
  }
}

function renderDuelView() {
  if (hubSort !== 'duel') return;
  beatHubList.innerHTML = '';

  if (!currentDuel) {
    beatHubList.innerHTML = `<div class="card" style="text-align:center;font-family:var(--mono);font-size:10.5px;color:var(--text-titanium);padding:18px;">MATCHING TWO BLIND BEATS FOR LISTENING TEST...</div>`;
    return;
  }

  const judged = Number(currentDuel.judgedToday) || 0;
  const thresh = Number(currentDuel.boostThreshold) || 3;
  const boostOn = !!currentDuel.boostActive;
  const pipsHtml = Array.from({ length: thresh }, (_, i) => `<div class="duel-pip ${i < Math.min(judged, thresh) ? 'lit' : ''}"></div>`).join('');

  const hypeBar = document.createElement('div');
  hypeBar.className = `duel-hype-bar${boostOn ? ' boosted' : ''}`;
  hypeBar.innerHTML = `
    <div style="color:${boostOn ? '#3CE0A8' : '#D6E8FF'};font-weight:700;">
      ${boostOn ? `PRIORITY QUEUE ACTIVE (${judged}/${thresh}): 24h queue active` : `PRIORITY QUEUE (${judged}/${thresh} matches): judge ${Math.max(0, thresh - judged)} more to boost your beat`}
    </div>
    <div class="duel-pips">${pipsHtml}</div>
  `;
  beatHubList.appendChild(hypeBar);

  const grid = document.createElement('div');
  grid.className = 'duel-grid';

  const res = currentDuel.result;
  ['A', 'B'].forEach((side) => {
    const beat = side === 'A' ? currentDuel.beatA : currentDuel.beatB;
    const isPlayingSide = currentDuel.playingSide === side && engine.isPlaying;
    const reveal = res ? (side === 'A' ? currentDuel.revealA : currentDuel.revealB) : null;
    const isWinner = res && currentDuel.winnerSide === side;
    const isLoser = res && currentDuel.winnerSide !== side;

    const card = document.createElement('div');
    card.className = `duel-card side-${side.toLowerCase()}${isPlayingSide ? ' playing' : ''}${isWinner ? ' winner' : ''}${isLoser ? ' loser' : ''}`;

    if (!res) {
      const accent = side === 'A' ? '#7CE8FF' : '#F6D887';
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;font-family:var(--mono);font-size:10px;">
          <span style="color:${accent};font-weight:800;">BEAT ${side}</span>
          <span style="color:var(--text-titanium);font-size:8.5px;">BLIND EAR-TEST</span>
        </div>
        <div style="font-family:var(--mono);font-size:12px;font-weight:800;color:#EDF2F8;">MYSTERY PRODUCER ${side}</div>
        <div style="font-family:var(--mono);font-size:9.5px;color:var(--text-titanium);">${Math.round(beat.bpm || 124)} BPM / ${escHtml(beat.scale || 'C Minor')}<br>${escHtml(beat.kit || '808 CLUB')}</div>
        <button class="pill-btn duel-play-btn" style="height:32px;border-color:${accent};color:${isPlayingSide ? '#040507' : accent};background:${isPlayingSide ? accent : 'var(--bg-well)'};">${isPlayingSide ? `PLAYING ${side}` : `LISTEN ${side}`}</button>
        <button class="pill-btn duel-win-btn" ${currentDuel.voting ? 'disabled' : ''} style="height:34px;background:${side === 'A' ? 'linear-gradient(180deg,rgba(124,232,255,0.22),rgba(32,96,128,0.28))' : 'linear-gradient(180deg,rgba(240,202,110,0.24),rgba(138,94,20,0.30))'};border-color:${accent};color:#FFFFFF;font-size:11px;">${currentDuel.voting ? 'SCORING...' : `VOTE ${side}`}</button>
      `;
      card.querySelector('.duel-play-btn').onclick = () => playDuelSide(side);
      card.querySelector('.duel-win-btn').onclick = () => submitDuelVote(side);
    } else {
      const delta = isWinner ? res.deltaWin : res.deltaLose;
      const deltaHtml = isWinner
        ? `<span class="elo-delta-up">+${Math.abs(delta)} ELO</span>`
        : `<span class="elo-delta-dn">-${Math.abs(delta)} ELO</span>`;
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;font-family:var(--mono);font-size:9.5px;">
          <span style="color:${isWinner ? '#3CE0A8' : '#FF7B8A'};font-weight:800;">${isWinner ? 'WINNER' : 'RUNNER-UP'}</span>
          <span class="tier-pill tier-${escHtml(reveal.tier || 'BRONZE')}">${escHtml(reveal.tier || 'BRONZE')}</span>
        </div>
        <div style="font-family:var(--mono);font-size:11.5px;font-weight:800;color:#FFFFFF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(reveal.title)}</div>
        <div style="font-family:var(--mono);font-size:9.5px;color:#D6E8FF;">by <b>${escHtml(reveal.author)}</b> [${escHtml(reveal.platform || 'WEB')}]</div>
        <div style="font-family:var(--mono);font-size:11px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-weight:800;color:#EDF2F8;">${reveal.elo} ELO</span>
          ${deltaHtml}
        </div>
        <div style="font-family:var(--mono);font-size:9px;color:var(--text-titanium);">${reveal.wins}W-${reveal.losses}L${reveal.streak > 0 ? ` / ${reveal.streak} STREAK` : ''} / #${reveal.rank || '?'}</div>
        <button class="pill-btn duel-play-btn" style="height:26px;font-size:9.5px;">${isPlayingSide ? 'PLAYING' : `REPLAY ${side}`}</button>
      `;
      card.querySelector('.duel-play-btn').onclick = () => playDuelSide(side);
    }
    grid.appendChild(card);
  });
  beatHubList.appendChild(grid);

  if (res) {
    const nextBtn = document.createElement('button');
    nextBtn.className = 'pill-btn';
    nextBtn.style.cssText = 'height:36px;width:100%;background:linear-gradient(180deg,#F4D27B,#C89328);border-color:#FFF0BE;color:#06080C;font-size:12px;font-weight:800;';
    nextBtn.textContent = 'NEXT MATCH';
    nextBtn.onclick = () => loadArenaDuel();
    beatHubList.appendChild(nextBtn);
  } else {
    const skipRow = document.createElement('div');
    skipRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;font-family:var(--mono);font-size:9px;color:var(--text-titanium);padding:0 2px;';
    skipRow.innerHTML = `<span>Listen to both beats blind, then pick the stronger track.</span><button class="pill-btn" id="skipDuelBtn" style="height:24px;font-size:9px;">SKIP PAIR</button>`;
    skipRow.querySelector('#skipDuelBtn').onclick = () => loadArenaDuel();
    beatHubList.appendChild(skipRow);
  }
}

async function loadArenaDuel() {
  currentDuel = null;
  renderDuelView();
  if (beatHubStatus) beatHubStatus.textContent = '1v1 BLIND DUEL // MATCHMAKING...';
  try {
    const url = `${CLOUD_API_BASE}/arena/duel?deviceId=${encodeURIComponent(getDeviceId())}&t=${Date.now()}`;
    const r = await fetch(url, { cache: 'no-store' });
    if (r.ok) {
      const d = await r.json();
      if (d.ok && d.beatA && d.beatB) {
        currentDuel = { ...d, playingSide: null, result: null, voting: false };
        const duelsTotal = arenaDailyData?.totalDuels ? ` / ${arenaDailyData.totalDuels} MATCHES` : '';
        if (beatHubStatus) beatHubStatus.textContent = `1v1 BLIND DUEL // LIVE${duelsTotal}`;
        renderDuelView();
        return;
      }
    }
  } catch (_) {}
  if (beatHubStatus) beatHubStatus.textContent = '1v1 DUEL // OFFLINE (SWITCH TO ELO RANKS)';
  beatHubList.innerHTML = `<div class="card" style="text-align:center;font-family:var(--mono);font-size:10px;color:var(--text-titanium);padding:14px;">Could not reach live duel server. Tap SYNC to retry or browse cached beats.</div>`;
}

function renderBeatCards(list) {
  beatHubList.innerHTML = '';
  list.forEach((b, idx) => {
    const scaleLbl = b.scale || b.scaleLabel || 'C Minor';
    const platLbl = (b.platform || 'WEB').toUpperCase();
    const playsNum = Number(b.plays) || 0;
    const eloNum = Number(b.elo) || 1200;
    const winsNum = Number(b.wins) || 0;
    const lossesNum = Number(b.losses) || 0;
    const streakNum = Number(b.streak) || 0;
    const rankNum = Number(b.rank) || (idx + 1);
    const tier = b.tier || computeClientTier(eloNum, rankNum);
    const payload = b.beatData || b.beatJson;
    const rankColor = rankNum === 1 ? '#F6D887' : rankNum === 2 ? '#C5D1E0' : rankNum === 3 ? '#D4976C' : 'var(--text-titanium)';
    const rankLabel = `#${rankNum}`;

    const card = document.createElement('div');
    card.className = `rank-card${rankNum === 1 ? ' top-1' : ''}`;
    card.innerHTML = `
      <div style="display:flex;align-items:center;gap:6px;">
        <div style="font-family:var(--mono);font-size:11px;font-weight:800;min-width:30px;color:${rankColor};">${rankLabel}</div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
            <span style="font-family:var(--mono);font-size:11px;font-weight:700;color:#EDF2F8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px;">${escHtml(b.title)}</span>
            <span class="tier-pill tier-${escHtml(tier)}">${escHtml(tier)}</span>
            ${b.hypeActive ? `<span class="hype-pill">PRIORITY</span>` : ''}
            ${b.seed ? `<span class="hype-pill" style="color:#D6E8FF;border-color:#566073;background:rgba(214,232,255,0.08);">SEED #${b.seed}</span>` : ''}
          </div>
          <div style="font-family:var(--mono);font-size:9px;color:var(--text-titanium);margin-top:2px;">
            <b style="color:#F6D887;">${eloNum} ELO</b> (${winsNum}W-${lossesNum}L${streakNum > 0 ? ` / ${streakNum}W` : ''}) / by ${escHtml(b.author || 'ANON')} [${escHtml(platLbl)}] / ${Math.round(b.bpm || 124)} BPM / ${escHtml(scaleLbl)} / ${playsNum} plays
          </div>
        </div>
      </div>
      <div style="display:flex;gap:5px;align-items:center;">
        <button class="pill-btn play-b" style="flex:1;height:26px;font-size:9.5px;border-color:#566073;color:#D6E8FF;">PLAY</button>
        <button class="pill-btn vote-b ${b.upvoted ? 'active' : ''}" style="height:26px;font-size:9.5px;min-width:52px;">+${Number(b.votes) || 0}</button>
        <button class="pill-btn callout-b" style="height:26px;font-size:9.5px;border-color:rgba(240,202,110,0.45);color:#F6D887;">CHALLENGE</button>
      </div>
    `;
    card.querySelector('.play-b').onclick = () => {
      if (payload) engine.importBeatJson(payload);
      engine.setPlaying(true);
      grooveBtn.textContent = String(b.title || 'BEAT').toUpperCase().slice(0, 16);
      syncKnobs(); buildSeq(); buildPads(); refreshUi();
      b.plays = playsNum + 1;
      renderBeatCards(list);
      fetch(`${CLOUD_API_BASE}/beats/${encodeURIComponent(b.id)}/play`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}'
      }).catch(() => {});
    };
    card.querySelector('.vote-b').onclick = async () => {
      b.upvoted = !b.upvoted;
      b.votes = Math.max(0, (Number(b.votes) || 0) + (b.upvoted ? 1 : -1));
      renderBeatCards(list);
      try {
        const res = await fetch(`${CLOUD_API_BASE}/beats/${encodeURIComponent(b.id)}/vote`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deviceId: getDeviceId() })
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.votes === 'number') b.votes = data.votes;
          if (typeof data.upvoted === 'boolean') b.upvoted = data.upvoted;
          localStorage.setItem(HUB_KEY, JSON.stringify(list.slice(0, 50)));
          renderBeatCards(list);
          return;
        }
      } catch (_) {}
      localStorage.setItem(HUB_KEY, JSON.stringify(list.slice(0, 50)));
    };
    card.querySelector('.callout-b').onclick = () => {
      const seedVal = b.seed || arenaDailyData?.dailySeed || 404;
      const calloutText = `Hit ${eloNum} ELO (#${rankNum}) on Chroma Pocket Arena. Try this seed: https://chroma-cdn.chromaaudio.workers.dev/challenge/${seedVal}`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(calloutText)
          .then(() => showArenaToast('Challenge link copied.', 'gold'))
          .catch(() => copyShareLink(calloutText, 'Copied Arena challenge link.'));
      } else {
        copyShareLink(calloutText, 'Copied Arena challenge link.');
      }
    };
    beatHubList.appendChild(card);
  });
}

async function renderBeatHub(fromServer = true) {
  if (hubTabDuelBtn) hubTabDuelBtn.classList.toggle('active', hubSort === 'duel');
  if (hubSortTopBtn) hubSortTopBtn.classList.toggle('active', hubSort === 'elo');
  if (hubSortNewBtn) hubSortNewBtn.classList.toggle('active', hubSort === 'new');
  if (hubSortPlaysBtn) hubSortPlaysBtn.classList.toggle('active', hubSort === 'plays');

  if (fromServer) {
    loadArenaDaily();
  } else {
    renderCrownCard();
  }

  if (hubSort === 'duel') {
    if (fromServer || !currentDuel) {
      await loadArenaDuel();
    } else {
      renderDuelView();
    }
    return;
  }

  if (fromServer) {
    if (beatHubStatus) beatHubStatus.textContent = 'CHROMA BEAT ARENA // SYNCING ELO LADDER...';
    try {
      const url = `${CLOUD_API_BASE}/beats?sort=${hubSort}&limit=50&deviceId=${encodeURIComponent(getDeviceId())}&t=${Date.now()}`;
      const r = await fetch(url, { cache: 'no-store' });
      if (r.ok) {
        const d = await r.json();
        if (d.ok && Array.isArray(d.beats)) {
          hubBeatsCache = d.beats;
          localStorage.setItem(HUB_KEY, JSON.stringify(hubBeatsCache.slice(0, 50)));
          if (beatHubStatus) beatHubStatus.textContent = `ARENA LIVE // ${hubBeatsCache.length} BEATS / ${hubSort.toUpperCase()} (iOS / AND / WEB)`;
          renderBeatCards(hubBeatsCache);
          return;
        }
      }
    } catch (_) {}
  }

  const cached = loadHubBeats();
  cached.sort((a, b) => {
    if (hubSort === 'new') return (b.createdAt || 0) - (a.createdAt || 0);
    if (hubSort === 'plays') return (b.plays || 0) - (a.plays || 0);
    return (b.elo || 1200) - (a.elo || 1200) || (b.votes || 0) - (a.votes || 0);
  });
  hubBeatsCache = cached;
  if (beatHubStatus) beatHubStatus.textContent = `OFFLINE CACHE // ${cached.length} BEATS`;
  renderBeatCards(cached);
}

if (hubTabDuelBtn) hubTabDuelBtn.onclick = () => { hubSort = 'duel'; renderBeatHub(true); };
if (hubSortTopBtn) hubSortTopBtn.onclick = () => { hubSort = 'elo'; renderBeatHub(true); };
if (hubSortNewBtn) hubSortNewBtn.onclick = () => { hubSort = 'new'; renderBeatHub(true); };
if (hubSortPlaysBtn) hubSortPlaysBtn.onclick = () => { hubSort = 'plays'; renderBeatHub(true); };
if (hubRefreshBtn) hubRefreshBtn.onclick = () => renderBeatHub(true);

function openUploadBeatModal() {
  modalTitle.textContent = 'SUBMIT TO CHROMA BEAT ARENA';
  modalChips.innerHTML = '';
  const rootLbl = NOTE_NAMES[((engine.rootMidi % 12) + 12) % 12];
  const scaleLbl = `${rootLbl} ${MUSICAL_SCALES[engine.scaleIdx].label}`;
  const kitLbl = DRUM_KIT_NAMES[engine.tracks[0].soundVariant];
  const challengeBadge = challengingBeatId
    ? `<div style="font-family:var(--mono);font-size:10px;color:#F6D887;background:rgba(240,202,110,0.14);border:1px solid rgba(240,202,110,0.45);border-radius:5px;padding:5px 8px;">CHALLENGE VS <b>${escHtml(challengingAuthor || '#1 RANK')}</b></div>`
    : '';
  const seedBadge = activeDailySeed
    ? `<div style="font-family:var(--mono);font-size:10px;color:#3CE0A8;background:rgba(60,224,168,0.12);border:1px solid rgba(60,224,168,0.45);border-radius:5px;padding:5px 8px;">TAGGED FOR DAILY SEED / <b>SEED #${activeDailySeed}</b></div>`
    : '';

  modalBody.innerHTML = `
    <div class="card" style="display:flex;flex-direction:column;gap:8px;">
      <div class="muted-copy">Enter your 8-track beat into <b>1v1 Blind Duels &amp; the Global ELO Ladder</b>. Weekly #1 ELO wins the <b>Full 38-Plugin Desktop Suite</b>.</div>
      ${challengeBadge}
      ${seedBadge}
      <div style="font-family:var(--mono);font-size:10px;color:var(--ice-cyan);">${Math.round(engine.bpm)} BPM / ${escHtml(scaleLbl)} / ${escHtml(kitLbl)} [${CLIENT_PLATFORM}]</div>
      <input id="upBeatTitle" maxlength="36" placeholder="Beat Title (e.g. Obsidian Pulse)" style="background:var(--bg-well);border:1px solid var(--border-steel);border-radius:6px;padding:9px;color:#EDF2F8;font-family:var(--mono);font-size:12px;" />
      <input id="upBeatAuthor" maxlength="24" value="${escHtml(getSavedHandle())}" placeholder="Producer Handle (blank = ANON)" style="background:var(--bg-well);border:1px solid var(--border-steel);border-radius:6px;padding:9px;color:#EDF2F8;font-family:var(--mono);font-size:12px;" />
      <div id="upBeatMsg" style="font-family:var(--mono);font-size:10px;color:var(--text-titanium);min-height:14px;"></div>
      <button class="pill-btn active" id="upSubmitBtn" style="height:36px;">ENTER ARENA (1200 ELO)</button>
      <button class="pill-btn" id="upAnonBtn" style="height:32px;">POST AS ANON</button>
    </div>
  `;
  async function submitUpload(forceAnon) {
    const titleEl = document.getElementById('upBeatTitle');
    const authorEl = document.getElementById('upBeatAuthor');
    const msgEl = document.getElementById('upBeatMsg');
    const title = (titleEl.value || '').trim().slice(0, 36) || 'Untitled Crystal';
    const author = forceAnon ? 'ANON' : ((authorEl.value || '').trim().slice(0, 24) || 'ANON');
    saveHandle(author);
    msgEl.textContent = 'Submitting to Chroma Beat Arena...';
    const payload = {
      title,
      author,
      platform: CLIENT_PLATFORM,
      deviceId: getDeviceId(),
      bpm: Math.round(engine.bpm),
      scale: scaleLbl,
      kit: kitLbl,
      seed: activeDailySeed || undefined,
      challenging: challengingBeatId || undefined,
      beatData: engine.exportBeatJson()
    };
    try {
      const r = await fetch(`${CLOUD_API_BASE}/beats`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await r.json();
      if (r.ok && data.ok) {
        challengingBeatId = null;
        challengingAuthor = null;
        modalBack.classList.remove('open');
        hubSort = 'new';
        await renderBeatHub(true);
        showArenaToast(
          data.beat?.hypeActive
            ? 'Beat entered Arena with 24h priority queue.'
            : 'Beat live in Chroma Beat Arena. Judge 3 matches for 24h priority.',
          data.beat?.hypeActive ? 'green' : 'cyan'
        );
        return;
      }
      msgEl.textContent = data.error || `Upload error (HTTP ${r.status})`;
    } catch (_) {
      const list = loadHubBeats();
      list.unshift({ ...payload, id: `loc_${Date.now()}`, votes: 1, plays: 0, elo: 1200, wins: 0, losses: 0, streak: 0, tier: 'BRONZE', upvoted: true, createdAt: Date.now() });
      localStorage.setItem(HUB_KEY, JSON.stringify(list.slice(0, 50)));
      modalBack.classList.remove('open');
      hubSort = 'new';
      await renderBeatHub(false);
    }
  }
  document.getElementById('upSubmitBtn').onclick = () => submitUpload(false);
  document.getElementById('upAnonBtn').onclick = () => submitUpload(true);
  modalBack.classList.add('open');
}

document.getElementById('saveLocalBtn').onclick = openUploadBeatModal;

document.getElementById('copyBeatLinkBtn').onclick = () => {
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(engine.exportBeatJson()))));
  const url = `${POCKET_WEB_URL}#beat=${encoded}`;
  copyShareLink(url, 'Copied playable beat link! Paste it in a text to friends.');
};

function copyShareLink(url, fallbackAlert) {
  if (navigator.share) {
    navigator.share({ title: 'Chroma Pocket Beat', url }).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => alert(fallbackAlert)).catch(() => prompt('Copy link:', url));
  } else {
    prompt('Copy link:', url);
  }
}

// ==================== MODALS: PRESET VAULT, KIT/PATCH PICKER, SHARE ====================
function openPresetVault() {
  modalTitle.textContent = `PRESET VAULT // ${FACTORY_PRESETS.length} GROOVES`;
  let selCat = 'ALL';

  function render() {
    modalChips.innerHTML = '';
    ['ALL', ...PRESET_CATEGORIES].forEach((c) => {
      const ch = document.createElement('button');
      ch.className = `pill-btn ${selCat === c ? 'active' : ''}`;
      ch.style.flexShrink = '0';
      ch.textContent = c === 'ALL' ? `ALL (${FACTORY_PRESETS.length})` : c;
      ch.onclick = () => { selCat = c; render(); };
      modalChips.appendChild(ch);
    });
    modalBody.innerHTML = '';
    const items = selCat === 'ALL' ? FACTORY_PRESETS : FACTORY_PRESETS.filter((p) => p.category === selCat);
    items.forEach((p) => {
      const btn = document.createElement('button');
      const cur = p.index === grooveIdx;
      btn.className = `preset-item ${cur ? 'cur' : ''}`;
      const atTag = p.atonality > 0.02 ? ` / ATONAL ${Math.round(p.atonality * 100)}%` : '';
      btn.innerHTML = `
        <div>
          <div style="font-family:var(--mono);font-size:11px;font-weight:700;color:${cur ? '#D6E8FF' : '#EDF2F8'};">${p.name}</div>
          <div style="font-family:var(--mono);font-size:9px;color:#8993A4;">${p.category} / ${p.bpm} BPM / ${MUSICAL_SCALES[p.scale].label}${atTag}</div>
        </div>
        <span style="font-family:var(--mono);font-size:10px;color:${cur ? '#D6E8FF' : '#4C5463'};">${cur ? 'LIVE' : 'LOAD'}</span>
      `;
      btn.onclick = () => {
        grooveIdx = p.index;
        engine.loadFactoryGroove(grooveIdx);
        engine.setPlaying(true);
        syncKnobs(); buildSeq(); buildPads(); buildMix(); refreshUi(); render();
      };
      modalBody.appendChild(btn);
    });
  }
  render();
  modalBack.classList.add('open');
}

function openSoundPicker() {
  const isDrum = masterKnobMode || CHROMA_TRACK_META[engine.activeTrackIdx].isDrum;
  const labels = isDrum ? DRUM_KIT_NAMES : SYNTH_PATCH_NAMES[Math.max(0, engine.activeTrackIdx - 4)];
  const curVar = isDrum ? engine.tracks[0].soundVariant : engine.tracks[engine.activeTrackIdx].soundVariant;
  modalTitle.textContent = isDrum ? `SELECT DRUM KIT (${DRUM_KIT_NAMES.length})` : `${CHROMA_TRACK_META[engine.activeTrackIdx].name} PATCHES (${labels.length})`;
  modalChips.innerHTML = '';
  modalBody.innerHTML = '';
  labels.forEach((name, idx) => {
    const b = document.createElement('button');
    b.className = `preset-item ${idx === curVar ? 'cur' : ''}`;
    b.innerHTML = `<span style="font-family:var(--mono);font-size:11px;font-weight:700;color:#EDF2F8;">${idx + 1}. ${name}</span>`;
    b.onclick = () => {
      engine.selectSoundVariant(masterKnobMode, idx);
      refreshUi();
      modalBack.classList.remove('open');
    };
    modalBody.appendChild(b);
  });
  modalBack.classList.add('open');
}

function openBpmModal() {
  modalTitle.textContent = 'TEMPO // TAP & SLIDER';
  modalChips.innerHTML = '';
  const tapTimes = [];
  modalBody.innerHTML = `
    <div class="card" style="display:flex;flex-direction:column;gap:10px;">
      <div id="bpmReadout" style="font-family:var(--mono);font-size:28px;font-weight:700;text-align:center;color:var(--ice-cyan);">${Math.round(engine.bpm)} BPM</div>
      <input id="bpmRange" type="range" min="60" max="185" value="${Math.round(engine.bpm)}" style="width:100%;accent-color:var(--ice-cyan);height:28px;" />
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
        <button class="pill-btn bpm-d" data-d="-5" style="height:38px;">-5</button>
        <button class="pill-btn bpm-d" data-d="-1" style="height:38px;">-1</button>
        <button class="pill-btn bpm-d" data-d="1" style="height:38px;">+1</button>
        <button class="pill-btn bpm-d" data-d="5" style="height:38px;">+5</button>
      </div>
      <button class="pill-btn active" id="tapTempoBtn" style="height:52px;font-size:13px;">TAP TEMPO (TAP 3-4 TIMES)</button>
      <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;">
        ${[90, 112, 124, 132, 140, 172].map((v) => `<button class="pill-btn bpm-p" data-v="${v}" style="height:34px;">${v}</button>`).join('')}
      </div>
    </div>
  `;
  const readout = document.getElementById('bpmReadout');
  const rng = document.getElementById('bpmRange');
  const applyBpm = (nv) => {
    engine.bpm = Math.max(60, Math.min(185, Math.round(nv)));
    engine.syncAudioParams();
    rng.value = engine.bpm;
    readout.textContent = `${engine.bpm} BPM`;
    refreshUi();
  };
  rng.oninput = () => applyBpm(+rng.value);
  modalBody.querySelectorAll('.bpm-d').forEach((b) => { b.onclick = () => applyBpm(engine.bpm + (+b.dataset.d)); });
  modalBody.querySelectorAll('.bpm-p').forEach((b) => { b.onclick = () => applyBpm(+b.dataset.v); });
  document.getElementById('tapTempoBtn').onclick = () => {
    const now = performance.now();
    if (tapTimes.length && now - tapTimes[tapTimes.length - 1] > 2200) tapTimes.length = 0;
    tapTimes.push(now);
    if (tapTimes.length > 5) tapTimes.shift();
    if (tapTimes.length >= 2) {
      let sum = 0;
      for (let i = 1; i < tapTimes.length; i++) sum += tapTimes[i] - tapTimes[i - 1];
      const avg = sum / (tapTimes.length - 1);
      if (avg > 250) applyBpm(60000 / avg);
    }
  };
  modalBack.classList.add('open');
}

function exportBeatToMidiBytes() {
  const PPQ = 480;
  const STEP_TICKS = 120; // 16th note
  const pushVarLen = (arr, v) => {
    let val = v >>> 0;
    const bytes = [val & 0x7f];
    while ((val >>= 7) > 0) bytes.unshift((val & 0x7f) | 0x80);
    bytes.forEach((b) => arr.push(b));
  };
  const makeTrackChunk = (evList) => {
    evList.sort((a, b) => a.tick - b.tick || a.order - b.order);
    const body = [];
    let last = 0;
    for (const ev of evList) {
      const delta = Math.max(0, ev.tick - last);
      last = ev.tick;
      pushVarLen(body, delta);
      ev.bytes.forEach((b) => body.push(b));
    }
    body.push(0x00, 0xff, 0x2f, 0x00); // End of Track
    const len = body.length;
    return [0x4d, 0x54, 0x72, 0x6b, (len >> 24) & 255, (len >> 16) & 255, (len >> 8) & 255, len & 255, ...body];
  };

  const chunks = [];
  // Track 0: Tempo Meta
  const usPerQuarter = Math.max(200000, Math.min(1500000, Math.round(60000000 / Math.max(60, engine.bpm))));
  const copyStr = 'Chroma Audio | Free Desktop Plugins: https://haidood.github.io/chroma-release/download/';
  const copyBytes = Array.from(copyStr).map((c) => c.charCodeAt(0) & 0x7f);
  chunks.push(makeTrackChunk([
    {
      tick: 0, order: 0,
      bytes: [0xff, 0x02, copyBytes.length, ...copyBytes]
    },
    {
      tick: 0, order: 1,
      bytes: [0xff, 0x51, 0x03, (usPerQuarter >> 16) & 255, (usPerQuarter >> 8) & 255, usPerQuarter & 255]
    }
  ]));

  const gmDrumNotes = [36, 38, 42, 39];
  for (let t = 0; t < 8; t++) {
    const tr = engine.tracks[t];
    const ch = t < 4 ? 9 : (t - 4); // GM Ch10 for drums, Ch1-4 for synths
    const evs = [];
    const nameBytes = Array.from(tr.meta.name).map((c) => c.charCodeAt(0) & 0x7f);
    evs.push({ tick: 0, order: 0, bytes: [0xff, 0x03, nameBytes.length, ...nameBytes] });
    for (let s = 0; s < 16; s++) {
      const rawNote = engine.patternNotes[t][s];
      if (!rawNote) continue;
      const tickOn = s * STEP_TICKS;
      const lenTicks = t === 7 ? STEP_TICKS * 4 : (t === 5 ? STEP_TICKS * 2 : STEP_TICKS - 10);
      const vel = Math.max(32, Math.min(127, Math.round((engine.patternVels[t][s] || 0.85) * 115)));
      const notesOut = [];
      if (t < 4) {
        notesOut.push(gmDrumNotes[t]);
      } else if (t === 5) {
        const root = rawNote < 52 ? Math.min(84, rawNote + 12) : rawNote;
        notesOut.push(root, engine._diatonicNoteAbove(root, 2), engine._diatonicNoteAbove(root, 4));
      } else {
        notesOut.push(Math.max(24, Math.min(96, rawNote)));
      }
      notesOut.forEach((n) => {
        evs.push({ tick: tickOn, order: 1, bytes: [0x90 | ch, n & 0x7f, vel] });
        evs.push({ tick: tickOn + lenTicks, order: 0, bytes: [0x80 | ch, n & 0x7f, 0] });
      });
    }
    chunks.push(makeTrackChunk(evs));
  }

  const header = [
    0x4d, 0x54, 0x68, 0x64, 0x00, 0x00, 0x00, 0x06,
    0x00, 0x01, 0x00, chunks.length, (PPQ >> 8) & 255, PPQ & 255
  ];
  return new Uint8Array([...header, ...chunks.flat()]);
}

function downloadBeatMidi() {
  const bytes = exportBeatToMidiBytes();
  const base = (FACTORY_PRESETS[grooveIdx]?.name || 'chroma_pocket_beat')
    .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const fname = `${base || 'chroma_pocket'}_${Math.round(engine.bpm)}bpm.mid`;
  const blob = new Blob([bytes], { type: 'audio/midi' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = fname;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  openDawHandoffModal(fname);
}

function openDawHandoffModal(exportedFilename) {
  modalTitle.textContent = 'FINISH THIS BEAT IN YOUR DAW';
  modalChips.innerHTML = '';
  const hasDrums = [0, 1, 2, 3].some((t) => engine.patternNotes[t].some((n) => n > 0));
  const hasSub = engine.patternNotes[4].some((n) => n > 0);
  const hasChords = engine.patternNotes[5].some((n) => n > 0);
  const hasFold = engine.patternNotes[6].some((n) => n > 0);
  modalBody.innerHTML = `
    <div class="card">
      ${exportedFilename ? `<div style="font-family:var(--mono);font-size:11px;color:#3ce0a8;margin-bottom:8px;">Saved <b>${escHtml(exportedFilename)}</b> (8 tracks, ${Math.round(engine.bpm)} BPM)</div>` : ''}
      <div class="muted-copy" style="margin-bottom:10px;">
        Drop the MIDI into Ableton, FL Studio, Reaper, or Logic and load the matching desktop VST3 plugins behind this Pocket beat:
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px;">
        ${hasDrums ? `<div class="preset-item" style="cursor:default;"><span><b>ChromaPulse</b> / Tracks 1-4 Drums</span><span style="color:#8993A4;font-family:var(--mono);font-size:10px;">Desktop Suite</span></div>` : ''}
        ${hasSub ? `<div class="preset-item" style="cursor:default;"><span><b>ChromaDeep</b> / Track 5 Deep Sub</span><span style="color:#8993A4;font-family:var(--mono);font-size:10px;">Desktop Suite</span></div>` : ''}
        ${hasChords ? `<div class="preset-item" style="cursor:default;"><span><b>ChromaCore</b> / Track 6 Chords</span><span style="color:#8993A4;font-family:var(--mono);font-size:10px;">Desktop Suite</span></div>` : ''}
        ${hasFold ? `<div class="preset-item" style="cursor:default;"><span><b>ChromaX</b> / Track 7 Fold X</span><span style="color:#8993A4;font-family:var(--mono);font-size:10px;">Desktop Suite</span></div>` : ''}
        <div class="preset-item" style="cursor:default;"><span><b>ChromaWidener &amp; TransientShaper</b></span><span style="color:#3ce0a8;font-family:var(--mono);font-size:10px;">Free ($0)</span></div>
        <div class="preset-item" style="cursor:default;"><span><b>ChromaEQ, Verb, Delay, Master</b></span><span style="color:#8993A4;font-family:var(--mono);font-size:10px;">Mix &amp; Master</span></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;">
        <a class="suite-link" style="background:linear-gradient(180deg,#24a879,#197856);border-color:#3ce0a8;color:#fff;" href="${FREE_PLUGINS_URL}" target="_blank" rel="noopener">Free Desktop Plugins ($0)</a>
        <a class="suite-link" style="color:#D6E8FF;border-color:#566073;" href="${MIX_PACK_URL}" target="_blank" rel="noopener">Desktop Mix Pack ($5)</a>
        <a class="suite-link" style="color:#EDF2F8;border-color:#566073;" href="${FULL_SUITE_URL}" target="_blank" rel="noopener">Full Desktop Suite: 25 Win / 26 Mac ($15)</a>
        <button class="pill-btn" id="mKeepJammingBtn" style="height:34px;">Keep Jamming in Pocket</button>
      </div>
    </div>
  `;
  modalBody.querySelector('#mKeepJammingBtn').onclick = () => modalBack.classList.remove('open');
  modalBack.classList.add('open');
}

function openShareSheet() {
  modalTitle.textContent = 'CHROMA POCKET // EXPORT & INSTALL';
  modalChips.innerHTML = '';
  modalBody.innerHTML = `
    <div class="card">
      <div class="muted-copy" style="margin-bottom:10px;">
        <b>1. iPhone / iPad:</b><br>
        Open <code>${POCKET_WEB_URL}</code> in Safari, tap <b>Share</b>, then <b>Add to Home Screen</b>.<br><br>
        <b>2. Android Phone (Direct APK):</b><br>
        Download and install the signed native APK v${POCKET_VERSION} with 20 kits, 80 synth patches, and 96 presets.<br><br>
        <b>3. Sideload Native iOS (.ipa):</b><br>
        Unsigned iOS builds install via AltStore or SideStore.
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;">
        <button class="pill-btn active" id="mExportGameWavBtn" style="height:36px;">EXPORT SEAMLESS GAME LOOP (.WAV)</button>
        <button class="pill-btn" id="mExportMidBtn" style="height:36px;border-color:#3ce0a8;color:#3ce0a8;">EXPORT .MID BEAT TO DAW / ENGINE</button>
        <button class="pill-btn" id="mOpenGameSfxBtn" style="height:36px;border-color:var(--border-bright);color:var(--ice-cyan);">OPEN GAME BGM &amp; PROCEDURAL SFX STUDIO</button>
        <button class="pill-btn" id="mTikTokRecBtn" style="height:36px;border-color:#ff7b8a;color:#ff7b8a;">EXPORT 15s 9:16 VIDEO CLIP</button>
        <button class="pill-btn" id="mShareBtn" style="height:36px;">COPY CHROMA POCKET LINK</button>
        <a class="suite-link" style="border-color:#3ce0a8;color:#6cf0be;" href="${FREE_PLUGINS_URL}" target="_blank" rel="noopener">Free Desktop Plugins ($0)</a>
        <a class="suite-link" style="color:#D6E8FF;border-color:#566073;" href="${MIX_PACK_URL}" target="_blank" rel="noopener">Desktop Mix Pack ($5)</a>
        <a class="suite-link" style="color:#EDF2F8;border-color:#566073;" href="${FULL_SUITE_URL}" target="_blank" rel="noopener">Full Desktop Suite: 25 Win / 26 Mac ($15)</a>
        <a class="suite-link" href="${APK_URL}">Download Android APK v${POCKET_VERSION}</a>
        <a class="suite-link" href="${IPA_URL}">Download iOS Unsigned .ipa v0.2.6</a>
        <a class="suite-link" href="${ALTSTORE_URL}">Add AltStore Auto-Update Source</a>
        <button class="pill-btn" id="mCheckUpdBtn" style="height:34px;">Check for Updates (v${POCKET_VERSION})</button>
      </div>
    </div>
  `;
  modalBody.querySelector('#mExportGameWavBtn').onclick = () => {
    modalBack.classList.remove('open');
    downloadSeamlessGameLoopWav(2);
  };
  modalBody.querySelector('#mOpenGameSfxBtn').onclick = () => {
    modalBack.classList.remove('open');
    switchTab(5);
  };
  modalBody.querySelector('#mTikTokRecBtn').onclick = () => {
    modalBack.classList.remove('open');
    if (typeof window.__chromaRecordTikTokClip === 'function') window.__chromaRecordTikTokClip();
  };
  modalBody.querySelector('#mShareBtn').onclick = () => copyShareLink(POCKET_WEB_URL, 'Copied Chroma Pocket URL.');
  modalBody.querySelector('#mExportMidBtn').onclick = () => downloadBeatMidi();
  modalBody.querySelector('#mCheckUpdBtn').onclick = () => checkForPocketUpdates(true);
  modalBack.classList.add('open');
}

async function checkForPocketUpdates(manual = false) {
  const epoch = Math.floor(Date.now() / 1000);
  for (const base of MANIFEST_URLS) {
    try {
      const r = await fetch(`${base}?t=${epoch}`, { cache: 'no-store' });
      if (!r.ok) continue;
      const data = await r.json();
      latestManifest = data;
      const hasNewer = (data.build || 0) > POCKET_BUILD;
      if (hasNewer && updBtn) updBtn.style.display = 'inline-flex';
      if (manual) {
        if (hasNewer) {
          if (confirm(`Update available: v${data.version} (build ${data.build}).\n\n${data.notes || ''}\n\nReload now to apply update?`)) {
            if ('serviceWorker' in navigator) {
              const regs = await navigator.serviceWorker.getRegistrations();
              await Promise.all(regs.map((reg) => reg.update()));
            }
            window.location.reload();
          }
        } else {
          alert(`Chroma Pocket is up to date (v${POCKET_VERSION}, build ${POCKET_BUILD}).`);
        }
      }
      return;
    } catch (_) {}
  }
  if (manual) alert(`Could not reach update server. Current: v${POCKET_VERSION}`);
}
if (updBtn) updBtn.onclick = () => checkForPocketUpdates(true);

// ==================== TRANSPORT + TABS ====================
function refreshUi() {
  playBtn.textContent = engine.isPlaying ? 'STOP' : 'PLAY';
  playBtn.classList.toggle('active', engine.isPlaying);
  bpmVal.textContent = `${Math.round(engine.bpm)} BPM`;
  grooveBtn.textContent = loadedFromHash ? 'SHARED BEAT' : FACTORY_PRESETS[grooveIdx].name;
  soundBtn.textContent = engine.currentPatchLabel(masterKnobMode);
  const rootLbl = NOTE_NAMES[((engine.rootMidi % 12) + 12) % 12];
  scaleBtn.textContent = `${rootLbl} ${MUSICAL_SCALES[engine.scaleIdx].label}`;
}

// Vertical drag to scrub BPM smoothly OR tap for Tap Tempo + Slider modal
{
  let bStartY = 0;
  let bStartBpm = 124;
  let bMoved = false;
  let bDown = false;
  bpmVal.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    bpmVal.setPointerCapture(e.pointerId);
    bDown = true; bMoved = false;
    bStartY = e.clientY; bStartBpm = engine.bpm;
  });
  bpmVal.addEventListener('pointermove', (e) => {
    if (!bDown) return;
    const dy = bStartY - e.clientY;
    if (Math.abs(dy) > 5) bMoved = true;
    if (bMoved) {
      engine.bpm = Math.max(60, Math.min(185, Math.round(bStartBpm + dy * 0.45)));
      engine.syncAudioParams();
      refreshUi();
    }
  });
  const endBpm = () => {
    if (!bDown) return;
    bDown = false;
    if (!bMoved) openBpmModal();
  };
  bpmVal.addEventListener('pointerup', endBpm);
  bpmVal.addEventListener('pointercancel', endBpm);
}

playBtn.onclick = () => { engine.setPlaying(!engine.isPlaying); refreshUi(); };

const recOverdubBtn = document.getElementById('recOverdubBtn');
const flipLickBtn = document.getElementById('flipLickBtn');
const hdrFlipBtn = document.getElementById('hdrFlipBtn');
const padFltBtn = document.getElementById('padFltBtn');
const swapPatchBtn = document.getElementById('swapPatchBtn');
const octDownBtn = document.getElementById('octDownBtn');
const octUpBtn = document.getElementById('octUpBtn');
const undoLickBtn = document.getElementById('undoLickBtn');
const clrPadTrkBtn = document.getElementById('clrPadTrkBtn');

function updateRecBtnUi() {
  if (!recOverdubBtn) return;
  recOverdubBtn.classList.toggle('rec-on', engine.isRecording);
  recOverdubBtn.textContent = engine.isRecording ? 'REC ON' : 'REC LIVE';
}

function toggleLiveRec() {
  engine.isRecording = !engine.isRecording;
  if (engine.isRecording && !engine.isPlaying) {
    engine.setPlaying(true);
  }
  if (engine.isRecording && CHROMA_TRACK_META[engine.activeTrackIdx].isDrum) {
    engine.activeTrackIdx = 6;
    buildTrackStrip();
    buildPads();
    syncKnobs();
  }
  updateRecBtnUi();
  refreshUi();
  if (engine.isRecording) {
    showArenaToast('LIVE REC ON: tap, slide pads, or press Z-M / A-K to record into loop', 'cyan');
  }
}

function triggerFlipLick(cyclePatch = true) {
  if (engine.activeTrackIdx < 4) {
    engine.activeTrackIdx = 6;
  }
  // Keep masterKnobMode intact so Global Filter + Crystal XY stay live!
  const info = engine.flipLick(engine.activeTrackIdx, cyclePatch);
  if (!engine.isPlaying) engine.setPlaying(true);
  buildTrackStrip();
  buildPads();
  buildSeq();
  syncKnobs();
  refreshUi();
  showArenaToast(`FLIPPED ${info.trackName}: ${info.patchName}`, 'green');
}

if (recOverdubBtn) recOverdubBtn.onclick = toggleLiveRec;
if (flipLickBtn) flipLickBtn.onclick = () => triggerFlipLick(true);
if (hdrFlipBtn) hdrFlipBtn.onclick = () => triggerFlipLick(true);
if (padFltBtn) {
  padFltBtn.onclick = () => {
    padFilterMode = !padFilterMode;
    padFltBtn.classList.toggle('flt-on', padFilterMode);
    padFltBtn.textContent = padFilterMode ? 'PAD FLT ON' : 'PAD FLT';
    buildPads();
    showArenaToast(
      padFilterMode
        ? 'PAD FILTER MODE: drag up/down on any pad to dial its own cutoff (double-tap resets)'
        : 'PAD PLAY MODE: tap or slide across pads to play',
      'cyan'
    );
  };
}
if (swapPatchBtn) {
  swapPatchBtn.onclick = () => {
    const tr = engine.tracks[engine.activeTrackIdx];
    const nextVar = (tr.soundVariant + 1) % 20;
    const lbl = engine.selectSoundVariant(false, nextVar);
    buildTrackStrip();
    refreshUi();
    showArenaToast(lbl, 'cyan');
  };
}
if (octDownBtn) {
  octDownBtn.onclick = () => {
    engine.padOctaveShift = Math.max(-1, (engine.padOctaveShift || 0) - 1);
    buildPads();
    showArenaToast(`Pad Octave: ${engine.padOctaveShift >= 0 ? '+' : ''}${engine.padOctaveShift}`, 'cyan');
  };
}
if (octUpBtn) {
  octUpBtn.onclick = () => {
    engine.padOctaveShift = Math.min(1, (engine.padOctaveShift || 0) + 1);
    buildPads();
    showArenaToast(`Pad Octave: ${engine.padOctaveShift >= 0 ? '+' : ''}${engine.padOctaveShift}`, 'cyan');
  };
}
if (undoLickBtn) {
  undoLickBtn.onclick = () => {
    if (engine.undoLick()) {
      buildSeq();
      buildPads();
      refreshUi();
      showArenaToast('Restored previous lick', 'cyan');
    } else {
      showArenaToast('Nothing to undo yet', 'cyan');
    }
  };
}
if (clrPadTrkBtn) {
  clrPadTrkBtn.onclick = () => {
    engine.clearPattern(engine.activeTrackIdx);
    buildSeq();
    showArenaToast(`Cleared ${CHROMA_TRACK_META[engine.activeTrackIdx].name} pattern`, 'cyan');
  };
}

// Instant desktop keyboard playing (Z-M / A-K = 16 scale-locked pads, Space = Play, R = Live REC, L = Flip Lick)
window.addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target?.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.code === 'Space') {
    e.preventDefault();
    engine.setPlaying(!engine.isPlaying);
    refreshUi();
    return;
  }
  const keyUp = (e.key || '').toUpperCase();
  if (keyUp === 'R') { e.preventDefault(); toggleLiveRec(); return; }
  if (keyUp === 'L') { e.preventDefault(); triggerFlipLick(true); return; }
  const padIdx = PAD_KEYS.indexOf(keyUp);
  if (padIdx >= 0) {
    e.preventDefault();
    const btn = padGrid.querySelector(`[data-pad-idx="${padIdx}"]`);
    firePadIndex(padIdx, btn);
  }
});

rndBtn.onclick = () => {
  engine.randomizeAll();
  grooveBtn.textContent = 'RND // CUSTOM';
  syncKnobs(); buildSeq(); buildPads(); refreshUi();
  grooveBtn.textContent = 'RND // CUSTOM';
};
shareBtn.onclick = openShareSheet;
brandBtn.onclick = openShareSheet;

document.getElementById('bpmMinus').onclick = () => { engine.bpm = Math.max(60, engine.bpm - 2); engine.syncAudioParams(); refreshUi(); };
document.getElementById('bpmPlus').onclick = () => { engine.bpm = Math.min(185, engine.bpm + 2); engine.syncAudioParams(); refreshUi(); };
document.getElementById('prevGroove').onclick = () => {
  grooveIdx = (grooveIdx - 1 + FACTORY_PRESETS.length) % FACTORY_PRESETS.length;
  engine.loadFactoryGroove(grooveIdx); syncKnobs(); buildSeq(); buildPads(); refreshUi();
};
document.getElementById('nextGroove').onclick = () => {
  grooveIdx = (grooveIdx + 1) % FACTORY_PRESETS.length;
  engine.loadFactoryGroove(grooveIdx); syncKnobs(); buildSeq(); buildPads(); refreshUi();
};
grooveBtn.onclick = openPresetVault;
soundBtn.onclick = openSoundPicker;
scaleBtn.onclick = () => {
  engine.scaleIdx = (engine.scaleIdx + 1) % MUSICAL_SCALES.length;
  buildPads(); refreshUi();
};
document.getElementById('clrTrkBtn').onclick = () => {
  engine.clearPattern(engine.activeTrackIdx);
  buildSeq();
};

function switchTab(idx) {
  activeTab = idx;
  document.querySelectorAll('#navBar .nav-btn').forEach((b, i) => b.classList.toggle('active', i === activeTab));
  document.querySelectorAll('.tab-view').forEach((v, i) => v.classList.toggle('active', i === activeTab));
  if (gameSfxBtn) gameSfxBtn.classList.toggle('active', activeTab === 5);
  if (activeTab === 3) renderBeatHub(true);
  if (activeTab === 4) buildFxPane();
  if (activeTab === 5) buildGameAudioPane();
}

document.querySelectorAll('#navBar .nav-btn').forEach((btn) => {
  btn.onclick = () => switchTab(+btn.dataset.tab);
});
if (gameSfxBtn) {
  gameSfxBtn.onclick = () => switchTab(activeTab === 5 ? 0 : 5);
}

// ==================== INIT ====================
buildTrackStrip();
buildPads();
buildSeq();
buildMix();
buildFxPane();
buildGameAudioPane();
renderBeatHub();
syncKnobs();
refreshUi();
if (new URLSearchParams(location.search).get('tab') === 'game' || location.hash === '#game') {
  switchTab(5);
}
window.__chromaPocket = {
  engine,
  syncKnobs,
  buildSeq,
  buildPads,
  refreshUi,
  switchTab,
  downloadSeamlessGameLoopWav,
  downloadGameSfxWav,
  showToast: showArenaToast,
  grooveBtn,
  FACTORY_PRESETS,
  MUSICAL_SCALES,
  loadSeedChallenge(seedNum) {
    const s = Math.max(100, Math.min(999, parseInt(seedNum, 10) || 404));
    const presetIdx = s % FACTORY_PRESETS.length;
    grooveIdx = presetIdx;
    engine.loadFactoryGroove(presetIdx);
    const bpms = [92, 108, 120, 124, 128, 134, 140, 150, 162];
    engine.bpm = bpms[(s * 7) % bpms.length];
    engine.scaleIdx = (s * 3) % MUSICAL_SCALES.length;
    engine.syncAudioParams();
    syncKnobs(); buildSeq(); buildPads(); refreshUi();
    grooveBtn.textContent = 'SEED #' + s;
    return { seed: s, bpm: engine.bpm, scale: MUSICAL_SCALES[engine.scaleIdx]?.name || 'Minor' };
  }
};
checkForPocketUpdates(false);
requestAnimationFrame(drawCrystalAndScope);
