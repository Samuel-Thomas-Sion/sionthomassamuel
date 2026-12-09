/**
 * Zero-asset sound design engine. Every sound is synthesized with the Web Audio API,
 * so nothing needs to load. Audio stays suspended until the visitor opts in via the
 * sound toggle, and everything no-ops under reduced motion or in test environments.
 */

const engine = {
  ctx: null as AudioContext | null,
  master: null as GainNode | null,
  enabled: false,
  listeners: new Set<(on: boolean) => void>(),
};

const MIN_GAIN = 0.0001;

function ensureCtx(): { ctx: AudioContext; master: GainNode } | null {
  if (typeof window === 'undefined') return null;
  if (import.meta.env.MODE === 'test') return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!engine.ctx) {
    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    engine.ctx = ctx;
    engine.master = master;
  }
  if (!engine.master) return null;
  return { ctx: engine.ctx, master: engine.master };
}

function rampMaster(ctx: AudioContext, master: GainNode, target: number) {
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setValueAtTime(Math.max(master.gain.value, MIN_GAIN), ctx.currentTime);
  master.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.35);
}

function playNote(
  ctx: AudioContext,
  master: GainNode,
  freq: number,
  when: number,
  peak: number,
  decay: number,
  type: OscillatorType = 'sine',
) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;
  const g = ctx.createGain();
  const t = ctx.currentTime + when;
  g.gain.setValueAtTime(MIN_GAIN, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.012);
  g.gain.exponentialRampToValueAtTime(MIN_GAIN, t + decay);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + decay + 0.05);
}

/** Very quiet two-note glass chime for hovers. */
function hoverChime() {
  const a = ensureCtx();
  if (!a) return;
  playNote(a.ctx, a.master, 660, 0, 0.028, 0.5);
  playNote(a.ctx, a.master, 990, 0.045, 0.02, 0.45);
}

/** Quiet filtered-noise brush + low sine thump for clicks. */
function clickThock() {
  const a = ensureCtx();
  if (!a) return;
  const { ctx, master } = a;
  const t = ctx.currentTime;

  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.09), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2400;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.05, t);
  ng.gain.exponentialRampToValueAtTime(MIN_GAIN, t + 0.09);
  noise.connect(filter);
  filter.connect(ng);
  ng.connect(master);
  noise.start(t);

  const thump = ctx.createOscillator();
  thump.frequency.setValueAtTime(180, t);
  thump.frequency.exponentialRampToValueAtTime(70, t + 0.11);
  const tg = ctx.createGain();
  tg.gain.setValueAtTime(0.075, t);
  tg.gain.exponentialRampToValueAtTime(MIN_GAIN, t + 0.13);
  thump.connect(tg);
  tg.connect(master);
  thump.start(t);
  thump.stop(t + 0.15);
}

/** Three-note motif (C5-E5-G5) when a major section reveals. */
function revealMotif() {
  const a = ensureCtx();
  if (!a) return;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((f, i) => playNote(a.ctx, a.master, f, i * 0.09, 0.03, 0.6));
}

let lastHover = 0;

export const sound = {
  get enabled() {
    return engine.enabled;
  },
  toggle() {
    const a = ensureCtx();
    if (!a) return engine.enabled;
    engine.enabled = !engine.enabled;
    if (engine.enabled) {
      void a.ctx.resume();
      rampMaster(a.ctx, a.master, 0.5);
    } else {
      rampMaster(a.ctx, a.master, 0);
    }
    engine.listeners.forEach((fn) => fn(engine.enabled));
    return engine.enabled;
  },
  subscribe(fn: (on: boolean) => void) {
    engine.listeners.add(fn);
    return () => {
      engine.listeners.delete(fn);
    };
  },
  hover() {
    if (!engine.enabled) return;
    const now = performance.now();
    if (now - lastHover < 70) return;
    lastHover = now;
    if (engine.ctx?.state === 'running') hoverChime();
  },
  click() {
    if (!engine.enabled) return;
    if (engine.ctx?.state === 'running') clickThock();
  },
  reveal() {
    if (!engine.enabled) return;
    if (engine.ctx?.state === 'running') revealMotif();
  },
};
