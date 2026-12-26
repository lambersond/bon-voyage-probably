/** @jest-environment node */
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
      return Number(/(\d+) minutes/.exec(wayHome(state)!.hint)![1])
    })
    expect(near).toBeGreaterThan(0)
    expect(far).toBeGreaterThan(near!)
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
