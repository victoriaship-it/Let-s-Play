# Let's Play

Party games for the whole room, with Nigerian humour. One phone or laptop, no accounts.

**Status:** Impostor and PowerPoint Party are playable. Players, scores, awards and saving work. Debate Arena and Charades have their rules and scoring, but their play screens are still placeholders.

## Run it

Needs Node 24.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm test` | Unit tests for rules, scoring, timers and hiding secrets |
| `npm run e2e` | Builds the site and tests it at phone and laptop sizes. Needs Google Chrome installed |
| `npm run typecheck` / `npm run lint` | Code checks |
| `npm run build && npm start` | The real build. Offline support only works here, not in `npm run dev` |

## Where things are

```text
src/
  app/          Pages, plus the service worker (sw.ts)
  components/   Shared pieces: Button, Timer, Scoreboard, SecretReveal
  core/         Players, teams, timer, scoring, random picks, saved session
  games/        One folder per game, listed in registry.ts
  styles/       Colours and base styles
tests/          unit/ and e2e/
```

## Working on it

- **Add prompts:** edit `content.ts` in the game's folder. Give each prompt a unique id. Mark religion or politics prompts with `subject`, so the host can turn them off.
- **Build a game:** replace `screens/PlayScreen.tsx` in its folder. Scoring is already in `rules.ts`.
- **Add a page:** also list it in `src/app/serwist/[path]/route.ts`, or it won't open offline.
- **Change the look:** the colours in `src/styles/globals.css` are placeholders.
- **Secrets:** show them only through `SecretReveal`, and never save whether one is visible.

TypeScript stays on version 6 because `typescript-eslint` does not support 7 yet.
