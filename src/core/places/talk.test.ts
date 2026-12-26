/** @jest-environment node */
import { LINES, type Line } from '../content'
import { moodOf, sysOf, type Ctx } from '../context'
import { GIFTS, LOST } from '../favors'
import { createGame } from '@/core'
import { awake, Player } from '@/test-utils/player'
import type { ConditionId } from '../types'

/** What the bartender may bring up with somebody in this state. */
function topicsAtTheBar(conditions: ConditionId[]) {
  const { state } = awake('chatty')
  const mood = moodOf({ s: { ...state, conditions }, y: sysOf(state) } as Ctx)
  return LINES.bartender!.filter(line => line.when?.(mood)).map(q => q.text)
}

/** Everybody who has a favor to ask, and has nothing to say about it later. */
function silentOnes() {
  const { state } = awake('chatty')
  const y = sysOf(state)
  return Object.entries({ ...GIFTS, ...LOST }).flatMap(([id, { owner }]) => {
    const before = moodOf({ s: state, y } as Ctx)
    const flags = { ...y.flags, [`done:${id}`]: 1 }
    const after = moodOf({ s: state, y: { ...y, flags } } as Ctx)
    const isNews = ({ when }: Line) => when?.(after) && !when(before)
    return LINES[owner]!.some(line => isNews(line)) ? [] : id
  })
}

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

  it('comes back to a favor that is done, whoever asked for it', () => {
    expect(silentOnes()).toEqual([])
  })

  it('is about looking happy, once somebody is bitten', () => {
    const line = expect.stringContaining('You look happy.')
    expect(topicsAtTheBar(['bitten'])).toContainEqual(line)
    expect(topicsAtTheBar([])).not.toContainEqual(line)
  })
})
