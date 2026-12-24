/** @jest-environment node */
import { sysOf } from '../context'
import { roomAt } from '../grid'
import { awake } from '@/test-utils/player'

/** Someone who spends an hour in a corridor, with hands like this. */
function anHourAmongPeople(hands: { germs: number; isClean: boolean }) {
  const p = awake('crowded')
  const { ship } = p.state
  const isThere = (x: number, y: number) =>
    roomAt(ship, x, y)?.kind === 'corridor'
  for (let way = p.toward(isThere); way?.dir; way = p.toward(isThere)) {
    p.act({ t: 'move', dir: way.dir })
  }
  p.state = {
    ...p.state,
    outbreak: 12,
    sys: {
      ...sysOf(p.state),
      sched: [],
      germs: hands.germs,
      cleanUntil: hands.isClean ? p.state.clock + 90 : 0,
    },
  }
  for (let n = 0; n < 12; n++) p.act({ t: 'wait' })
  const warnings = p.events.flatMap(e => (e.t === 'toast' ? [e.text] : []))
  return { warnings, germs: sysOf(p.state).germs }
}

describe('germs in shared rooms', () => {
  it('make themselves felt before they make anyone ill', () => {
    const { warnings, germs } = anHourAmongPeople({
      germs: 480,
      isClean: false,
    })
    expect(warnings).toContain('Your hands feel busy. Find soap.')
    expect(germs).toBeGreaterThan(700)
    expect(germs).toBeLessThan(1000)
  })

  it('hardly stick to clean hands', () => {
    const { warnings, germs } = anHourAmongPeople({ germs: 0, isClean: true })
    expect(warnings).not.toContain('Your hands feel busy. Find soap.')
    expect(germs).toBeLessThanOrEqual(60)
  })
})
