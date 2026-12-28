# Design and plan

**Bon Voyage, Probably** is a small browser game. The ships and the cruise
line, Small Print Cruises, are invented. A web search found no real company of
that name. No name has been checked for trademark conflicts.

You wake up on a cruise ship. Everything that can go wrong is scheduled for
today. Drink water, wash your hands, don't annoy the crew, and be back in your
cabin by midnight.

Milestone 1 is built. This page says what it does, why, and what may follow. How
to run it is in the [README](../README.md).

## Decisions

| Topic | Decision |
|---|---|
| Repo and site | Public repo, public site, low traffic. Nothing may depend on the source being secret |
| Art | Colorful retro, 16x16 tiles, all original and drawn by code |
| Inspiration | The feel of old handheld and survival games. No borrowed names, art, music, text or maps |
| Data | Postgres with Drizzle. Local development needs no install: an embedded Postgres (PGlite) runs when `DATABASE_URL` is empty |
| Accounts | Better Auth, with a leaderboard and achievements. Passwords, Google or Discord |
| Engine | Phaser 4 draws the ship. React draws menus and conversations |
| View | 240x160 pixels (15 by 10 tiles), scaled up by a whole number of screen pixels, except on small screens with fine pixels |
| Conventions | ESLint setup and engineering guidelines shared with gr8-retros |
| AI text | Not in the first version. The game must be fun without it |

## Architecture

```
Browser                                     Server (Next.js)
  React UI  <-- state --  GameSession         /api/auth/*      Better Auth
  Phaser    <-- state --      |               /api/runs        start / finish
                          src/core            leaderboard, profile pages
                          (pure rules)              |
                              |                 src/core  (the same rules)
                              +-- action log -->    |  replays the log
                                                    v
                                                Postgres
```

**The server never trusts a score.** Ships, incidents and luck all come from a
seed that the server hands out. The browser sends the ID of the run and the list
of actions. The server replays them with the same code and works out the score,
the ending and the achievements itself. This blocks made-up scores. It does not
stop someone writing a bot that plays well, which is acceptable for a small
site.

Each run remembers the version of the rules it was started with
(`RULES_VERSION`). After an update that changes how an old log plays out, runs
from before it are refused rather than scored wrongly.

A voyage is saved in the browser as it is played and can be resumed. If the
server cannot be reached at the end, the finished voyage waits in the browser
and can be sent later. A random voyage that began without the server is not
ranked, because its seed did not come from there. A daily voyage still can be,
until the day is over. That needs seeds the browser can work out, so the source
gives away the ships of days to come.

On `/beta-test`, the browser makes up a random seed for every voyage. The server
never hears of these, so they are not ranked, and they are saved apart from the
real voyage. The odds are those of the real game, so that testers over time meet
everything in it. The seed is short enough to pass on when something looks
wrong, and `/beta-test?ship=SEED` opens the same ship again. The ship of a
ranked voyage does not open there, because that would be practice for the
leaderboard.

### Data

| Table | Holds |
|---|---|
| `user`, `session`, `account`, `verification` | Better Auth |
| `rate_limit` | Recent requests per address, counted by Better Auth and by us |
| `run` | Player, seed, mode, rules version, status, score, ending. The input log is replayed and then dropped |
| `achievement_unlock` | Player, achievement, the run that earned it |

### Accounts

- Play at once as a guest. No sign-up wall.
- Make an account with email, password and a public username, or sign in with
  Google or Discord and choose the username afterwards. Guest runs and
  achievements move across.
- A username is chosen once. Leaderboards show usernames only, never email
  addresses. Guests are not listed, nor accounts without a username.
- Of what Google and Discord tell, only the email address, whether it is
  confirmed, and the player's number there are kept. No real name, no photo, and
  no key to their account.
- The privacy page says what is stored and what goes when an account is deleted.
- One address is one account. Signing in with Google opens the account made with
  Discord, and the other way round, if both say the address is confirmed. It
  never opens an account made with a password, because nobody has confirmed that
  one: it could belong to someone else who typed the address in first.
- Password reset and email verification need an email provider, so they wait
  for milestone 2.

## Milestone 1: one day (built)

Five decks, one day from 8:00 AM to midnight, about 10 minutes to play.

- A new seeded layout of every deck each run, always checked to be walkable,
  with 16 to 19 people to talk to on the main deck and 12 or 13 below it
- A restricted area at the bottom of the ship (below)
- WASD, arrow keys, and touch buttons
- Walking takes time, so **where things are matters**. Two steps take a minute.
  The menu changes that to one, three or four
- Leaning on the railing, swimming, sitting and lying down pass a minute every
  second. Whoever rests heals three times as fast
- The pool is there to swim around in, with a way in and out on every side
- Rooms are dark, also on the map, until the player has looked inside. The pool
  and the deck around the ship are in the open
- Three in four crew rooms and cabins of others are locked. Passengers talk
  through the door, and the muster officer has a sticker that opens the bridge
  and Guest Relations. A bent fork opens the others (below)
- Health, hydration, money and crew suspicion, plus a ship-wide outbreak level
- A guide to staying healthy, and eleven short tips, each at the moment when it
  is of use
- Six goals a day from a pool of 16. Some overlap, so nobody finishes them all.
  An arrow leads to the one that the player picks
- A bag, 37 things that fit into it, a gift shop, and three favors a day (below)
- Three errands a day on the decks of the crew (below)
- Thirteen incidents (below), eight to ten of them planned for each run. A
  player usually meets seven or eight
- A zombie outbreak on top of them, on one voyage in three, or for whoever eats
  the shrimp
- Accounts, a daily voyage, leaderboards and 28 achievements

Sixteen hours are more than most plans need. Resting, naps, waiting and going to
bed from 9:00 PM pass the rest. Being outside your cabin at midnight costs
points, and your life if the crew is already suspicious.

### The lower decks

The day begins on deck 9, and a higher number is further down. Deck 10 has more
cabins for guests, deck 11 the crew quarters, deck 12 the stores and a workshop,
and deck 14 the engines, the boilers and the laundry. Nobody aboard likes to
talk about deck 13.

- Guests may go down to deck 10. Everything below is the restricted area. A rope
  hangs across the stairs there, and asks once. It says how long the way down
  and back takes, and which goal on the list is over next, if that is soon
- In the restricted area, suspicion grows by 1 every 4 minutes on deck 11, every
  2 on deck 12 and every minute on deck 14. The stairs give the price before the
  first step, and a label beside the meters says it for as long as it lasts
- A visitor sticker halves that, and nobody notices a guest in the dark
- Whoever has gathered 24 points down there meets somebody with a clipboard, who
  is counting the crew. There is always a safe answer. It costs time
- The crew has threatened guests with the laundry since the first version. It is
  warm and quiet, it is the one room down there where nobody looks, and it still
  has to be reviewed. An elevator for linen goes from it up to the main deck,
  one way
- The crew eats well, and has a free plate for whoever gets that far
- Nearly every kind of room down there has something to see at first sight, and
  the duty board knows what the day will bring
- On the decks for guests, the rooms of the crew cost no suspicion, with one
  exception. On 4 ships in 100 the office is Head Office. It has a striped door
  and a lock, and it is where the tips of forty bars go
- At 60 points of suspicion somebody comes with a file, but never during a
  countdown. Whoever apologizes below is walked up to deck 10. At 100, nobody
  hears them shout down there, but to say that they are lost works once
- The rest of the day stays above. Only errands send anybody into the restricted
  area. No goal and no countdown does, and zombies never take the stairs
- Each deck has its own random numbers, so that a change to one of them leaves
  the others as they are

### Incidents

| Incident | How it plays |
|---|---|
| Sick cabin mate | Nurse, report or avoid. Raises the outbreak |
| Public vomiting | Blocks a corridor. Push through, wait or detour |
| Dodgy shrimp | Eat, sniff, decline, or throw it away before anyone else has some |
| Toilet dash | A countdown to reach a real toilet on the map |
| Deck-chair war | Makes a rival or an ally |
| Total power loss | The ship goes dark |
| Bill under the door | Pay, dispute or ignore |
| The wrong door | Crew secrets, at the cost of suspicion |
| Towel animals | They moved. Didn't they? |
| Railing selfie | Falling overboard, only after a warning and a bad choice |
| Rogue wave | Brace, go below or watch. Being on the open deck is worst |
| Iceberg | Reach the muster station before the clock runs out |
| "Unsinkable" | The Titanic nod: a proud brochure, a band that will not stop playing, and a man rearranging deck chairs |

The Titanic nod refers to the ship's reputation and well-known lore. It makes no
jokes about victims and quotes no film.

Crew murder has no single incident. It is the ending for letting suspicion get
too high.

### The zombie outbreak

The shrimp has been out since Tuesday. A few guests go back for seconds, and by
the afternoon they are the first satisfied guests in the history of the company.

- They take one step for every two of the player's. One who has come close leans
  in first and bites a moment later, so stepping away is enough
- Any guest who stands next to one of them is satisfied soon, too. That is how
  it spreads, through doors and along corridors. The crew, the cabin mate and
  whoever has locked their door are safe
- They obey every sign, and stay out of the player's cabin, the crew rooms, the
  gift shop and the pool. They never take the stairs
- A bite costs health and starts a countdown of an hour or more, in which the
  player has to pay for something. Anything will do: being content is the
  illness, and the bill is the cure. Until then, the others take the player for
  one of them and make way
- The bar prints everybody's final bill. Whoever is handed theirs is an angry
  guest again, which is worth points
- It can be prevented. The shrimp is out from 10:30 AM, and it fits in the trash
- On any other day, eating the shrimp starts one an hour or two later, unless it
  is evening already
- Whoever survives an outbreak pays a surcharge, about as high as the points for
  ending it. So a day with zombies is not worth more than others

### Items and favors

The morning list holds what the player came for. Favors are what others want,
and they come up on the way: somebody calls out, a bulletin board says what is
out of order, or the lost keys lie on the floor before anybody has missed them.

- Three a day, one of each kind: find what somebody has lost, get three gifts
  for people at home, repair what is out of order
- What a thing is does not matter, only what it is like: sticky, metal, soft,
  loud or flat. The cat wants something soft, and does not mind if it is a
  slipper or a pillow. So there is always more than one way to do a favor
- One thing of each kind lies around in the public rooms or in the player's own
  cabin. The gift shop sells another, and a copy of the lost keys once they are
  on the list. So nobody can get stuck
- Whoever gets back what they have lost pays for it. For something that only
  does the same they just say thanks, so that a search is worth the walk
- One thing may be right for two favors, and then the player decides who gets it
- Lost keys have a cabin number on the tag. Whoever opens that door first learns
  something about their owner, who pays for silence and remembers it
- Whatever lies in the cabin of somebody else can be taken, for some suspicion.
  Hints and arrows never lead to it
- They earn points and some money. There is no deadline before midnight and no
  penalty, so that a day without them is as good as before
- The bag shows what each thing is good for. The final bill shows what came home

### Errands

Favors are for the guests. Errands are for the crew, or for somebody who misses
something from down there, and they are the reason to go below deck 10.

- Three a day out of 14, one for each deck of the crew. Each has a few steps:
  somebody asks, something has to be found, brought or done, and somebody pays
- One of the three begins on the main deck, with a call or on the bulletin
  board, so that nobody has to break a rule to hear of it. Half of the time it
  only leads to deck 11. The other two are for whoever has come down
- Halfway through, or at the end, the player has friends on that deck. Nobody
  there notices them for the rest of the day, which is worth more than the pay
- They pay $40 or take 12 off the suspicion, and give 60, 80 or 100 points, more
  for a deck further down
- Some of them change something. With the leftover part the ship has brakes, and
  the iceberg leaves more time. The two who show guests the laundry learn how to
  put it nicely
- There is no deadline and no penalty. A day without them is as good as before

### Locks

- The buffet and the crew mess have forks that are bent already. There is one in
  the player's closet too, with a safe to practice on, where nobody listens
- A lock has two pins. The text says what each of them is like, and there are
  three ways to push. So it is for whoever reads, and not for whoever is lucky
- Each try takes a minute. A mistake is loud and adds 3 to the suspicion, and
  the third one breaks the fork. At one lock in four somebody comes by, and the
  player can read the fire plan for ten minutes or take the chance
- Behind the doors there is a little money, a joke, and once a day the crew
  jumpsuit of a man called Trevor. Whoever wears it is noticed half as fast
  below
- It is no way to get rich. Whoever opens every door finds $45 at most, or $105
  on a ship with Head Office, and has a file at Guest Relations on three days in
  ten. Every mistake adds to that

### Pockets

- Whoever stands right behind somebody they have met can say hello, or reach
  into the pocket. Everybody is turned so that there is room behind them
- It works three times in four, half the time if somebody looks, and nine times
  in ten in the dark. The answer says so before anybody tries, and what it costs
  to be caught: $10 for a good story, or 15 suspicion
- One try for each person. Only whoever shares the cabin does not mind, and is
  there to practice on
- Only guests have money, $5 to $15. The crew has a joke, something useful, or a
  page of the player's own file. Nobody is robbed for being poor
- Whoever wants something looks out for the player, and nobody has a pocket to
  spare in an emergency, or as a zombie
- It hardly pays. Whoever tries every pocket finds about $50 a day and is caught
  four or five times. The fun is in what people carry around

### Balance

Measured with bots, not people. A careful bot survives almost every day, one
that ignores some hints about nine days in ten, and one that presses random
buttons almost none. Hiding in the cabin is safe and scores badly. Tests in
`src/core/__tests__` keep it that way.

The bot that ignores some hints survives a little more than half of its days at
one step a minute, and nearly all of them at four. The careful bot scores about
the same at two steps a minute as at four. At one step it has little time for
favors and gets about 200 points less.

A careful bot scores more with favors than without them, and lives as often. A
careless one hardly gains anything. It walks more and never washes its hands, so
the virus gets it a little more often.

Errands need time on top of that. At four steps a minute the careful bot does
all three of them and gets about 290 points more, at two it does one or two on
average and gets about 50 more, and at one it does none. All paces share one
leaderboard.

Whoever does all three errands of a day gets to about 25 suspicion on the way,
and on one day in a hundred to 60, where somebody comes with a file. Whoever
breaks into every room down to the engines gets there on three days in ten, and
lives. Nobody has to go below deck 10 for a good score.

## Later milestones

| | Contents |
|---|---|
| **2. Email and upkeep** | Email for password reset and verification, automated checks on pull requests, cleaning up old guests |
| **3. A longer voyage** | Seven days, ports and missing the ship, a named cabin party, starting classes that set difficulty |
| **4. AI text** | A fresh set of personalities, dialogue and rumors per run, written in the background, checked before use, with a monthly spending limit. Never controls odds or deaths |
| **5. Polish** | Music and sound, more incidents and chains between them, player-written plaques (needs moderation), sharing a voyage by link |

AI text and score checking have to work together: AI may only change words, so
the replay still gives the same score.

## Rules for the content

- Leave out sexual assault, suicide and self-harm, child deaths, and real victims.
- Going overboard is slapstick after a warned, reckless choice. Never offer jumping.
- The joke is on the company, the fees and the player's choices. Not on crew
  nationality, not on frail passengers.
- Soap works against norovirus. Hand sanitizer mostly does not.
- Zombies are guests who like it here. No gore, and all of them can be cured.
  Only the player, the tips and the help pages call them zombies. To everybody
  aboard they are "happy guests" or "satisfied guests."
- A text may joke, but it has to make sense to somebody who reads it for the
  first time, in that very place: first what it is about, then the joke that
  follows from it.
- A line that is only true at times has a condition, or says it in a way that is
  always true.
- Everyday American English: closet, elevator, bulletin board, hand sanitizer.
