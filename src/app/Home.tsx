"use client";

import Link from "next/link";
import { BottomNav } from "@/components/BottomNav";
import { SoundToggle } from "@/components/TopBar";
import { Trophy } from "@/components/Trophy";
import { CATEGORIES, QUESTIONS, QUESTIONS_BY_CATEGORY } from "@/data";
import { resetDone, useStore } from "@/lib/store";
import { sfx } from "@/lib/sound";

export function Home() {
  const { done, game } = useStore();
  const inProgress = game?.phase === "playing";
  const doneCount = (ids: { id: string }[]) => ids.reduce((n, q) => n + (done[q.id] ? 1 : 0), 0);
  const totalDone = doneCount(QUESTIONS);

  return (
    <main className="min-h-dvh pb-32">
      <section className="rounded-b-[36px] bg-white px-5 pb-6 pt-[max(env(safe-area-inset-top),20px)] shadow-[0_20px_50px_-25px_rgb(20_30_110/0.5)]">
        <div className="flex items-start justify-between">
          <div className="animate-slide-up">
            <h1 className="font-display text-4xl font-bold text-pinkish">Let&apos;s Play</h1>
            <p className="font-bold text-slate-400">Pick a category or shuffle it all!</p>
          </div>
          <SoundToggle />
        </div>

        <div className="mt-4 animate-slide-up [animation-delay:80ms]">
          <div className="flex justify-between text-xs font-extrabold uppercase tracking-wider text-slate-400">
            <span>Family progress</span>
            <span>
              {totalDone} / {QUESTIONS.length}
            </span>
          </div>
          <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#eef1ff]">
            <div
              className="h-full rounded-full bg-linear-to-r from-[#ff8fb1] via-[#a78bfa] to-[#5b8cff] transition-[width] duration-1000"
              style={{ width: `${QUESTIONS.length ? (totalDone / QUESTIONS.length) * 100 : 0}%` }}
            />
          </div>
        </div>
      </section>

      <div className="mt-5 grid grid-cols-2 gap-3 px-4">
        <Link
          href="/play/all"
          onClick={() => sfx.tap()}
          className="press relative col-span-1 flex h-44 animate-pop-in flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-br from-[#ff8fb1] to-[#f97362] p-4 text-white shadow-lg"
        >
          <span className="absolute right-3 top-2 animate-float text-5xl">🎲</span>
          <span className="text-xs font-extrabold uppercase tracking-widest opacity-80">Dinner table</span>
          <span className="font-display text-2xl font-semibold leading-tight">Shuffle All</span>
          <span className="text-xs font-bold opacity-90">Tap a card to flip it</span>
        </Link>
        <Link
          href="/compete"
          onClick={() => sfx.tap()}
          className="press relative col-span-1 flex h-44 animate-pop-in flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-br from-[#6b5bd6] to-[#a855f7] p-4 text-white shadow-lg [animation-delay:90ms]"
        >
          <div className="absolute -right-3 -top-2 animate-float [animation-delay:-2s]">
            <Trophy size={86} />
          </div>
          <span className="text-xs font-extrabold uppercase tracking-widest opacity-80">{inProgress ? "Game on!" : "Players"}</span>
          <span className="font-display text-2xl font-semibold leading-tight">{inProgress ? "Resume Game" : "Competition"}</span>
          <span className="text-xs font-bold opacity-90">Take turns, win the trophy</span>
        </Link>
      </div>

      <h2 className="mt-7 px-5 font-display text-xl font-semibold text-white">Categories</h2>
      <div className="mt-3 flex flex-col gap-3 px-4">
        {CATEGORIES.map((c, i) => {
          const qs = QUESTIONS_BY_CATEGORY[c.id];
          const n = doneCount(qs);
          const complete = qs.length > 0 && n === qs.length;
          return (
            <Link
              key={c.id}
              href={`/play/${c.id}`}
              onClick={() => sfx.tap()}
              className={`press relative flex min-h-24 animate-slide-up items-center gap-4 overflow-hidden rounded-3xl bg-linear-to-br p-4 text-white shadow-lg ${c.gradient}`}
              style={{ animationDelay: `${120 + i * 45}ms` }}
            >
              <div className="pointer-events-none absolute -right-6 -top-6 size-28 rounded-full bg-white/15" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold uppercase tracking-widest opacity-80">
                  {complete ? "All done! ⭐" : `${n} / ${qs.length} done`}
                </p>
                <p className="font-display text-xl font-semibold leading-tight">{c.name}</p>
                <div className="mt-2 h-2 w-full max-w-48 overflow-hidden rounded-full bg-white/30">
                  <div className="h-full rounded-full bg-white transition-[width] duration-700" style={{ width: `${qs.length ? (n / qs.length) * 100 : 0}%` }} />
                </div>
              </div>
              <span className="text-5xl drop-shadow-md transition-transform group-hover:scale-110" style={{ animation: `float 4s ease-in-out ${-i * 0.7}s infinite` }}>
                {c.emoji}
              </span>
            </Link>
          );
        })}
      </div>

      {totalDone > 0 && (
        <button
          type="button"
          onClick={() => {
            if (confirm("Start fresh? This brings back every question you've already played.")) {
              resetDone();
              sfx.flip();
            }
          }}
          className="press mx-auto mt-8 block rounded-full bg-white/20 px-5 py-2 text-sm font-bold text-white"
        >
          ↺ Reset all progress
        </button>
      )}

      <BottomNav />
    </main>
  );
}
