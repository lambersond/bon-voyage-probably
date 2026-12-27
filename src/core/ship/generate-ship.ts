import { makeRng } from '../rng'
import { plansBelow } from './deck-plans'
import { turnPeople } from './facing'
import { joinDecks } from './join-decks'
import { buildLowerDeck } from './lower-deck'
import { buildMainDeck } from './main-deck'
import { signRooms } from './signs'
import { withStairs } from './stairs'
import type { Ship } from '../types'
import type { Role } from './types'

/** The deck with the pool, and everything else that is on the brochure. */
const MAIN_DECK = 9

/** The deck where the day begins. Everything on it is drawn first. */
export const generateMainDeck = (seed: string): Ship =>
  signRooms(buildMainDeck(seed, MAIN_DECK).ship)

/** Adds the decks below, which have random draws of their own. */
export function addLowerDecks(main: Ship): Ship {
  const { seed } = main
  const below = plansBelow(main)
  const isAboard = ({ follows }: Role) =>
    !follows || main.npcs.some(n => n.id === follows)
  const decks = below.map((plan, n) =>
    buildLowerDeck(
      `${seed}|deck-${n + 1}`,
      { ...plan, people: plan.people.filter(role => isAboard(role)) },
      n === below.length - 1,
    ),
  )
  const ship = joinDecks(
    withStairs(main, makeRng(`${seed}|stairs`)),
    decks.map(({ deck }) => deck),
  )
  return turnPeople(ship)
}

export const generateShip = (seed: string): Ship =>
  addLowerDecks(generateMainDeck(seed))
