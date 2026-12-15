import type { CategoryMeta, Question, RawQuestion } from "./types";
import { RAW_CATEGORIES } from "./questions";

/** Card gradients per known category id; unknown ids cycle through FALLBACK. */
const GRADIENTS: Record<string, string> = {
  science: "from-[#34d399] to-[#0ea5e9]",
  body: "from-[#fb7185] to-[#e11d48]",
  space: "from-[#6366f1] to-[#a855f7]",
  earth: "from-[#60a5fa] to-[#0284c7]",
  places: "from-[#2dd4bf] to-[#0891b2]",
  wonders: "from-[#f59e0b] to-[#b45309]",
  history: "from-[#f472b6] to-[#8b5cf6]",
  inventors: "from-[#c084fc] to-[#6366f1]",
  animals: "from-[#fbbf24] to-[#f97316]",
  prehistoric: "from-[#22c55e] to-[#15803d]",
  math: "from-[#38bdf8] to-[#2563eb]",
  food: "from-[#fb923c] to-[#ef4444]",
};
const FALLBACK = [
  "from-[#f472b6] to-[#fb923c]",
  "from-[#60a5fa] to-[#6366f1]",
  "from-[#34d399] to-[#14b8a6]",
  "from-[#c084fc] to-[#6366f1]",
  "from-[#fbbf24] to-[#f43f5e]",
];

/** FNV-1a hash. Stable across builds so "done" marks survive edits elsewhere. */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Seeded PRNG so each question always shows its choices in the same order. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build(categoryId: string, raw: RawQuestion): Question {
  const [question, correct, w1, w2, w3, explanation] = raw;
  const seed = hash(`${categoryId}|${question}|${correct}`);
  const rand = mulberry32(seed);
  const choices = [correct, w1, w2, w3];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return {
    id: `${categoryId}-${seed.toString(36)}`,
    categoryId,
    question,
    choices,
    correctIndex: choices.indexOf(correct),
    explanation,
  };
}

export const CATEGORIES: CategoryMeta[] = RAW_CATEGORIES.map((c, i) => ({
  id: c.id,
  name: c.name,
  emoji: c.emoji,
  gradient: GRADIENTS[c.id] ?? FALLBACK[i % FALLBACK.length],
}));

export const QUESTIONS_BY_CATEGORY: Record<string, Question[]> = Object.fromEntries(
  RAW_CATEGORIES.map((c) => [c.id, c.questions.map((r) => build(c.id, r))]),
);

export const QUESTIONS: Question[] = CATEGORIES.flatMap((c) => QUESTIONS_BY_CATEGORY[c.id]);

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, q]),
);

export const CATEGORY_BY_ID: Record<string, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
);

/** Pseudo-category meaning "every category mixed together". */
export const ALL = "all";

export function questionsFor(categoryId: string): Question[] {
  return categoryId === ALL ? QUESTIONS : (QUESTIONS_BY_CATEGORY[categoryId] ?? []);
}

export const LETTERS = ["A", "B", "C", "D"] as const;
