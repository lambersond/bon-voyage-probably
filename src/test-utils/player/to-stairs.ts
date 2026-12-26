import { deckAt } from '@/core'
import type { Player } from './player'

/** Walks up to the stairs from here to another deck, and faces them. */
export function toStairs(p: Player, number: number) {
  const { ship, player } = p.state
  const here = deckAt(ship, player)
  const { x, y } = ship.stairs.find(
    stairs =>
      deckAt(ship, stairs) === here &&
      deckAt(ship, stairs.to).number === number,
  )!
  for (let n = 0; n < 200 && p.state.phase === 'explore'; n++) {
    const way = p.toward((toX, toY) => toX === x && toY === y + 1)
    if (!way?.dir) {
      p.act({ t: 'face', dir: 'up' })
      return
    }
    p.go(way.dir)
  }
  throw new Error('Something came up on the way to the stairs')
}
