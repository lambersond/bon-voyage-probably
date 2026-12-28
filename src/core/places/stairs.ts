import {
  carries,
  flag,
  npcName,
  remark,
  setFlag,
  sysOf,
  type Ctx,
  type SceneFn,
} from '../context'
import { nextToEnd } from '../goals'
import { deckAt, depthOf, isBelow, roomAt, stairsAhead, tileAt } from '../grid'
import { noticedEvery, stride } from '../minute'
import { formatClock } from '../time'
import { climb } from '../zombies'
import { leave } from './offers'
import type { GameState, Ship, Spot, Stairs } from '../types'

/** The first impression of each deck, by its number, and of the lift. */
const ARRIVALS: Record<string, string> = {
  10: 'The cabins down here have no windows. The brochure calls that privacy.',
  11: 'The carpet stops here. So does the music.',
  12: 'It smells like cardboard. Somewhere, somebody is counting out loud.',
  14: "It's warm and loud. Something very large is breathing down here.",
  /** Up from deck 14. There is no deck 13. */
  upTo12:
    "That was two flights of stairs, from deck 14 to deck 12. Nobody says what's in between.",
  lift: 'You ride up with forty towels. They come out less wrinkled than you do.',
}

/** What there is to say about where some stairs lead. */
function arrivalOf(ship: Ship, { to, x, y }: Stairs) {
  if (tileAt(ship, x, y) === 'lift') return 'lift'
  const { number } = deckAt(ship, to)
  return number === 12 && to.y < y ? 'upTo12' : String(number)
}

/** From this close, in steps, one can smell where the stairs lead. */
const NEAR = 4

/** Whether a rope hangs across some stairs. It asks once. */
export const isRopedOff = (s: GameState, { to }: Stairs) =>
  !sysOf(s).flags.rope && isBelow(s.ship, to) && !isBelow(s.ship, s.player)

/** Goes to the other end of some stairs. Says who made way there. */
export function takeStairs(c: Ctx, stairs: Stairs) {
  const passedId = climb(c, stairs.to)
  c.ev.push({ t: 'moved' })
  stride(c)
  const place = arrivalOf(c.s.ship, stairs)
  const text = ARRIVALS[place]
  if (text && !flag(c, `arrived:${place}`)) {
    setFlag(c, `arrived:${place}`)
    remark(c, text, true)
  }
  return passedId
}

/** Tells whoever comes near the stairs for the first time what is below. */
export function passStairs(c: Ctx) {
  const { ship, player } = c.s
  const [down] = ship.stairs
  if (!down || c.y.urgent || flag(c, 'smelled')) return
  const steps = Math.abs(down.x - player.x) + Math.abs(down.y - player.y)
  const roomOf = ({ x, y }: Spot) => roomAt(ship, x, y)
  if (steps > NEAR || roomOf(player) !== roomOf({ x: down.x, y: down.y + 1 }))
    return
  const text =
    'The stairs go down, and down. It smells like real food down there.'
  if (remark(c, text)) setFlag(c, 'smelled')
}

/** How soon the crew notices a stranger, deck by deck. */
const risks = ({ s }: Ctx) =>
  s.ship.decks
    .filter(deck => depthOf(deck) > 0)
    .map(deck => {
      const every = noticedEvery(s, depthOf(deck))
      const often = every === 1 ? 'every minute' : `every ${every} minutes`
      return `${often} on deck ${deck.number}`
    })
    .join(', ')

/** How long it takes to go all the way down and back, by the pace. */
const TRIPS: Record<number, string> = {
  1: 'About an hour',
  2: 'About half an hour',
  3: 'About 20 minutes',
  4: 'About 15 minutes',
}
/** Twice the steps for that, as there is something to do at both ends. */
const TRIP = 120

/** What is on the list that will be over by the time somebody is back. */
function missed({ s }: Ctx): string[] {
  const goal = nextToEnd(s, TRIP / s.pace)
  if (!goal) return []
  const { by, label } = goal
  return [
    `Your list says: ${label}, by ${formatClock(by)}. That leaves ${by - s.clock} minutes.`,
  ]
}

export const stairScenes: Record<string, SceneFn> = {
  /** The player stands in front of the stairs. */
  rope: c => ({
    pages: [
      'A rope hangs across the stairs. CREW ONLY BELOW THIS POINT. It sags in the middle, where people step over it.',
      `Below, the crew notices you: +1 suspicion ${risks(c)}.`,
      ...missed(c),
    ],
    choices: [
      {
        label: 'Step over the rope',
        hint: `${TRIPS[c.s.pace]} to deck 14 and back. Turn around anytime`,
        run: q => {
          setFlag(q, 'rope')
          takeStairs(q, stairsAhead(q.s.ship, q.s.player, 'up')!)
        },
      },
      {
        ...leave('Stay up here'),
        hint: carries(c, 'sticker')
          ? 'Even though your sticker halves the suspicion'
          : `A visitor sticker halves the suspicion. Ask ${npcName(c, 'muster')}`,
      },
    ],
  }),
}
