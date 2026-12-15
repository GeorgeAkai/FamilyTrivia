"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Confetti } from "@/components/Confetti";
import { QuestionCard } from "@/components/QuestionCard";
import { SoundToggle, TopBar } from "@/components/TopBar";
import { Trophy } from "@/components/Trophy";
import { ALL, CATEGORIES, CATEGORY_BY_ID, QUESTION_BY_ID, questionsFor } from "@/data";
import { getState, markDone, setState, shuffled, useHydrated, useStore, type Game, type Player } from "@/lib/store";
import { sfx } from "@/lib/sound";

const AVATARS = ["🦊", "🐼", "🐸", "🦄", "🐯", "🐵", "🐙", "🐧", "🦁", "🐨", "🐰", "🐻", "🐶", "🐱", "🦖", "🐝"];
const MAX_PLAYERS = 8;

function updateGame(patch: Partial<Game> | ((g: Game) => Partial<Game>)) {
  setState((s) => (s.game ? { game: { ...s.game, ...(typeof patch === "function" ? patch(s.game) : patch) } } : {}));
}

export function Compete() {
  const hydrated = useHydrated();
  const { game } = useStore();
  if (!hydrated) return <main className="min-h-dvh" />;
  if (!game) return <Setup />;
  if (game.phase === "results") return <Results game={game} />;
  return <Playing game={game} />;
}

/* ------------------------------------------------------------------ */
/* Setup                                                              */
/* ------------------------------------------------------------------ */

function Setup() {
  const { roster } = useStore();
  const [players, setPlayers] = useState(() => roster.map((r) => ({ ...r, key: Math.random() })));
  const [name, setName] = useState("");
  const [category, setCategory] = useState(ALL);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = () => {
    const n = name.trim();
    if (!n || players.length >= MAX_PLAYERS) return;
    const used = new Set(players.map((p) => p.avatar));
    const avatar = AVATARS.find((a) => !used.has(a)) ?? AVATARS[players.length % AVATARS.length];
    setPlayers([...players, { name: n.slice(0, 16), avatar, key: Math.random() }]);
    setName("");
    sfx.choose();
    inputRef.current?.focus();
  };

  const cycleAvatar = (i: number) => {
    sfx.tap();
    setPlayers((ps) => ps.map((p, j) => (j === i ? { ...p, avatar: AVATARS[(AVATARS.indexOf(p.avatar) + 1) % AVATARS.length] } : p)));
  };

  const available = questionsFor(category).filter((q) => !getState().done[q.id]).length;
  const canStart = players.length >= 2 && available > 0;

  const start = () => {
    if (!canStart) return;
    const queue = shuffled(questionsFor(category).filter((q) => !getState().done[q.id]).map((q) => q.id));
    const ps: Player[] = players.map((p, i) => ({ id: `p${i}`, name: p.name, avatar: p.avatar, score: 0, answered: 0 }));
    setState({
      roster: players.map(({ name, avatar }) => ({ name, avatar })),
      game: { category, players: ps, queue, index: 0, turn: 0, picked: null, phase: "playing" },
    });
    sfx.fanfare();
  };

  return (
    <main className="mx-auto min-h-dvh max-w-md pb-32 md:grid md:max-w-6xl md:grid-cols-2 md:items-start md:gap-8 md:px-8 md:pb-16 md:pt-24">
      <section className="rounded-b-[36px] bg-white px-5 pb-6 pt-[max(env(safe-area-inset-top),20px)] shadow-[0_20px_50px_-25px_rgb(20_30_110/0.5)] md:rounded-[36px] md:p-8">
        <div className="flex items-start justify-between gap-3">
          <div className="animate-slide-up">
            <h1 className="font-display text-4xl font-bold text-pinkish md:text-5xl">Competition</h1>
            <p className="font-bold text-slate-400 md:mt-1 md:text-lg">Take turns. Most points wins the trophy!</p>
          </div>
          <div className="md:hidden">
            <SoundToggle />
          </div>
        </div>

        <form
          className="mt-5 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <input
            ref={inputRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={players.length >= MAX_PLAYERS ? "That's a full team!" : "Add a player's name"}
            disabled={players.length >= MAX_PLAYERS}
            maxLength={16}
            className="min-w-0 flex-1 rounded-2xl border-2 border-[#e3e8ff] bg-[#f6f8ff] px-4 py-3 text-base font-bold text-[#1f2550] outline-none transition focus:border-[#5b8cff]"
          />
          <button type="submit" disabled={!name.trim()} className="press rounded-2xl bg-grape px-5 font-display text-lg font-semibold text-white disabled:opacity-40">
            Add
          </button>
        </form>

        <ul className="mt-4 flex flex-col gap-2">
          {players.map((p, i) => (
            <li key={p.key} className="flex animate-turn items-center gap-3 rounded-2xl bg-[#f6f8ff] p-2 pr-3">
              <button type="button" onClick={() => cycleAvatar(i)} aria-label={`Change ${p.name}'s avatar`} className="press grid size-12 place-items-center rounded-full bg-white text-3xl shadow-sm">
                {p.avatar}
              </button>
              <span className="flex-1 truncate text-lg font-extrabold text-[#1f2550]">{p.name}</span>
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setPlayers((ps) => ps.filter((_, j) => j !== i));
                }}
                aria-label={`Remove ${p.name}`}
                className="press grid size-9 place-items-center rounded-full text-xl text-slate-400 hover:bg-white"
              >
                ×
              </button>
            </li>
          ))}
          {players.length === 0 && <li className="rounded-2xl border-2 border-dashed border-[#e3e8ff] p-4 text-center font-bold text-slate-400">Add at least 2 players 👆 (tap an avatar to change it)</li>}
        </ul>
      </section>

      <div className="md:sticky md:top-24">
      <h2 className="mt-6 px-5 font-display text-xl font-semibold text-white md:mt-2 md:px-0 md:text-2xl">Pick a category</h2>
      <div className="mt-3 flex flex-wrap gap-2 px-4 md:px-0">
        {[{ id: ALL, name: "Everything", emoji: "🎲" }, ...CATEGORIES].map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              sfx.tap();
              setCategory(c.id);
            }}
            className={`press rounded-full px-4 py-2 text-sm font-extrabold transition ${category === c.id ? "scale-105 bg-white text-grape shadow-lg" : "bg-white/20 text-white hover:bg-white/30"}`}
          >
            {c.emoji} {c.name}
          </button>
        ))}
      </div>

      <div className="mt-8 px-4 md:px-0">
        <button
          type="button"
          onClick={start}
          disabled={!canStart}
          className="press w-full rounded-3xl bg-linear-to-r from-[#f6ea3a] to-[#ffb800] py-5 font-display text-2xl font-bold text-[#4a3500] shadow-xl transition disabled:opacity-50 enabled:animate-glow"
        >
          Start the game! 🚀
        </button>
        <p className="mt-2 text-center text-sm font-bold text-white/80">
          {available === 0 ? "No new questions left here. Reset progress on the Home screen." : `${available} fresh questions ready`}
        </p>
      </div>
      </div>

      <BottomNav />
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Playing                                                            */
/* ------------------------------------------------------------------ */

function Playing({ game }: { game: Game }) {
  const player = game.players[game.turn];
  const qid = game.queue[game.index];
  const q = qid ? QUESTION_BY_ID[qid] : undefined;
  const flipped = game.picked !== null;

  // Chime when a new turn starts.
  useEffect(() => {
    sfx.turn();
  }, [game.index]);

  // Ran out of questions (or a question was removed from the bank): finish.
  useEffect(() => {
    if (!q) updateGame({ phase: "results" });
  }, [q]);
  if (!q) return null;

  // PlayingView guards against double taps; this highlights briefly, then flips and scores.
  const pick = (i: number) => {
    if (flipped) return;
    sfx.choose();
    setTimeout(() => {
      const right = i === q.correctIndex;
      sfx.flip();
      setTimeout(() => (right ? sfx.correct() : sfx.wrong()), 250);
      markDone(q.id);
      updateGame((g) => ({
        picked: i,
        players: g.players.map((p, j) => (j === g.turn ? { ...p, answered: p.answered + 1, score: p.score + (right ? 1 : 0) } : p)),
      }));
    }, 450);
  };

  const next = () => {
    sfx.tap();
    updateGame((g) => ({ index: g.index + 1, turn: (g.turn + 1) % g.players.length, picked: null }));
  };

  const end = () => {
    if (game.players.some((p) => p.answered > 0) && !confirm("End the game and see who won?")) return;
    // An unanswered current question stays un-done so it can come up again.
    updateGame({ phase: "results" });
  };

  return <PlayingView {...{ game, player, q, flipped, pick, next, end }} />;
}

function PlayingView({
  game,
  player,
  q,
  flipped,
  pick,
  next,
  end,
}: {
  game: Game;
  player: Player;
  q: NonNullable<(typeof QUESTION_BY_ID)[string]>;
  flipped: boolean;
  pick: (i: number) => void;
  next: () => void;
  end: () => void;
}) {
  const [preview, setPreview] = useState<{ id: string; i: number } | null>(null);
  const nextPlayer = game.players[(game.turn + 1) % game.players.length];
  const catName = game.category === ALL ? "🎲 Everything" : `${CATEGORY_BY_ID[game.category]?.emoji} ${CATEGORY_BY_ID[game.category]?.name}`;
  const picked = game.picked ?? (preview?.id === q.id ? preview.i : null);

  const choose = (i: number) => {
    if (flipped || preview?.id === q.id) return;
    setPreview({ id: q.id, i });
    pick(i);
  };

  // Keyboard: A–D or 1–4 answer, Enter / → goes to the next player.
  const keyRef = useRef({ choose, next, flipped });
  useEffect(() => {
    keyRef.current = { choose, next, flipped };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const idx = "abcd".indexOf(k) >= 0 ? "abcd".indexOf(k) : "1234".indexOf(k);
      if (idx >= 0 && k.length === 1) keyRef.current.choose(idx);
      else if ((k === "enter" || k === "arrowright") && keyRef.current.flipped) {
        e.preventDefault();
        keyRef.current.next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col pb-8 md:max-w-6xl md:px-4 md:pt-2">
      <TopBar
        title={catName}
        backHref="/"
        right={
          <button type="button" onClick={end} className="press rounded-full bg-white px-3 py-2 text-xs font-extrabold text-pinkish shadow-sm hover:shadow-md md:px-4 md:text-sm">
            🏁 End game
          </button>
        }
      />

      <div className="md:mt-2 md:grid md:grid-cols-[17rem_minmax(0,1fr)] md:items-start md:gap-6 md:px-4 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <aside className="md:sticky md:top-6 md:flex md:flex-col md:gap-3">
          {/* Turn banner */}
          <div key={game.index} className="mx-4 mt-2 flex animate-turn items-center gap-3 rounded-2xl bg-white/15 px-4 py-2 text-white md:mx-0 md:mt-0 md:flex-col md:py-5 md:text-center">
            <span className="animate-float text-4xl md:text-6xl">{player.avatar}</span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-widest text-white/70">Question {game.index + 1}</p>
              <p className="truncate font-display text-2xl font-semibold md:text-3xl">{player.name}&apos;s turn!</p>
            </div>
          </div>

          {/* Scoreboard: a scrolling row on phones, a list on desktop */}
          <div className="flex gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none] md:flex-col md:overflow-visible md:rounded-2xl md:bg-white/10 md:p-3">
            <p className="hidden px-1 text-xs font-extrabold uppercase tracking-widest text-white/70 md:block">Scoreboard</p>
            {game.players.map((p, i) => {
              const active = i === game.turn;
              return (
                <div
                  key={p.id}
                  className={`flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-all duration-300 md:rounded-2xl md:py-1.5 ${active ? "scale-105 bg-white text-[#1f2550] shadow-lg md:scale-100" : "bg-white/20 text-white"}`}
                >
                  <span className={`grid size-9 shrink-0 place-items-center rounded-full text-xl ${active ? "animate-wiggle bg-[#fff3c4]" : "bg-white/25"}`}>{p.avatar}</span>
                  <span className="max-w-20 truncate text-sm font-extrabold md:max-w-none md:flex-1">{p.name}</span>
                  <span key={p.score} className={`grid min-w-7 place-items-center rounded-full px-1.5 font-display text-sm font-bold ${p.score ? "animate-bump" : ""} ${active ? "bg-sun text-[#4a3500]" : "bg-white/25"}`}>
                    {p.score}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="hidden px-1 text-sm font-bold text-white/70 md:block">
            Keys: <kbd className="rounded-md bg-white/20 px-1.5">A</kbd>–<kbd className="rounded-md bg-white/20 px-1.5">D</kbd> answer · <kbd className="rounded-md bg-white/20 px-1.5">Enter</kbd> next
          </p>
        </aside>

        <section className="min-w-0">
          <div key={q.id} className="mt-3 animate-slide-up px-4 md:mt-0 md:px-0">
            <QuestionCard q={q} category={CATEGORY_BY_ID[q.categoryId]} label={`${player.avatar} ${player.name}`} flipped={flipped} picked={picked} onPick={choose} />
          </div>

          {flipped && (
            <div className="mt-5 px-4 md:px-0">
              <button type="button" onClick={next} className="press w-full animate-pop-in rounded-2xl bg-linear-to-r from-[#6b5bd6] to-[#8b5cf6] py-4 font-display text-lg font-semibold text-white shadow-lg">
                Next: {nextPlayer.avatar} {nextPlayer.name}&apos;s turn ➜
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Results                                                            */
/* ------------------------------------------------------------------ */

const CHEERS = [
  "So close! You'll get 'em next time! 💪",
  "Great brain power, keep it up! 🧠",
  "Every question makes you smarter! 📚",
  "Awesome effort! The trophy is coming for you! 🚀",
  "You learned cool new facts tonight! ✨",
  "Champions are made one question at a time! ⭐",
  "What a fighter! Rematch? 🔥",
  "Super guesses! Practice makes perfect! 🌈",
];

function cheerFor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return CHEERS[Math.abs(h) % CHEERS.length];
}

function Results({ game }: { game: Game }) {
  const ranked = [...game.players].sort((a, b) => b.score - a.score || a.answered - b.answered);
  // Dense ranking so ties share a place.
  const scores = [...new Set(ranked.map((p) => p.score))];
  const rankOf = (p: Player) => scores.indexOf(p.score) + 1;
  const winners = ranked.filter((p) => rankOf(p) === 1);
  const topScore = ranked[0]?.score ?? 0;
  const [confettiKey, setConfettiKey] = useState(0);

  useEffect(() => {
    sfx.fanfare();
    const a = setTimeout(() => sfx.cheer(5), 1500);
    const b = setTimeout(() => sfx.applause(4), 4800);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);

  const rematch = () => {
    const done = getState().done;
    const queue = shuffled(questionsFor(game.category).filter((q) => !done[q.id]).map((q) => q.id));
    setState({
      game: { ...game, queue, index: 0, turn: 0, picked: null, phase: "playing", players: game.players.map((p) => ({ ...p, score: 0, answered: 0 })) },
    });
    sfx.fanfare();
  };

  const podium = [ranked[1], ranked[0], ranked[2]].filter(Boolean) as Player[];
  const tone = (p: Player) => (["gold", "silver", "bronze"] as const)[Math.min(rankOf(p) - 1, 2)];
  const height = (p: Player) => ["h-32", "h-24", "h-16"][Math.min(rankOf(p) - 1, 2)];

  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pb-12 pt-[max(env(safe-area-inset-top),20px)] text-white md:max-w-6xl md:px-8">
      <Confetti key={confettiKey} count={140} />
      <div className="flex justify-end">
        <SoundToggle light />
      </div>

      <div className="lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
      <div>
      {/* Winner hero */}
      <section className="flex flex-col items-center text-center">
        <div className="relative grid place-items-center">
          <div className="rays absolute size-[min(24rem,100vw)] rounded-full md:size-[30rem]" />
          <Trophy size={180} className="animate-trophy" />
        </div>
        <p className="mt-2 animate-pop-in text-5xl [animation-delay:700ms]">{winners.map((w) => w.avatar).join(" ")}</p>
        <h1 className="mt-1 animate-pop-in font-display text-4xl font-bold leading-tight [animation-delay:850ms] md:text-5xl">
          {winners.length === 1 ? `${winners[0].name} wins!` : topScore === 0 ? "Everybody tied!" : "It's a tie!"}
        </h1>
        <p className="mt-1 animate-slide-up font-bold text-white/85 [animation-delay:1000ms]">
          {winners.length === 1
            ? `Trivia Champion with ${topScore} point${topScore === 1 ? "" : "s"}! 🏆`
            : `${winners.map((w) => w.name).join(" & ")} share the gold trophy with ${topScore} point${topScore === 1 ? "" : "s"}!`}
        </p>
      </section>

      {/* Podium */}
      {ranked.length > 1 && (
        <section className="mt-8 flex items-end justify-center gap-3">
          {podium.map((p, i) => (
            <div key={p.id} className="flex w-1/3 max-w-32 animate-slide-up flex-col items-center" style={{ animationDelay: `${1200 + i * 200}ms` }}>
              <span className={`text-4xl ${rankOf(p) === 1 ? "animate-float" : ""}`}>{p.avatar}</span>
              <span className="w-full truncate text-center text-sm font-extrabold">{p.name}</span>
              <Trophy tone={tone(p)} size={rankOf(p) === 1 ? 64 : 48} />
              <div
                className={`mt-1 flex w-full flex-col items-center justify-start rounded-t-2xl pt-2 font-display ${height(p)} ${
                  tone(p) === "gold" ? "bg-linear-to-b from-[#ffe066] to-[#e8a200] text-[#4a3500]" : tone(p) === "silver" ? "bg-linear-to-b from-white to-[#aab4c8] text-[#3c4560]" : "bg-linear-to-b from-[#f2b47e] to-[#b8692e] text-white"
                }`}
              >
                <span className="text-2xl font-bold">{rankOf(p)}</span>
                <span className="text-xs font-bold">
                  {p.score} {p.score === 1 ? "pt" : "pts"}
                </span>
              </div>
            </div>
          ))}
        </section>
      )}
      </div>

      <div className="mx-auto w-full max-w-xl">
      {/* Everyone */}
      <section className="mt-6 flex flex-col gap-2 lg:mt-0">
        {ranked.map((p, i) => {
          const win = rankOf(p) === 1;
          return (
            <div
              key={p.id}
              className={`flex animate-slide-up items-center gap-3 rounded-2xl p-3 ${win ? "bg-white text-[#1f2550] shadow-lg" : "bg-white/15"}`}
              style={{ animationDelay: `${1700 + i * 150}ms` }}
            >
              <span className="w-6 text-center font-display text-lg font-bold">{rankOf(p)}</span>
              <span className="text-3xl">{p.avatar}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-extrabold">
                  {p.name} {win && "🏆"}
                </p>
                <p className={`text-sm font-bold ${win ? "text-grape" : "text-white/80"}`}>
                  {win ? "Trivia Champion! Amazing job! 🎉" : cheerFor(p.name)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-2xl font-bold leading-none">{p.score}</p>
                <p className={`text-[0.7rem] font-bold ${win ? "text-slate-400" : "text-white/70"}`}>
                  {p.score}/{p.answered} right
                </p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="mt-8 flex flex-col gap-3">
        <button type="button" onClick={rematch} className="press rounded-2xl bg-linear-to-r from-[#f6ea3a] to-[#ffb800] py-4 font-display text-xl font-bold text-[#4a3500] shadow-xl">
          🔁 Rematch
        </button>
        <button
          type="button"
          onClick={() => {
            setConfettiKey((k) => k + 1);
            sfx.cheer(4);
          }}
          className="press rounded-2xl bg-white/20 py-3 font-bold"
        >
          🎉 Cheer again!
        </button>
        <button
          type="button"
          onClick={() => {
            sfx.tap();
            setState({ game: null });
          }}
          className="press rounded-2xl bg-white/20 py-3 font-bold"
        >
          New game / change players
        </button>
        <Link
          href="/"
          onClick={() => {
            sfx.tap();
            setState({ game: null });
          }}
          className="press rounded-2xl bg-white/20 py-3 text-center font-bold"
        >
          Home
        </Link>
      </section>
      </div>
      </div>
    </main>
  );
}
