import { makeRng } from '../rng'
import { drawPlans } from './deck-plans'
import { joinDecks } from './join-decks'
import { buildLowerDeck } from './lower-deck'
import { buildMainDeck } from './main-deck'
import { signRooms } from './signs'
import { withStairs } from './stairs'
import type { Ship } from '../types'

/** The deck where the day begins. Everything on it is drawn first. */
export const generateMainDeck = (seed: string): Ship =>
  signRooms(buildMainDeck(seed, drawPlans(seed).main).ship)

/** Adds the decks below, which have random draws of their own. */
export function addLowerDecks(main: Ship): Ship {
  const { seed } = main
  const { below } = drawPlans(seed)
  const decks = below.map((plan, n) =>
    buildLowerDeck(`${seed}|deck-${n + 1}`, plan, n === below.length - 1),
  )
  return joinDecks(
    withStairs(main, makeRng(`${seed}|stairs`)),
    decks.map(({ deck }) => deck),
  )
}

export const generateShip = (seed: string): Ship =>
  addLowerDecks(generateMainDeck(seed))
