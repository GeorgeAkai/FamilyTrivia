"use client";

import { useState, type CSSProperties } from "react";

const COLORS = ["#f25c86", "#f2e22c", "#5b8cff", "#34d399", "#c084fc", "#fb923c", "#ffffff"];

type Piece = { left: number; color: string; drift: number; spin: number; dur: number; delay: number; w: number; h: number; round: boolean };

function makePieces(count: number): Piece[] {
  return Array.from({ length: count }, () => ({
    left: Math.random() * 100,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    drift: (Math.random() - 0.5) * 240,
    spin: (Math.random() - 0.5) * 1440,
    dur: 2.4 + Math.random() * 2.2,
    delay: Math.random() * 0.9,
    w: 6 + Math.random() * 8,
    h: 8 + Math.random() * 12,
    round: Math.random() < 0.25,
  }));
}

/** A one-shot shower of CSS confetti. Remount (change `key`) to play it again. */
export function Confetti({ count = 90 }: { count?: number }) {
  const [pieces] = useState(() => makePieces(count));
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-60 overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              left: `${p.left}%`,
              background: p.color,
              width: p.w,
              height: p.round ? p.w : p.h,
              borderRadius: p.round ? "50%" : 2,
              "--drift": `${p.drift}px`,
              "--spin": `${p.spin}deg`,
              "--dur": `${p.dur}s`,
              "--delay": `${p.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
