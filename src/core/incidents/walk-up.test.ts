/** @jest-environment node */
import { sysOf, type Sys } from '../context'
import { deckAt } from '../grid'
import { MIDNIGHT } from '../time'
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

const LOST = 'Say that you are lost'

/** What there is to say to whoever comes up next. */
function choicesFor(p: Player) {
  while (p.state.phase === 'explore') p.act({ t: 'wait' })
  return p.state.dialogue!.choices
}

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
    expect(p.state.bag).toEqual(['sticker'])
  })

  it('outlives a form that takes until midnight', () => {
    const p = deepDown(58)
    p.state = { ...p.state, clock: MIDNIGHT - 25 }
    answer(p, 'Apologize and fill in a form')
    expect(p.state.result?.outcome).toBe('survived')
  })

  it('may stay after a question, for now', () => {
    const p = deepDown(58)
    answer(p, 'Ask what is in the laundry')
    expect(deckOf(p)).toBe(14)
  })

  it('is let go on deck 10 by those who take money', () => {
    const p = deepDown(99)
    const said = answer(p, 'Find $75 in your pocket')
    expect(said).toContain('They walk you up to deck 10')
    expect(deckOf(p)).toBe(10)
    expect(p.state.stats.suspicion).toBeLessThan(60)
  })

  it('is taken up once for saying that they are lost, not for shouting', () => {
    const p = deepDown(99)
    const { clock } = p.state
    const said = answer(p, LOST)
    expect(said).toContain('They walk you up to deck 10')
    expect(deckOf(p)).toBe(10)
    expect(p.state.stats.suspicion).toBeLessThan(65)
    expect(p.state.clock).toBeGreaterThanOrEqual(clock + 30)
    const next = deepDown(99, { flags: { strayed: 1 } })
    const choices = choicesFor(next)
    expect(choices.find(({ label }) => label === LOST)?.disabled).toBe(true)
    expect(choices.map(({ label }) => label)).not.toContain(
      'Shout for witnesses',
    )
  })

  it('may have a cookie, where somebody has asked nicely', () => {
    const flags = { 'done:invite': 1, cookies: 1 }
    const p = deepDown(99, { flags })
    const said = answer(p, 'Go along, for the cookies')
    expect(said).toContain('There are cookies. We did not know that.')
    expect(p.here()).toBe('laundry')
    expect(p.over).toBe(false)
    expect(p.state.stats.suspicion).toBeLessThan(45)
    const labels = choicesFor(deepDown(99, { flags: { ...flags, tasted: 1 } }))
    expect(labels.map(({ label }) => label)).not.toContain(
      'Go along, for the cookies',
    )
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
