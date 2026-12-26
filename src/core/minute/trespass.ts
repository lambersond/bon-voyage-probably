import { stat } from '../body'
import { NOTICED_EVERY } from '../constants'
import { flag, setFlag, toast, type Ctx } from '../context'
import { isBelow, offLimits, roomKindAt } from '../grid'
import type { GameState, Spot, Watch } from '../types'

/** A whole point, in the parts that `Sys.noticed` counts. */
const WHOLE = 16

/** What it feels like, in this order: one of them after so many points. */
const LOOKS = {
  every: 8,
  text: [
    'Somebody looks at your shoes. They are vacation shoes.',
    'A door opens, sees you, and closes.',
    'Somebody says hello. It sounds like a question.',
    'You try to walk like somebody who is paid to.',
    'A radio crackles. It describes your shirt.',
    'Somebody holds a door open for you. They hold it for a long time.',
  ],
} as const

/** How closely the crew would watch the player somewhere. */
export function watchAt(s: GameState, spot: Spot): Watch {
  const depth = offLimits(s.ship, spot)
  if (depth === 0) return { every: 0 }
  if (s.conditions.includes('dark')) return { every: 0, blind: 'dark' }
  // Whoever is in the laundry has been shown the laundry.
  if (roomKindAt(s.ship, spot.x, spot.y) === 'laundry') {
    return { every: 0, blind: 'laundry' }
  }
  const every = NOTICED_EVERY / 2 ** (depth - 1)
  if (!s.bag.includes('sticker')) return { every }
  // It says HELLO I AM ALLOWED. That goes for the decks of the guests.
  return isBelow(s.ship, spot)
    ? { every: 2 * every }
    : { every: 0, blind: 'sticker' }
}

/** How fast that is, for the player to read. */
export const paceOf = (every: number) =>
  every === 1 ? '+1 a minute' : `+1 in ${every} minutes`

/** A minute where no guest should be, with a point for every so many of them. */
export function trespass(c: Ctx, every: number) {
  c.y.noticed += WHOLE / every
  if (c.y.noticed < WHOLE) return
  c.y.noticed -= WHOLE
  stat(c, 'suspicion', 1)
  const gathered = flag(c, 'gathered') + 1
  setFlag(c, 'gathered', gathered)
  const look = LOOKS.text[gathered / LOOKS.every - 1]
  if (look) toast(c, look)
}
