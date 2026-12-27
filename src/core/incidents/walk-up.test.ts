/** @jest-environment node */
import { CREW_ROOMS } from '../constants'
import { sysOf, type Sys } from '../context'
import { deckAt } from '../grid'
import { MIDNIGHT } from '../time'
import { onDeck, type Player } from '@/test-utils/player'

/** Somebody who has been noticed this much, at the bottom of the ship. */
function noticed(suspicion: number, changes: Partial<Sys> = {}, deck = 14) {
  const p = onDeck(deck)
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
    const p = noticed(58)
    expect(deckOf(p)).toBe(14)
    choicesFor(p)
    const { clock } = p.state
    const said = answer(p, 'Apologize and fill in a form')
    expect(said).toContain('They walk you up to deck 10.')
    // The form, and the way up. And a sticker opens doors.
    expect(p.state.clock).toBe(clock + 20 + 10)
    const crew = p.state.ship.rooms.filter(r => CREW_ROOMS.has(r.kind))
    expect(crew.filter(r => r.locked)).toEqual([])
    expect(deckOf(p)).toBe(10)
    expect(p.state.stats.suspicion).toBeLessThan(50)
    expect(p.state.bag).toEqual(['sticker'])
  })

  it.each([60, 75, 95])(
    'outlives a form that takes until midnight, with %i suspicion',
    suspicion => {
      const file = { scene: { id: 'file', arg: '' } }
      const p = noticed(suspicion, { queue: [file] })
      choicesFor(p)
      p.state = { ...p.state, clock: MIDNIGHT - 25 }
      answer(p, 'Apologize and fill in a form')
      expect(p.state.clock).toBe(MIDNIGHT)
      expect(p.state.result?.outcome).toBe('survived')
    },
  )

  it('may stay after a question, for now', () => {
    const p = noticed(58)
    answer(p, 'Ask what is in the laundry')
    expect(deckOf(p)).toBe(14)
  })

  it('hears of the same file once, even if it had to wait', () => {
    const p = noticed(58, { flags: { file: 1 } })
    const said = answer(p, 'Ask what is in the laundry')
    expect(said.split('We have a file on you')).toHaveLength(2)
    p.act({ t: 'wait' })
    expect(p.state.dialogue).toBeUndefined()
  })

  it('is let go on deck 10 by those who take money', () => {
    const p = noticed(99)
    const said = answer(p, 'Find $75 in your pocket')
    expect(said).toContain('They walk you up to deck 10')
    expect(deckOf(p)).toBe(10)
    expect(p.state.stats.suspicion).toBeLessThan(60)
  })

  it.each([
    [14, 'Find $75'],
    [14, 'Use '],
    [14, LOST],
    [10, 'Shout for witnesses'],
  ])(
    'is safe that night from those who have let them go: deck %i, %s',
    (deck, start) => {
      const p = noticed(100, { flags: { ally: 1 } }, deck)
      p.state = { ...p.state, clock: MIDNIGHT - 8 }
      const { label } = choicesFor(p).find(q => q.label.startsWith(start))!
      answer(p, label)
      while (!p.over) p.act({ t: 'wait' })
      expect(p.state.clock).toBe(MIDNIGHT)
      expect(p.state.result?.outcome).toBe('survived')
    },
  )

  it.each([
    [10, 'Say that you have seen it'],
    [10, 'Mention the list of names'],
    [14, 'Go along, for the cookies'],
  ])('is safe that night, on deck %i, after this: %s', (deck, label) => {
    const flags = { reviewed: 1, 'done:invite': 1 }
    const p = noticed(100, { flags })
    p.state = { ...p.state, bag: ['names'], clock: MIDNIGHT - 8 }
    answer(p, label)
    expect(deckOf(p)).toBe(deck)
    while (!p.over) p.act({ t: 'wait' })
    expect(p.state.clock).toBe(MIDNIGHT)
    expect(p.state.result?.outcome).toBe('survived')
  })

  it.each(['Find $75', 'Use ', 'Mention the list of names'])(
    'gets away with it once: %s',
    start => {
      const p = noticed(99, { flags: { ally: 1 } })
      p.state = { ...p.state, bag: ['names'] }
      const find = () => choicesFor(p).find(q => q.label.startsWith(start))
      answer(p, find()!.label)
      p.state = { ...p.state, stats: { ...p.state.stats, suspicion: 100 } }
      expect(find()).toBeUndefined()
    },
  )

  it('is taken up once for saying that they are lost, not for shouting', () => {
    const p = noticed(99)
    const { clock } = p.state
    const said = answer(p, LOST)
    expect(said).toContain('They walk you up to deck 10')
    expect(deckOf(p)).toBe(10)
    expect(p.state.stats.suspicion).toBeLessThan(65)
    expect(p.state.clock).toBeGreaterThanOrEqual(clock + 30)
    const next = noticed(99, { flags: { strayed: 1 } })
    const choices = choicesFor(next)
    expect(choices.find(({ label }) => label === LOST)?.disabled).toBe(true)
    expect(choices.map(({ label }) => label)).not.toContain(
      'Shout for witnesses',
    )
  })

  it('may have a cookie, where somebody has asked nicely', () => {
    const flags = { 'done:invite': 1, cookies: 1 }
    const p = noticed(99, { flags })
    const said = answer(p, 'Go along, for the cookies')
    expect(said).toContain('There are cookies. We did not know that.')
    expect(p.here()).toBe('laundry')
    expect(p.over).toBe(false)
    expect(p.state.stats.suspicion).toBeLessThan(45)
    const labels = choicesFor(noticed(99, { flags: { ...flags, tasted: 1 } }))
    expect(labels.map(({ label }) => label)).not.toContain(
      'Go along, for the cookies',
    )
  })

  it('is not looked for by anybody else', () => {
    const followUps = [{ id: 'billBack', at: 0 }]
    const p = noticed(10, { followUps })
    p.act({ t: 'wait' })
    expect(p.state.phase).toBe('explore')
    p.act({ t: 'move', dir: 'up' })
    while (deckOf(p) > 10 && !p.state.dialogue) {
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
    expect(deckOf(p)).toBe(10)
    expect(p.state.dialogue?.pages[0]).toContain('About your bill')
  })
})
