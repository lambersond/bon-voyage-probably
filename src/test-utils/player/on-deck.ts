import { awake } from './awake'
import { deckAt } from '@/core'
import { sysOf } from '@/core/context'
import type { Player } from './player'

/** Somebody who has just come down to a deck, on a day without any trouble. */
export function onDeck(number: number, seed = 'deck'): Player {
  const p = awake(seed)
  const { player, ship } = p.state
  const { to } = ship.stairs.find(
    stairs =>
      deckAt(ship, stairs.to).number === number &&
      deckAt(ship, stairs).number < number,
  )!
  p.state = {
    ...p.state,
    player: { ...player, ...to },
    sys: { ...sysOf(p.state), sched: [], darkUntil: 10_000 },
  }
  return p
}
