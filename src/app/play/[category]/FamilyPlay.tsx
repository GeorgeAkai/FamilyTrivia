"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Confetti } from "@/components/Confetti";
import { QuestionCard } from "@/components/QuestionCard";
import { TopBar } from "@/components/TopBar";
import { Trophy } from "@/components/Trophy";
import { ALL, CATEGORY_BY_ID, QUESTION_BY_ID, questionsFor } from "@/data";
import { getState, markDone, resetDone, setState, shuffled, useHydrated, useStore } from "@/lib/store";
import { sfx } from "@/lib/sound";

function buildQueue(categoryId: string, shuffle: boolean): string[] {
  const { done } = getState();
  const ids = questionsFor(categoryId).filter((q) => !done[q.id]).map((q) => q.id);
  return shuffle ? shuffled(ids) : ids;
}

export function FamilyPlay({ categoryId }: { categoryId: string }) {
  const hydrated = useHydrated();
  const meta = CATEGORY_BY_ID[categoryId];
  const title = categoryId === ALL ? "🎲 Shuffle All" : `${meta.emoji} ${meta.name}`;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col md:max-w-3xl md:pt-4">
      <TopBar title={title} />
      {hydrated ? <Deck categoryId={categoryId} /> : <div className="m-4 h-[480px] animate-pulse rounded-[28px] bg-white/20" />}
    </main>
  );
}

function Deck({ categoryId }: { categoryId: string }) {
  const { shuffle } = useStore();
  const [queue, setQueue] = useState(() => buildQueue(categoryId, getState().shuffle));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [celebrate, setCelebrate] = useState(0);
  const total = questionsFor(categoryId).length;

  const q = queue[pos] ? QUESTION_BY_ID[queue[pos]] : undefined;
  const finished = !q;

  const flip = useCallback(() => {
    if (!q || flipped) return;
    setFlipped(true);
    sfx.flip();
    markDone(q.id);
  }, [q, flipped]);

  const next = useCallback(() => {
    sfx.tap();
    setFlipped(false);
    setPos((p) => p + 1);
  }, []);

  // Celebrate once when the deck runs out after playing at least one card.
  const celebrated = useRef(false);
  useEffect(() => {
    if (finished && pos > 0 && !celebrated.current) {
      celebrated.current = true;
      sfx.fanfare();
      setTimeout(() => sfx.cheer(4), 1400);
    }
  }, [finished, pos]);

  // Keyboard: space/enter flips, → goes next.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (flipped) next();
        else flip();
      } else if (e.key === "ArrowRight" && flipped) next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flip, next, flipped]);

  // Swipe left on a flipped card to go next.
  const touchX = useRef<number | null>(null);

  const toggleShuffle = () => {
    sfx.tap();
    const nextShuffle = !shuffle;
    setState({ shuffle: nextShuffle });
    // Re-order only the cards not yet shown; keep the current one in place.
    setQueue((qs) => {
      const keep = qs.slice(0, pos + 1);
      const rest = qs.slice(pos + 1);
      const order = new Map(questionsFor(categoryId).map((x, i) => [x.id, i]));
      const sorted = nextShuffle ? shuffled(rest) : [...rest].sort((a, b) => order.get(a)! - order.get(b)!);
      return [...keep, ...sorted];
    });
  };

  if (finished) {
    const playAgain = () => {
      resetDone(questionsFor(categoryId).map((x) => x.id));
      setQueue(buildQueue(categoryId, shuffle));
      setPos(0);
      setFlipped(false);
      celebrated.current = false;
      sfx.flip();
    };
    return (
      <div className="flex flex-1 flex-col items-center px-6 pb-10 pt-6 text-center text-white">
        {pos > 0 && <Confetti key={celebrate} />}
        <div className="relative grid place-items-center">
          <div className="rays absolute size-[min(20rem,100vw)] rounded-full md:size-[28rem]" />
          <Trophy size={190} className="animate-trophy" />
        </div>
        <h2 className="mt-4 animate-pop-in font-display text-4xl font-bold [animation-delay:400ms]">
          {pos > 0 ? "Deck complete!" : "All done here!"}
        </h2>
        <p className="mt-2 max-w-xs animate-slide-up font-bold text-white/85 [animation-delay:600ms]">
          {pos > 0
            ? `You played ${pos} question${pos === 1 ? "" : "s"}. What a brainy family!`
            : `You've already played all ${total} questions in this deck.`}
        </p>
        <div className="mt-8 flex w-full max-w-xs animate-slide-up flex-col gap-3 [animation-delay:800ms]">
          <button type="button" onClick={playAgain} className="press rounded-2xl bg-white py-4 font-display text-lg font-semibold text-grape shadow-lg">
            ↺ Play this deck again
          </button>
          {pos > 0 && (
            <button type="button" onClick={() => { setCelebrate((c) => c + 1); sfx.cheer(2); }} className="press rounded-2xl bg-white/20 py-3 font-bold">
              🎉 More confetti!
            </button>
          )}
          <Link href="/" onClick={() => sfx.tap()} className="press rounded-2xl bg-white/20 py-3 font-bold">
            Pick another category
          </Link>
        </div>
      </div>
    );
  }

  const remaining = queue.length - pos;
  return (
    <div className="flex flex-1 flex-col px-4 pb-8">
      <div className="mb-3 flex items-center justify-between text-sm font-bold text-white/90">
        <span>
          {total - remaining + 1} of {total}
        </span>
        <button
          type="button"
          onClick={toggleShuffle}
          className={`press flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition ${shuffle ? "bg-white text-grape" : "bg-white/20 text-white"}`}
        >
          🔀 Shuffle {shuffle ? "on" : "off"}
        </button>
      </div>

      <div
        key={q.id}
        className="animate-slide-up"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current !== null && flipped && touchX.current - e.changedTouches[0].clientX > 60) next();
          touchX.current = null;
        }}
      >
        <QuestionCard
          q={q}
          category={CATEGORY_BY_ID[q.categoryId]}
          label={`${remaining - (flipped ? 1 : 0)} left`}
          flipped={flipped}
          onFlip={flip}
        />
      </div>

      <div className="mt-5 flex gap-3">
        {!flipped ? (
          <>
            <button type="button" onClick={next} className="press rounded-2xl bg-white/20 px-5 py-4 font-bold text-white">
              Skip
            </button>
            <button type="button" onClick={flip} className="press flex-1 rounded-2xl bg-white py-4 font-display text-lg font-semibold text-grape shadow-lg">
              Reveal answer
            </button>
          </>
        ) : (
          <button type="button" onClick={next} className="press flex-1 animate-pop-in rounded-2xl bg-linear-to-r from-[#6b5bd6] to-[#8b5cf6] py-4 font-display text-lg font-semibold text-white shadow-lg">
            Next question ➜
          </button>
        )}
      </div>
      <p className="mt-4 hidden text-center text-sm font-bold text-white/70 md:block">
        <kbd className="rounded-md bg-white/20 px-1.5 py-0.5">Space</kbd> flip · <kbd className="rounded-md bg-white/20 px-1.5 py-0.5">→</kbd> next
      </p>
    </div>
  );
}
