/** @jest-environment node */
import { awake, visit } from '@/test-utils/player'

/** The hint of an answer that somebody gives to the player, and its state. */
function tipFor(p: ReturnType<typeof awake>, id: string) {
  while (!p.state.dialogue) p.approach(p.npc(id))
  // Whoever comes from behind has to say hello first.
  const hello = p.state.dialogue.choices.findIndex(q => q.label === 'Say hello')
  if (hello !== -1) p.act({ t: 'choose', i: hello })
  while (p.state.dialogue!.choices.length === 0) p.act({ t: 'advance' })
  return p.state.dialogue!.choices.find(q => q.label === 'Leave a tip')!
}

describe('a tip', () => {
  it('is worth less every time, until thanks have worn off', () => {
    const p = awake('deck')
    const { stats } = p.state
    p.state = { ...p.state, stats: { ...stats, suspicion: 60, money: 200 } }
    const seen: number[] = []
    for (let n = 0; n < 3; n++) {
      const before = p.state.stats.suspicion
      visit(p, p.npc('bartender'), 'Leave a tip')
      seen.push(before - p.state.stats.suspicion)
    }
    expect(seen).toEqual([12, 6, 3])
    expect(p.state.stats.money).toBe(170)
    expect(tipFor(p, 'bartender')).toMatchObject({
      disabled: true,
      hint: 'They have thanked you enough for one day',
    })
  })
})
