/**
 * Studio-grade zero-asset Web Audio spatial SFX engine.
 * - Routes every sound through a sculpted mastering chain: warmth EQ -> soft
 *   DynamicsCompressor -> dry + stereo algorithmic room reverb (ConvolverNode).
 * - Uses Paul Kellet pink noise, low-pass filter envelopes, modal resonance,
 *   and stereo cursor panning (StereoPannerNode) so every hover, detent, click,
 *   scroll chapter lock, chess move, and letter pluck feels tactile, warm, and
 *   expensive — with zero harsh sine beeps or double-firing clashes.
 * - Arms automatically on the first user gesture unless muted (persisted in
 *   localStorage) and safely no-ops in SSR, tests, and prefers-reduced-motion.
 */

const STORAGE_SFX = "sts-audio-sfx";
const MIN_GAIN = 0.0001;
const MASTER_GAIN = 0.78;

// Warm low-mid Dmaj9 / pentatonic palette (never shrill — stays in velvety 220–784 Hz range)
const HOVER_NOTES = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33]; // D4 E4 F#4 A4 B4 D5
const LETTER_CELESTA = [
  293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0, 987.77,
];

export type SoundState = {
  sfxEnabled: boolean;
  unlocked: boolean;
  /** Convenience alias matching sfxEnabled. */
  enabled: boolean;
};

function readStoredFlag(key: string, fallback: boolean): boolean {
  if (typeof window === "undefined") return fallback;
  try {
    const v = window.localStorage.getItem(key);
    if (v === "0" || v === "false") return false;
    if (v === "1" || v === "true") return true;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function writeStoredFlag(key: string, value: boolean) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value ? "1" : "0");
  } catch {
    // ignore storage errors
  }
}

function clampPan(pan?: number): number {
  if (pan === undefined || Number.isNaN(pan)) return 0;
  return Math.max(-0.68, Math.min(0.68, pan));
}

/** Generate a warm 1/f pink noise buffer using Paul Kellet's refined filter. */
function buildPinkNoiseBuffer(ctx: AudioContext, seconds = 1.2): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
    data[i] = Math.max(-1, Math.min(1, pink));
  }
  return buffer;
}

/** Generate a lush stereo dark-studio room impulse response for ConvolverNode. */
function buildRoomImpulse(ctx: AudioContext, duration = 0.72): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * duration));
  const impulse = ctx.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const channel = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      // Fast attack, smooth dark-hall decay with subtle early reflections
      const env = Math.pow(1 - t, 3.4) * (i < sampleRate * 0.012 ? i / (sampleRate * 0.012) : 1);
      const raw = (Math.random() * 2 - 1) * env;
      // Progressive low-pass damping so the tail stays velvety warm
      const coeff = 0.24 - t * 0.16;
      lp += (raw - lp) * Math.max(0.05, coeff);
      channel[i] = lp * 0.75;
    }
  }
  return impulse;
}

type AudioRig = {
  ctx: AudioContext;
  sfxBus: GainNode;
  dryBus: GainNode;
  reverbSend: GainNode;
  pinkBuffer: AudioBuffer;
};

const engine = {
  rig: null as AudioRig | null,
  sfxEnabled: true,
  prefsLoaded: false,
  unlocked: false,
  listeners: new Set<(state: SoundState) => void>(),
  hoverIndex: 0,
  lastTactile: 0,
  lastWhoosh: 0,
  lastType: 0,
  lastLetter: 0,
  lastScrollDetent: 0,
  lastClick: 0,
};

function ensurePrefsLoaded() {
  if (engine.prefsLoaded) return;
  engine.prefsLoaded = true;
  engine.sfxEnabled = readStoredFlag(STORAGE_SFX, true);
}

function getSnapshot(): SoundState {
  ensurePrefsLoaded();
  return {
    sfxEnabled: engine.sfxEnabled,
    unlocked: engine.unlocked,
    enabled: engine.sfxEnabled,
  };
}

function emit() {
  const snap = getSnapshot();
  engine.listeners.forEach((fn) => fn(snap));
}

function isAudioAllowed(): boolean {
  if (typeof window === "undefined") return false;
  if (import.meta.env.MODE === "test") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  return true;
}

function ensureRig(): AudioRig | null {
  if (!isAudioAllowed()) return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!engine.rig) {
    const ctx = new Ctor();
    const sfxBus = ctx.createGain();
    sfxBus.gain.value = engine.sfxEnabled ? MASTER_GAIN : 0;

    // Warm analog console EQ (adds tactile low-mid body, tames brittle 6kHz+ harshness)
    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = "lowshelf";
    lowShelf.frequency.value = 140;
    lowShelf.gain.value = 2.8;

    const highShelf = ctx.createBiquadFilter();
    highShelf.type = "highshelf";
    highShelf.frequency.value = 5400;
    highShelf.gain.value = -4.5;

    // Gentle mastering compressor for silky dynamic consistency
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.2;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.14;

    const dryBus = ctx.createGain();
    dryBus.gain.value = 1.0;

    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.24;

    const convolver = ctx.createConvolver();
    convolver.buffer = buildRoomImpulse(ctx, 0.72);

    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = "lowpass";
    reverbFilter.frequency.value = 2600;

    dryBus.connect(lowShelf);
    reverbSend.connect(convolver);
    convolver.connect(reverbFilter);
    reverbFilter.connect(lowShelf);

    lowShelf.connect(highShelf);
    highShelf.connect(compressor);
    compressor.connect(sfxBus);
    sfxBus.connect(ctx.destination);

    engine.rig = {
      ctx,
      sfxBus,
      dryBus,
      reverbSend,
      pinkBuffer: buildPinkNoiseBuffer(ctx, 1.2),
    };
  }
  return engine.rig;
}

function rampGain(ctx: AudioContext, gain: GainNode, target: number, duration = 0.18) {
  const now = ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(Math.max(gain.gain.value, MIN_GAIN), now);
  if (target <= MIN_GAIN) {
    gain.gain.exponentialRampToValueAtTime(MIN_GAIN, now + duration);
    gain.gain.setValueAtTime(0, now + duration + 0.02);
  } else {
    gain.gain.linearRampToValueAtTime(target, now + duration);
  }
}

/** Creates a stereo-panned voice destination connected to dry + optional reverb send. */
function createVoiceOut(rig: AudioRig, pan = 0, wetAmount = 0.25): AudioNode {
  const clamped = clampPan(pan);
  const out = rig.ctx.createGain();
  out.gain.value = 1;

  if (typeof rig.ctx.createStereoPanner === "function" && Math.abs(clamped) > 0.01) {
    const panner = rig.ctx.createStereoPanner();
    panner.pan.value = clamped;
    out.connect(panner);
    panner.connect(rig.dryBus);
    if (wetAmount > 0) {
      const wet = rig.ctx.createGain();
      wet.gain.value = wetAmount;
      panner.connect(wet);
      wet.connect(rig.reverbSend);
    }
  } else {
    out.connect(rig.dryBus);
    if (wetAmount > 0) {
      const wet = rig.ctx.createGain();
      wet.gain.value = wetAmount;
      out.connect(wet);
      wet.connect(rig.reverbSend);
    }
  }
  return out;
}

/** Plays a warm filter-swept oscillator tone (never raw dry digital beeps). */
function playFilteredVoice(
  ctx: AudioContext,
  dest: AudioNode,
  opts: {
    freq: number;
    freqEnd?: number;
    when?: number;
    attack?: number;
    decay: number;
    peak: number;
    type?: OscillatorType;
    filterStart?: number;
    filterEnd?: number;
    q?: number;
  },
) {
  const t = ctx.currentTime + (opts.when ?? 0);
  const osc = ctx.createOscillator();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(opts.freq, t);
  if (opts.freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, opts.freqEnd), t + opts.decay);
  }

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.Q.value = opts.q ?? 0.9;
  const fStart = opts.filterStart ?? Math.min(2400, opts.freq * 3.2);
  const fEnd = opts.filterEnd ?? Math.max(260, opts.freq * 0.9);
  filter.frequency.setValueAtTime(fStart, t);
  filter.frequency.exponentialRampToValueAtTime(Math.max(80, fEnd), t + opts.decay);

  const g = ctx.createGain();
  const atk = opts.attack ?? 0.005;
  g.gain.setValueAtTime(MIN_GAIN, t);
  g.gain.linearRampToValueAtTime(opts.peak, t + atk);
  g.gain.exponentialRampToValueAtTime(MIN_GAIN, t + opts.decay);

  osc.connect(filter);
  filter.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + opts.decay + 0.035);
}

/** Plays a shaped pink-noise tactile impulse (wood knock, brushed glass, silk air). */
function playNoiseTransient(
  rig: AudioRig,
  dest: AudioNode,
  opts: {
    when?: number;
    duration: number;
    peak: number;
    filterType?: BiquadFilterType;
    freqStart: number;
    freqEnd?: number;
    q?: number;
    attack?: number;
  },
) {
  const { ctx, pinkBuffer } = rig;
  const t = ctx.currentTime + (opts.when ?? 0);
  const src = ctx.createBufferSource();
  src.buffer = pinkBuffer;
  const maxOffset = Math.max(0.01, pinkBuffer.duration - opts.duration - 0.05);
  const offset = Math.random() * maxOffset;

  const filter = ctx.createBiquadFilter();
  filter.type = opts.filterType ?? "bandpass";
  filter.Q.value = opts.q ?? 1.4;
  filter.frequency.setValueAtTime(opts.freqStart, t);
  if (opts.freqEnd !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, opts.freqEnd), t + opts.duration);
  }

  const g = ctx.createGain();
  const atk = opts.attack ?? 0.0025;
  g.gain.setValueAtTime(MIN_GAIN, t);
  g.gain.linearRampToValueAtTime(opts.peak, t + atk);
  g.gain.exponentialRampToValueAtTime(MIN_GAIN, t + opts.duration);

  src.connect(filter);
  filter.connect(g);
  g.connect(dest);
  src.start(t, offset, opts.duration + 0.03);
}

/* ============================================================================
   SCULPTED LUXURY FOLEY VOICES
   ============================================================================ */

/** Brushed-glass & velvet-wood micro-tick on hover (whisper-soft, never shrill). */
function playHoverTick(pan = 0) {
  const rig = ensureRig();
  if (!rig) return;
  const voice = createVoiceOut(rig, pan, 0.22);
  const base = HOVER_NOTES[engine.hoverIndex % HOVER_NOTES.length] ?? 329.63;
  engine.hoverIndex += 1;

  // Tactile 14ms soft pink-noise brush
  playNoiseTransient(rig, voice, {
    duration: 0.018,
    peak: 0.026,
    filterType: "bandpass",
    freqStart: 1350,
    freqEnd: 780,
    q: 1.5,
    attack: 0.002,
  });

  // Subtle warm low-mid felt marimba resonance
  playFilteredVoice(rig.ctx, voice, {
    freq: base,
    freqEnd: base * 0.992,
    attack: 0.004,
    decay: 0.11,
    peak: 0.022,
    type: "sine",
    filterStart: 1050,
    filterEnd: 360,
  });
}

/** Precision titanium watch-crown micro-detent when snapping onto a magnetic button. */
function playMagneticDetent(pan = 0) {
  const rig = ensureRig();
  if (!rig) return;
  const voice = createVoiceOut(rig, pan, 0.14);

  playNoiseTransient(rig, voice, {
    duration: 0.012,
    peak: 0.032,
    filterType: "bandpass",
    freqStart: 1550,
    freqEnd: 920,
    q: 2.0,
    attack: 0.0015,
  });

  playFilteredVoice(rig.ctx, voice, {
    freq: 215,
    freqEnd: 118,
    attack: 0.002,
    decay: 0.032,
    peak: 0.048,
    type: "sine",
    filterStart: 540,
    filterEnd: 180,
  });
}

/** Custom mechanical / Leica shutter "thock" with warm obsidian body + velvet overtone. */
function playClickThock(pan = 0) {
  const rig = ensureRig();
  if (!rig) return;
  const voice = createVoiceOut(rig, pan, 0.28);

  // Layer 1: Deep tactile sub-membrane body thump
  playFilteredVoice(rig.ctx, voice, {
    freq: 158,
    freqEnd: 48,
    attack: 0.002,
    decay: 0.072,
    peak: 0.16,
    type: "sine",
    filterStart: 360,
    filterEnd: 110,
  });

  // Layer 2: Crisp 11ms mahogany/keycap transient snap
  playNoiseTransient(rig, voice, {
    duration: 0.016,
    peak: 0.075,
    filterType: "bandpass",
    freqStart: 1850,
    freqEnd: 880,
    q: 1.4,
    attack: 0.0015,
  });

  // Layer 3: Subtle brushed-champagne harmonic tail
  playFilteredVoice(rig.ctx, voice, {
    freq: 587.33,
    freqEnd: 560,
    when: 0.004,
    attack: 0.005,
    decay: 0.13,
    peak: 0.022,
    type: "triangle",
    filterStart: 1450,
    filterEnd: 380,
  });
}

/** Warm double-detent switch for tabs, grades, 3D cube faces, and fanned deck cards. */
function playTabSwitch(pan = 0) {
  const rig = ensureRig();
  if (!rig) return;
  const voice = createVoiceOut(rig, pan, 0.36);

  // First mechanical detent
  playFilteredVoice(rig.ctx, voice, {
    freq: 185,
    freqEnd: 82,
    attack: 0.002,
    decay: 0.048,
    peak: 0.11,
    type: "sine",
    filterStart: 420,
    filterEnd: 140,
  });
  playNoiseTransient(rig, voice, {
    duration: 0.014,
    peak: 0.045,
    filterType: "bandpass",
    freqStart: 1400,
    freqEnd: 740,
    q: 1.6,
  });

  // Lush velvet Rhodes-glass harmonic fifth bloom (34ms later)
  playFilteredVoice(rig.ctx, voice, {
    freq: 392.0,
    when: 0.032,
    attack: 0.006,
    decay: 0.24,
    peak: 0.034,
    type: "sine",
    filterStart: 1400,
    filterEnd: 380,
  });
  playFilteredVoice(rig.ctx, voice, {
    freq: 587.33,
    when: 0.044,
    attack: 0.008,
    decay: 0.28,
    peak: 0.024,
    type: "triangle",
    filterStart: 1600,
    filterEnd: 420,
  });
}

/** Horological scroll bezel detent when crossing chapters or rotating 3D stages. */
function playScrollDetent(direction: 1 | -1 = 1, pan = 0) {
  const rig = ensureRig();
  if (!rig) return;
  const voice = createVoiceOut(rig, pan, 0.26);
  const pitchBias = direction > 0 ? 1.0 : 1.12;

  playNoiseTransient(rig, voice, {
    duration: 0.011,
    peak: 0.032,
    filterType: "bandpass",
    freqStart: 1280 * pitchBias,
    freqEnd: 620,
    q: 1.8,
  });

  playFilteredVoice(rig.ctx, voice, {
    freq: 220 * pitchBias,
    freqEnd: 118 * pitchBias,
    attack: 0.002,
    decay: 0.044,
    peak: 0.068,
    type: "sine",
    filterStart: 520,
    filterEnd: 170,
  });
}

/** Authentic Staunton weighted wood-on-wood chess piece placement / capture clack. */
function playChessMove(isCapture = false, pan = 0) {
  const rig = ensureRig();
  if (!rig) return;
  const voice = createVoiceOut(rig, pan, 0.22);

  // Heavy mahogany board resonance
  playFilteredVoice(rig.ctx, voice, {
    freq: isCapture ? 210 : 245,
    freqEnd: isCapture ? 74 : 96,
    attack: 0.0015,
    decay: isCapture ? 0.085 : 0.062,
    peak: isCapture ? 0.21 : 0.16,
    type: "triangle",
    filterStart: 620,
    filterEnd: 160,
  });

  // Woody impact crack
  playNoiseTransient(rig, voice, {
    duration: isCapture ? 0.028 : 0.018,
    peak: isCapture ? 0.11 : 0.075,
    filterType: "bandpass",
    freqStart: isCapture ? 1320 : 1580,
    freqEnd: 520,
    q: 1.5,
    attack: 0.001,
  });

  if (isCapture) {
    // Secondary captured-piece settle clink 28ms later
    playNoiseTransient(rig, voice, {
      when: 0.026,
      duration: 0.02,
      peak: 0.055,
      filterType: "bandpass",
      freqStart: 1050,
      freqEnd: 460,
      q: 1.7,
    });
  }
}

/** Felt concert piano / celesta harmonic pluck when sweeping Hero display letters. */
function playLetterPluck(index: number, pan = 0) {
  const rig = ensureRig();
  if (!rig) return;
  const voice = createVoiceOut(rig, pan, 0.48);
  const freq = LETTER_CELESTA[Math.abs(index) % LETTER_CELESTA.length] ?? 440.0;

  // Fundamental warm felt tone
  playFilteredVoice(rig.ctx, voice, {
    freq,
    attack: 0.006,
    decay: 0.42,
    peak: 0.036,
    type: "sine",
    filterStart: 1850,
    filterEnd: 420,
  });
  // Soft octave shimmer partial
  playFilteredVoice(rig.ctx, voice, {
    freq: freq * 2,
    when: 0.008,
    attack: 0.01,
    decay: 0.24,
    peak: 0.011,
    type: "triangle",
    filterStart: 2200,
    filterEnd: 560,
  });
}

/** Warm pink-noise silk air current for rapid cursor sweeps (zero harsh static). */
function playCursorWhoosh(intensity: number, pan = 0) {
  const rig = ensureRig();
  if (!rig) return;
  const voice = createVoiceOut(rig, pan, 0.34);
  const clamped = Math.min(1, Math.max(0.15, intensity));

  playNoiseTransient(rig, voice, {
    duration: 0.22,
    peak: 0.042 * clamped,
    filterType: "lowpass",
    freqStart: 260 + clamped * 440,
    freqEnd: 180,
    q: 1.1,
    attack: 0.055,
  });
}

/** Muffled warm tactile keycap micro-tick for active typewriters (zero mosquito buzz). */
function playTypeTick() {
  const rig = ensureRig();
  if (!rig) return;
  const voice = createVoiceOut(rig, (Math.random() - 0.5) * 0.24, 0.08);
  const center = 1180 + Math.random() * 340;

  playNoiseTransient(rig, voice, {
    duration: 0.009,
    peak: 0.019,
    filterType: "bandpass",
    freqStart: center,
    freqEnd: center * 0.62,
    q: 1.7,
    attack: 0.001,
  });
  playFilteredVoice(rig.ctx, voice, {
    freq: 175 + Math.random() * 30,
    freqEnd: 95,
    attack: 0.001,
    decay: 0.018,
    peak: 0.018,
    type: "sine",
    filterStart: 380,
    filterEnd: 140,
  });
}

/** Warm cinematic sub-bloom + staggered felt Dmaj9 shimmer on major chapter reveals. */
function playRevealMotif() {
  const rig = ensureRig();
  if (!rig) return;
  const voice = createVoiceOut(rig, 0, 0.55);

  // Subtle warm sub-bass air bloom
  playFilteredVoice(rig.ctx, voice, {
    freq: 73.42, // D2
    attack: 0.06,
    decay: 0.68,
    peak: 0.045,
    type: "sine",
    filterStart: 180,
    filterEnd: 90,
  });

  // Velvety staggered Dmaj9 felt chord
  const notes = [293.66, 369.99, 440.0, 554.37];
  notes.forEach((f, i) =>
    playFilteredVoice(rig.ctx, voice, {
      freq: f,
      when: i * 0.068,
      attack: 0.014,
      decay: 0.62,
      peak: 0.022,
      type: "sine",
      filterStart: 1450,
      filterEnd: 360,
    }),
  );
}

export const sound = {
  getState(): SoundState {
    return getSnapshot();
  },
  get enabled() {
    return getSnapshot().enabled;
  },
  get sfxEnabled() {
    ensurePrefsLoaded();
    return engine.sfxEnabled;
  },
  get unlocked() {
    return engine.unlocked;
  },

  /** Unlocks the AudioContext on the visitor's first real gesture (click/tap/key). */
  unlockFromGesture() {
    ensurePrefsLoaded();
    if (engine.unlocked) {
      if (engine.rig?.ctx.state === "suspended") void engine.rig.ctx.resume();
      return;
    }
    const rig = ensureRig();
    if (!rig) return;
    engine.unlocked = true;
    void rig.ctx.resume();
    rampGain(rig.ctx, rig.sfxBus, engine.sfxEnabled ? MASTER_GAIN : 0, 0.12);
    emit();
  },

  toggleSfx(): boolean {
    ensurePrefsLoaded();
    const next = !engine.sfxEnabled;
    engine.sfxEnabled = next;
    writeStoredFlag(STORAGE_SFX, next);

    const rig = ensureRig();
    if (rig) {
      engine.unlocked = true;
      void rig.ctx.resume();
      rampGain(rig.ctx, rig.sfxBus, next ? MASTER_GAIN : 0, 0.14);
      if (next) {
        window.setTimeout(() => {
          if (engine.sfxEnabled && engine.rig?.ctx.state === "running") playTabSwitch(0);
        }, 40);
      }
    }
    emit();
    return next;
  },

  /** Toggles cursor and UI sound effects. */
  toggle(): boolean {
    return this.toggleSfx();
  },

  subscribe(fn: (state: SoundState) => void) {
    engine.listeners.add(fn);
    return () => {
      engine.listeners.delete(fn);
    };
  },

  hover(pan = 0) {
    if (!engine.sfxEnabled || !engine.unlocked) return;
    const now = performance.now();
    if (now - engine.lastTactile < 90) return;
    engine.lastTactile = now;
    if (engine.rig?.ctx.state === "running") playHoverTick(pan);
  },

  magneticSnap(pan = 0) {
    if (!engine.sfxEnabled || !engine.unlocked) return;
    const now = performance.now();
    if (now - engine.lastTactile < 95) return;
    engine.lastTactile = now;
    if (engine.rig?.ctx.state === "running") playMagneticDetent(pan);
  },

  letter(index: number, pan = 0) {
    if (!engine.sfxEnabled || !engine.unlocked) return;
    const now = performance.now();
    if (now - engine.lastLetter < 60) return;
    engine.lastLetter = now;
    if (engine.rig?.ctx.state === "running") playLetterPluck(index, pan);
  },

  whoosh(speedPxPerSec: number, pan = 0) {
    if (!engine.sfxEnabled || !engine.unlocked) return;
    if (speedPxPerSec < 1850) return;
    const now = performance.now();
    if (now - engine.lastWhoosh < 280) return;
    engine.lastWhoosh = now;
    if (engine.rig?.ctx.state === "running") {
      playCursorWhoosh((speedPxPerSec - 1700) / 2600, pan);
    }
  },

  click(pan = 0) {
    if (!engine.sfxEnabled || !engine.unlocked || !engine.rig) return;
    const now = performance.now();
    if (now - engine.lastClick < 45) return;
    engine.lastClick = now;
    if (engine.rig.ctx.state === "suspended") void engine.rig.ctx.resume();
    playClickThock(pan);
  },

  tab(pan = 0) {
    if (!engine.sfxEnabled || !engine.unlocked || !engine.rig) return;
    if (engine.rig.ctx.state === "suspended") void engine.rig.ctx.resume();
    playTabSwitch(pan);
  },

  scrollDetent(direction: 1 | -1 = 1, pan = 0) {
    if (!engine.sfxEnabled || !engine.unlocked) return;
    const now = performance.now();
    if (now - engine.lastScrollDetent < 140) return;
    engine.lastScrollDetent = now;
    if (engine.rig?.ctx.state === "running") playScrollDetent(direction, pan);
  },

  chessMove(isCapture = false, pan = 0) {
    if (!engine.sfxEnabled || !engine.unlocked || !engine.rig) return;
    if (engine.rig.ctx.state === "suspended") void engine.rig.ctx.resume();
    playChessMove(isCapture, pan);
  },

  typeTick() {
    if (!engine.sfxEnabled || !engine.unlocked) return;
    const now = performance.now();
    if (now - engine.lastType < 58) return;
    engine.lastType = now;
    if (engine.rig?.ctx.state === "running") playTypeTick();
  },

  reveal() {
    if (!engine.sfxEnabled || !engine.unlocked) return;
    if (engine.rig?.ctx.state === "running") playRevealMotif();
  },
};
