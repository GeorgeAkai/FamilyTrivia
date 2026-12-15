# Family Trivia 🎲

A mobile-first PWA of dinner-table trivia for kids 9+ and their families. You can install it on a phone's home screen, and it works offline.

## Modes

- **Flip cards (family mode):** pick a category or **Shuffle All**. Read the question and its A/B/C/D choices out loud, then tap the card to flip it. The back shows the answer and a one-line explanation.
- **Competition:** add players, pick a category, and take turns. On each turn the player taps an answer, the card flips, and they score. Tap **End game** at any point to see the podium: the winner gets a gold trophy with confetti and cheers, and everyone else gets encouragement.

Each question is marked as done once it's revealed, so questions don't repeat. Progress is saved on the device (localStorage), and you can reset it per deck or from the Home screen. All sounds are synthesized with the Web Audio API, so there are no audio files. Use 🔊/🔇 to mute.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run validate   # sanity-check the question bank
npm run build && npm start
```

## Questions

Questions live in `src/data/questions/<category>.ts`, and `src/data/questions/index.ts` exports `RAW_CATEGORIES`. Each question is a tuple, with the correct answer always listed first:

```ts
["Question?", "Correct answer", "Wrong 1", "Wrong 2", "Wrong 3", "One-line explanation."]
```

The app shuffles the choices the same way every time for a given question. Each question's id is a hash of its category, question and answer. Editing other questions doesn't affect it.

## Deploy

Push to GitHub and import the repo in Vercel. No configuration is needed.
