/** @jest-environment node */
import { sysOf } from '../context'
import { onDeck, visit, type Player } from '@/test-utils/player'
import type { GameState } from '../types'

/** Somebody on a deck where nobody has anything for them to do. */
function onQuietDeck(number: number) {
  const p = onDeck(number)
  p.state = { ...p.state, sys: { ...sysOf(p.state), errands: [] } }
  return p
}

const talkTo = (p: Player, id: string, ...answers: string[]) =>
  visit(p, p.npc(id), ...answers)

const withStats = (p: Player, stats: Partial<GameState['stats']>) => {
  p.state = { ...p.state, stats: { ...p.state.stats, ...stats } }
}

describe('the review of the laundry', () => {
  it('takes some suspicion away, once', () => {
    const p = onQuietDeck(14)
    withStats(p, { suspicion: 40 })
    const { clock } = p.state
    const { said } = talkTo(p, 'launderer', 'Write a review', 'Three stars')
    expect(said).toContain('no ocean view.')
    expect(said).toContain("You're the first guest to leave a review.")
    expect(p.state.clock).toBeGreaterThanOrEqual(clock + 10)
    expect(p.state.stats.suspicion).toBeLessThanOrEqual(40)
    expect(talkTo(p, 'launderer').offered).not.toContain('Write a review')
  })

  it('costs nothing if the book is closed again', () => {
    const p = onQuietDeck(14)
    talkTo(p, 'launderer', 'Write a review', 'Close the book')
    expect(talkTo(p, 'launderer').offered).toContain('Write a review')
  })

  it('is an answer for two of the crew, and the first one', () => {
    const p = onQuietDeck(14)
    talkTo(p, 'launderer', 'Write a review', 'Five stars')
    withStats(p, { suspicion: 100 })
    const open = () => {
      while (!p.state.dialogue) p.act({ t: 'wait' })
      while (p.state.dialogue?.page === 0) p.act({ t: 'advance' })
      return p.state.dialogue!.choices.map(q => q.label)
    }
    expect(open()[0]).toBe("Say you've already seen it")
    while (p.state.dialogue) p.answer(() => 0)
    expect(p.state.stats.suspicion).toBeLessThanOrEqual(45)
    withStats(p, { suspicion: 100 })
    expect(open()).not.toContain("Say you've already seen it")
  })
})

describe('the crew cook', () => {
  it('has one free plate a day, and it does no harm', () => {
    const p = onQuietDeck(11)
    talkTo(p, 'messcook')
    withStats(p, { health: 50, hydration: 50 })
    const { germs } = sysOf(p.state)
    const label = 'Eat in the corner, standing up'
    talkTo(p, 'messcook', label)
    expect(p.state.stats.health).toBeGreaterThanOrEqual(64)
    expect(p.state.stats.hydration).toBeGreaterThan(50)
    expect(p.state.stats.money).toBe(200)
    expect(sysOf(p.state).germs).toBe(germs)
    expect(talkTo(p, 'messcook').offered).not.toContain(label)
  })
})
