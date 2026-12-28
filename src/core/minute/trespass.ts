import { stat } from '../body'
import { NOTICED_EVERY, STANDARD_PACE } from '../constants'
import { flag, remark, setFlag, sysOf, type Ctx } from '../context'
import { isKnownOn } from '../favors'
import { deckAt, isBelow, offLimits, roomKindAt } from '../grid'
import type { GameState, Spot, Watch } from '../types'

/** A whole point, in the parts that `Sys.noticed` counts. */
const WHOLE = 32

/** What it feels like, in this order: one of them after so many points. */
const LOOKS = {
  every: 8,
  text: [
    "A crew member looks at your shoes. They're vacation shoes.",
    'A door opens, somebody sees you, and the door closes again.',
    // Then somebody comes in person, with a clipboard.
    undefined,
    'Somebody says hello. It sounds like a question.',
    'You try to walk like somebody who gets paid to be here.',
    'A radio crackles. Somebody is describing your shirt.',
    "A crew member holds a door open for you. It's the way out.",
  ],
} as const

/**
 * The minutes that it takes the crew to notice a stranger, so many decks into
 * the restricted area. Whoever takes a minute for a single step gets twice the
 * time, as every way is twice as long for them.
 */
export const noticedEvery = ({ pace }: GameState, depth: number) =>
  (NOTICED_EVERY / 2 ** (depth - 1)) * Math.max(1, STANDARD_PACE / pace)

/** How closely the crew would watch the player somewhere. */
export function watchAt(s: GameState, spot: Spot): Watch {
  const depth = offLimits(s.ship, spot)
  if (depth === 0 || sysOf(s).flags.unseen) return { every: 0 }
  if (s.conditions.includes('dark')) return { every: 0, blind: 'dark' }
  // Whoever is in the laundry has been shown the laundry.
  if (roomKindAt(s.ship, spot.x, spot.y) === 'laundry') {
    return { every: 0, blind: 'laundry' }
  }
  // Whoever has done something for the crew of a deck is no stranger there.
  if (isBelow(s.ship, spot) && isKnownOn(s, deckAt(s.ship, spot))) {
    return { every: 0, blind: 'friends' }
  }
  const hasSticker = s.bag.includes('sticker')
  // It says HELLO I AM ALLOWED. That goes for the decks of the guests.
  if (hasSticker && !isBelow(s.ship, spot)) {
    return { every: 0, blind: 'sticker' }
  }
  // Below, it helps to look like part of the crew. Each of the two halves it.
  const looks = Number(hasSticker) + Number(s.bag.includes('overalls'))
  return { every: noticedEvery(s, depth) * 2 ** looks }
}

/** How fast that is, for the player to read. */
export const paceOf = (every: number) =>
  every === 1
    ? 'Suspicion: +1 every minute'
    : `Suspicion: +1 every ${every} min`

/** A minute where no guest should be, with a point for every so many of them. */
export function trespass(c: Ctx, every: number) {
  c.y.noticed += WHOLE / every
  if (c.y.noticed < WHOLE) return
  c.y.noticed -= WHOLE
  stat(c, 'suspicion', 1)
  const gathered = flag(c, 'gathered') + 1
  setFlag(c, 'gathered', gathered)
  // It waits for a moment in which nobody else is talking.
  const stage = Math.floor(gathered / LOOKS.every)
  const look = LOOKS.text[stage - 1]
  if (look && flag(c, 'looks') < stage && remark(c, look)) {
    setFlag(c, 'looks', stage)
  }
}
