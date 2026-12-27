import { distances, isOnMainDeck, lookup, stepsBeside, tileOf } from '../grid'
import { FIRST, HEAD_START } from './constants'
import type { GameState, Npc, Ship } from '../types'

/**
 * Whether someone can still be talked into it. The crew does not eat here, and
 * nobody carries that much shrimp down the stairs.
 */
export const canTurn = (ship: Ship, npc: Npc) =>
  !npc.staff &&
  !npc.undead &&
  npc.id !== 'mate' &&
  isOnMainDeck(ship, npc) &&
  !ship.rooms.some(r => r.id === npc.roomId && r.locked)

/** Those who turn first: the nearest to the player, but none right beside. */
export function firstToTurn({ ship, player }: GameState): Npc[] {
  const { width, npcs } = ship
  const dist = distances(lookup(ship), tileOf(ship, player))
  const steps = ({ x, y }: Npc) => stepsBeside(dist, width, y * width + x)
  return npcs
    .filter(npc => canTurn(ship, npc) && steps(npc) >= HEAD_START)
    .toSorted((a, b) => steps(a) - steps(b))
    .slice(0, FIRST)
}

/** From now on they are up and about, and glad of it. */
export const turned = (npc: Npc): Npc => ({
  ...npc,
  undead: 'roaming',
  home: { x: npc.x, y: npc.y },
})
