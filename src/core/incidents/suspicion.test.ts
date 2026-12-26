/** @jest-environment node */
import { sysOf, type Ctx } from '../context'
import { suspicionScenes } from './suspicion'
import { awake } from '@/test-utils/player'
import type { Npc } from '../types'

/** What can be said to two of the crew by a friend of the rival. */
function answers(undead?: Npc['undead']) {
  const { state } = awake('deck')
  const npcs = state.ship.npcs.map(npc =>
    npc.id === 'rival' ? { ...npc, undead } : npc,
  )
  const s = { ...state, ship: { ...state.ship, npcs } }
  const y = { ...sysOf(state), flags: { ally: 1 } }
  const { choices } = suspicionScenes.laundry!({ s, y } as unknown as Ctx, '')
  return choices.map(({ label }) => label)
}

describe('two of the crew', () => {
  it('listen to a friend with nine chairs, unless it is a zombie', () => {
    const name = expect.stringMatching(/^Use .+ name$/)
    expect(answers()).toContainEqual(name)
    expect(answers('roaming')).not.toContainEqual(name)
    expect(answers('cured')).toContainEqual(name)
  })
})
