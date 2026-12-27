import {
  carries,
  flag,
  npcName,
  setFlag,
  sysOf,
  toast,
  type Ctx,
  type SceneFn,
} from '../context'
import { deckAt, depthOf, isBelow, roomAt, stairsAhead, tileAt } from '../grid'
import { noticedEvery, stride } from '../minute'
import { climb } from '../zombies'
import { leave } from './offers'
import type { GameState, Spot, Stairs } from '../types'

/** The first impression of each deck, by its number, and of the lift. */
const ARRIVALS: Record<string, string> = {
  10: 'Cabins without a window. The brochure calls that privacy.',
  11: 'The carpet stops here. So does the music.',
  12: 'It smells of cardboard. Somewhere, somebody is counting.',
  14: 'Warm and loud. Something very large down here is breathing.',
  lift: 'You arrive with forty towels. They are better folded than you.',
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
  const isLift = tileAt(c.s.ship, stairs.x, stairs.y) === 'lift'
  const place = isLift ? 'lift' : deckAt(c.s.ship, stairs.to).number
  const text = ARRIVALS[place]
  if (text && !flag(c, `arrived:${place}`)) {
    setFlag(c, `arrived:${place}`)
    toast(c, text)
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
  setFlag(c, 'smelled')
  toast(c, 'The stairs go down, and down. It smells of real food down there.')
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

export const stairScenes: Record<string, SceneFn> = {
  /** The player stands in front of the stairs. */
  rope: c => ({
    pages: [
      'A rope hangs across the stairs. CREW ONLY BELOW THIS POINT. It sags in the middle, where people step over it.',
      `Below, the crew notices you: +1 suspicion ${risks(c)}.`,
    ],
    choices: [
      {
        label: 'Step over the rope',
        hint: 'You can come back up at any time',
        run: q => {
          setFlag(q, 'rope')
          takeStairs(q, stairsAhead(q.s.ship, q.s.player, 'up')!)
        },
      },
      {
        ...leave('Stay up here'),
        hint: carries(c, 'sticker')
          ? 'Your sticker halves that'
          : `A visitor sticker halves that. Ask ${npcName(c, 'muster')}`,
      },
    ],
  }),
}
