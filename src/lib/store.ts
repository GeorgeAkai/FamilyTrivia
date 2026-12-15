"use client";

import { useSyncExternalStore } from "react";

export type Player = {
  id: string;
  name: string;
  avatar: string;
  score: number;
  answered: number;
};

export type Game = {
  category: string;
  players: Player[];
  /** Question ids in play order. */
  queue: string[];
  /** Index into queue of the current question. */
  index: number;
  /** Index into players whose turn it is. */
  turn: number;
  /** The current player's pick for the current question, or null if not answered yet. */
  picked: number | null;
  phase: "playing" | "results";
};

export type State = {
  /** Question ids already seen (revealed or answered). */
  done: Record<string, 1>;
  shuffle: boolean;
  sound: boolean;
  /** Last names used in competition, to prefill the next game. */
  roster: { name: string; avatar: string }[];
  game: Game | null;
};

const KEY = "family-trivia:v1";

const DEFAULT: State = { done: {}, shuffle: true, sound: true, roster: [], game: null };

let state: State = DEFAULT;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    // Private mode or corrupted data: start fresh.
  }
}

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked; progress just won't survive a reload.
  }
}

export function getState(): State {
  load();
  return state;
}

export function setState(update: Partial<State> | ((s: State) => Partial<State>)) {
  load();
  const patch = typeof update === "function" ? update(state) : update;
  state = { ...state, ...patch };
  persist();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Reads the persisted store. On the server (and the first client render) returns defaults. */
export function useStore(): State {
  return useSyncExternalStore(subscribe, getState, () => DEFAULT);
}

const noop = () => () => {};
/** True once running in the browser after hydration. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}

// ---------- actions ----------

export function markDone(id: string) {
  setState((s) => (s.done[id] ? {} : { done: { ...s.done, [id]: 1 } }));
}

export function resetDone(ids?: string[]) {
  setState((s) => {
    if (!ids) return { done: {} };
    const done = { ...s.done };
    ids.forEach((id) => delete done[id]);
    return { done };
  });
}

export function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
