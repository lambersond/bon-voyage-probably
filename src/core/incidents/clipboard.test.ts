/** @jest-environment node */
import { sysOf } from '../context'
import { deckAt } from '../grid'
import { onDeck, type Player } from '@/test-utils/player'
import type { ItemId } from '../types'

/** Somebody who will be counted with the next point. */
function almost(number = 12, seed = 'deck') {
  const p = onDeck(number, seed)
  sysOf(p.state).flags.gathered = 23
  return p
}

/** Somebody who has been down there for a while. */
function counted(bag: ItemId[] = [], number = 12, seed = 'deck') {
  const p = almost(number, seed)
  p.state = { ...p.state, bag }
  while (!p.state.dialogue) p.act({ t: 'wait' })
  p.act({ t: 'advance' })
  return p
}

function say(p: Player, label: string) {
  p.answer(labels => labels.indexOf(label))
  return p.state.dialogue!.pages[0]!
}

/** What comes of picking up a mop, with the suspicion that it costs. */
function mop(seed: string, bag: ItemId[] = []) {
  const p = counted(bag, 12, seed)
  const { suspicion } = p.state.stats
  const said = say(p, 'Pick up a mop')
  return `${said} +${p.state.stats.suspicion - suspicion}`
}

describe('somebody who counts the crew', () => {
  it('does not notice a pipe', () => {
    const p = counted()
    const { clock, stats } = p.state
    expect(say(p, 'Stand with the pipes')).toContain('New pipe')
    expect(p.state.clock).toBe(clock + 10)
    expect(p.state.stats.suspicion).toBeLessThanOrEqual(stats.suspicion)
    p.act({ t: 'advance' })
    p.act({ t: 'wait' })
    expect(p.state.stats.suspicion).toBeGreaterThan(stats.suspicion)
  })

  it('believes half of those with a mop, and all of those in overalls', () => {
    const seeds = Array.from({ length: 30 }, (_, n) => `mop-${n}`)
    const believed = 'Nobody has ever asked a person with a mop anything. +0'
    expect(new Set(seeds.map(seed => mop(seed)))).toEqual(
      new Set([believed, '"That is a broom," says the clipboard. +12']),
    )
    expect(new Set(seeds.map(seed => mop(seed, ['overalls'])))).toEqual(
      new Set([believed]),
    )
  })

  it.each([11, 12, 14])(
    'shows whoever is lost the stairs up from deck %i',
    number => {
      const p = counted([], number)
      const { suspicion } = p.state.stats
      expect(say(p, 'Say that you are lost')).toContain('They are lost, too.')
      expect(p.state.stats.suspicion).toBeLessThanOrEqual(suspicion + 5)
      p.act({ t: 'advance' })
      expect(deckAt(p.state.ship, p.state.player).number).toBe(number)
      p.act({ t: 'move', dir: 'up' })
      const up = { 11: 10, 12: 11, 14: 12 }[number]
      expect(deckAt(p.state.ship, p.state.player).number).toBe(up)
    },
  )

  it('waits until a countdown is over', () => {
    const p = almost()
    sysOf(p.state).urgent = { kind: 'wave', until: 2000 }
    for (let n = 0; n < 5; n++) p.act({ t: 'wait' })
    expect(p.state.dialogue).toBeUndefined()
    sysOf(p.state).urgent = undefined
    p.act({ t: 'wait' })
    expect(p.state.dialogue!.pages[0]).toContain('a clipboard')
  })

  it('does not come along to the decks of the guests', () => {
    const p = almost()
    p.state = { ...p.state, stats: { ...p.state.stats, suspicion: 59 } }
    while (!p.state.dialogue) p.act({ t: 'wait' })
    const read: string[] = []
    while (p.state.dialogue) {
      read.push(p.state.dialogue.pages[p.state.dialogue.page]!)
      p.answer((_, open) => open[0]!)
    }
    expect(read.join(' ')).toContain('up to deck 10')
    expect(read.join(' ')).not.toContain('a clipboard')
  })
})
