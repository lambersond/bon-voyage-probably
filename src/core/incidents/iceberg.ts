import { harm, stat } from '../body'
import { SHIP_SPEAKERS } from '../constants'
import {
  addProps,
  award,
  carries,
  flag,
  later,
  npcName,
  roll,
  roomName,
  say,
  setFlag,
  take,
  toast,
  type Ctx,
  type SceneFn,
} from '../context'
import { die } from '../endings'
import { contains, isOnMainDeck } from '../grid'
import {
  clearUrgent,
  minutesByStairs,
  minutesFor,
  nearestTile,
  pass,
  setUrgent,
} from '../minute'
import { timeAt } from '../time'
import { freeTile } from './free-tile'
import { howFar } from './utils'
import type { Incident, Rule } from './types'

/** Up to seven free tiles on one side of the open deck. */
function iceTiles(c: Ctx): number[] {
  const { ship } = c.s
  const side = roll(c, 0, 1)
  const outside = ship.rooms.find(q => q.kind === 'outerDeck')!
  const half = outside.y + outside.h / 2
  const deck: number[] = []
  for (let i = 0; i < ship.tiles.length; i++) {
    const y = Math.floor(i / ship.width)
    if (ship.tiles[i] !== 'deck' || !freeTile(c, i)) continue
    if (side ? y < half : y >= half) deck.push(i)
  }
  const out: number[] = []
  for (let n = 0; n < 7 && deck.length > 0; n++) {
    out.push(...deck.splice(roll(c, 0, deck.length - 1), 1))
  }
  return out
}

/** Whether somebody has put the part back that was left over. */
const hasBrakes = (c: Ctx) => flag(c, 'done:part') > 0

/** Enough to walk there, less a little for each enemy. */
const musterMinutes = (c: Ctx, walk: number) =>
  Math.max(
    6,
    walk +
      Math.ceil(walk / 4) +
      7 +
      (flag(c, 'ally') ? 4 : 0) +
      (hasBrakes(c) ? 5 : 0) -
      (flag(c, 'rival') ? 3 : 0),
  )

const musterTile = (c: Ctx) => {
  const { ship } = c.s
  const room = ship.rooms.find(q => q.kind === 'muster')!
  return nearestTile(c, i =>
    contains(room, i % ship.width, Math.floor(i / ship.width)),
  )
}

const rule: Rule = {
  from: [timeAt(11, 30), timeAt(20, 30)],
  to: timeAt(22, 30),
  ready: () => true,
  setup: c => {
    c.ev.push({ t: 'shake' })
    addProps(c, 'iceChunk', iceTiles(c))
  },
}

const scene: SceneFn = c => {
  const goal = musterTile(c)
  const { width } = c.s.ship
  const spot = { x: goal.at % width, y: Math.floor(goal.at / width) }
  const walk = minutesByStairs(c, spot)
  const minutes = musterMinutes(c, walk)
  const isQuicker = minutesFor(c, goal.steps) < walk
  const start = (q: Ctx, less = 0) =>
    setUrgent(
      q,
      'muster',
      `Get to ${roomName(q, 'muster')}`,
      minutes - less,
      goal.at,
    )
  return {
    speaker: SHIP_SPEAKERS,
    incident: 'iceberg',
    pages: [
      hasBrakes(c)
        ? "You may have felt us brake. We didn't know we could. We still hit an iceberg, just more politely."
        : "You may have felt a bump. That was an iceberg. Don't worry, the iceberg is fine.",
      `Everyone to ${roomName(c, 'muster')}, please. This is not a drill.`,
      carries(c, 'jacket')
        ? "If you're late, you'll be swimming. If you brought a life jacket, you'll be floating. We recommend floating."
        : "Anyone who's late without a life jacket will drown. You know who you are.",
      ...(isQuicker
        ? [
            "Anyone down in the engine room: the linen elevator in the laundry goes all the way up. We don't like to talk about it.",
          ]
        : []),
    ],
    choices: [
      {
        label: 'Go to the muster station',
        hint: `It's ${howFar(walk)}. You have ${minutes} minutes`,
        run: q => start(q),
      },
      {
        label: 'Fill your pockets with ice first',
        hint: "Costs 4 minutes. It's very good ice",
        disabled: minutes - walk < 7,
        run: q => {
          take(q, 'ice')
          start(q, 4)
          toast(q, 'Your pockets are full of iceberg. Now run.')
        },
      },
      {
        label: 'Finish what you were doing',
        hint: 'Costs 6 minutes. Everyone else is running',
        disabled: minutes - walk < 9,
        run: q => {
          start(q, 6)
          toast(q, "You finish your sentence. There's nobody left to hear it.")
        },
      },
    ],
  }
}

export const iceberg: Incident = {
  id: 'iceberg',
  rule,
  scenes: { iceberg: scene },
}

export function reachMuster(c: Ctx) {
  const spare = c.s.urgent?.minutesLeft ?? 0
  clearUrgent(c)
  if (spare >= 5) award(c, 'muster')
  setFlag(c, 'mustered')
  stat(c, 'hydration', 25)
  pass(c, 35)
  say(
    c,
    npcName(c, 'muster'),
    "You came! You're on my list. I checked you off twice.",
    "Here's some water. Now we all stand in a row for half an hour. It's my favorite part.",
    "The ship's fine. There's a dent, but it's on the side we never photograph.",
    "You're free to go. We're taking the word UNSINKABLE out of the brochure.",
  )
}

export function missedMuster(c: Ctx) {
  if (!carries(c, 'jacket')) return die(c, 'iceberg')
  const isUpThere = isOnMainDeck(c.s.ship, c.s.player)
  setFlag(c, 'mustered', 0)
  harm(c, 45, 'iceberg')
  later(c, {
    text: {
      pages: [
        isUpThere
          ? 'The deck tips. You slide past a man with a dessert cart, into the sea.'
          : "The deck tips. You're too far down to fall into the sea, so the sea takes the stairs.",
        'The life jacket does its job. So does the crew, eventually.',
        "They haul you out with a hook and ask for your cabin number. Then they ask if you're okay.",
      ],
    },
  })
}
