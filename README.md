# The Last Hatch · Последний люк · Posledný poklop

An original online party game for 4–8 people (best with 5): something happened outside, the bunker has room for about half of the table (2 of 5), and the table decides who gets in. Everyone plays on their own phone; a laptop or TV can show the shared table. Russian, Slovak and English.

It is a game in the "bunker" genre (reveal traits, argue, vote someone out) with its own name, rules, card texts and look. No text or art from any published game.

## How a game goes

- Each player gets a secret file: profession, health, sex and age, hobby, baggage and a fact, plus two one-use action cards and a secret goal.
- Five rounds. Each round opens a bunker room and brings a radio event. Players take turns opening one card and talking for 60 seconds, then everyone argues for two minutes.
- Votes after rounds 2 and 4 are secret and simultaneous. A tie leads to defence speeches and a revote; a second tie is drawn by lot.
- The exiled stay at the table: last words, a will (hand over an action card or knock to open someone's card), and they keep voting from behind the door. Together they make one move a round (send supplies, raise a storm, or spy) toward a secret goal they share, and their own goals still score.
- Some radio events ask the bunker a yes-or-no question, and each answer has a price.
- Finale: three threats come one by one. A threat needs two points: a fitting room gives one, and every survivor secretly gives up one fitting card or nothing. The bunker holds if two of three are closed. Survivors score 3 (1 if the bunker fell), each met goal 2, some events give bonuses. Then Claude tells the epilogue; the engine has already decided the outcome.
- Optional, from six players: a saboteur who wins alone if the bunker falls. Then all three threats must be closed.
- "Play again" takes the same group back to the lobby.

## Stack

Next.js 16 (App Router) on Bun · TypeScript strict · UnoCSS + `@justanarthur/modo-ui` · Postgres + Drizzle · Ably (server publishes, clients only subscribe) · next-intl · Anthropic SDK through Vercel AI Gateway (`anthropic/claude-haiku-5.5`) for the epilogue · Vercel.

```text
game/       the rules: a pure engine, applyAction(state, action, actor, now, rng) and viewFor(state, seat)
content/    the cards, each text in ru, sk and en, with tags the finale checks
rooms/      Postgres rows, the optimistic lock (commitAction), seat cookies
realtime/   Ably: publishVersion on the server, useRoomView on the client
epilogue/   writeEpilogue: one Claude call that narrates a decided game
ui/         the phone, the shared table and the home screen
app/        Next routes and pages
```

Every action goes to `POST /api/rooms/[code]/actions`; the server applies it to the room's state with a version check and publishes the new version on Ably; each screen then fetches its own view, so closed cards never travel on the shared channel. Timers are deadlines in the state: when one passes, a phone sends `tick`.

## Run it

```bash
bun install
```

```bash
cp .env.example .env.local
```

Fill in `DATABASE_URL`, `ABLY_API_KEY` and `CRON_SECRET`. The epilogue goes through Vercel AI Gateway with the project's OIDC token: `vercel link` and `vercel env pull` put `VERCEL_OIDC_TOKEN` in `.env.local` (it lasts 12 hours; pull again to renew). Then:

```bash
bun run db:migrate
```

```bash
bun dev
```

## Checks

```bash
bun test
```

```bash
bun run check
```

```bash
bun run lint
```

The engine tests play hundreds of seeded games with 4, 5, 6 and 8 players and check that no view leaks a closed card, a goal or a ballot.

## Deploy

Vercel, with Neon (Postgres) and Ably from the Vercel Marketplace. `vercel.json` runs a daily cron that deletes rooms older than a day. Rate-limit `POST /api/rooms` with a Vercel WAF rule rather than in function memory.
