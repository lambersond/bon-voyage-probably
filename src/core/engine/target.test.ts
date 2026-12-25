/** @jest-environment node */
import { isWater, STEP } from '../grid'
import { createGame } from './create-game'
import { describeTarget, targetOf } from './target'
import { awake } from '@/test-utils/player'
import type { Dir } from '../types'

describe('targetOf', () => {
  it('names the thing that interact then uses', () => {
    const p = awake('aim')
    while (p.state.phase === 'explore' && !targetOf(p.state)?.prop) {
      p.approach(p.props('bed', 'playerCabin'))
    }
    expect(p.state.dialogue).toBeTruthy()
  })
})

describe('targetOf, for someone in the water', () => {
  it('is neither the water nor a deck chair', () => {
    const { state } = awake('aim')
    const { ship } = state
    const seenFrom = (isIn: boolean) => {
      const found = ship.tiles.flatMap((_, i) => {
        const x = i % ship.width
        const y = Math.floor(i / ship.width)
        if (isWater(ship, x, y) !== isIn) return []
        return (Object.keys(STEP) as Dir[]).map(facing => {
          const player = { x, y, facing }
          const target = targetOf({ ...state, player })
          return target?.tile ?? target?.prop?.kind
        })
      })
      return new Set(found)
    }
    for (const thing of ['pool', 'deckChair']) {
      expect(seenFrom(false)).toContain(thing)
      expect(seenFrom(true)).not.toContain(thing)
    }
  })
})

describe('describeTarget', () => {
  it('says what a key press would do', () => {
    const p = awake('aim')
    const prompts = new Set<string | undefined>()
    const [mate] = p.npc('mate')
    p.onStep = (_, action, after) => {
      if (action.t === 'face') prompts.add(describeTarget(after))
    }
    while (p.state.phase === 'explore') p.approach([mate!])
    expect(mate!.name).toMatch(/^Your /)
    expect([...prompts]).toEqual([`Talk to y${mate!.name.slice(1)}`])
  })

  it('says nothing during a dialogue', () => {
    expect(describeTarget(createGame('aim'))).toBeUndefined()
  })
})
