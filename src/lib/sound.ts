"use client";

import { getState } from "./store";

/**
 * Sound engine.
 *
 * Real recorded effects (public/sounds, from Mixkit) are decoded once and
 * played through Web Audio, so they start instantly and can overlap.
 * If a file hasn't loaded yet (first tap, or offline before caching), a
 * synthesized fallback with a little reverb plays instead.
 */

type SampleName = "tap" | "choose" | "flip" | "correct" | "wrong" | "turn" | "win" | "cheer" | "applause";

/** offset: skip lead-in silence (s). gain: per-sample loudness balance. */
const SAMPLES: Record<SampleName, { offset?: number; gain: number }> = {
  tap: { gain: 0.5 },
  choose: { gain: 0.7 },
  flip: { offset: 0.2, gain: 0.55 },
  correct: { gain: 0.8 },
  wrong: { gain: 0.8 },
  turn: { gain: 0.55 },
  win: { gain: 0.85 },
  cheer: { offset: 0.2, gain: 0.75 },
  applause: { gain: 0.7 },
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let reverb: ConvolverNode | null = null;
let noiseBuf: AudioBuffer | null = null;
const buffers = new Map<SampleName, AudioBuffer>();
let loading = false;

function ac(): AudioContext | null {
  if (typeof window === "undefined" || !getState().sound) return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    // Master chain: gentle compressor keeps layered sounds from clipping.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(comp).connect(ctx.destination);
    reverb = makeReverb(ctx);
    reverb.connect(master);
    void loadSamples();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

async function loadSamples() {
  if (loading || !ctx) return;
  loading = true;
  const c = ctx;
  await Promise.all(
    (Object.keys(SAMPLES) as SampleName[]).map(async (name) => {
      try {
        const res = await fetch(`/sounds/${name}.mp3`);
        if (!res.ok) return;
        buffers.set(name, await c.decodeAudioData(await res.arrayBuffer()));
      } catch {
        // Keep using the synth fallback for this one.
      }
    }),
  );
}

/** Create the audio context and start decoding samples on the first user gesture (needed on iOS). */
export function primeAudio() {
  ac();
}

/** Plays a sample. Returns false if it isn't loaded, so the caller can fall back. */
function sample(name: SampleName, { seconds, delay = 0, volume = 1 }: { seconds?: number; delay?: number; volume?: number } = {}): boolean {
  const c = ac();
  const buf = buffers.get(name);
  if (!c || !buf || !master) return false;
  const { offset = 0, gain } = SAMPLES[name];
  const t = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.setValueAtTime(gain * volume, t);
  if (seconds) {
    // Smooth fade so long recordings can be trimmed to fit the moment.
    g.gain.setValueAtTime(gain * volume, t + Math.max(0, seconds - 0.8));
    g.gain.linearRampToValueAtTime(0.0001, t + seconds);
  }
  src.connect(g).connect(master);
  src.start(t, offset, seconds);
  return true;
}

/* ---------------- synth fallback ---------------- */

function makeReverb(c: AudioContext): ConvolverNode {
  const len = c.sampleRate * 1.6;
  const ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  const conv = c.createConvolver();
  conv.buffer = ir;
  return conv;
}

function noise(c: AudioContext): AudioBuffer {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

function out(c: AudioContext, node: AudioNode, wet = 0.25) {
  node.connect(master!);
  if (reverb && wet > 0) {
    const send = c.createGain();
    send.gain.value = wet;
    node.connect(send).connect(reverb);
  }
}

/** Bell/marimba-like note: sine carrier + quickly decaying FM sparkle. */
function bell(c: AudioContext, freq: number, start: number, dur: number, vol = 0.18) {
  const t = c.currentTime + start;
  const carrier = c.createOscillator();
  const mod = c.createOscillator();
  const modGain = c.createGain();
  const g = c.createGain();
  carrier.frequency.value = freq;
  mod.frequency.value = freq * 3.5;
  modGain.gain.setValueAtTime(freq * 1.2, t);
  modGain.gain.exponentialRampToValueAtTime(1, t + dur * 0.6);
  mod.connect(modGain).connect(carrier.frequency);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  carrier.connect(g);
  out(c, g, 0.3);
  carrier.start(t);
  mod.start(t);
  carrier.stop(t + dur + 0.05);
  mod.stop(t + dur + 0.05);
}

function swoosh(c: AudioContext, start: number, dur: number, from: number, to: number, vol = 0.2) {
  const t = c.currentTime + start;
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 1.2;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g);
  out(c, g, 0.1);
  src.start(t, Math.random());
  src.stop(t + dur + 0.05);
}

const NOTE = (n: number) => 440 * Math.pow(2, (n - 69) / 12); // MIDI → Hz

const synth = {
  tap: (c: AudioContext) => bell(c, NOTE(96), 0, 0.12, 0.08),
  choose: (c: AudioContext) => {
    bell(c, NOTE(79), 0, 0.25, 0.15);
    bell(c, NOTE(86), 0.07, 0.3, 0.12);
  },
  flip: (c: AudioContext) => swoosh(c, 0, 0.32, 500, 4000, 0.22),
  correct: (c: AudioContext) => [72, 76, 79, 84, 88].forEach((n, i) => bell(c, NOTE(n), i * 0.07, 0.7, 0.16)),
  wrong: (c: AudioContext) => {
    bell(c, NOTE(55), 0, 0.4, 0.2);
    bell(c, NOTE(50), 0.22, 0.7, 0.2);
  },
  turn: (c: AudioContext) => {
    bell(c, NOTE(84), 0, 0.5, 0.14);
    bell(c, NOTE(91), 0.12, 0.7, 0.12);
  },
  win: (c: AudioContext) =>
    ([[67, 0], [72, 0.12], [76, 0.24], [79, 0.36], [84, 0.6], [79, 0.78], [84, 0.9]] as const).forEach(([n, s]) => bell(c, NOTE(n), s, 0.9, 0.16)),
  cheer: (c: AudioContext, seconds: number) => {
    for (let i = 0; i < seconds * 25; i++) swoosh(c, Math.random() * seconds, 0.05, 2500, 2000, 0.1);
    for (let i = 0; i < 6; i++) swoosh(c, Math.random() * 0.5, seconds * 0.8, 800 + Math.random() * 800, 1200, 0.05);
  },
  applause: (c: AudioContext, seconds: number) => {
    for (let i = 0; i < seconds * 30; i++) swoosh(c, Math.random() * seconds, 0.04, 3000, 2200, 0.1);
  },
};

function play(name: SampleName, opts: { seconds?: number; delay?: number } = {}) {
  const c = ac();
  if (!c) return;
  if (sample(name, opts)) return;
  const run = () => (name === "cheer" || name === "applause" ? synth[name](c, opts.seconds ?? 3) : synth[name](c));
  if (opts.delay) setTimeout(run, opts.delay * 1000);
  else run();
}

export const sfx = {
  /** Soft UI tap. */
  tap: () => play("tap"),
  /** Choosing an answer. */
  choose: () => play("choose"),
  /** Card flip whoosh. */
  flip: () => play("flip"),
  /** Right answer. */
  correct: () => play("correct"),
  /** Wrong answer (gentle). */
  wrong: () => play("wrong"),
  /** Your-turn chime. */
  turn: () => play("turn"),
  /** Victory / deck-complete jingle. */
  fanfare: () => play("win"),
  /** Crowd cheer. */
  cheer: (seconds = 4.5) => play("cheer", { seconds }),
  /** Warm applause for everyone. */
  applause: (seconds = 4) => play("applause", { seconds }),
};
