/** @jest-environment node */
import { generateShip } from './generate-ship'
import type { Deck, Ship } from '../types'

/** Tiles of sea around one end of a deck. The bow has more of them. */
function seaAt({ tiles, width }: Ship, { y, h }: Deck, isRight: boolean) {
  const rows = tiles.slice(y * width, (y + h) * width)
  return rows.filter(
    (tile, i) => tile === 'sea' && i % width >= width / 2 === isRight,
  ).length
}

describe('the decks of a ship', () => {
  it('all point the same way', () => {
    const ways = Array.from({ length: 60 }, (_, n) => {
      const ship = generateShip(`bow-${n}`)
      return ship.decks.map(
        deck => seaAt(ship, deck, true) > seaAt(ship, deck, false),
      )
    })
    expect(ways.filter(decks => new Set(decks).size > 1)).toEqual([])
    expect(new Set(ways.flat()).size).toBe(2)
  })
})
