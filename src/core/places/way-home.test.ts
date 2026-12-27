/** @jest-environment node */
import { deckAt, distances, groundOf, tileOf } from '../grid'
import { goalPlace } from './goal-place'
import { HOME, wayHome } from './way-home'
import { awake, onDeck } from '@/test-utils/player'
import type { GameState } from '../types'

const at = (state: GameState, clock: number) => ({ ...state, clock })

describe('the way home', () => {
  it('is on the list below the main deck, and says how long it is', () => {
    const [near, far] = [10, 14].map(number => {
      const { state } = onDeck(number)
      expect(goalPlace(state, HOME)).toEqual(state.ship.spawn)
      return Number(/(\d+) minutes? away/.exec(wayHome(state)!.hint)![1])
    })
    expect(near).toBeGreaterThan(0)
    expect(far).toBeGreaterThan(near!)
  })

  it('is as long as the walk that never leads further down', () => {
    const ways = ['way-3', 'way-4'].map(seed => {
      const { ship, pace } = onDeck(12, seed).state
      const { x, y } = ship.stairs.find(
        q => deckAt(ship, q.to).number === 12,
      )!.to
      // Nothing leads from the main deck to the lift, so this is the long way.
      const steps = distances(groundOf(ship), tileOf(ship, ship.spawn))
      const minutes = Math.ceil(steps[y * ship.width + x]! / pace)
      return [wayHome(onDeck(12, seed).state)!.hint, minutes]
    })
    for (const [hint, minutes] of ways) {
      expect(hint).toBe(`The way home. It is ${minutes} minutes away`)
    }
  })

  it('knows one minute from many', () => {
    const { state } = awake('deck')
    const { ship } = state
    const hints = [...distances(groundOf(ship), tileOf(ship, ship.spawn))]
      .flatMap((steps, at) => (steps > 0 && steps < 30 ? at : []))
      .flatMap(at => {
        const spot = { x: at % ship.width, y: Math.floor(at / ship.width) }
        const player = { ...state.player, ...spot }
        return wayHome({ ...state, player }, HOME)?.hint ?? []
      })
    expect(hints).toContain('The way home. It is 1 minute away')
    expect(hints).toContain('The way home. It is 9 minutes away')
    expect(hints.filter(hint => hint.includes(' 1 minutes'))).toEqual([])
  })

  it('is on it in the evening, and for as long as it is picked', () => {
    const { state } = awake('deck')
    const { ship } = state
    const { x, y } = ship.stairs[0]!
    const out = { ...state, player: { ...state.player, x, y: y + 1 } }
    expect(wayHome(out)).toBeUndefined()
    expect(wayHome(out, HOME)).toBeDefined()
    expect(wayHome(at(out, 1260))).toBeDefined()
  })

  it('is nothing for somebody who is there', () => {
    const { state } = awake('deck')
    expect(wayHome(at(state, 1260), HOME)).toBeUndefined()
    expect(goalPlace(state, HOME)).toBeUndefined()
  })
})
