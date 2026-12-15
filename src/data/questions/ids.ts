// The category ids on their own, without the questions, so lightweight code like
// src/proxy.ts can check a URL without loading the whole bank.
// `npm run validate` fails if this list drifts from RAW_CATEGORIES in ./index.ts.
export const CATEGORY_IDS = [
  "science",
  "body",
  "space",
  "earth",
  "places",
  "wonders",
  "history",
  "inventors",
  "animals",
  "prehistoric",
  "math",
  "food",
] as const;
