/** @jest-environment node */
import { createGame } from '@/core'
import { Player } from '@/test-utils/player'

describe('talk', () => {
  it('says different things on each visit', () => {
    const p = new Player(createGame('chatty'))
    const said = new Set<string>()
    for (let n = 0; n < 60 && !p.over && said.size < 4; n++) {
      while (p.state.dialogue) {
        const { speaker, incident, pages } = p.state.dialogue
        if (speaker === p.npc('mate')[0]!.name && !incident) said.add(pages[0]!)
        p.answer((_, open) => open.at(-1)!)
      }
      p.approach(p.npc('mate'))
    }
    expect(said.size).toBeGreaterThanOrEqual(4)
  })
})
