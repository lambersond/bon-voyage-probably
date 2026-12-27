import { isOnMainDeck, roomKindAt } from '../grid'
import { howFar } from '../incidents'
import { minutesHome } from '../minute'
import { BEDTIME, DAY_START } from '../time'
import type { GameState, GoalView } from '../types'

/** What the way to the player's own cabin is called among the goals. */
export const HOME = 'home'

export const isHome = ({ player, ship }: GameState) =>
  roomKindAt(ship, player.x, player.y) === 'playerCabin'

/**
 * The way home, for the list: when it may be long, when it is late, and for as
 * long as the player is led there.
 */
export function wayHome(s: GameState, picked?: string): GoalView | undefined {
  const isNear = isOnMainDeck(s.ship, s.player) && s.clock < BEDTIME
  if (isHome(s) || (isNear && picked !== HOME)) return undefined
  return {
    id: HOME,
    label: 'Your cabin',
    hint: `The way home. It is ${howFar(minutesHome(s))}`,
    status: 'open',
    opensAt: DAY_START,
    points: 0,
  }
}
