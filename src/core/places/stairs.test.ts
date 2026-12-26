/** @jest-environment node */
import { deckAt, tileAt } from '../grid'
import { watchAt } from '../minute'
import { atStairs, onDeck, type Player } from '@/test-utils/player'
import type { GameState, Spot } from '../types'

const deckOf = ({ state }: Player) => deckAt(state.ship, state.player).number

const remarks = (p: Player) =>
  p.events.flatMap(e => (e.t === 'toast' ? [e.text] : []))

/** Walks up to some stairs, and takes them. */
function climb(p: Player, { x, y }: Spot) {
  const isBelow = (atX: number, atY: number) => atX === x && atY === y + 1
  while (!isBelow(p.state.player.x, p.state.player.y)) {
    p.go(p.toward(isBelow)!.dir!)
  }
  p.act({ t: 'move', dir: 'up' })
}

const stairsTo = ({ ship, player }: GameState, number: number) =>
  ship.stairs.find(
    s =>
      deckAt(ship, s.to).number === number &&
      deckAt(ship, s) === deckAt(ship, player),
  )!

/** Reads to the end, and gives this answer. */
function reply(p: Player, label: string) {
  const said: string[] = []
  while (p.state.dialogue) {
    said.push(p.state.dialogue.pages[p.state.dialogue.page]!)
    p.answer(labels => labels.indexOf(label))
  }
  return said.join(' ')
}

describe('the rope at the stairs to the restricted area', () => {
  it('asks once, and lets everybody through', () => {
    const p = onDeck(10)
    const down = stairsTo(p.state, 11)
    climb(p, down)
    reply(p, 'Stay up here')
    expect(deckOf(p)).toBe(10)
    p.act({ t: 'move', dir: 'up' })
    reply(p, 'Step over the rope')
    expect(deckOf(p)).toBe(11)
    p.act({ t: 'move', dir: 'up' })
    expect(deckOf(p)).toBe(10)
    p.act({ t: 'move', dir: 'up' })
    expect(p.state.dialogue).toBeUndefined()
    expect(deckOf(p)).toBe(11)
  })

  it('tells the truth about what is below', () => {
    const p = onDeck(10)
    const { ship } = p.state
    const [on11, on12, on14] = [11, 12, 14].map(number => {
      const { to } = ship.stairs.find(
        s => deckAt(ship, s.to).number === number,
      )!
      return watchAt(p.state, to).every
    })
    climb(p, stairsTo(p.state, 11))
    const said = reply(p, 'Stay up here')
    expect(said).toContain(`every ${on11} minutes on deck 11`)
    expect(said).toContain(`every ${on12} on deck 12`)
    expect(on14).toBe(1)
    expect(said).toContain('every minute on deck 14')
  })
})

describe('the stairs', () => {
  it('smell of food, for whoever comes near them for the first time', () => {
    const p = atStairs('walk')
    const smells = remarks(p).filter(text => /real food/.test(text))
    expect(smells).toHaveLength(1)
  })

  it('come with a remark about each deck, the first time', () => {
    const p = atStairs('walk')
    for (let n = 0; n < 4; n++) p.act({ t: 'move', dir: 'up' })
    const first = remarks(p).filter(text => /without a window/.test(text))
    expect(first).toHaveLength(1)
  })
})

describe('the linen lift', () => {
  it('goes from the laundry to the stairs on the main deck, one way', () => {
    const p = onDeck(14)
    const lift = stairsTo(p.state, 9)
    expect(tileAt(p.state.ship, lift.x, lift.y)).toBe('lift')
    climb(p, lift)
    expect(deckOf(p)).toBe(9)
    expect(remarks(p)).toContainEqual(expect.stringContaining('forty towels'))
    p.act({ t: 'move', dir: 'up' })
    expect(deckOf(p)).toBe(10)
  })
})
