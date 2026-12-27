/** @jest-environment node */
import { sysOf } from '../context'
import { ERRANDS } from '../favors'
import { MIDNIGHT } from '../time'
import { AWAY_EPITAPHS, OUTBREAK_EPITAPHS } from './constants'
import { awake, onDeck, outbreak, type Player } from '@/test-utils/player'
import type { ItemId, Stats } from '../types'

/** The bill for somebody who is in their cabin at midnight. */
function billFor(p: Player, stats?: Partial<Stats>) {
  p.state = {
    ...p.state,
    clock: MIDNIGHT - 1,
    stats: { ...p.state.stats, ...stats },
  }
  p.act({ t: 'wait' })
  return p.state.result!
}

/** The last lines of many days, for somebody with this in the bag. */
const linesWith = (bag: ItemId[]) =>
  Array.from({ length: 60 }, (_, i) => {
    const p = awake(`line-${i}`)
    p.state = { ...p.state, bag }
    return billFor(p).epitaph
  }).join(' ')

/** The last line for somebody who spends the night in a room of this kind. */
function lineAt(kind: string) {
  const p = awake('deck')
  const { x, y, w, h } = p.state.ship.rooms.find(r => r.kind === kind)!
  const spot = { x: x + Math.floor(w / 2), y: y + Math.floor(h / 2) }
  p.state = { ...p.state, player: { ...p.state.player, ...spot } }
  return billFor(p).epitaph
}

describe('the end of the day', () => {
  it('is no danger at home, whatever the crew has on file', () => {
    const { outcome } = billFor(awake('deck'), { suspicion: 99 })
    expect(outcome).toBe('survived')
  })

  it('is told as it was, whether or not somebody stopped the zombies', () => {
    const [stopped, stayed] = [1, 0].map(spoiled =>
      Array.from({ length: 20 }, (_, i) => {
        const p = awake(`line-${i}`)
        const sys = { ...sysOf(p.state), flags: { zombies: 1, spoiled } }
        p.state = { ...p.state, sys }
        return billFor(p).epitaph
      }).join(' '),
    )
    expect(stopped).toMatch(/paperwork/)
    expect(stopped).not.toMatch(/screaming/)
    expect(stayed).toMatch(/screaming/)
    expect(stayed).not.toMatch(/paperwork/)
  })

  it('ends with a line about something only if it came home', () => {
    expect(linesWith([])).not.toMatch(/a mug|a lobster|the keys/)
    expect(linesWith(['mug'])).toMatch(/a mug/)
    expect(linesWith(['copy'])).toMatch(/the keys/)
  })

  it('ends with a line about the place where the night was spent', () => {
    expect(AWAY_EPITAPHS.indoors).toContain(lineAt('theatre'))
    expect(AWAY_EPITAPHS.outside).toContain(lineAt('pool'))
    for (const number of [11, 12, 14]) {
      expect(AWAY_EPITAPHS.below).toContain(billFor(onDeck(number)).epitaph)
    }
  })

  it('counts everybody who was met', () => {
    const p = awake('deck')
    const met = Array.from({ length: 19 }, (_, n) => `person-${n}`)
    p.state = { ...p.state, sys: { ...sysOf(p.state), met } }
    expect(billFor(p).breakdown).toContainEqual({
      label: 'People met: 19',
      points: 152,
    })
  })

  it('has a row for errands, which are worth more the deeper they led', () => {
    const p = awake('deck')
    const sys = sysOf(p.state)
    const errands = sys.errands.map(e => ({
      ...e,
      step: ERRANDS[e.id]!.steps.length,
    }))
    const rowFor = (count: number) => {
      const done = errands.map((e, n) => (n < count ? e : { ...e, step: 1 }))
      const q = awake('deck')
      q.state = { ...q.state, sys: { ...sys, errands: done } }
      return billFor(q).breakdown.find(({ label }) =>
        label.startsWith('Errands below deck'),
      )
    }
    expect(rowFor(0)).toBeUndefined()
    expect(rowFor(3)).toEqual({
      label: 'Errands below deck: 3 of 3',
      points: 60 + 80 + 100,
    })
  })

  it('has a badge for three pockets, but not for whoever was caught', () => {
    const badges = [0, 1].map(caught => {
      const p = awake('deck')
      const sys = { ...sysOf(p.state), flags: { pockets: 3, caught } }
      p.state = { ...p.state, sys }
      billFor(p)
      return p.earned('pockets')
    })
    expect(badges).toEqual([true, false])
  })

  it.each([
    ['pockets', { pockets: 2 }],
    ['fork', { opened: 2 }],
    ['employee', {}],
    ['clean', { 'done:invite': 1 }],
  ])('has no badge for less than it takes: %s', (id, flags) => {
    const p = awake('deck')
    const sys = sysOf(p.state)
    const [first, ...rest] = sys.errands
    const errands = [
      { ...first!, step: ERRANDS[first!.id]!.steps.length },
      ...rest,
    ]
    p.state = {
      ...p.state,
      sys: { ...sys, errands, flags: { ...sys.flags, ...flags } },
    }
    billFor(p)
    expect(p.earned(id)).toBe(false)
  })

  it('has a surcharge and a last line for whoever survived zombies', () => {
    const lines = new Set(
      OUTBREAK_EPITAPHS.map(line =>
        typeof line === 'string' ? line : line.text,
      ),
    )
    const [bill, usual] = [outbreak('deck'), awake('deck')].map(p => {
      const { breakdown, epitaph } = billFor(p)
      return {
        isAboutZombies: lines.has(epitaph),
        surcharge: breakdown.find(q => q.label === 'Satisfaction surcharge'),
      }
    })
    expect(bill).toEqual({
      isAboutZombies: true,
      surcharge: expect.objectContaining({ points: -200 }),
    })
    expect(usual).toEqual({ isAboutZombies: false, surcharge: undefined })
  })
})
