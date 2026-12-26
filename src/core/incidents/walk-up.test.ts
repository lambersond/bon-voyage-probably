/** @jest-environment node */
import { sysOf, type Sys } from '../context'
import { deckAt } from '../grid'
import { onDeck, type Player } from '@/test-utils/player'

/** Somebody at the bottom of the ship who has been noticed this much. */
function deepDown(suspicion: number, changes: Partial<Sys> = {}): Player {
  const p = onDeck(14)
  p.state = {
    ...p.state,
    stats: { ...p.state.stats, suspicion },
    sys: { ...sysOf(p.state), ...changes },
  }
  return p
}

const deckOf = ({ state }: Player) => deckAt(state.ship, state.player).number

/** Gives this answer to whoever comes up next, and hears them out. */
function answer(p: Player, label: string) {
  while (p.state.phase === 'explore') p.act({ t: 'wait' })
  const said: string[] = []
  while (p.state.dialogue) {
    said.push(p.state.dialogue.pages[p.state.dialogue.page]!)
    p.answer(labels => labels.indexOf(label))
  }
  return said.join(' ')
}

describe('whoever is caught in the restricted area', () => {
  it('is walked up to deck 10 for the form', () => {
    const p = deepDown(58)
    expect(deckOf(p)).toBe(14)
    const said = answer(p, 'Apologize and fill in a form')
    expect(said).toContain('They walk you up to deck 10.')
    expect(deckOf(p)).toBe(10)
    expect(p.state.stats.suspicion).toBeLessThan(50)
  })

  it('may stay after a question, for now', () => {
    const p = deepDown(58)
    answer(p, 'Ask what is in the laundry')
    expect(deckOf(p)).toBe(14)
  })

  it('is let go on deck 10 by those who take money', () => {
    const p = deepDown(99)
    while (p.state.phase === 'explore') p.act({ t: 'wait' })
    const { choices } = p.state.dialogue!
    const shout = choices.find(q => q.label === 'Shout for witnesses')
    expect(shout?.disabled).toBe(true)
    const said = answer(p, 'Find $75 in your pocket')
    expect(said).toContain('They walk you up to deck 10')
    expect(deckOf(p)).toBe(10)
    expect(p.state.stats.suspicion).toBeLessThan(60)
  })

  it('is not looked for by anybody else', () => {
    const followUps = [{ id: 'billBack', at: 0 }]
    const p = deepDown(10, { followUps })
    p.act({ t: 'wait' })
    expect(p.state.phase).toBe('explore')
    p.act({ t: 'move', dir: 'up' })
    while (deckOf(p) > 10) {
      const { ship } = p.state
      const { number } = deckAt(ship, p.state.player)
      const up = ship.stairs.find(
        s =>
          deckAt(ship, s).number === number &&
          deckAt(ship, s.to).number < number,
      )!
      const way = p.toward((x, y) => x === up.x && y === up.y + 1)
      p.act({ t: 'move', dir: way?.dir ?? 'up' })
    }
    expect(p.state.dialogue?.pages[0]).toContain('About your bill')
  })
})
