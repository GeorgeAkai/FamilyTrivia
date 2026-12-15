"use client";

import type { CategoryMeta, Question } from "@/data/types";
import { LETTERS } from "@/data";

type Props = {
  q: Question;
  category?: CategoryMeta;
  label: string;
  flipped: boolean;
  /** Choice the player picked (competition mode). */
  picked?: number | null;
  /** Family mode: tap anywhere on the front to flip. */
  onFlip?: () => void;
  /** Competition mode: choices are buttons. */
  onPick?: (i: number) => void;
};

function Choice({ i, text, state, onClick }: { i: number; text: string; state: "idle" | "correct" | "wrong" | "faded" | "picked"; onClick?: () => void }) {
  const styles = {
    idle: "bg-white text-[#3346b8] border-[#e3e8ff]",
    picked: "bg-[#eef1ff] text-[#3346b8] border-[#5b8cff] scale-[1.02]",
    correct: "bg-linear-to-r from-[#f6ea3a] to-[#d9c400] text-[#3b3000] border-transparent animate-glow",
    wrong: "bg-linear-to-r from-[#ff8a9e] to-[#f25c86] text-white border-transparent animate-shake",
    faded: "bg-white/70 text-slate-400 border-[#eef0fa]",
  }[state];
  const letter = {
    idle: "bg-[#eef1ff] text-[#5b6be0]",
    picked: "bg-[#5b8cff] text-white",
    correct: "bg-white/70 text-[#6b5a00]",
    wrong: "bg-white/30 text-white",
    faded: "bg-slate-100 text-slate-300",
  }[state];
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`press flex w-full min-w-0 items-center gap-3 rounded-2xl border-2 px-3 py-3 text-left text-base font-bold shadow-sm transition-all duration-300 md:py-4 md:text-lg ${onClick ? "cursor-pointer hover:border-[#5b8cff] hover:bg-[#f6f8ff]" : ""} ${styles}`}
      style={{ animationDelay: state === "idle" ? `${i * 60}ms` : undefined }}
    >
      <span className={`grid size-8 shrink-0 place-items-center rounded-xl font-display text-sm ${letter}`}>{LETTERS[i]}</span>
      <span className="flex-1 leading-snug">{text}</span>
      {state === "correct" && <span className="text-xl">✔</span>}
      {state === "wrong" && <span className="text-xl">✖</span>}
    </Tag>
  );
}

export function QuestionCard({ q, category, label, flipped, picked = null, onFlip, onPick }: Props) {
  const familyMode = !onPick;
  const gotIt = picked === q.correctIndex;

  const header = (
    <div className={`flex items-center gap-2 rounded-t-[28px] bg-linear-to-r px-5 py-3 text-white ${category?.gradient ?? "from-[#6b5bd6] to-[#5b8cff]"}`}>
      <span className="text-2xl">{category?.emoji ?? "🎲"}</span>
      <span className="flex-1 truncate font-display text-sm font-semibold tracking-wide">{category?.name ?? "Mixed"}</span>
      <span className="rounded-full bg-white/25 px-3 py-0.5 text-xs font-bold">{label}</span>
    </div>
  );

  return (
    <div className="flip-scene">
      <div className={`flip-inner ${flipped ? "is-flipped" : ""}`}>
        {/* FRONT */}
        <div
          className={`flip-face flex flex-col rounded-[28px] bg-white shadow-[0_20px_50px_-15px_rgb(20_30_110/0.55)] ${familyMode ? "cursor-pointer" : ""}`}
          onClick={familyMode ? onFlip : undefined}
          aria-hidden={flipped}
        >
          {header}
          <div className="flex flex-1 flex-col gap-4 p-5 md:gap-6 md:p-8">
            <h2 className="font-display text-[1.45rem] font-semibold leading-tight text-[#1f2550] md:text-3xl">{q.question}</h2>
            <div className="grid gap-2.5 md:grid-cols-2 md:gap-3">
              {q.choices.map((c, i) => (
                <Choice
                  key={i}
                  i={i}
                  text={c}
                  state={picked === i ? "picked" : "idle"}
                  onClick={onPick && !flipped ? () => onPick(i) : undefined}
                />
              ))}
            </div>
            {familyMode && (
              <p className="mt-auto flex items-center justify-center gap-2 pt-1 text-sm font-bold text-[#8a93c9]">
                <span className="inline-block animate-wiggle">👆</span> Tap the card to flip
              </p>
            )}
          </div>
        </div>

        {/* BACK */}
        <div
          className="flip-face flip-back flex flex-col rounded-[28px] bg-white shadow-[0_20px_50px_-15px_rgb(20_30_110/0.55)]"
          aria-hidden={!flipped}
        >
          {header}
          <div className="flex flex-1 flex-col gap-4 p-5 md:gap-6 md:p-8">
            {familyMode ? (
              <div className="text-center">
                <p className="text-sm font-bold uppercase tracking-widest text-[#8a93c9]">The answer is</p>
                <p className="font-display text-3xl font-semibold text-[#3346b8] md:text-4xl">
                  {LETTERS[q.correctIndex]}. {q.choices[q.correctIndex]}
                </p>
              </div>
            ) : (
              <div className={`text-center ${flipped ? "animate-pop-in" : ""}`}>
                <p className="text-4xl">{gotIt ? "🎉" : "🙈"}</p>
                <p className={`font-display text-2xl font-semibold ${gotIt ? "text-emerald-600" : "text-pinkish"}`}>
                  {gotIt ? "Correct! +1 point" : "Not quite!"}
                </p>
              </div>
            )}
            <div className="grid gap-2 md:grid-cols-2 md:gap-3">
              {q.choices.map((c, i) => (
                <Choice
                  key={i}
                  i={i}
                  text={c}
                  state={i === q.correctIndex ? "correct" : i === picked ? "wrong" : "faded"}
                />
              ))}
            </div>
            <div className="mt-auto flex gap-3 rounded-2xl bg-[#fff8db] p-4 text-[0.95rem] font-semibold leading-snug text-[#6b5400] md:text-lg">
              <span className="text-xl">💡</span>
              <p>{q.explanation}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
