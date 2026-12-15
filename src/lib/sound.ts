"use client";

import { getState } from "./store";

/**
 * Tiny Web Audio synth: every sound is generated in code, so there are no
 * audio files to download and everything works offline.
 */
let ctx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined" || !getState().sound) return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function noise(c: AudioContext): AudioBuffer {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

type ToneOpts = {
  freq: number;
  to?: number;
  start?: number;
  dur: number;
  type?: OscillatorType;
  vol?: number;
  attack?: number;
};

function tone(c: AudioContext, { freq, to, start = 0, dur, type = "sine", vol = 0.2, attack = 0.01 }: ToneOpts) {
  const t = c.currentTime + start;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function burst(c: AudioContext, { start = 0, dur = 0.3, freq = 1200, q = 1, vol = 0.2, sweepTo }: { start?: number; dur?: number; freq?: number; q?: number; vol?: number; sweepTo?: number }) {
  const t = c.currentTime + start;
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.05, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t, Math.random());
  src.stop(t + dur + 0.05);
}

const NOTE = (n: number) => 440 * Math.pow(2, (n - 69) / 12); // MIDI → Hz

export const sfx = {
  /** Soft UI tap. */
  tap() {
    const c = ac();
    if (!c) return;
    tone(c, { freq: 880, to: 1200, dur: 0.07, type: "triangle", vol: 0.12 });
  },
  /** Choosing an answer: bubbly double blip. */
  choose() {
    const c = ac();
    if (!c) return;
    tone(c, { freq: 520, to: 780, dur: 0.09, type: "sine", vol: 0.22 });
    tone(c, { freq: 780, to: 1040, start: 0.08, dur: 0.1, type: "sine", vol: 0.18 });
  },
  /** Card flip whoosh. */
  flip() {
    const c = ac();
    if (!c) return;
    burst(c, { dur: 0.35, freq: 400, sweepTo: 3000, q: 0.8, vol: 0.18 });
  },
  /** Right answer: sparkly rising arpeggio. */
  correct() {
    const c = ac();
    if (!c) return;
    [72, 76, 79, 84].forEach((n, i) =>
      tone(c, { freq: NOTE(n), start: i * 0.08, dur: 0.35, type: "triangle", vol: 0.2 }),
    );
    tone(c, { freq: NOTE(96), start: 0.32, dur: 0.5, type: "sine", vol: 0.08 });
  },
  /** Wrong answer: friendly "bwomp". */
  wrong() {
    const c = ac();
    if (!c) return;
    tone(c, { freq: 330, to: 300, dur: 0.22, type: "square", vol: 0.08 });
    tone(c, { freq: 262, to: 180, start: 0.2, dur: 0.45, type: "square", vol: 0.08 });
  },
  /** Your-turn chime. */
  turn() {
    const c = ac();
    if (!c) return;
    tone(c, { freq: NOTE(79), dur: 0.15, type: "sine", vol: 0.15 });
    tone(c, { freq: NOTE(84), start: 0.12, dur: 0.3, type: "sine", vol: 0.15 });
  },
  /** Trumpet-ish victory fanfare. */
  fanfare() {
    const c = ac();
    if (!c) return;
    const seq: [number, number, number][] = [
      [67, 0, 0.14], [67, 0.15, 0.14], [67, 0.3, 0.14], [72, 0.45, 0.6],
      [76, 0.95, 0.2], [79, 1.15, 0.9],
    ];
    seq.forEach(([n, s, d]) => {
      tone(c, { freq: NOTE(n), start: s, dur: d, type: "sawtooth", vol: 0.09, attack: 0.02 });
      tone(c, { freq: NOTE(n + 12), start: s, dur: d, type: "triangle", vol: 0.06, attack: 0.02 });
    });
  },
  /** Crowd cheer: layered noise "yay" swells plus whistles and claps. */
  cheer(seconds = 3) {
    const c = ac();
    if (!c) return;
    for (let i = 0; i < 10; i++) {
      burst(c, { start: Math.random() * 0.4, dur: seconds * (0.6 + Math.random() * 0.4), freq: 700 + Math.random() * 1400, q: 2.5, vol: 0.05 });
    }
    for (let i = 0; i < seconds * 22; i++) {
      burst(c, { start: Math.random() * seconds, dur: 0.04, freq: 1800 + Math.random() * 2000, q: 1.5, vol: 0.12 });
    }
    tone(c, { freq: 1800, to: 2600, start: 0.5, dur: 0.35, type: "sine", vol: 0.06 });
    tone(c, { freq: 2600, to: 1500, start: 0.9, dur: 0.45, type: "sine", vol: 0.06 });
  },
  /** Warm applause for everyone. */
  applause(seconds = 2.5) {
    const c = ac();
    if (!c) return;
    for (let i = 0; i < seconds * 30; i++) {
      burst(c, { start: Math.random() * seconds, dur: 0.035, freq: 1200 + Math.random() * 2500, q: 1.2, vol: 0.09 });
    }
  },
};
