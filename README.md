# Bon Voyage, Probably

A browser game about surviving one day on a cruise ship. Everything that can go
wrong is scheduled for today.

Drink water, wash your hands, don't annoy the crew, and be back in your cabin by
midnight. Nothing moves until you do. Two steps take a minute, and the menu has
a setting for one to four. Lean on the railing, go for a swim or sit by the
pool, and a minute goes by every second.

- A new ship for every voyage, and one **daily voyage** that is the same for
  everyone
- Rooms stay dark until you have looked inside, and three in four crew rooms and
  cabins of others are locked
- Thirteen incidents, among them an iceberg, a rogue wave and a dodgy shrimp
- Play at once as a guest, or make an account for the leaderboard and to keep
  your badges
- Keyboard and touch. A day takes about 10 minutes, or more if you rest a lot

| Key | Does |
|---|---|
| `W` `A` `S` `D` or arrows | Walk. Hold `Shift` to hurry |
| `E`, `Enter` or `Space` | Talk, use, next page |
| `1` to `9` | Pick an answer |
| `R` | Wait five minutes, or one in a countdown or at rest |
| `M` | Deck map |
| `H` | How to stay healthy |
| `Esc` | Menu |

## Run it

Needs [Node.js](https://nodejs.org) 22 or newer. No accounts, no database to
install and no settings.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The game keeps its data in `.data/`, in a small
Postgres that runs inside Node.js ([PGlite](https://pglite.dev)). Delete that
folder to start over.

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Starts the site for development |
| `npm run build`, `npm start` | Builds the site for production, and serves it |
| `npm run lint`, `npm run lint:fix` | ESLint, with Prettier inside it |
| `npm run typecheck` | TypeScript |
| `npm test`, `npm run test:coverage` | Unit and integration tests |
| `npm run e2e` | Plays the real site in a real browser, see below |
| `npm run db:generate` | Writes a migration after a change to `schema.ts` |
| `npm run db:migrate` | Applies the migrations to `DATABASE_URL` |
| `npm run art` | Draws every picture again, from code |
| `npm run golden` | Writes new test voyages after a change to the rules, see below |
| `npm run licenses` | Writes `public/licenses.txt` again after an update of the packages |

### Browser tests

`npm run e2e` makes a test build and plays it on port 4402 with an empty
temporary database. It takes about three minutes. Playwright is not a
dependency, so install it on your machine once:

```bash
npm install -g playwright
npx playwright install chromium
```

It plays a whole voyage with real key presses, signs up, tries to cheat, clicks
without reading, leans on the railing, goes offline, reloads, and uses a tablet,
small phones and a split screen.
`npm run e2e -- phone` runs one part. The test build is removed afterwards, so
run `npm run build` again before `npm start`.

## Settings

All of them are optional on your own machine. Copy `.env.example` to
`.env.local` to change any. That file explains each one in full.

| Variable | In production | What it is |
|---|---|---|
| `DATABASE_URL` | **Required** | Postgres connection string |
| `BETTER_AUTH_SECRET` | **Required** | At least 32 random characters: `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | **Required** | The public address, such as `https://example.com` |
| `AUTH_IP_HEADERS` | Depends on the host | The header with the visitor's IP address |
| `AUTH_TRUSTED_PROXIES` | Depends on the host | Proxies that add to `X-Forwarded-For` |
| `DATABASE_URL_POOLED` | Optional | The same database through a pooler. The site prefers it, migrations never use it |
| `DATABASE_URL_UNPOOLED` | Optional | Direct connection for migrations, if `DATABASE_URL` goes through a pooler |
| `DATABASE_POOL_SIZE` | Optional | Connections per process, 5 by default |
| `TRUSTED_ORIGINS` | Optional | Other addresses that may send requests |
| `PGLITE_DIR` | Optional | Where the embedded database keeps its files |
| `ALLOW_PGLITE_IN_PRODUCTION` | Optional | See below |
| `DISABLE_RATE_LIMITS` | Never | For browser tests. Only works on localhost |
| `NEXT_PUBLIC_E2E` | Never | Turns on the test hook in a build |

## Database

- **On your machine:** leave `DATABASE_URL` empty. PGlite sets itself up. Only
  one server at a time can use the folder.
- **In production:** any hosted Postgres. Set `DATABASE_URL` and run
  `npm run db:migrate`.
- **One server with a disk that is kept:** `ALLOW_PGLITE_IN_PRODUCTION=1` works
  without a hosted Postgres. Most hosts wipe their disks, and then every account
  is gone, so the site refuses this unless you ask for it.

## Put it online

1. Create a Postgres database and set `DATABASE_URL`. If the host has a pooler,
   set `DATABASE_URL_POOLED` too. Prisma Postgres on Vercel sets both.
2. Set `BETTER_AUTH_SECRET` to a new random value. Keep it out of the
   repository. Changing it later signs everyone out, and guests lose their runs.
3. Set `BETTER_AUTH_URL` to the exact public address, with `https` and without a
   path. Requests from any other address are refused, so preview deployments
   need their own value.
4. Tell the site which header holds the visitor's IP address. Limits on
   sign-ins, new guests and new voyages count per address, and the default
   header, `X-Forwarded-For`, can be faked unless the host overwrites it. Vercel
   does, so leave it empty there. For Cloudflare, Fly.io or your own proxy, see
   `.env.example`.
5. On Vercel, `vercel.json` creates and updates the tables with each production
   deployment. Look for `Migrations applied.` at the end of the build log. If it
   says that `DATABASE_URL` is not set, connect the database to the production
   environment. If it says neither, turn on "Enable access to System Environment
   Variables" under the project's environment variables. Then deploy again. On
   other hosts, run `npm run db:migrate` now, and again with each release that
   adds a file to `drizzle/`.
6. Do not set `NEXT_PUBLIC_E2E`, `DISABLE_RATE_LIMITS` or, on most hosts,
   `ALLOW_PGLITE_IN_PRODUCTION`.
7. Check it: play as a guest, make an account, and look for your name on the
   leaderboard.

Without the three required settings, the title and the game still load, but the
account, badge and leaderboard pages fail and no voyage is ranked. The server
log names the missing setting, one at a time.

Prisma Postgres on Vercel gives preview deployments the live database too,
unless you turn that off in its settings. They never change the tables, but
whoever plays there appears on the real leaderboard. With "Create Preview
Database" at Prisma, each branch gets an empty database of its own instead. Only
then, take the condition on `VERCEL_ENV` out of `vercel.json`, so that previews
create their tables too.

The old release keeps running while a new one changes the tables. So a migration
may add something, but not rename or remove what the old release still uses.

## How it fits together

The rules of the game live in `src/core`: plain TypeScript, with no browser, no
clock and no `Math.random`. The browser uses them to play. The server uses the
same code to play the list of key presses again and works out the score itself,
so a made-up score is never saved. Nothing here depends on the source being
secret.

| Folder | Holds |
|---|---|
| `src/core` | Rules, ships, incidents, scoring and all in-game text |
| `src/game` | Running a voyage in the browser, and the Phaser scene |
| `src/components`, `src/app` | Menus, conversations and pages |
| `src/server` | Accounts, runs, leaderboard and the database |
| `scripts` | Draws the art |
| `e2e` | Browser tests |

Raise `RULES_VERSION` in `src/core/constants.ts` whenever a change makes an old
list of key presses play out differently. That includes the order of choices and
of the lists in `src/core`. A test replays some saved voyages and fails when one
of them goes differently, which catches most of these changes but not all. Raise
the version and run `npm run golden` then.

[docs/PLAN.md](docs/PLAN.md) has the design and what may come next.
[CLAUDE.md](CLAUDE.md) has the engineering guidelines, the same as in
[gr8-retros](https://github.com/lambersond/gr8-retros).

## Look after it

The site has no admin pages. These are for the database console.

Give a player another name, for one that got past the filter:

```sql
UPDATE "user"
SET name = 'Deckhand_7', username = 'deckhand_7', display_username = 'Deckhand_7'
WHERE username = lower('The_Old_Name');
```

Remove guests who never finished a voyage, with their open runs. Do not remove
expired runs of others by themselves: a browser that still holds one would keep
offering to send it.

```sql
DELETE FROM "user" u
WHERE u.is_anonymous AND u.created_at < now() - interval '30 days'
  AND NOT EXISTS (
    SELECT 1 FROM run r WHERE r.user_id = u.id AND r.status = 'finished'
  );
```

## Known gaps

- **No password reset and no email verification.** Both need an email provider.
  A forgotten password cannot be recovered, and nobody checks who owns an
  address.
- **Sign-up reveals whether an email address already has an account.** That
  stays until there is email verification.
- **A bot that plays well can still reach the leaderboard.** Made-up scores
  cannot.
- **Tomorrow's daily ship can be worked out from the source today**, so someone
  can practice it. That is what lets a daily voyage begin without the server.
- **Password guessing is limited per IP address**, not per account.
- **Accounts cannot be deleted or renamed** from the site, and old guests and
  expired runs are only cleaned up by hand, see above.
- **Nothing checks a pull request by itself.** Run `npm run lint`,
  `npm run typecheck`, `npm test` and `npm run e2e` by hand.
- **No sound or music.**
- **Only tested in Chromium.** Safari, Firefox, real phones and screen readers
  have not been tried.
- On a phone held sideways, and in very small windows, conversations cover most
  of the ship.
- The balance was tuned with bots, not people.
- The name has not been checked for trademark conflicts.

## Credits

All art, names, maps and text were made for this game. The pictures are drawn
pixel by pixel by the scripts in `scripts/art`. The font is
[Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) by CodeMan38,
under the SIL Open Font License 1.1. The licenses of everything a page loads are
in [public/licenses.txt](public/licenses.txt).
