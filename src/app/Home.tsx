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
    // Phone: single column. Desktop: wide page under the top nav.
    <main className="mx-auto min-h-dvh max-w-md pb-32 md:max-w-6xl md:px-8 md:pb-16 md:pt-24">
      <div className="md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:gap-6">
        <section className="rounded-b-[36px] bg-white px-5 pb-6 pt-[max(env(safe-area-inset-top),20px)] shadow-[0_20px_50px_-25px_rgb(20_30_110/0.5)] md:flex md:flex-col md:justify-center md:rounded-[36px] md:p-8">
          <div className="flex items-start justify-between gap-3">
            <div className="animate-slide-up">
              <h1 className="font-display text-4xl font-bold text-pinkish md:text-5xl">Let&apos;s Play</h1>
              <p className="font-bold text-slate-400 md:mt-1 md:text-lg">Pick a category or shuffle it all!</p>
            </div>
            <div className="md:hidden">
              <SoundToggle />
            </div>
          </div>

          <div className="mt-4 animate-slide-up [animation-delay:80ms] md:mt-8">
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
          <p className="mt-6 hidden text-sm font-bold text-slate-400 md:block">
            Tip: on a computer, press <kbd className="rounded-md bg-[#eef1ff] px-1.5 py-0.5 text-grape">Space</kbd> to flip a card and{" "}
            <kbd className="rounded-md bg-[#eef1ff] px-1.5 py-0.5 text-grape">→</kbd> for the next one.
          </p>
        </section>

        <div className="mt-5 grid grid-cols-2 gap-3 px-4 md:mt-0 md:gap-6 md:px-0">
          <div className="animate-pop-in">
            <Link
              href="/play/all"
              onClick={() => sfx.tap()}
              className="press lift relative flex h-44 flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-br from-[#ff8fb1] to-[#f97362] p-4 text-white shadow-lg md:h-full md:min-h-64 md:p-6"
            >
              <span className="absolute right-3 top-2 animate-float text-5xl md:right-6 md:top-5 md:text-7xl">🎲</span>
              <span className="text-xs font-extrabold uppercase tracking-widest opacity-80">Dinner table</span>
              <span className="font-display text-2xl font-semibold leading-tight md:text-3xl">Shuffle All</span>
              <span className="text-xs font-bold opacity-90 md:text-sm">Tap a card to flip it</span>
            </Link>
          </div>
          <div className="animate-pop-in [animation-delay:90ms]">
            <Link
              href="/compete"
              onClick={() => sfx.tap()}
              className="press lift relative flex h-44 flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-br from-[#6b5bd6] to-[#a855f7] p-4 text-white shadow-lg md:h-full md:min-h-64 md:p-6"
            >
              <div className="absolute -right-3 -top-2 animate-float [animation-delay:-2s] md:right-2 md:top-2">
                <Trophy size={86} className="md:size-32" />
              </div>
              <span className="text-xs font-extrabold uppercase tracking-widest opacity-80">{inProgress ? "Game on!" : "Players"}</span>
              <span className="font-display text-2xl font-semibold leading-tight md:text-3xl">{inProgress ? "Resume Game" : "Competition"}</span>
              <span className="text-xs font-bold opacity-90 md:text-sm">Take turns, win the trophy</span>
            </Link>
          </div>
        </div>
      </div>

      <h2 className="mt-7 px-5 font-display text-xl font-semibold text-white md:mt-12 md:px-0 md:text-2xl">Categories</h2>
      <div className="mt-3 flex flex-col gap-3 px-4 md:mt-4 md:grid md:grid-cols-2 md:gap-5 md:px-0 lg:grid-cols-3">
        {CATEGORIES.map((c, i) => {
          const qs = QUESTIONS_BY_CATEGORY[c.id];
          const n = doneCount(qs);
          const complete = qs.length > 0 && n === qs.length;
          return (
            <div key={c.id} className="animate-slide-up" style={{ animationDelay: `${120 + i * 45}ms` }}>
              <Link
                href={`/play/${c.id}`}
                onClick={() => sfx.tap()}
                className={`press lift group relative flex min-h-24 items-center gap-4 overflow-hidden rounded-3xl bg-linear-to-br p-4 text-white shadow-lg md:h-full md:min-h-32 md:p-5 ${c.gradient}`}
              >
                <div className="pointer-events-none absolute -right-6 -top-6 size-28 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-125" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold uppercase tracking-widest opacity-80">
                    {complete ? "All done! ⭐" : `${n} / ${qs.length} done`}
                  </p>
                  <p className="font-display text-xl font-semibold leading-tight">{c.name}</p>
                  <div className="mt-2 h-2 w-full max-w-48 overflow-hidden rounded-full bg-white/30">
                    <div className="h-full rounded-full bg-white transition-[width] duration-700" style={{ width: `${qs.length ? (n / qs.length) * 100 : 0}%` }} />
                  </div>
                </div>
                <span className="text-5xl drop-shadow-md" style={{ animation: `float 4s ease-in-out ${-i * 0.7}s infinite` }}>
                  {c.emoji}
                </span>
              </Link>
            </div>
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
          className="press mx-auto mt-8 block rounded-full bg-white/20 px-5 py-2 text-sm font-bold text-white hover:bg-white/30"
        >
          ↺ Reset all progress
        </button>
      )}

      <BottomNav />
    </main>
  );
}
