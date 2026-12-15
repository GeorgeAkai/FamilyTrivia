"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { setState, useStore } from "@/lib/store";
import { sfx } from "@/lib/sound";

export function SoundToggle({ light = false }: { light?: boolean }) {
  const { sound } = useStore();
  return (
    <button
      type="button"
      onClick={() => {
        setState({ sound: !sound });
        if (!sound) setTimeout(() => sfx.tap(), 0);
      }}
      aria-label={sound ? "Turn sound off" : "Turn sound on"}
      className={`press grid size-10 place-items-center rounded-full text-lg shadow-sm ${light ? "bg-white/20 text-white" : "bg-white text-grape"}`}
    >
      {sound ? "🔊" : "🔇"}
    </button>
  );
}

/** Header for blue game screens: back button, title, sound toggle. */
export function TopBar({ title, backHref = "/", right }: { title: ReactNode; backHref?: string; right?: ReactNode }) {
  return (
    <header className="flex items-center gap-3 px-4 pt-[max(env(safe-area-inset-top),16px)] pb-2 text-white">
      <Link
        href={backHref}
        onClick={() => sfx.tap()}
        aria-label="Back"
        className="press grid size-10 place-items-center rounded-full bg-white/20 text-xl"
      >
        ‹
      </Link>
      <div className="min-w-0 flex-1 truncate font-display text-lg font-semibold">{title}</div>
      {right}
      <SoundToggle light />
    </header>
  );
}
