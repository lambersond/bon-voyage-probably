/** @jest-environment node */
import { generateShip } from '../ship'
import { LINES } from './lines'
import { PASTIME_TEXT } from './pastime-text'
import { PROP_TEXT } from './prop-text'
import { FURY, RAVES, SYMPTOMS } from './zombie-text'
import { fits, isPlain } from '@/test-utils/text-problems'

describe('LINES', () => {
  const pages = Object.values(LINES).flatMap(list => list.flatMap(q => q.text))

  it('has plenty of distinct, plain, short pages', () => {
    const things = [
      ...Object.values(PROP_TEXT),
      ...Object.values(PASTIME_TEXT),
      RAVES,
      ...Object.values(SYMPTOMS),
      ...Object.values(FURY),
    ].flatMap(q => q ?? [])
    expect([...pages, ...things].filter(text => !fits(text))).toEqual([])
    expect(new Set(pages).size).toBe(pages.length)
    expect(new Set(things).size).toBe(things.length)
    expect(pages.length).toBeGreaterThan(200)
  })

  it.each(Object.entries(LINES))(
    'gives %s small talk and topical lines',
    (_, list) => {
      const topical = list.filter(q => q.when).length
      expect(topical).toBeGreaterThanOrEqual(4)
      expect(list.length - topical).toBeGreaterThanOrEqual(4)
    },
  )

  it('covers everyone on every ship', () => {
    const people = Array.from({ length: 200 }, (_, i) =>
      generateShip(`cast-${i}`),
    ).flatMap(ship => ship.npcs)
    expect(people.filter(n => !LINES[n.id])).toEqual([])
    const guests = people.filter(n => !n.staff && n.id !== 'mate')
    expect(guests.filter(n => !FURY[n.id])).toEqual([])
    expect(people.filter(n => !isPlain(n.name))).toEqual([])
  })
})
