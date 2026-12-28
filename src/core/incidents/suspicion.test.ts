/** @jest-environment node */
import { sysOf, type Ctx } from '../context'
import { suspicionScenes } from './suspicion'
import { awake, onDeck } from '@/test-utils/player'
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

  it('have no sack to put away once they have left it at home', () => {
    const p = awake('deck')
    const flags = { ally: 1, noSack: 1 }
    const stats = { ...p.state.stats, suspicion: 100 }
    p.state = { ...p.state, stats, sys: { ...sysOf(p.state), flags } }
    while (!p.state.dialogue) p.act({ t: 'wait' })
    expect(p.state.dialogue.pages[1]).toContain('Look, no sack.')
    p.act({ t: 'advance' })
    p.answer(labels => labels.findIndex(label => label.startsWith('Use ')))
    expect(p.state.dialogue.pages[0]).toContain("This one's with ME.")
    expect(p.state.dialogue.pages[0]).not.toContain('sack')
  })
})

describe('guest relations', () => {
  it('come with the file as soon as there is time for a form', () => {
    const p = onDeck(14)
    p.state = { ...p.state, stats: { ...p.state.stats, suspicion: 58 } }
    sysOf(p.state).urgent = { kind: 'wave', until: 2000 }
    for (let n = 0; n < 5; n++) p.act({ t: 'wait' })
    expect(p.state.stats.suspicion).toBeGreaterThanOrEqual(60)
    expect(p.state.dialogue).toBeUndefined()
    sysOf(p.state).urgent = undefined
    p.act({ t: 'wait' })
    expect(p.state.dialogue!.speaker).toBe('Guest Relations')
    expect(p.state.dialogue!.choices.some(q => q.disabled)).toBe(false)
  })

  it('stay away if there is not much in it any more', () => {
    const p = onDeck(14)
    p.state = { ...p.state, stats: { ...p.state.stats, suspicion: 50 } }
    sysOf(p.state).flags.file = 1
    p.act({ t: 'wait' })
    expect(p.state.dialogue).toBeUndefined()
  })
})
