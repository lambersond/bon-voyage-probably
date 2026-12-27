/** @jest-environment node */
import { deckAt, distances, lookup, stepsBeside, tileOf } from '../grid'
import { nearestOf } from './way-finding'
import { onDeck } from '@/test-utils/player'

describe('the way to what somebody needs in a hurry', () => {
  it('leads from the guest decks to nowhere in the restricted area', () => {
    const { state } = onDeck(10, 'deeper-0')
    const { ship } = state
    const s = { ...state, player: { ...state.player, x: 27, y: 39 } }
    const toilets = ship.props
      .filter(({ kind }) => kind === 'toilet')
      .map(toilet => tileOf(ship, toilet))
    const deckOf = (at: number) =>
      deckAt(ship, { y: Math.floor(at / ship.width) }).number

    const dist = distances(lookup(ship), tileOf(ship, s.player))
    const steps = new Map(
      toilets.map(at => [at, stepsBeside(dist, ship.width, at)]),
    )
    const [closest] = toilets.toSorted((a, b) => steps.get(a)! - steps.get(b)!)
    expect(deckOf(closest!)).toBe(11)
    expect(deckOf(nearestOf(s, toilets).at)).toBe(10)
  })
})
