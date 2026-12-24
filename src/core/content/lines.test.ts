/** @jest-environment node */
import { generateShip } from '../ship'
import { LINES } from './lines'
import { PROP_TEXT } from './prop-text'
import { fits, isPlain } from '@/test-utils/text-problems'

describe('LINES', () => {
  const pages = Object.values(LINES).flatMap(list => list.flatMap(q => q.text))

  it('has plenty of distinct, plain, short pages', () => {
    const props = Object.values(PROP_TEXT).flatMap(q => q ?? [])
    expect([...pages, ...props].filter(text => !fits(text))).toEqual([])
    expect(new Set(pages).size).toBe(pages.length)
    expect(new Set(props).size).toBe(props.length)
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
    expect(people.filter(n => !isPlain(n.name))).toEqual([])
  })
})
