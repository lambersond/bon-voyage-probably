import { wading } from './wading'
import type { GameState, TileKind } from '@/core'

/** One row of tiles, with a pool of three tiles in the middle. */
const tiles: TileKind[] = ['deck', 'deck', 'pool', 'pool', 'pool', 'deck']

const at = (x: number, facing: 'left' | 'right' = 'right') =>
  ({
    ship: { width: tiles.length, height: 1, tiles },
    player: { x, y: 0, facing },
  }) as GameState

describe('game/deck/wading', () => {
  it('should stay dry on the deck, also when facing the pool', () => {
    expect(wading(at(0), 'right', 0.9)).toEqual({ depth: 0, aside: 0 })
    expect(wading(at(1), 'right', 0)).toEqual({ depth: 0, aside: 0 })
  })

  it('should go in from the rim on, and come out as far as the rim', () => {
    const goIn = [0.25, 0.5, 0.75, 1].map(n => wading(at(1), 'right', n).depth)
    expect(goIn).toEqual([0, 0, 0.5, 1])
    const getOut = [0, 0.25, 0.5, 0.75].map(
      n => wading(at(4), 'right', n).depth,
    )
    expect(getOut).toEqual([1, 0.5, 0, 0])
  })

  it('should stay dry for longer at the lower side', () => {
    const ship = { width: 1, height: 2, tiles: ['pool', 'deck'] }
    const from = (y: number) => ({ ship, player: { x: 0, y } }) as GameState
    const goIn = [0.5, 0.75, 0.875].map(n => wading(from(1), 'up', n).depth)
    expect(goIn).toEqual([0, 0, 0.5])
    const getOut = [0.125, 0.25].map(n => wading(from(0), 'down', n).depth)
    expect(getOut).toEqual([0.5, 0])
  })

  it('should keep a swimmer clear of the rim at the sides', () => {
    const asides = [2, 3, 4].map(x => wading(at(x), 'right', 0).aside)
    expect(asides).toEqual([4, 0, -4])
    expect(wading(at(2), 'right', 0.5)).toEqual({ depth: 1, aside: 2 })
  })
})
