// Run with: npm run validate
// Checks every question for malformed tuples, repeated choices and duplicate questions.
import * as nodeModule from "node:module";
import type { RawQuestion } from "../src/data/types";

// The app uses extensionless imports (bundler resolution); let Node find the .ts files.
// registerHooks is newer than the installed @types/node, so type it locally.
type Resolve = (specifier: string, context: unknown) => unknown;
const { registerHooks } = nodeModule as unknown as {
  registerHooks: (hooks: { resolve: (s: string, c: unknown, next: Resolve) => unknown }) => void;
};
registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (err) {
      if (specifier.startsWith(".")) return next(`${specifier}.ts`, context);
      throw err;
    }
  },
});

const indexPath = "../src/data/questions/index.ts";
const { RAW_CATEGORIES } = (await import(indexPath)) as {
  RAW_CATEGORIES: { id: string; name: string; emoji: string; questions: RawQuestion[] }[];
};

let total = 0;
let errors = 0;
const seen = new Map<string, string>();
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

for (const cat of RAW_CATEGORIES) {
  for (const q of cat.questions) {
    total++;
    const where = `${cat.id}: "${q[0]}"`;
    if (q.length !== 6 || q.some((s) => typeof s !== "string" || !s.trim())) {
      console.error(`✗ malformed ${where}`);
      errors++;
    }
    if (new Set(q.slice(1, 5).map((c) => c.toLowerCase().trim())).size !== 4) {
      console.error(`✗ duplicate choices ${where}`);
      errors++;
    }
    const key = norm(q[0]);
    if (seen.has(key)) {
      console.error(`✗ duplicate question ${where} (also in ${seen.get(key)})`);
      errors++;
    }
    seen.set(key, cat.id);
  }
  console.log(`${cat.id.padEnd(12)} ${String(cat.questions.length).padStart(3)}  ${cat.emoji} ${cat.name}`);
}
// src/proxy.ts 404s any category not in ids.ts, so the two lists must match exactly.
const idsPath = "../src/data/questions/ids.ts";
const { CATEGORY_IDS } = (await import(idsPath)) as { CATEGORY_IDS: readonly string[] };
const realIds = RAW_CATEGORIES.map((c) => c.id).join(",");
if (CATEGORY_IDS.join(",") !== realIds) {
  console.error(`✗ src/data/questions/ids.ts (${CATEGORY_IDS.join(",")}) doesn't match RAW_CATEGORIES (${realIds})`);
  errors++;
}

console.log(`TOTAL ${total}`);
if (errors) {
  console.error(`${errors} problem(s) found`);
  process.exit(1);
}
