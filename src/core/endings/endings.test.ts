/** @jest-environment node */
import { sysOf } from '../context'
import { MIDNIGHT } from '../time'
import { OUTBREAK_EPITAPHS } from './constants'
import { awake, outbreak, type Player } from '@/test-utils/player'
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

  it('counts everybody who was met', () => {
    const p = awake('deck')
    const met = Array.from({ length: 19 }, (_, n) => `person-${n}`)
    p.state = { ...p.state, sys: { ...sysOf(p.state), met } }
    expect(billFor(p).breakdown).toContainEqual({
      label: 'People met: 19',
      points: 152,
    })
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
