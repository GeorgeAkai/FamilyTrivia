/**
 * Compact question tuple used in the data files:
 * [question, correctAnswer, wrong1, wrong2, wrong3, oneLineExplanation]
 *
 * The correct answer is always written first in the data; the app shuffles
 * the four choices deterministically per question so A/B/C/D is mixed.
 */
export type RawQuestion = [
  question: string,
  correct: string,
  wrong1: string,
  wrong2: string,
  wrong3: string,
  explanation: string,
];

export type CategoryMeta = {
  id: string;
  name: string;
  emoji: string;
  /** Tailwind gradient classes for the category card. */
  gradient: string;
};

export type Question = {
  id: string;
  categoryId: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
};
