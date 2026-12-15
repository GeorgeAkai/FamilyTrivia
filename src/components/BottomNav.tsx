"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sfx } from "@/lib/sound";

const ITEMS = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/play/all", label: "Shuffle", icon: "▶", center: true },
  { href: "/compete", label: "Compete", icon: "🏆" },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md px-4 pb-[max(env(safe-area-inset-bottom),12px)]">
      <div className="flex items-center justify-around rounded-3xl bg-white/95 px-4 py-2 shadow-[0_10px_40px_-10px_rgb(30_40_120/0.45)] backdrop-blur">
        {ITEMS.map((it) => {
          const active = it.href === "/" ? path === "/" : path.startsWith(it.href.split("/").slice(0, 2).join("/"));
          return it.center ? (
            <Link
              key={it.href}
              href={it.href}
              onClick={() => sfx.tap()}
              aria-label={it.label}
              className="press -mt-8 grid size-16 place-items-center rounded-full bg-linear-to-br from-[#ff8fb1] via-[#a78bfa] to-[#5b8cff] text-2xl text-white shadow-lg ring-4 ring-white"
            >
              <span className="translate-x-0.5">{it.icon}</span>
            </Link>
          ) : (
            <Link
              key={it.href}
              href={it.href}
              onClick={() => sfx.tap()}
              className={`press flex flex-col items-center gap-0.5 rounded-2xl px-4 py-1 text-xs font-bold transition ${active ? "text-grape" : "text-slate-400"}`}
            >
              <span className={`text-2xl transition ${active ? "scale-110" : "grayscale opacity-60"}`}>{it.icon}</span>
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
