import { LAST_GUEST_DECK } from '../constants'
import { deckAt, isBelow } from '../grid'
import { pass } from '../minute'
import { climb } from '../zombies'
import type { Ctx } from '../context'

/** How long the crew takes over it, in minutes. */
const WALK = 10

/** Takes whoever is caught in the restricted area up to the guest decks. */
export function walkUp(c: Ctx) {
  const { ship, player } = c.s
  if (!isBelow(ship, player)) return
  const { to } = ship.stairs.find(
    stairs =>
      isBelow(ship, stairs) &&
      deckAt(ship, stairs.to).number === LAST_GUEST_DECK,
  )!
  climb(c, to)
  pass(c, WALK)
}
