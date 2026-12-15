"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SoundToggle } from "@/components/TopBar";
import { sfx } from "@/lib/sound";

const ITEMS = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/play/all", label: "Shuffle All", icon: "▶", center: true },
  { href: "/compete", label: "Compete", icon: "🏆" },
];

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path.startsWith(href.split("/").slice(0, 2).join("/"));
}

/** Bottom tab bar on phones; a top navigation bar on tablets and desktops. */
export function BottomNav() {
  const path = usePathname();
  return (
    <>
      {/* Phone: floating bottom bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md px-4 pb-[max(env(safe-area-inset-bottom),12px)] md:hidden">
        <div className="flex items-center justify-around rounded-3xl bg-white/95 px-4 py-2 shadow-[0_10px_40px_-10px_rgb(30_40_120/0.45)] backdrop-blur">
          {ITEMS.map((it) => {
            const active = isActive(path, it.href);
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
                <span className={`text-2xl transition ${active ? "scale-110" : "opacity-60 grayscale"}`}>{it.icon}</span>
                {it.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Tablet / desktop: top bar */}
      <nav className="fixed inset-x-0 top-0 z-40 hidden border-b border-white/15 bg-[#3a6cf4]/70 backdrop-blur-md md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-8">
          <Link href="/" onClick={() => sfx.tap()} className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" className="size-9 rounded-xl shadow-md" />
            <span className="font-display text-xl font-bold text-white">Family Trivia</span>
          </Link>
          <div className="ml-auto flex items-center gap-1">
            {ITEMS.map((it) => {
              const active = isActive(path, it.href);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  onClick={() => sfx.tap()}
                  className={`press rounded-full px-4 py-2 text-sm font-extrabold transition ${active ? "bg-white text-grape shadow" : "text-white hover:bg-white/15"}`}
                >
                  <span className="mr-1.5">{it.icon === "▶" ? "🎲" : it.icon}</span>
                  {it.label}
                </Link>
              );
            })}
          </div>
          <SoundToggle light />
        </div>
      </nav>
    </>
  );
}
