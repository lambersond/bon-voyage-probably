/** @jest-environment node */
import { createGame } from './create-game'
import { describeTarget, targetOf } from './target'
import { Player } from '@/test-utils/player'

function awake(seed: string) {
  const p = new Player(createGame(seed))
  while (p.state.phase === 'dialogue') p.act({ t: 'advance' })
  return p
}

describe('targetOf', () => {
  it('names the thing that interact then uses', () => {
    const p = awake('aim')
    while (p.state.phase === 'explore' && !targetOf(p.state)?.prop) {
      p.approach(p.props('bed', 'playerCabin'))
    }
    expect(p.state.dialogue).toBeTruthy()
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
