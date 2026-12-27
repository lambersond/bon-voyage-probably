/** @jest-environment node */
import { deckAt } from '../grid'
import { generateShip } from '../ship'
import { POCKET_TEXT, POCKETS } from './pocket-text'
import { fits } from '@/test-utils/text-problems'

const people = Array.from({ length: 200 }, (_, n) =>
  generateShip(`pocket-${n}`),
).flatMap(ship =>
  ship.npcs.map(npc => ({ ...npc, deck: deckAt(ship, npc).number })),
)

describe('POCKETS', () => {
  it('fit on a page, and say how much money there is', () => {
    const rows = Object.values(POCKETS)
    const texts = rows.map(({ text }) => text)
    const pages = [...texts, ...Object.values(POCKET_TEXT)]
    expect(pages.filter(page => !fits(page))).toEqual([])
    expect(new Set(texts).size).toBe(texts.length)
    const silent = rows.filter(
      ({ money, text }) => money && !text.startsWith(`$${money}, `),
    )
    expect(silent).toEqual([])
  })

  it('belong to everybody aboard', () => {
    const ids = [...new Set(people.map(({ id }) => id))]
    expect(ids.filter(id => !POCKETS[id])).toEqual([])
  })

  it('never hold the money of the crew, or of anybody below deck 10', () => {
    const poor = people.filter(({ deck, staff }) => staff || deck > 10)
    const robbed = poor.filter(({ id }) => POCKETS[id]!.money)
    expect(robbed.map(({ id }) => id)).toEqual([])
  })
})
