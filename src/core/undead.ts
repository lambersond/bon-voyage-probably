import type { Sys } from './context/types'
import type { GameState, Npc, Ship } from './types'

/** Whether the shrimp has got to somebody, and the bill has not. */
export const isZombie = ({ undead }: Npc) =>
  undead === 'roaming' || undead === 'leaning'

export const zombiesOf = ({ npcs }: Ship) => npcs.filter(npc => isZombie(npc))

/** They leave a player alone who was bitten just now, or who likes it here. */
export const isCalm = ({ clock, conditions, sys }: GameState) =>
  clock < ((sys as Sys).flags.calmUntil ?? 0) || conditions.includes('bitten')

/**
 * Those whom the player cannot walk through. Zombies let their own kind pass,
 * but nobody passes a zombie with a bill for them.
 */
export const blockersOf = (state: GameState) =>
  isCalm(state) && !state.bag.includes('bills') ? [] : zombiesOf(state.ship)

/**
 * How many guests in a hundred have no complaints, the player included. Nobody
 * has asked those who stay on the decks below.
 */
export function satisfaction(ship: Ship) {
  const end = ship.decks[0]!.h
  const guests = ship.npcs.filter(npc => !npc.staff && npc.y < end).length + 1
  return Math.round((100 * zombiesOf(ship).length) / guests)
}

/** The ship as it is when nobody is up and about. */
export const atHome = (ship: Ship): Ship => ({
  ...ship,
  npcs: ship.npcs.map(npc =>
    npc.home ? { ...npc, ...npc.home, home: undefined } : npc,
  ),
})
